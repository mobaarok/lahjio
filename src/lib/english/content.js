// Lahjio Spoken English content: published en_items and en_courses (each with
// its published lessons). Kept apart from the Arabic content (lib/content.js)
// in its own collections, with its own version number in meta/en_content, so
// an English edit never makes phones reload the Arabic content.
//
// Where it comes from: the copy saved on this device while meta/en_content's
// version is unchanged, otherwise Firestore. (A static file like the Arabic
// content.json can come later, when there are many English items.)
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import { toPlain } from "../contentFetch";
import { byOrder } from "../format";

const CACHE_KEY = "lahjio-en-content-v1";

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
    // Storage full or blocked: works, just without the saved copy
  }
}

function published(path) {
  return getDocs(query(collection(db, ...path), where("status", "==", "published")));
}

// The English content version (0 when nothing was published yet)
async function fetchVersion() {
  const meta = await getDoc(doc(db, "meta", "en_content"));
  return meta.exists() ? (meta.data().version ?? 0) : 0;
}

// { items, courses (each with lessons) } straight from Firestore
async function fetchPublished() {
  const [items, courses] = await Promise.all([published(["en_items"]), published(["en_courses"])]);
  const courseList = courses.docs.map(toPlain).sort(byOrder);
  const lessons = await Promise.all(courseList.map((course) => published(["en_courses", course.id, "lessons"])));
  courseList.forEach((course, i) => {
    course.lessons = lessons[i].docs.map(toPlain).sort(byOrder);
  });
  return { items: items.docs.map(toPlain), courses: courseList };
}

export async function loadEnglishContent() {
  const cached = readCache();
  let version;
  try {
    version = await fetchVersion();
  } catch (err) {
    if (cached) return cached; // offline: use the saved copy
    throw err;
  }
  if (cached && cached.version === version) return cached;

  const content = { version, ...(await fetchPublished()) };
  writeCache(content);
  return content;
}

// The published course for one unit of a level (lib/english/levels.js), or null
export function courseForUnit(courses, levelId, unitNumber) {
  return courses.find((c) => c.level === levelId && c.unit === unitNumber) ?? null;
}
