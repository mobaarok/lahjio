// Saves all published learner content as static files for the website:
//
//   public/content/content.json   { version, exported_at, items, categories,
//                                   courses, path, conversations }: exactly
//                                   what the app would download from Firestore
//   public/content/version.json   { version, exported_at }: tiny, so the app
//                                   and Admin can check the version cheaply
//
// The app (src/lib/content.js) uses content.json when its version matches
// meta/content.version, so new learners cost no Firestore reads for content.
// When an admin changes content after a deploy the file is out of date, and
// the app falls back to Firestore until the next deploy.
//
// It runs before every build in "npm run deploy" (predeploy). It only READS
// published content, which the security rules let anyone read, so it needs
// no login and no service account. Reading costs about 2,700 reads per run.
//
//   npm run content              the real project (config from .env)
//   npm run content:emulators    the local emulators (project demo-lahjio)
//
// public/content/ is git-ignored: the file changes with every content edit.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { initializeApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore, terminate } from "firebase/firestore";
import { fetchPublished, fetchVersion } from "../src/lib/contentFetch.js";

const useEmulators = process.argv.includes("--emulators");
const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "public", "content");

const config = useEmulators
  ? { projectId: "demo-lahjio", apiKey: "fake-key" }
  : {
      apiKey: process.env.VITE_FIREBASE_API_KEY,
      authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
      appId: process.env.VITE_FIREBASE_APP_ID,
    };
if (!config.projectId) throw new Error("No Firebase project: run it with npm run content (it reads .env).");

const db = getFirestore(initializeApp(config));
if (useEmulators) connectFirestoreEmulator(db, "127.0.0.1", 8080);

console.log(`Reading published content from ${config.projectId}...`);
// The version is read first: if an admin edits during the export, the file is
// simply newer than its version says, and the next deploy makes a fresh one
const version = await fetchVersion(db);
const content = await fetchPublished(db);
await terminate(db);

const exportedAt = new Date().toISOString();
mkdirSync(outDir, { recursive: true });
// content.json is the same shape the app saves on the device (lib/content.js)
const json = JSON.stringify({ version, exported_at: exportedAt, ...content });
writeFileSync(path.join(outDir, "content.json"), json);
writeFileSync(path.join(outDir, "version.json"), JSON.stringify({ version, exported_at: exportedAt }));

const lessons = content.courses.reduce((sum, c) => sum + c.lessons.length, 0);
console.log(
  `Saved public/content/content.json (${Math.round(json.length / 1024)} KB): version ${version}, ` +
    `${content.items.length} items, ${content.courses.length} courses, ${lessons} lessons, ` +
    `${content.conversations.length} conversations.`
);
// Firestore can keep Node running for a moment after terminate()
process.exit(0);
