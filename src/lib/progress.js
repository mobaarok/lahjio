// Learner progress: spaced repetition, XP, streaks and the daily goal
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getDocsFromCache,
  increment,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";
import { dayKey } from "./format";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

// Days until the next review for each box. A correct answer on a due word
// moves it up one box; a wrong answer sends it back to box 0 (see nextEntry).
const REVIEW_DAYS = [0, 1, 3, 7, 14, 30];

export const XP_CORRECT = 10;
export const XP_WRONG = 2;
export const XP_LESSON = 50;
export const XP_CONVERSATION = 30; // for finishing a conversation's role-play
export const DEFAULT_DAILY_GOAL = 20; // answers per day

const toMillis = (value) => value?.toMillis?.() ?? null;

// ---------- Loading progress with few Firestore reads ----------
// Reading a whole progress collection costs one read per document: a learner
// who has practised 500 words cost 500 reads on every app open. Firestore
// already keeps a copy on the phone (firebase.js), so after one full read we
// take the documents from that copy (free) and ask the server only for those
// whose updated_at is newer than the newest one we have seen. Every save in
// this file sets updated_at.
//
// A full read still happens on a new device, when the phone's copy looks
// incomplete, and once every FULL_READ_DAYS, to pick up documents saved
// without updated_at (older entries, or another app).
const FULL_READ_DAYS = 1;
const SYNC_MARGIN = 10 * MINUTE; // re-read a little before the newest, to be safe
const SYNC_KEY = "lahjio.progressSync.v1.";

function readSyncState(uid) {
  try {
    return JSON.parse(localStorage.getItem(SYNC_KEY + uid)) ?? {};
  } catch {
    return {};
  }
}

function saveSyncState(uid, state) {
  try {
    localStorage.setItem(SYNC_KEY + uid, JSON.stringify(state));
  } catch {
    // no storage (private mode): the next open does a full read
  }
}

// The newest updated_at among these documents, in milliseconds (0 if none)
function newestUpdate(docs, start = 0) {
  return docs.reduce((newest, d) => Math.max(newest, toMillis(d.data().updated_at) ?? 0), start);
}

// All documents of users/{uid}/{name}, reading only what changed when it can.
// syncState is updated in place; the caller saves it.
async function loadCollection(uid, name, syncState) {
  const ref = collection(db, "users", uid, name);
  const last = syncState[name];
  const now = Date.now();

  if (last && now - last.full_at < FULL_READ_DAYS * DAY) {
    try {
      const cached = await getDocsFromCache(ref);
      // Fewer documents than last time means the phone's copy was cleared
      if (cached.size >= last.count) {
        const since = Timestamp.fromMillis(Math.max(0, last.newest - SYNC_MARGIN));
        const changed = await getDocs(query(ref, where("updated_at", ">", since)));
        const byId = new Map(cached.docs.map((d) => [d.id, d]));
        changed.forEach((d) => byId.set(d.id, d));
        syncState[name] = { ...last, count: byId.size, newest: newestUpdate(changed.docs, last.newest) };
        return [...byId.values()];
      }
    } catch {
      // fall back to a full read below
    }
  }

  const snapshot = await getDocs(ref);
  syncState[name] = { full_at: now, count: snapshot.size, newest: newestUpdate(snapshot.docs) };
  return snapshot.docs;
}

// Finished conversations. If the security rules for them aren't published
// yet, Firestore refuses: then nothing is finished yet, and the rest of the
// learner's progress still loads.
async function loadConversationProgress(uid, syncState) {
  const map = {};
  try {
    const docs = await loadCollection(uid, "conversation_progress", syncState);
    docs.forEach((d) => {
      map[d.id] = { status: d.data().status, best_score: d.data().best_score ?? 0 };
    });
  } catch {
    // keep the empty map
  }
  return map;
}

export async function loadProgress(uid) {
  const syncState = readSyncState(uid);
  const [progress, lessons, profile, conversations] = await Promise.all([
    loadCollection(uid, "progress", syncState),
    loadCollection(uid, "lesson_progress", syncState),
    getDoc(doc(db, "users", uid)),
    loadConversationProgress(uid, syncState),
  ]);
  saveSyncState(uid, syncState);

  const progressMap = {};
  progress.forEach((d) => {
    const data = d.data();
    progressMap[d.id] = {
      known: data.known === true,
      box: data.box ?? (data.known ? 1 : 0), // older entries have no box
      times_correct: data.times_correct ?? 0,
      times_wrong: data.times_wrong ?? 0,
      next_review_at: toMillis(data.next_review_at),
    };
  });

  const lessonMap = {};
  lessons.forEach((d) => {
    const data = d.data();
    lessonMap[d.id] = { course_id: data.course_id, status: data.status, best_score: data.best_score ?? 0 };
  });

  return {
    progress: progressMap,
    lessonProgress: lessonMap,
    conversationProgress: conversations,
    profile: profile.exists() ? profile.data() : null,
  };
}

export function isDue(entry, now) {
  return Boolean(entry) && (entry.next_review_at ?? 0) <= now;
}

// The progress entry after one answer.
// - Wrong: back to box 0, and it comes back after 10 minutes.
// - Right when the item is due (or new): up one box, next review after that box's days.
// - Right before it is due: the box and the review date stay the same, only
//   the count goes up. Otherwise a few quizzes in one afternoon could push a
//   word to the 30-day box without any spacing.
export function nextEntry(entry, correct, now) {
  const box = entry?.box ?? 0;
  const due = !entry || (entry.next_review_at ?? 0) <= now;
  const counts = {
    known: correct,
    times_correct: (entry?.times_correct ?? 0) + (correct ? 1 : 0),
    times_wrong: (entry?.times_wrong ?? 0) + (correct ? 0 : 1),
  };

  if (!correct) return { ...counts, box: 0, next_review_at: now + 10 * MINUTE };
  if (!due) return { ...counts, box, next_review_at: entry.next_review_at };

  const newBox = Math.min(box + 1, REVIEW_DAYS.length - 1);
  return { ...counts, box: newBox, next_review_at: now + REVIEW_DAYS[newBox] * DAY };
}

// Streak grows when you learn on consecutive days, and resets after a missed day
export function nextProfile(profile, { answers = 0, xp = 0 }, now) {
  const today = dayKey(new Date(now));
  const yesterday = dayKey(new Date(now - DAY));
  const last = profile?.last_active_date;
  const streak =
    last === today
      ? profile.current_streak ?? 1
      : last === yesterday
        ? (profile.current_streak ?? 0) + 1
        : 1;

  return {
    current_streak: streak,
    longest_streak: Math.max(profile?.longest_streak ?? 0, streak),
    last_active_date: today,
    today_key: today,
    today_count: (profile?.today_key === today ? profile.today_count ?? 0 : 0) + answers,
    xp: (profile?.xp ?? 0) + xp,
    daily_goal: profile?.daily_goal ?? DEFAULT_DAILY_GOAL,
  };
}

// Answers done today, which resets to 0 on a new day
export function todayCount(profile, now) {
  return profile?.today_key === dayKey(new Date(now)) ? profile.today_count ?? 0 : 0;
}

// Streak to show: a streak is lost once a whole day is missed
export function liveStreak(profile, now) {
  const last = profile?.last_active_date;
  if (last === dayKey(new Date(now)) || last === dayKey(new Date(now - DAY))) {
    return profile.current_streak ?? 0;
  }
  return 0;
}

// Fields saved on users/{uid}. XP uses increment() so two open tabs can't
// overwrite each other's points.
function profileWrite(oldProfile, newProfile, xpGained) {
  return {
    ...newProfile,
    xp: increment(xpGained),
    last_active_at: serverTimestamp(),
    ...(oldProfile ? {} : { created_at: serverTimestamp() }),
  };
}

export async function saveAnswer(uid, itemId, entry, oldProfile, newProfile, xpGained) {
  // A batch saves both documents together, or neither
  const batch = writeBatch(db);
  batch.set(
    doc(db, "users", uid, "progress", String(itemId)),
    {
      known: entry.known,
      box: entry.box,
      times_correct: entry.times_correct,
      times_wrong: entry.times_wrong,
      next_review_at: Timestamp.fromMillis(entry.next_review_at),
      last_seen_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );
  batch.set(doc(db, "users", uid), profileWrite(oldProfile, newProfile, xpGained), { merge: true });
  await batch.commit();
}

export async function saveLessonResult(uid, courseId, lessonId, bestScore, oldProfile, newProfile, xpGained) {
  const batch = writeBatch(db);
  batch.set(
    doc(db, "users", uid, "lesson_progress", lessonId),
    {
      course_id: courseId,
      status: "completed",
      best_score: bestScore,
      completed_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );
  batch.set(doc(db, "users", uid), profileWrite(oldProfile, newProfile, xpGained), { merge: true });
  await batch.commit();
}

// users/{uid}/conversation_progress/{conversationId}, saved with the profile
export async function saveConversationResult(uid, conversationId, bestScore, oldProfile, newProfile, xpGained) {
  const batch = writeBatch(db);
  batch.set(
    doc(db, "users", uid, "conversation_progress", conversationId),
    {
      status: "done",
      best_score: bestScore,
      last_played_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );
  batch.set(doc(db, "users", uid), profileWrite(oldProfile, newProfile, xpGained), { merge: true });
  await batch.commit();
}

export function saveDailyGoal(uid, goal) {
  return setDoc(doc(db, "users", uid), { daily_goal: goal }, { merge: true });
}
