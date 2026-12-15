// Learner content: published items, categories, courses, lessons and conversations.
// A copy saved before conversations existed has no "conversations" list, so
// pages read it as content.conversations ?? [].
//
// Where it comes from, cheapest first:
//   1. the copy saved on this device, while meta/content.version is unchanged
//   2. the static file content/content.json on the website, made at every
//      deploy by scripts/export-content.mjs (no Firestore reads at all)
//   3. Firestore itself (about 2,700 reads), only when the file is older than
//      the content, i.e. an admin changed something since the last deploy
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { fetchPublished, fetchVersion, toPlain } from "./contentFetch";

const CACHE_KEY = "lahjio-content-v1";

// The static files on the website (public/content/, made at deploy time)
const STATIC_DIR = `${import.meta.env.BASE_URL}content/`;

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

// The version number of the static content file, or null when there is none
// (for example with npm run dev). version.json is tiny, so this check is
// cheap; the big file is only downloaded when its version is the right one.
export async function staticContentVersion() {
  try {
    const response = await fetch(`${STATIC_DIR}version.json`, { cache: "no-cache" });
    if (!response.ok) return null;
    return (await response.json()).version ?? null;
  } catch {
    return null;
  }
}

// The static content file, but only when it holds exactly this version
async function fetchStaticContent(version) {
  if ((await staticContentVersion()) !== version) return null;
  try {
    // ?v= makes sure the browser doesn't use an older copy from its own cache
    const response = await fetch(`${STATIC_DIR}content.json?v=${version}`);
    if (!response.ok) return null;
    const content = await response.json();
    return content.version === version ? content : null;
  } catch {
    return null;
  }
}

export async function loadContent() {
  const cached = readCache();
  let version;

  try {
    version = await fetchVersion(db);
  } catch (err) {
    if (cached) return cached; // offline: use the saved copy
    throw err;
  }

  if (cached && cached.version === version) return cached;

  const content = (await fetchStaticContent(version)) ?? { version, ...(await fetchPublished(db)) };
  writeCache(content);
  return content;
}

// For the landing page: the small summary in meta/content (built by
// updateContentSummary in lib/admin.js) and the learning path, two reads
// instead of downloading every item. When the device already has the full
// content saved, the numbers come from it and nothing is read.
// Returns { courses, items, path } or null when there is no summary yet.
export async function loadSummary() {
  const cached = readCache();
  if (cached) {
    return {
      courses: cached.courses.map((c) => ({ ...c, published_lessons: c.lessons.length })),
      items: cached.items.length,
      path: cached.path,
    };
  }

  const [meta, path] = await Promise.all([getDoc(doc(db, "meta", "content")), getDoc(doc(db, "meta", "path"))]);
  const summary = meta.exists() ? meta.data().summary : null;
  if (!summary) return null;

  return {
    courses: summary.courses ?? [],
    items: summary.items ?? 0,
    path: path.exists() ? { steps: path.data().steps ?? [] } : null,
  };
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
