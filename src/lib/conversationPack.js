// Conversation packs: a JSON file in content-packs/ (conversations-*.json)
// with conversations, and any new words they need as items:
//
// {
//   "type": "conversations",
//   "name": "Beginner conversations 1",
//   "categories": [...],     optional, like course packs
//   "items": [...],          optional: new words used by the lines
//   "conversations": [...]   the shape is in lib/conversations.js
// }
//
// Admin > Import loads it in two steps, like course packs: planConversationImport()
// shows what will change, runConversationImport() writes it.
// - A new conversation comes in as a draft.
// - A conversation that is still a draft is replaced by the pack's version
//   (that is how fixes get in until there is a line editor).
// - A published or archived conversation is never changed.
// - Items follow the course pack rule: the same id, or the same Arabic and the
//   same Bangla meaning, reuses the existing item; the lines then point to it.
import { doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "../firebase";
import { bumpVersion, listAll } from "./admin";
import { CONVERSATION_LEVELS } from "./conversations";
import { BATCH_SIZE, wordKey } from "./contentPack";

export function isConversationPack(pack) {
  return pack?.type === "conversations";
}

// Problems that stop the import: returns a list of readable messages
function conversationProblems(c, index) {
  const name = c.id ? `"${c.id}"` : `number ${index + 1}`;
  const problems = [];
  const speakerIds = new Set((c.speakers ?? []).map((s) => s.id));

  if (!c.id) problems.push(`Conversation ${name} has no id.`);
  if (!c.title_bn) problems.push(`Conversation ${name} has no title_bn.`);
  if (c.level && !CONVERSATION_LEVELS.includes(c.level)) {
    problems.push(`Conversation ${name}: level "${c.level}" must be beginner, intermediate or advanced.`);
  }
  if (speakerIds.size < 2) problems.push(`Conversation ${name} needs two speakers with ids.`);
  if (c.learner_speaker && !speakerIds.has(c.learner_speaker)) {
    problems.push(`Conversation ${name}: learner_speaker "${c.learner_speaker}" is not one of its speakers.`);
  }
  if (!Array.isArray(c.lines) || c.lines.length === 0) {
    problems.push(`Conversation ${name} has no lines.`);
    return problems;
  }

  const lineIds = new Set();
  c.lines.forEach((line, i) => {
    const where = `Conversation ${name}, line ${line.id ?? i + 1}`;
    if (!line.id) problems.push(`${where} has no id.`);
    else if (lineIds.has(line.id)) problems.push(`${where}: the id is used twice.`);
    lineIds.add(line.id);
    if (!speakerIds.has(line.speaker)) problems.push(`${where}: speaker "${line.speaker}" is not one of its speakers.`);
    for (const field of ["arabic", "bn_transliteration", "bangla"]) {
      if (!line[field]) problems.push(`${where} is missing ${field}.`);
    }
  });
  return problems;
}

// Compares the pack with the database and returns what will change
export async function planConversationImport(pack) {
  if (!Array.isArray(pack.conversations) || pack.conversations.length === 0) {
    throw new Error("This conversations file has no conversations.");
  }
  const packItems = pack.items ?? [];
  const packCategories = pack.categories ?? [];
  for (const item of packItems) {
    if (!item.id || !item.arabic || !item.bangla) {
      throw new Error(`Item "${item.id ?? "?"}" is missing its id, Arabic or Bangla.`);
    }
  }
  const problems = pack.conversations.flatMap(conversationProblems);
  const ids = pack.conversations.map((c) => c.id);
  const twice = ids.find((id, i) => ids.indexOf(id) !== i);
  if (twice) problems.push(`The conversation id "${twice}" is used twice in the file.`);
  if (problems.length > 0) throw new Error(problems.join("\n"));

  const [categories, items, courses, existing] = await Promise.all([
    listAll("categories"),
    listAll("items"),
    listAll("courses"),
    listAll("conversations"),
  ]);

  // ----- Items: reuse what exists, add the rest as drafts -----
  const itemIds = new Set(items.map((i) => i.id));
  const idByWord = new Map(items.filter((i) => i.status !== "archived").map((i) => [wordKey(i), i.id]));
  const newItems = [];
  const skippedItems = []; // { item, existingId }
  const useId = {}; // pack item id -> the id the lines should use
  for (const item of packItems) {
    const existingId = itemIds.has(item.id) ? item.id : idByWord.get(wordKey(item));
    if (existingId) {
      skippedItems.push({ item, existingId });
      useId[item.id] = existingId;
    } else {
      newItems.push(item);
      useId[item.id] = item.id;
    }
  }
  // Items already in the database can be used by id without being in the pack
  for (const id of itemIds) useId[id] ??= id;

  // ----- Conversations -----
  const existingById = Object.fromEntries(existing.map((c) => [c.id, c]));
  const courseIds = new Set(courses.map((c) => c.id));
  const lastOrder = {}; // level -> highest order so far, for conversations without one
  for (const c of existing) {
    const level = c.level ?? "beginner";
    lastOrder[level] = Math.max(lastOrder[level] ?? 0, c.order ?? 0);
  }

  const warnings = [];
  const add = []; // new conversations
  const replace = []; // drafts replaced by the pack's version
  const skip = []; // published or archived: left as they are

  for (const c of pack.conversations) {
    const old = existingById[c.id];
    if (old && old.status !== "draft") {
      skip.push({ conversation: c, status: old.status });
      continue;
    }

    // Lines keep only the items that exist (in the database or in this pack)
    const lines = c.lines.map((line) => {
      const kept = [];
      for (const id of line.item_ids ?? []) {
        if (useId[id]) kept.push(useId[id]);
        else warnings.push(`${c.id}, line ${line.id}: item "${id}" doesn't exist, so it was left out.`);
      }
      return { ...line, item_ids: [...new Set(kept)] };
    });

    for (const id of c.recommended_course_ids ?? []) {
      if (!courseIds.has(id)) warnings.push(`${c.id}: recommended course "${id}" doesn't exist (learners won't see it).`);
    }

    const level = c.level ?? "beginner";
    let order = c.order ?? old?.order;
    if (order == null) {
      lastOrder[level] = (lastOrder[level] ?? 0) + 10;
      order = lastOrder[level];
    }

    const prepared = { ...c, level, order, lines };
    if (old) replace.push(prepared);
    else add.push(prepared);
  }

  const categoryIds = new Set(categories.map((c) => c.id));
  return {
    pack,
    newCategories: packCategories.filter((c) => !categoryIds.has(c.id)),
    newItems,
    skippedItems,
    add,
    replace,
    skip,
    warnings,
  };
}

// Writes the plan as drafts. Published and archived conversations are never touched.
export async function runConversationImport(plan) {
  const now = serverTimestamp();
  const writes = []; // [path, data]

  for (const { id, ...category } of plan.newCategories) {
    writes.push([["categories", id], category]);
  }
  for (const { id, ...item } of plan.newItems) {
    writes.push([["items", id], { level: "beginner", audio: null, ...item, status: "draft", created_at: now, updated_at: now }]);
  }
  for (const { id, ...conversation } of [...plan.add, ...plan.replace]) {
    writes.push([
      ["conversations", id],
      {
        languages: ["bn", "en"],
        is_free: true,
        recommended_course_ids: [],
        ...conversation,
        status: "draft",
        created_at: now,
        updated_at: now,
      },
    ]);
  }

  for (let start = 0; start < writes.length; start += BATCH_SIZE) {
    const batch = writeBatch(db);
    for (const [path, data] of writes.slice(start, start + BATCH_SIZE)) {
      batch.set(doc(db, ...path), data);
    }
    await batch.commit();
  }

  await bumpVersion();
  return { conversations: plan.add.length + plan.replace.length, items: plan.newItems.length };
}
