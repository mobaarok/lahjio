// Real conversations: two people talking in a real situation, from beginner
// to advanced. Its own section of the app (/conversations), not a course.
// A summary is in CLAUDE.md, "Conversations".
//
// conversations/{conversationId}
//   title_bn, title_en, scene_bn, scene_en   the situation in one line
//   level            beginner | intermediate | advanced
//   order            sort order inside its level
//   status           draft | published | archived
//   languages        ["bn", "en"], like courses
//   is_free          true for now
//   recommended_course_ids   ["survival-7-days"]: a suggestion, never a lock
//   learner_speaker  "b": the side the learner plays in "Your turn"
//   speakers: [{ id: "a", name_bn, name_en, role_bn, role_en, voice: "male" | "female" }]
//   lines: [{
//     id: "l1",      stable key, never changed
//     speaker: "a",
//     arabic, bn_transliteration, en_transliteration, bangla, english,
//                    the same field names as items, so useLocale()'s
//                    pronunciationOf(), meaningOf() and noteOf() work on lines
//     item_ids: [],  items used in the line ("you know 5 of 8 words", tap to see)
//     audio,         "audio/conv/<conversationId>-l1.mp3" (optional)
//     note_bn, note_en,          optional "Good to know"
//     wrong_bn, wrong_en,        only on the learner's lines: wrong replies,
//                                written as pronunciations, like the right one
//   }]
//
// users/{uid}/conversation_progress/{conversationId}: status ("done"), best_score, last_played_at
import { contentLanguage } from "../i18n/locales";
import { shuffled } from "./format";

export const CONVERSATION_LEVELS = ["beginner", "intermediate", "advanced"];

const CHOICES = 3; // the right reply and two wrong ones

// Published conversations ticked for this interface language's content
export function conversationsForLocale(conversations, locale) {
  const language = contentLanguage(locale);
  return (conversations ?? []).filter((c) => c.languages?.includes(language) ?? true);
}

// The side the learner plays (the customer, the worker...)
export function learnerSpeaker(conversation) {
  return conversation.learner_speaker || conversation.speakers?.[1]?.id || "b";
}

export function speakerOf(conversation, speakerId) {
  return conversation.speakers?.find((s) => s.id === speakerId) ?? { id: speakerId };
}

// "You know 18 of 24 words": the published items the lines use, and how many
// of them this learner knows (an item counts once its box is 1 or higher)
export function wordCounts(conversation, itemById, progress) {
  const ids = new Set((conversation.lines ?? []).flatMap((line) => line.item_ids ?? []));
  const present = [...ids].filter((id) => itemById[id]);
  const known = present.filter((id) => (progress[id]?.box ?? 0) >= 1).length;
  return { known, total: present.length };
}

// The pronunciation of a line in one content language ("bn" or "en")
function pronunciationIn(line, language) {
  return language === "en" ? line.en_transliteration || line.bn_transliteration : line.bn_transliteration;
}

// Turns the learner's lines into "pick the right reply" questions.
// Wrong replies come from the line's own wrong_bn / wrong_en; when a line has
// too few, the other lines of the conversation fill in. Shuffles, so call it
// from an event handler, not while rendering.
// Returns { [lineId]: [{ text, right }] }
export function prepareRolePlay(conversation, language) {
  const lines = conversation.lines ?? [];
  const learner = learnerSpeaker(conversation);
  const allTexts = lines.map((line) => pronunciationIn(line, language)).filter(Boolean);

  const questions = {};
  for (const line of lines) {
    if (line.speaker !== learner) continue;
    const answer = pronunciationIn(line, language);
    if (!answer) continue;

    const own = (line[`wrong_${language}`] ?? []).filter((text) => text && text !== answer);
    const others = shuffled(allTexts.filter((text) => text !== answer && !own.includes(text)));
    const wrong = [...new Set([...own, ...others])].slice(0, CHOICES - 1);

    questions[line.id] = shuffled([{ text: answer, right: true }, ...wrong.map((text) => ({ text, right: false }))]);
  }
  return questions;
}
