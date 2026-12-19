// Loads the Spoken English packs (content-packs/english/*.json) into the LOCAL
// Firebase emulators as published content, for testing. Never touches the
// real project. Run after npm run seed:emulators (it needs the admin account):
//   npm run seed:english
// On the real project the owner uses Admin > English (import, then Publish).
import { readdirSync, readFileSync } from "node:fs";
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { connectFirestoreEmulator, doc, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";

const app = initializeApp({ apiKey: "fake-key", projectId: "demo-lahjio" });
const auth = getAuth(app);
const db = getFirestore(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
connectFirestoreEmulator(db, "127.0.0.1", 8080);
// Written as the admin, so the security rules are tested too
await signInWithEmailAndPassword(auth, "admin@lahjio.test", "test-admin-pass");

const dir = new URL("../content-packs/english/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
let items = 0;
let lessons = 0;
for (const file of files) {
  const pack = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
  if (!pack.course) continue; // not a course pack (e.g. conversations)
  const { lessons: lessonList, id: courseId, ...course } = pack.course;
  for (const { id, ...item } of pack.items) {
    await setDoc(doc(db, "en_items", id), { ...item, status: "published", updated_at: serverTimestamp() });
    items++;
  }
  await setDoc(doc(db, "en_courses", courseId), { ...course, lesson_count: lessonList.length, status: "published", updated_at: serverTimestamp() });
  for (const { id, ...lesson } of lessonList) {
    await setDoc(doc(db, "en_courses", courseId, "lessons", id), { ...lesson, status: "published", updated_at: serverTimestamp() });
    lessons++;
  }
}
await setDoc(doc(db, "meta", "en_content"), { version: Date.now(), updated_at: serverTimestamp() });

await signOut(auth);
console.log(`Seeded ${files.length} Spoken English courses, ${lessons} lessons and ${items} items.`);
process.exit(0);
