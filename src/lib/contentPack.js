// Content packs: a JSON file with new categories, items and one course with
// lessons (see content-packs/). Admin > Import loads a pack in two steps:
// planImport() shows what will change, runImport() writes it.
// Everything is saved as a draft, so learners see nothing until it's published.
import { doc, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "../firebase";
import { bumpVersion, listAll } from "./admin";
import { normalizeArabic } from "./format";
import { replyFromForm, replyProblem, replyToForm } from "./reply";

// Firestore allows 500 writes per batch; stay well below
export const BATCH_SIZE = 400;

// Arabic without vowel marks and question marks, for the duplicate check
const arabicKey = (text) => normalizeArabic(text).replace(/[؟?]/g, "").trim();

// The same word = the same Arabic AND the same Bangla meaning. The same Arabic
// with a different meaning (الصالة = living room, or airport terminal) is a
// separate item with its own id, pronunciation and audio.
// Also used by conversation packs (lib/conversationPack.js).
export const wordKey = (item) => `${arabicKey(item.arabic ?? "")}|${(item.bangla ?? "").trim()}`;

// Throws a readable error if the file isn't a content pack
export function checkPack(pack) {
  if (!Array.isArray(pack?.categories) || !Array.isArray(pack?.items) || !pack?.course?.id) {
    throw new Error("This file isn't a content pack. It needs categories, items and a course.");
  }
  for (const item of pack.items) {
    if (!item.id || !item.arabic || !item.bangla) {
      throw new Error(`Item "${item.id ?? "?"}" is missing its id, Arabic or Bangla.`);
    }
  }
}

// Compares the pack with the database and returns what is new and what is skipped
export async function planImport(pack) {
  checkPack(pack);
  const [categories, items, courses, lessons] = await Promise.all([
    listAll("categories"),
    listAll("items"),
    listAll("courses"),
    listAll("courses", pack.course.id, "lessons"),
  ]);

  const categoryIds = new Set(categories.map((c) => c.id));
  const itemIds = new Set(items.map((i) => i.id));
  // Archived items don't count, so a new pack can bring back the same word
  // with fresh wording and notes after an old course was archived
  const idByWord = new Map(
    items.filter((i) => i.status !== "archived").map((i) => [wordKey(i), i.id])
  );
  const lessonIds = new Set(lessons.map((l) => l.id));

  const newItems = [];
  const skippedItems = []; // { item, existingId }
  // Pack item id -> the id lessons should use (an existing item when it's a duplicate)
  const useId = {};

  for (const item of pack.items) {
    // Reuse an item with the same id, or the same Arabic and meaning
    const existingId = itemIds.has(item.id) ? item.id : idByWord.get(wordKey(item));
    if (existingId) {
      skippedItems.push({ item, existingId });
      useId[item.id] = existingId;
    } else {
      newItems.push(item);
      useId[item.id] = item.id;
    }
  }

  const lastOrder = Math.max(0, ...courses.map((c) => c.order ?? 0));

  return {
    pack,
    newCategories: pack.categories.filter((c) => !categoryIds.has(c.id)),
    newItems,
    skippedItems,
    courseExists: courses.some((c) => c.id === pack.course.id),
    courseOrder: lastOrder + 10,
    newLessons: pack.course.lessons
      .filter((l) => !lessonIds.has(l.id))
      .map((l) => ({ ...l, item_ids: l.item_ids.map((id) => useId[id]).filter(Boolean) })),
  };
}

// Writes the plan. Existing documents are never changed.
export async function runImport(plan) {
  const { pack } = plan;
  const now = serverTimestamp();
  const writes = []; // [path, data]

  for (const { id, ...category } of plan.newCategories) {
    writes.push([["categories", id], category]);
  }

  for (const { id, ...item } of plan.newItems) {
    writes.push([
      ["items", id],
      { level: "beginner", audio: null, ...item, status: "draft", created_at: now, updated_at: now },
    ]);
  }

  const { id: courseId, ...course } = pack.course;
  delete course.lessons; // lessons are their own documents, below
  if (!plan.courseExists) {
    writes.push([
      ["courses", courseId],
      { ...course, order: plan.courseOrder, status: "draft", lesson_count: 0, created_at: now, updated_at: now },
    ]);
  }

  for (const { id, ...lesson } of plan.newLessons) {
    writes.push([
      ["courses", courseId, "lessons", id],
      { is_free: true, ...lesson, status: "draft", created_at: now, updated_at: now },
    ]);
  }

  // Send the writes in batches
  for (let start = 0; start < writes.length; start += BATCH_SIZE) {
    const batch = writeBatch(db);
    for (const [path, data] of writes.slice(start, start + BATCH_SIZE)) {
      batch.set(doc(db, ...path), data);
    }
    await batch.commit();
  }

  await bumpVersion();
  return { writes: writes.length, courseId };
}

// ----- "Build your reply" packs -----
// A file like content-packs/replies-survival-7-days.json:
// { type: "reply-exercises", course_id, lessons: { lessonId: [exercise, ...] } }
// It replaces the reply_exercises of the lessons it names and changes nothing else.

export function isReplyPack(pack) {
  return pack?.type === "reply-exercises";
}

// Checks the file against the database and returns what will change
export async function planReplyImport(pack) {
  if (!pack.course_id || typeof pack.lessons !== "object") {
    throw new Error("This reply file needs a course_id and lessons.");
  }
  const [lessons, items] = await Promise.all([listAll("courses", pack.course_id, "lessons"), listAll("items")]);
  if (lessons.length === 0) throw new Error(`The course "${pack.course_id}" has no lessons in the database.`);
  const lessonById = Object.fromEntries(lessons.map((l) => [l.id, l]));
  const itemIds = new Set(items.map((i) => i.id));
  // A word taught in two courses is stored once, maybe under the other course's id.
  // Exercises carry item_arabic, so they can still find it (and its audio).
  const idByArabic = new Map(
    items.filter((i) => i.status !== "archived").map((i) => [arabicKey(i.arabic ?? ""), i.id])
  );
  const findItem = (e) =>
    itemIds.has(e.item_id) ? e.item_id : (e.item_arabic && idByArabic.get(arabicKey(e.item_arabic))) || "";

  const updates = []; // { lesson, exercises, replacing }
  const missingLessons = [];
  for (const [lessonId, exercises] of Object.entries(pack.lessons)) {
    const lesson = lessonById[lessonId];
    if (!lesson) {
      missingLessons.push(lessonId);
      continue;
    }
    exercises.forEach((exercise, i) => {
      const problem = replyProblem(replyToForm(exercise));
      if (problem) throw new Error(`${lessonId}, exercise ${i + 1}: ${problem}.`);
    });
    // An item that isn't in the database just loses its audio link
    const cleaned = exercises.map((e) => replyFromForm(replyToForm({ ...e, item_id: findItem(e) })));
    updates.push({ lesson, exercises: cleaned, replacing: lesson.reply_exercises?.length ?? 0 });
  }
  return { courseId: pack.course_id, updates, missingLessons };
}

// Saves the exercises on each lesson (merge: no other lesson field changes)
export async function runReplyImport(plan) {
  const batch = writeBatch(db);
  for (const { lesson, exercises } of plan.updates) {
    batch.set(
      doc(db, "courses", plan.courseId, "lessons", lesson.id),
      { reply_exercises: exercises, updated_at: serverTimestamp() },
      { merge: true }
    );
  }
  await batch.commit();
  await bumpVersion();
  return { lessons: plan.updates.length, exercises: plan.updates.reduce((n, u) => n + u.exercises.length, 0) };
}
