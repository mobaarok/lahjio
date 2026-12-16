// Admin-only writes. Firestore rules block these for everyone else.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getCountFromServer,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";
import { byOrder } from "./format";
import { refreshContent } from "../hooks/useContent";

// Every content change bumps the version, so learners download fresh content
export async function bumpVersion() {
  await setDoc(
    doc(db, "meta", "content"),
    { version: increment(1), updated_at: serverTimestamp() },
    { merge: true }
  );
  listCache.clear(); // the admin's saved lists are now out of date
  refreshContent();
}

// The home page summary, saved in meta/content as "summary" so the landing
// page reads one document instead of the whole library (lib/content.js,
// loadSummary). Uses count queries, so it costs about 100 reads, not 2,700:
//
//   summary: { version, items, courses: [{ id, title_bn, title_en, languages,
//              published_lessons }], updated_at }
//
// version is the content version it was built from; AdminLayout builds it
// again when it is older than the current one. It never bumps the version.
export async function updateContentSummary() {
  const meta = await getDoc(doc(db, "meta", "content"));
  const version = meta.exists() ? (meta.data().version ?? 0) : 0;

  const published = (...path) => query(collection(db, ...path), where("status", "==", "published"));
  const [courseSnap, itemCount] = await Promise.all([
    getDocs(published("courses")),
    getCountFromServer(published("items")),
  ]);

  const courses = await Promise.all(
    courseSnap.docs.map(async (courseDoc) => {
      const course = courseDoc.data();
      const lessons = await getCountFromServer(published("courses", courseDoc.id, "lessons"));
      return {
        id: courseDoc.id,
        title_bn: course.title_bn ?? "",
        title_en: course.title_en ?? "",
        languages: course.languages ?? null,
        order: course.order ?? 0,
        published_lessons: lessons.data().count,
      };
    })
  );

  await setDoc(
    doc(db, "meta", "content"),
    {
      summary: {
        version,
        items: itemCount.data().count,
        courses: courses.sort(byOrder),
        updated_at: serverTimestamp(),
      },
    },
    { merge: true }
  );
}

// True when meta/content has no summary, or one built from an older version
export async function summaryIsStale() {
  const meta = await getDoc(doc(db, "meta", "content"));
  if (!meta.exists()) return false; // no content yet: nothing to summarise
  const data = meta.data();
  return data.summary?.version !== (data.version ?? 0);
}

// Collections the admin already read in this visit, so moving between admin
// pages doesn't read all ~2,400 items again (that alone could use up the free
// daily read limit). Each copy remembers the content version it was read at:
// every content write bumps the version (bumpVersion), so a copy is reused
// only while nothing has changed, checked with one read of meta/content.
const listCache = new Map(); // "items" or "courses/x/lessons" -> { version, rows }

async function currentVersion() {
  const meta = await getDoc(doc(db, "meta", "content"));
  return meta.exists() ? (meta.data().version ?? 0) : 0;
}

export async function listAll(...path) {
  const key = path.join("/");
  const version = await currentVersion();
  const cached = listCache.get(key);
  // A copy of the rows, so a page that changes them can't change the cache
  if (cached && cached.version === version) return cached.rows.map((row) => ({ ...row }));

  const snapshot = await getDocs(collection(db, ...path));
  const rows = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  listCache.set(key, { version, rows });
  return rows.map((row) => ({ ...row }));
}

export async function getOne(...path) {
  const snapshot = await getDoc(doc(db, ...path));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

// Adds a new document when id is empty, otherwise updates it. Returns the id.
async function save(path, id, data) {
  const payload = { ...data, updated_at: serverTimestamp() };

  if (id) {
    await setDoc(doc(db, ...path, id), payload, { merge: true });
  } else {
    payload.created_at = serverTimestamp();
    const ref = await addDoc(collection(db, ...path), payload);
    id = ref.id;
  }

  await bumpVersion();
  return id;
}

export function saveItem(id, data) {
  return save(["items"], id, data);
}

export function saveCourse(id, data) {
  return save(["courses"], id, data);
}

// Saves the learning path of the Courses page (meta/path, see lib/path.js).
// Only the listed fields are kept, so the document stays tidy.
export async function savePath(steps) {
  const clean = steps.map((s) => ({
    id: s.id,
    title_en: s.title_en.trim(),
    title_bn: s.title_bn.trim(),
    about_en: s.about_en.trim(),
    about_bn: s.about_bn.trim(),
    level: s.level,
    course_ids: s.course_ids,
  }));
  await setDoc(doc(db, "meta", "path"), { steps: clean, updated_at: serverTimestamp() });
  await bumpVersion();
}

export async function saveLesson(courseId, lessonId, data) {
  const id = await save(["courses", courseId, "lessons"], lessonId, data);
  await updateLessonCount(courseId);
  return id;
}

// Stored on the course, so learners never have to count lessons
async function updateLessonCount(courseId) {
  const lessons = await listAll("courses", courseId, "lessons");
  await updateDoc(doc(db, "courses", courseId), {
    lesson_count: lessons.filter((l) => l.status === "published").length,
  });
}

// Publishes a course, its draft lessons and the draft items those lessons use.
// Archived lessons and items stay archived. Returns how many were published.
export async function publishCourse(courseId) {
  const [lessons, items] = await Promise.all([listAll("courses", courseId, "lessons"), listAll("items")]);
  const lessonsToPublish = lessons.filter((l) => l.status === "draft");

  const usedIds = new Set(lessons.filter((l) => l.status !== "archived").flatMap((l) => l.item_ids ?? []));
  const itemsToPublish = items.filter((i) => usedIds.has(i.id) && i.status === "draft");

  const writes = [
    ["courses", courseId],
    ...lessonsToPublish.map((l) => ["courses", courseId, "lessons", l.id]),
    ...itemsToPublish.map((i) => ["items", i.id]),
  ];

  // Firestore allows 500 writes per batch; stay well below
  for (let start = 0; start < writes.length; start += 400) {
    const batch = writeBatch(db);
    for (const path of writes.slice(start, start + 400)) {
      batch.update(doc(db, ...path), { status: "published", updated_at: serverTimestamp() });
    }
    await batch.commit();
  }

  await updateLessonCount(courseId);
  await bumpVersion();
  // A course was published: the landing page numbers change now, not next visit
  await updateContentSummary().catch((err) => console.warn("Could not update the home page summary", err));
  return { lessons: lessonsToPublish.length, items: itemsToPublish.length };
}

// ----- Conversations (Admin > Conversations) -----

// Publishes a conversation and the draft items its lines use, so learners
// can open every word. Archived items stay archived. Returns how many items.
export async function publishConversation(conversation) {
  const items = await listAll("items");
  const usedIds = new Set((conversation.lines ?? []).flatMap((line) => line.item_ids ?? []));
  const itemsToPublish = items.filter((i) => usedIds.has(i.id) && i.status === "draft");

  const batch = writeBatch(db);
  batch.update(doc(db, "conversations", conversation.id), { status: "published", updated_at: serverTimestamp() });
  for (const item of itemsToPublish) {
    batch.update(doc(db, "items", item.id), { status: "published", updated_at: serverTimestamp() });
  }
  await batch.commit();
  await bumpVersion();
  return itemsToPublish.length;
}

// Back to draft (hidden from learners, and a pack import can replace it again)
// or archived. Conversations are never deleted: learners' results point to them.
export async function setConversationStatus(conversationId, status) {
  await updateDoc(doc(db, "conversations", conversationId), { status, updated_at: serverTimestamp() });
  await bumpVersion();
}

// The path an item's audio file has when it's named after the item id
export function audioPathFor(itemId) {
  return `audio/${itemId}.mp3`;
}

// True if the site serves a real audio file at this path. The dev server
// answers missing files with the app's HTML page, so check the file type too.
async function audioFileExists(path) {
  try {
    const response = await fetch(path, { method: "HEAD", cache: "no-store" });
    return response.ok && (response.headers.get("content-type") ?? "").startsWith("audio");
  } catch {
    return false;
  }
}

// For every item without audio, checks if public/audio/<id>.mp3 is on the
// site and, if so, saves that path in the item's "audio" field.
// Items that already have audio are never changed. Returns the linked ids.
export async function linkAudioFiles(items) {
  const missing = items.filter((item) => !item.audio);

  // Check 20 files at a time, so hundreds of items don't flood the network
  const found = [];
  for (let start = 0; start < missing.length; start += 20) {
    const group = missing.slice(start, start + 20);
    const exists = await Promise.all(group.map((item) => audioFileExists(audioPathFor(item.id))));
    found.push(...group.filter((_, index) => exists[index]));
  }

  // Firestore allows 500 writes per batch; stay well below
  for (let start = 0; start < found.length; start += 400) {
    const batch = writeBatch(db);
    for (const item of found.slice(start, start + 400)) {
      batch.update(doc(db, "items", item.id), { audio: audioPathFor(item.id), updated_at: serverTimestamp() });
    }
    await batch.commit();
  }

  if (found.length > 0) await bumpVersion();
  return { checked: missing.length, linked: found.map((item) => item.id) };
}

// All content in one object (categories, items, courses with their lessons,
// conversations), for a backup file before a reset. Firestore dates become ISO text.
export async function exportContent() {
  const [categories, items, courses, path, conversations] = await Promise.all([
    listAll("categories"),
    listAll("items"),
    listAll("courses"),
    getOne("meta", "path"), // the learning path, kept in the backup for reference
    // Empty if the rules for conversations aren't published yet
    listAll("conversations").catch(() => []),
  ]);
  for (const course of courses) {
    course.lessons = await listAll("courses", course.id, "lessons");
  }
  return withPlainDates({ exported_at: new Date().toISOString(), categories, items, courses, path, conversations });
}

// Firestore timestamps -> "2026-11-04T10:00:00.000Z", everywhere in an object
function withPlainDates(value) {
  if (value?.toDate) return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(withPlainDates);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withPlainDates(v)]));
  }
  return value;
}

// Deletes every course, lesson, item, category and conversation. Learners'
// saved progress is kept; pages ignore progress for content that no longer exists.
// Download exportContent() first. Returns how many documents were deleted.
export async function deleteAllContent() {
  const [categories, items, courses, conversations] = await Promise.all([
    listAll("categories"),
    listAll("items"),
    listAll("courses"),
    listAll("conversations").catch(() => []), // as in exportContent()
  ]);

  const paths = [
    ...categories.map((c) => ["categories", c.id]),
    ...items.map((i) => ["items", i.id]),
    ...conversations.map((c) => ["conversations", c.id]),
  ];
  for (const course of courses) {
    const lessons = await listAll("courses", course.id, "lessons");
    paths.push(...lessons.map((l) => ["courses", course.id, "lessons", l.id]));
    paths.push(["courses", course.id]);
  }

  for (let start = 0; start < paths.length; start += 400) {
    const batch = writeBatch(db);
    for (const path of paths.slice(start, start + 400)) batch.delete(doc(db, ...path));
    await batch.commit();
  }

  await bumpVersion();
  return paths.length;
}

// "Daily Life" -> "daily-life"
export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function saveCategory(id, data, isNew) {
  if (isNew && (await getOne("categories", id))) {
    throw new Error(`A category with the id "${id}" already exists.`);
  }
  await setDoc(doc(db, "categories", id), data, { merge: true });
  await bumpVersion();
}

export async function listFeedback() {
  const snapshot = await getDocs(query(collection(db, "feedback"), orderBy("created_at", "desc")));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export function deleteFeedback(id) {
  return deleteDoc(doc(db, "feedback", id));
}
