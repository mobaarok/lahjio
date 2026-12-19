// Admin writes for Lahjio Spoken English (Admin > English). Kept apart from
// lib/admin.js because the English content lives in its own collections
// (en_items, en_courses/{id}/lessons) with its own version (meta/en_content).
//
// Content packs (content-packs/english/*.json, made by
// scripts/content-packs/english/pilot.mjs) have this shape:
//   { type: "english", name, course: { id, ..., lessons: [...] }, items: [...] }
import { collection, doc, getDocs, increment, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { db } from "../../firebase";
import { byOrder } from "../format";

// Every English content change bumps this, so phones reload the content
async function bumpEnglishVersion() {
  await setDoc(doc(db, "meta", "en_content"), { version: increment(1), updated_at: serverTimestamp() }, { merge: true });
}

// Problems with a pack file (empty list = fine). Checked before anything is written.
export function checkEnglishPack(pack) {
  const problems = [];
  if (pack?.type !== "english") problems.push('This is not a Spoken English pack ("type": "english").');
  const course = pack?.course;
  if (!course?.id || !course.title_en || !course.title_bn) problems.push("The course needs an id and titles.");
  if (!Array.isArray(course?.lessons) || course.lessons.length === 0) problems.push("The course has no lessons.");
  if (!Array.isArray(pack?.items)) problems.push("The pack has no items list.");
  const known = new Set((pack?.items ?? []).map((i) => i.id));
  (pack?.items ?? []).forEach((item) => {
    if (!item.id || !item.english || !item.bangla) problems.push(`Item ${item.id ?? "?"} needs id, english and bangla.`);
  });
  // A lesson may use items from another pack (shared items), so only
  // warn about ids that are neither in this pack nor already imported
  return { problems, knownIds: known };
}

// Every English course with its lessons, any status (for the admin list)
export async function listEnglishCourses() {
  const courses = await getDocs(collection(db, "en_courses"));
  const list = courses.docs.map((d) => ({ id: d.id, ...d.data() })).sort(byOrder);
  const lessons = await Promise.all(list.map((c) => getDocs(collection(db, "en_courses", c.id, "lessons"))));
  list.forEach((course, i) => {
    course.lessons = lessons[i].docs.map((d) => ({ id: d.id, ...d.data() })).sort(byOrder);
  });
  return list;
}

// Ids of every English item already in Firestore
export async function englishItemIds() {
  const items = await getDocs(collection(db, "en_items"));
  return new Set(items.docs.map((d) => d.id));
}

// Imports a pack as drafts. Items that already exist are left alone (they may
// be shared with another course, or already edited and published). The course
// and its lessons are written as drafts only when they are new or still drafts,
// so a published course is never pulled back by an import.
// Returns { items, lessons, skippedItems }.
export async function importEnglishPack(pack, existingCourses) {
  const existingItems = await englishItemIds();
  const existingCourse = existingCourses.find((c) => c.id === pack.course.id);
  const lessonStatus = Object.fromEntries((existingCourse?.lessons ?? []).map((l) => [l.id, l.status]));
  const { lessons, ...courseFields } = pack.course;

  const writes = [];
  let newItems = 0;
  pack.items.forEach(({ id, ...item }) => {
    if (existingItems.has(id)) return;
    newItems++;
    writes.push([doc(db, "en_items", id), { ...item, status: "draft", created_at: serverTimestamp(), updated_at: serverTimestamp() }]);
  });

  if (!existingCourse || existingCourse.status === "draft") {
    writes.push([
      doc(db, "en_courses", pack.course.id),
      { ...courseFields, lesson_count: lessons.length, status: "draft", updated_at: serverTimestamp() },
    ]);
  }
  let newLessons = 0;
  lessons.forEach(({ id, ...lesson }) => {
    if (lessonStatus[id] && lessonStatus[id] !== "draft") return; // published: keep
    newLessons++;
    writes.push([doc(db, "en_courses", pack.course.id, "lessons", id), { ...lesson, status: "draft", updated_at: serverTimestamp() }]);
  });

  // A batch holds at most 500 writes
  for (let i = 0; i < writes.length; i += 450) {
    const batch = writeBatch(db);
    writes.slice(i, i + 450).forEach(([ref, data]) => batch.set(ref, data, { merge: true }));
    await batch.commit();
  }
  await bumpEnglishVersion();
  return { items: newItems, lessons: newLessons, skippedItems: pack.items.length - newItems };
}

// "Publish everything": the course, all its lessons and every item they use.
// status: "published", or "draft" to take the course (and its lessons) back.
// Taking it back leaves items published: other courses may share them.
export async function setEnglishCourseStatus(course, status) {
  const writes = [[doc(db, "en_courses", course.id), { status, lesson_count: course.lessons.length, updated_at: serverTimestamp() }]];
  course.lessons.forEach((lesson) => {
    writes.push([doc(db, "en_courses", course.id, "lessons", lesson.id), { status, updated_at: serverTimestamp() }]);
  });
  if (status === "published") {
    const ids = new Set(course.lessons.flatMap((l) => l.item_ids ?? []));
    ids.forEach((id) => writes.push([doc(db, "en_items", id), { status: "published", updated_at: serverTimestamp() }]));
  }
  for (let i = 0; i < writes.length; i += 450) {
    const batch = writeBatch(db);
    writes.slice(i, i + 450).forEach(([ref, data]) => batch.set(ref, data, { merge: true }));
    await batch.commit();
  }
  await bumpEnglishVersion();
}

// ---------- Conversations (en_conversations, lib/english/conversations.js) ----------
// Pack shape: { type: "english_conversations", name, conversations: [...] },
// made by scripts/content-packs/english/conversations.mjs.

// Problems with a conversations pack (empty list = fine)
export function checkEnglishConversationPack(pack) {
  const problems = [];
  if (pack?.type !== "english_conversations") problems.push('This is not a Spoken English conversations pack ("type": "english_conversations").');
  const list = pack?.conversations;
  if (!Array.isArray(list) || list.length === 0) problems.push("The pack has no conversations.");
  (list ?? []).forEach((c) => {
    const name = c?.id ?? "?";
    if (!c?.id || !c.title_en || !c.title_bn || !c.level) problems.push(`Conversation ${name} needs an id, titles and a level.`);
    if (!Array.isArray(c?.lines) || c.lines.length === 0) problems.push(`Conversation ${name} has no lines.`);
    (c?.lines ?? []).forEach((line) => {
      if (!line.id || !line.speaker || !line.english || !line.bangla) problems.push(`Conversation ${name}, line ${line.id ?? "?"}: needs id, speaker, english and bangla.`);
    });
  });
  return problems;
}

// Every English conversation, any status (for the admin list)
export async function listEnglishConversations() {
  const snap = await getDocs(collection(db, "en_conversations"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(byOrder);
}

// Adds new conversations as drafts and replaces ones that are still drafts.
// Published or archived conversations are left alone (send one back to draft
// first to replace it). Returns { added, replaced, skipped }.
export async function importEnglishConversations(pack, existing) {
  const statusById = Object.fromEntries(existing.map((c) => [c.id, c.status]));
  const result = { added: 0, replaced: 0, skipped: 0 };
  const batch = writeBatch(db);
  pack.conversations.forEach(({ id, ...conversation }) => {
    const status = statusById[id];
    if (status && status !== "draft") {
      result.skipped++;
      return;
    }
    if (status) result.replaced++;
    else result.added++;
    // Not merged: a replaced draft must not keep lines the new file removed
    batch.set(doc(db, "en_conversations", id), { ...conversation, status: "draft", updated_at: serverTimestamp() });
  });
  if (result.added + result.replaced > 0) {
    await batch.commit();
    await bumpEnglishVersion();
  }
  return result;
}

// published | draft | archived. Items the lines use belong to courses, which
// are published on their own; a word that isn't published yet just isn't
// shown as a chip.
export async function setEnglishConversationStatus(conversationId, status) {
  await setDoc(doc(db, "en_conversations", conversationId), { status, updated_at: serverTimestamp() }, { merge: true });
  await bumpEnglishVersion();
}
