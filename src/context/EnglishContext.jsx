import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { EnglishContext } from "../hooks/useEnglish";
import { loadEnglishContent } from "../lib/english/content";
import {
  loadEnglishProgress,
  nextEntry,
  nextProfile,
  saveEnglishAnswer,
  saveEnglishLesson,
  XP_CORRECT,
  XP_LESSON,
  XP_WRONG,
} from "../lib/english/progress";

const emptyProgress = { progress: {}, lessonProgress: {}, stats: null };

// Shared by every visit to the Spoken English pages, so content loads once
let contentPromise = null;

// Loads the Spoken English content (for everyone) and the learner's English
// progress (when logged in), only when a Spoken English page is opened, so
// Arabic learners download nothing extra. Changes show at once and are
// saved to Firestore in the background, like ProgressContext.
// Used as a layout route in App.jsx: the English pages render in <Outlet />.
export function EnglishProvider() {
  const { user } = useAuth();
  const [content, setContent] = useState({ content: null, loading: true, error: "" });
  const [data, setData] = useState({ uid: null, ...emptyProgress });
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let ignore = false;
    contentPromise ??= loadEnglishContent();
    contentPromise
      .then((loaded) => {
        if (!ignore) setContent({ content: loaded, loading: false, error: "" });
      })
      .catch(() => {
        contentPromise = null; // try again next time
        if (!ignore) setContent({ content: null, loading: false, error: "error.contentLoad" });
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    loadEnglishProgress(user.uid)
      .then((loaded) => {
        if (!ignore) setData({ uid: user.uid, ...loaded });
      })
      .catch(() => {
        if (ignore) return;
        setData({ uid: user.uid, ...emptyProgress });
        setSaveError("error.progressLoad");
      });
    return () => {
      ignore = true;
    };
  }, [user]);

  // Only use progress that belongs to the user logged in now
  const ready = Boolean(user) && data.uid === user.uid;
  const current = ready ? data : emptyProgress;

  async function recordAnswer(itemId, correct) {
    if (!ready) return;
    const now = Date.now();
    const entry = nextEntry(data.progress[itemId], correct, now);
    const xpGained = correct ? XP_CORRECT : XP_WRONG;
    const newStats = nextProfile(data.stats, { answers: 1, xp: xpGained }, now);
    setData((prev) => ({
      ...prev,
      progress: { ...prev.progress, [itemId]: entry },
      stats: { ...prev.stats, ...newStats },
    }));
    try {
      await saveEnglishAnswer(user.uid, itemId, entry, data.stats, newStats, xpGained);
    } catch {
      setSaveError("error.progressSave");
    }
  }

  async function completeLesson(courseId, lessonId, score) {
    if (!ready) return;
    const bestScore = Math.max(data.lessonProgress[lessonId]?.best_score ?? 0, score);
    const newStats = nextProfile(data.stats, { xp: XP_LESSON }, Date.now());
    setData((prev) => ({
      ...prev,
      lessonProgress: { ...prev.lessonProgress, [lessonId]: { course_id: courseId, status: "completed", best_score: bestScore } },
      stats: { ...prev.stats, ...newStats },
    }));
    try {
      await saveEnglishLesson(user.uid, courseId, lessonId, bestScore, data.stats, newStats, XP_LESSON);
    } catch {
      setSaveError("error.lessonSave");
    }
  }

  const value = {
    ...content,
    progressLoading: Boolean(user) && !ready,
    saveError,
    clearSaveError: () => setSaveError(""),
    ...current,
    recordAnswer,
    completeLesson,
  };

  return (
    <EnglishContext.Provider value={value}>
      <Outlet />
    </EnglishContext.Provider>
  );
}
