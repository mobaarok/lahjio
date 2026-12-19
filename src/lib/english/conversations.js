// Lahjio Spoken English conversations: two people talking in a real
// situation, built from the course items (like the Arabic Conversations,
// lib/conversations.js, which this reuses where it can).
//
// en_conversations/{conversationId}
//   title_bn, title_en, scene_bn, scene_en   the situation in one line
//   level            starter | a1 | a2 | b1 | b2 | c1 (the level ids of levels.js)
//   order            sort order (inside its level)
//   status           draft | published | archived
//   is_free          true for now
//   recommended_course_ids   ["se-a1-1"]: a suggestion, never a lock
//   learner_speaker  "b": the side the learner plays in "Your turn"
//   speakers: [{ id, name_bn, name_en, role_bn, role_en, voice: "male" | "female" }]
//   lines: [{
//     id: "l1",      stable key, never changed
//     speaker: "a",
//     english, bangla, bn_helper   the same field names as en_items
//     item_ids: [],  items used in the line ("you know 5 of 8 words", tap to see)
//     audio,         "audio/en/conv/<conversationId>-l1.mp3" ("" until recorded:
//                    the phone's English voice reads it)
//     note_bn, note_en           optional "Good to know"
//     wrong_en: [],  only on the learner's lines: 2 English replies that don't fit
//   }]
//
// users/{uid}/en_conversation_progress/{conversationId}: status ("done"), best_score, last_played_at
//
// Content: content-packs/english/conversations-*.json, made by
// scripts/content-packs/english/conversations.mjs, imported in Admin > English.
import { shuffled } from "../format";
import { LEVELS } from "./levels";

export { learnerSpeaker, speakerOf, wordCounts } from "../conversations";

const CHOICES = 3; // the right reply and two wrong ones

// The Bangla-letter helper shows in Starter and A1 (GUIDELINE.md section 4:
// Bangla help that fades out); from A2 it is hidden
export function showsHelper(conversation) {
  return conversation.level === "starter" || conversation.level === "a1";
}

// The published conversations grouped by level, in level order:
// [{ level (from levels.js), conversations }]
export function conversationsByLevel(conversations) {
  return LEVELS.map((level) => ({
    level,
    conversations: (conversations ?? [])
      .filter((c) => c.level === level.id)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
  })).filter((group) => group.conversations.length > 0);
}

// The conversation after this one (same level first, then the next level)
export function nextConversation(conversations, conversation) {
  const sorted = conversationsByLevel(conversations).flatMap((group) => group.conversations);
  const index = sorted.findIndex((c) => c.id === conversation.id);
  return index >= 0 ? (sorted[index + 1] ?? null) : null;
}

// Turns the learner's lines into "pick the right reply" questions, in English.
// Wrong replies come from the line's own wrong_en; when a line has too few,
// the other lines of the conversation fill in. Shuffles, so call it from an
// event handler, not while rendering.
// Returns { [lineId]: [{ text, right }] }
export function prepareEnglishRolePlay(conversation, learner) {
  const lines = conversation.lines ?? [];
  const allTexts = lines.map((line) => line.english).filter(Boolean);

  const questions = {};
  for (const line of lines) {
    if (line.speaker !== learner || !line.english) continue;
    const answer = line.english;
    const own = (line.wrong_en ?? []).filter((text) => text && text !== answer);
    const others = shuffled(allTexts.filter((text) => text !== answer && !own.includes(text)));
    const wrong = [...new Set([...own, ...others])].slice(0, CHOICES - 1);
    questions[line.id] = shuffled([{ text: answer, right: true }, ...wrong.map((text) => ({ text, right: false }))]);
  }
  return questions;
}
