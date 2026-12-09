// Admin > Admins: who can open /admin, and adding or removing them.
//
// A user is an admin if admins/{uid} exists (the Android app checks the same).
// The owner's own document has owner: true, set by hand in the Firebase
// Console. Only the owner can add or remove admins (see firestore.rules).
// New admin documents also store email, name, added_by and added_at, so the
// list is easy to read in the Console too.
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";

// Firestore timestamps become milliseconds (or null)
const toMillis = (value) => value?.toMillis?.() ?? null;

// Every admin, with their name and email. Older admin documents (made by hand)
// have no name or email, so those come from the learner profile in users/{uid}.
export async function loadAdmins() {
  const snapshot = await getDocs(collection(db, "admins"));

  return Promise.all(
    snapshot.docs.map(async (adminDoc) => {
      const data = adminDoc.data();
      const profile = await getDoc(doc(db, "users", adminDoc.id));
      const user = profile.exists() ? profile.data() : {};
      return {
        uid: adminDoc.id,
        name: user.name ?? data.name ?? null,
        email: user.email ?? data.email ?? null,
        owner: data.owner === true,
        added_by: data.added_by ?? null,
        added_at: toMillis(data.added_at),
      };
    }),
  );
}

// Finds a learner by the email they signed up with, or returns null.
// They need a profile, so they must have opened the app once.
export async function findUserByEmail(email) {
  const wanted = email.trim().toLowerCase();
  const results = await getDocs(query(collection(db, "users"), where("email", "==", wanted), limit(1)));
  if (results.empty) return null;

  const found = results.docs[0];
  const data = found.data();
  return {
    uid: found.id,
    name: data.name ?? null,
    email: data.email ?? wanted,
    is_deleted: data.is_deleted === true,
  };
}

// Makes a learner an admin. ownerUid is the signed-in owner (the rules check it).
export function addAdmin(user, ownerUid) {
  return setDoc(doc(db, "admins", user.uid), {
    email: user.email ?? "",
    name: user.name ?? "",
    added_by: ownerUid,
    added_at: serverTimestamp(),
  });
}

// Takes admin access away. Their account and progress stay.
export function removeAdmin(uid) {
  return deleteDoc(doc(db, "admins", uid));
}
