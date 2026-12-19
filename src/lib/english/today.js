// The "Today" plan on the Spoken English home page (GUIDELINE.md: small
// daily doses). One hour a day = a lesson, a review of items that are due
// (spaced repetition), and a few minutes of speaking. Conversations join the
// plan once English conversations exist.
// What's done today is kept on the phone (one small note per day), because
// it only needs to tick the boxes on this device.
import { dayKey } from "../format";
import { isDue } from "../progress";
import { fastDayLessons, savedFastVersion } from "./fast";

const STORAGE_KEY = "lahjio-en-today";
export const TODAY_TASKS = ["lesson", "review", "speak"];
export const REVIEW_SIZE = 10; // items per review session
export const SPEAK_SIZE = 5; // sentences per speaking session

// { lesson: true, ... } for today (empty on a new day)
export function readToday(now) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved?.day === dayKey(new Date(now)) ? saved.done : {};
  } catch {
    return {};
  }
}

// Ticks a task for today. Call it from an event handler (it uses the clock).
export function markToday(task) {
  const now = Date.now();
  const done = { ...readToday(now), [task]: true };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ day: dayKey(new Date(now)), done }));
  } catch {
    // not saved: the tick shows again tomorrow anyway
  }
}

// The next lesson to take: the next Fast track day if the learner started the
// Fast track and hasn't finished it, else the first unfinished lesson in
// course order (Starter, A1, A2...). Returns { course, lesson, fast } or null.
export function nextLessonToday(content, lessonProgress) {
  const isDone = (id) => lessonProgress[id]?.status === "completed";
  const lessonById = {};
  content.courses.forEach((course) => course.lessons.forEach((lesson) => (lessonById[lesson.id] = { course, lesson })));

  const days = fastDayLessons(savedFastVersion());
  const started = days.some(isDone);
  const nextDay = days.find((id) => !isDone(id));
  if (started && nextDay && lessonById[nextDay]) return { ...lessonById[nextDay], fast: true };

  for (const course of content.courses) {
    if (course.level === "fast") continue; // the student unit belongs to the Fast track
    const lesson = course.lessons.find((l) => !isDone(l.id));
    if (lesson) return { course, lesson, fast: false };
  }
  return null;
}

// Items due for review now (learned before, review date passed), oldest first
export function dueItems(content, progress, now) {
  const byId = Object.fromEntries(content.items.map((i) => [i.id, i]));
  return Object.entries(progress)
    .filter(([id, entry]) => byId[id] && isDue(entry, now))
    .sort((a, b) => (a[1].next_review_at ?? 0) - (b[1].next_review_at ?? 0))
    .map(([id]) => byId[id]);
}

// Phrases the learner has met, for the speaking session (the hardest first)
export function speakItems(content, progress) {
  const byId = Object.fromEntries(content.items.map((i) => [i.id, i]));
  return Object.entries(progress)
    .filter(([id]) => byId[id]?.type === "phrase")
    .sort((a, b) => (a[1].box ?? 0) - (b[1].box ?? 0))
    .map(([id]) => byId[id]);
}
