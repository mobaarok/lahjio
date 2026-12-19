// Lahjio Spoken English progress, kept apart from the Arabic progress
// (owner's decision, 2026-12-19: separate XP, streak and daily goal):
//   users/{uid}/en_progress/{itemId}          spaced repetition, one per item
//   users/{uid}/en_lesson_progress/{lessonId} course_id, status, best_score
//   users/{uid}/en_stats/summary              xp, streak, daily goal...
//   users/{uid}/en_exam_results/{examId}      final exams (lib/english/exam.js)
// The maths (review boxes, streak, XP) is the same as the Arabic course's,
// so it comes from lib/progress.js.
import { collection, doc, getDoc, getDocs, increment, serverTimestamp, setDoc, Timestamp, writeBatch } from "firebase/firestore";
import { db } from "../../firebase";

export { nextEntry, nextProfile, liveStreak, todayCount, XP_CORRECT, XP_WRONG, XP_LESSON } from "../progress";

const toMillis = (value) => value?.toMillis?.() ?? null;
const statsRef = (uid) => doc(db, "users", uid, "en_stats", "summary");

export async function loadEnglishProgress(uid) {
  const [progress, lessons, stats, exams] = await Promise.all([
    getDocs(collection(db, "users", uid, "en_progress")),
    getDocs(collection(db, "users", uid, "en_lesson_progress")),
    getDoc(statsRef(uid)),
    getDocs(collection(db, "users", uid, "en_exam_results")),
  ]);

  const progressMap = {};
  progress.forEach((d) => {
    const data = d.data();
    progressMap[d.id] = {
      known: data.known === true,
      box: data.box ?? 0,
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

  const examMap = {};
  exams.forEach((d) => {
    const data = d.data();
    examMap[d.id] = {
      best_score: data.best_score ?? 0,
      passed: data.passed === true,
      attempts: data.attempts ?? 0,
      last_taken_at: toMillis(data.last_taken_at),
      passed_at: toMillis(data.passed_at),
    };
  });

  return { progress: progressMap, lessonProgress: lessonMap, examResults: examMap, stats: stats.exists() ? stats.data() : null };
}

// The stats document after a change. XP uses increment() so two open tabs
// can't overwrite each other's points.
function statsWrite(oldStats, newStats, xpGained) {
  return {
    ...newStats,
    xp: increment(xpGained),
    last_active_at: serverTimestamp(),
    ...(oldStats ? {} : { created_at: serverTimestamp() }),
  };
}

export async function saveEnglishAnswer(uid, itemId, entry, oldStats, newStats, xpGained) {
  const batch = writeBatch(db);
  batch.set(
    doc(db, "users", uid, "en_progress", String(itemId)),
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
  batch.set(statsRef(uid), statsWrite(oldStats, newStats, xpGained), { merge: true });
  await batch.commit();
}

// A finished final exam: the best score is kept, attempts counted, and the
// time saved for the 24-hour retake rule
export function saveExamResult(uid, examId, result) {
  return setDoc(
    doc(db, "users", uid, "en_exam_results", examId),
    {
      best_score: result.best_score,
      section_scores: result.section_scores,
      self_rated: result.self_rated,
      passed: result.passed,
      attempts: increment(1),
      last_taken_at: serverTimestamp(),
      ...(result.newlyPassed ? { passed_at: serverTimestamp() } : {}),
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveEnglishLesson(uid, courseId, lessonId, bestScore, oldStats, newStats, xpGained) {
  const batch = writeBatch(db);
  batch.set(
    doc(db, "users", uid, "en_lesson_progress", lessonId),
    {
      course_id: courseId,
      status: "completed",
      best_score: bestScore,
      completed_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    },
    { merge: true }
  );
  batch.set(statsRef(uid), statsWrite(oldStats, newStats, xpGained), { merge: true });
  await batch.commit();
}
