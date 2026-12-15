// Account actions: deleting the account and sending feedback
import { collection, deleteField, doc, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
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

// Sends a feedback message. firestore.rules allows one a minute per learner:
// the message and feedback_limits/{uid} (time sent, message id) are written
// together in one batch, and the rules check the two match.
export async function sendFeedback(user, message) {
  const feedbackRef = doc(collection(db, "feedback"));
  const batch = writeBatch(db);
  batch.set(feedbackRef, {
    uid: user.uid,
    email: user.email ?? "",
    message: message.trim(),
    created_at: serverTimestamp(),
  });
  batch.set(doc(db, "feedback_limits", user.uid), {
    last_sent_at: serverTimestamp(),
    last_feedback_id: feedbackRef.id,
  });
  try {
    await batch.commit();
  } catch (err) {
    // The only rule a normal message can break is the one-a-minute limit
    if (err.code === "permission-denied") err.code = "feedback/too-soon";
    throw err;
  }
}
