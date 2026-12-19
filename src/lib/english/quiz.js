// Spoken English quiz questions, three kinds (active recall: the learner
// answers from memory instead of re-reading):
//   "meaning": see and hear the English, pick the Bangla meaning
//   "english": see the Bangla, pick the right English
//   "listen":  only hear it, pick the English you heard
// Wrong answers come from the same lesson first (similar, so it really tests),
// then from the rest of the course. Call it from an event handler, not while
// rendering: it uses Math.random().
import { shuffled } from "../format";

const KINDS = ["meaning", "english", "listen"];

// items: the lesson's items; pool: more items to take wrong answers from
export function makeEnglishQuestions(items, pool) {
  // Mix the kinds over the lesson (interleaving), starting with the easiest
  return shuffled(items).map((item, i) => {
    const kind = KINDS[i % KINDS.length];
    const field = kind === "meaning" ? "bangla" : "english";
    const others = [...shuffled(items), ...shuffled(pool)].filter(
      (other) => other.id !== item.id && other[field] !== item[field]
    );
    const seen = new Set([item[field]]);
    const wrong = [];
    for (const other of others) {
      if (wrong.length === 3) break;
      if (seen.has(other[field])) continue;
      seen.add(other[field]);
      wrong.push(other);
    }
    return { item, kind, field, choices: shuffled([item, ...wrong]) };
  });
}
