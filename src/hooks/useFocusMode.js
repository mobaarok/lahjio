import { useEffect, useSyncExternalStore } from "react";
import { useMatch } from "react-router-dom";

// "Focus mode": screens where the learner should only see what they are
// learning, with no top bar, phone tab bar or footer around it (asked by the
// owner, 2026-12-15: on phones the page kept moving up and down while learning).
// Layout hides the menus, and DarkStage / ResultScreen fill the whole screen.
//
// It is on:
// - on the lesson page (learn cards, quiz, reply and results), by its address
// - on a conversation (its three steps and results), by its address
// - on a Spoken English lesson, by its address
// - while a page says so with useFocusSession(true): a Quiz or Practice
//   session and its results (their start screens keep the menus)

// A tiny shared on/off switch that pages turn on and Layout reads.
// (A plain variable plus a list of listeners, so React re-draws when it changes.)
let sessionOn = false;
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setSession(value) {
  sessionOn = value;
  listeners.forEach((listener) => listener());
}

// Pages call this: while active is true, the menus are hidden
export function useFocusSession(active) {
  useEffect(() => {
    if (!active) return;
    setSession(true);
    window.scrollTo(0, 0); // start the session at the top of the screen
    return () => setSession(false);
  }, [active]);
}

// True when the menus should be hidden
export function useFocusMode() {
  const onLessonPage = Boolean(useMatch("/courses/:courseId/lessons/:lessonId"));
  const onConversation = Boolean(useMatch("/conversations/:conversationId"));
  const onEnglishLesson = Boolean(useMatch("/english/courses/:courseId/lessons/:lessonId"));
  const inSession = useSyncExternalStore(subscribe, () => sessionOn);
  return onLessonPage || onConversation || onEnglishLesson || inSession;
}
