// Downloads every published item, category, course, lesson and conversation
// from Firestore. Shared by the app (lib/content.js) and by
// scripts/export-content.mjs, which saves the same data as a static file for
// the website. So this file must stay free of browser-only or Vite-only code:
// it gets the Firestore database as a parameter instead of importing ../firebase.
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { byOrder } from "./format.js";

// Firestore timestamps can't be saved as JSON, and learners don't need them
export function toPlain(snapshot) {
  const data = { id: snapshot.id, ...snapshot.data() };
  delete data.created_at;
  delete data.updated_at;
  return data;
}

function published(db, path) {
  return getDocs(query(collection(db, ...path), where("status", "==", "published")));
}

// Published conversations (lib/conversations.js). If the security rules for
// them aren't published yet, Firestore refuses the query: then there are
// simply no conversations, and the rest still loads.
async function publishedConversations(db) {
  try {
    const snapshot = await published(db, ["conversations"]);
    return snapshot.docs.map(toPlain).sort(byOrder);
  } catch {
    return [];
  }
}

// Returns { items, categories, courses (each with its lessons), path, conversations }
export async function fetchPublished(db) {
  const [items, categories, courses, path, conversations] = await Promise.all([
    published(db, ["items"]),
    getDocs(collection(db, "categories")),
    published(db, ["courses"]),
    getDoc(doc(db, "meta", "path")), // the learning path (lib/path.js)
    publishedConversations(db),
  ]);

  const courseList = courses.docs.map(toPlain).sort(byOrder);
  const lessons = await Promise.all(courseList.map((course) => published(db, ["courses", course.id, "lessons"])));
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

// The content version number in meta/content (0 when there is none yet)
export async function fetchVersion(db) {
  const meta = await getDoc(doc(db, "meta", "content"));
  return meta.exists() ? (meta.data().version ?? 0) : 0;
}
