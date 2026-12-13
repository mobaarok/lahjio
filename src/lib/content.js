// Learner content: published items, categories, courses, lessons and conversations.
// A copy saved before conversations existed has no "conversations" list, so
// pages read it as content.conversations ?? [].
// Saved on the device and downloaded again only when meta/content.version changes.
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { byOrder } from "./format";

const CACHE_KEY = "lahjio-content-v1";

// Firestore timestamps can't be saved as JSON, and learners don't need them
function toPlain(snapshot) {
  const data = { id: snapshot.id, ...snapshot.data() };
  delete data.created_at;
  delete data.updated_at;
  return data;
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY));
  } catch {
    return null;
  }
}

function writeCache(content) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(content));
  } catch {
    // Storage full or blocked: the app still works, just without the cache
  }
}

function published(path) {
  return getDocs(query(collection(db, ...path), where("status", "==", "published")));
}

// Published conversations (lib/conversations.js). If the security rules for
// them aren't published yet, Firestore refuses the query: then there are
// simply no conversations, and the rest of the app still loads.
async function publishedConversations() {
  try {
    const snapshot = await published(["conversations"]);
    return snapshot.docs.map(toPlain).sort(byOrder);
  } catch {
    return [];
  }
}

async function fetchPublished() {
  const [items, categories, courses, path, conversations] = await Promise.all([
    published(["items"]),
    getDocs(collection(db, "categories")),
    published(["courses"]),
    getDoc(doc(db, "meta", "path")), // the learning path (lib/path.js)
    publishedConversations(),
  ]);

  const courseList = courses.docs.map(toPlain).sort(byOrder);
  const lessons = await Promise.all(
    courseList.map((course) => published(["courses", course.id, "lessons"]))
  );
  courseList.forEach((course, i) => {
    course.lessons = lessons[i].docs.map(toPlain).sort(byOrder);
  });

  // Learners only see topics that have published words, so topics whose
  // words were all archived disappear from the filters
  const itemList = items.docs.map(toPlain);
  const usedTopics = new Set(itemList.flatMap((item) => item.category_ids ?? []));

  return {
    items: itemList,
    categories: categories.docs.map(toPlain).filter((c) => usedTopics.has(c.id)).sort(byOrder),
    courses: courseList,
    // null until an admin saves a path in Admin > Path
    path: path.exists() ? { steps: path.data().steps ?? [] } : null,
    conversations,
  };
}

export async function loadContent() {
  const cached = readCache();
  let version;

  try {
    const meta = await getDoc(doc(db, "meta", "content"));
    version = meta.exists() ? meta.data().version : 0;
  } catch (err) {
    if (cached) return cached; // offline: use the saved copy
    throw err;
  }

  if (cached && cached.version === version) return cached;

  const content = { version, ...(await fetchPublished()) };
  writeCache(content);
  return content;
}

// True when the device already has a saved copy of the content
export function hasSavedContent() {
  return Boolean(readCache());
}

// Just the first few published items, for a fast first screen on a first visit
// while loadContent() downloads everything. Firestore returns them in id order,
// the same order as the full list, so the first page doesn't jump when it arrives.
export async function loadFirstItems(count) {
  const snapshot = await getDocs(query(collection(db, "items"), where("status", "==", "published"), limit(count)));
  return snapshot.docs.map(toPlain);
}

export function indexById(list) {
  return Object.fromEntries(list.map((entry) => [entry.id, entry]));
}
