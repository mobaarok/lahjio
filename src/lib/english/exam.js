// Spoken English final exams (GUIDELINE.md section 8): one after every level
// and one after the Fast track. Four sections, weighted:
//   listening 30%  hear it, pick what you heard
//   reply     25%  see the Bangla, choose what to say in English
//   build     15%  put the words in order
//   speaking  30%  say 5 sentences aloud (speech check, or self-rated)
// Questions come from every item the learner studied for that exam, picked
// at random, so a retake is not the same test. Pass mark 70%; a retake is
// possible 24 hours after the last try; the best score is kept.
import { shuffled } from "../format";
import { makeEnglishQuestions } from "./quiz";
import { fastDayLessons, savedFastVersion } from "./fast";
import { FAST_TRACK, LEVELS } from "./levels";

export const EXAM_PASS = 70;
export const RETAKE_HOURS = 24;
export const SECTION_WEIGHTS = { listening: 30, reply: 25, build: 15, speaking: 30 };

// examId: a level id ("starter", "a1"...) or "fast_track"
export function examInfo(examId) {
  if (examId === "fast_track") return { id: examId, questions: FAST_TRACK.exam, fastTrack: true };
  const level = LEVELS.find((l) => l.id === examId);
  return level ? { id: examId, questions: level.exam, level } : null;
}

// The lessons an exam covers: a level's published courses, or the Fast track
// days (of the version the learner chose: everyone or student)
export function examLessons(examId, content) {
  if (examId === "fast_track") {
    const byId = Object.fromEntries(content.courses.flatMap((c) => c.lessons.map((l) => [l.id, { ...l, course_id: c.id }])));
    return fastDayLessons(savedFastVersion()).map((id) => byId[id]).filter(Boolean);
  }
  return content.courses.filter((c) => c.level === examId).flatMap((c) => c.lessons);
}

// Whether every unit of the level (or every Fast track day) is published.
// Until then the exam can't open: it would test only part of the level.
export function examComplete(examId, content) {
  if (examId === "fast_track") return examLessons(examId, content).length === FAST_TRACK.days;
  const info = examInfo(examId);
  return content.courses.filter((c) => c.level === examId).length === info.level.units.length;
}

// Splits the number of questions over the sections, speaking always 5
function sectionSizes(total) {
  const speaking = 5;
  const rest = total - speaking;
  const listening = Math.round(rest * 0.4);
  const reply = Math.round(rest * 0.35);
  return { listening, reply, build: rest - listening - reply, speaking };
}

// Builds one exam from the studied items. Call it from an event handler (random).
export function makeExam(items, total) {
  const sizes = sectionSizes(total);
  const pick = (list, n) => shuffled(list).slice(0, n);

  const listening = makeEnglishQuestions(pick(items, sizes.listening), items).map((q) => ({
    ...q,
    kind: "listen",
    field: "english",
  }));
  const replyItems = pick(items.filter((i) => i.type === "phrase"), sizes.reply);
  const reply = makeEnglishQuestions(replyItems, items).map((q) => {
    // same choices, but always "see the Bangla, choose the English"
    const others = shuffled(items.filter((o) => o.id !== q.item.id && o.english !== q.item.english)).slice(0, 3);
    return { item: q.item, kind: "english", field: "english", choices: shuffled([q.item, ...others]) };
  });
  // Word order: phrases of 3 to 8 words
  const buildable = items.filter((i) => {
    const n = i.english.split(/\s+/).length;
    return n >= 3 && n <= 8;
  });
  const build = pick(buildable, sizes.build);
  const speaking = pick(items.filter((i) => i.type === "phrase"), sizes.speaking);
  return { listening, reply, build, speaking };
}

// The total score (0..100) from each section's share right (0..1)
export function totalScore(sectionScores) {
  return Math.round(
    Object.entries(SECTION_WEIGHTS).reduce((sum, [key, weight]) => sum + (sectionScores[key] ?? 0) * weight, 0)
  );
}

// Milliseconds until the next try is allowed (0 = now)
export function retakeWait(result, now) {
  if (!result?.last_taken_at) return 0;
  return Math.max(0, result.last_taken_at + RETAKE_HOURS * 3600 * 1000 - now);
}
