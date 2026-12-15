// Account actions: deleting the account and sending feedback
import { addDoc, collection, deleteField, doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

// "Deletes" an account without removing anything: it only marks the profile
// with is_deleted, so progress and feedback stay for the owner. The login
// still exists, but AuthProvider signs out anyone whose profile has this mark.
export function markAccountDeleted(user) {
  return setDoc(
    doc(db, "users", user.uid),
    { is_deleted: true, deleted_at: serverTimestamp() },
    { merge: true }
  );
}

// Admin > Users: an admin restores an account the learner deleted, so they
// can log in again with all their progress. Only these four fields change
// (firestore.rules allows admins nothing else on a profile).
export function restoreAccount(uid, adminUid) {
  return updateDoc(doc(db, "users", uid), {
    is_deleted: false,
    deleted_at: deleteField(),
    restored_at: serverTimestamp(),
    restored_by: adminUid,
  });
}

export function sendFeedback(user, message) {
  return addDoc(collection(db, "feedback"), {
    uid: user.uid,
    email: user.email ?? "",
    message: message.trim(),
    created_at: serverTimestamp(),
  });
}
