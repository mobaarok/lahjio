# Lahjio learning-science audit

Date: 2026-12-15. Branch `version2`. This was read-only: no code, content or Firestore data was changed.
What I read: `src/lib/progress.js`, `quiz.js`, `reply.js`, `speak.js`, `courses.js`; `src/pages/Lesson.jsx`, `Practice.jsx`, `Quiz.jsx`, `Conversation.jsx`; `src/components/QuizRunner.jsx`, `Flashcard.jsx`, `ReplyBuilder.jsx`. I also ran scripts over all 66 files in `content-packs/` (2,789 unique items and 295 lessons, including the 2026-12-13 lessons that aren't published yet). Numbers below come from those scripts.

This is separate from `audit.md`, which is the QA and security audit.

**Status (2026-12-15):** B1, B2, B3, B4 and B7 are built (local, not yet deployed). B3 was done by quizzing every lesson item, not by writing box-0 entries, because "no `known`" counts as a hard word in Dashboard, Words and Practice.

---

## 1. Spaced retrieval: score 3/5

**What works**
- There is a real Leitner scheduler. `src/lib/progress.js:21` uses `REVIEW_DAYS = [0, 1, 3, 7, 14, 30]`. A right answer moves the item up one box. A wrong answer sends it to box 0, and it comes back in 10 minutes (`nextEntry`, lines 86-96).
- Every answer from lessons, the quiz and flashcards goes through `recordAnswer` (`src/context/ProgressContext.jsx:51`). The dashboard shows how many items are due (`Dashboard.jsx:40`). Practice has a "due" mode that shows the oldest due items first (`Practice.jsx` `itemsForMode`).

**Problems**
1. **Boxes climb in a single day.** `nextEntry` promotes on every right answer, even when the item isn't due yet. A learner who takes the free Quiz (`Quiz.jsx:40`, random items) a few times in one afternoon can push an item from box 0 to box 5 (30 days) without ever spacing it. This undoes spacing.
2. **The lesson quiz is massed practice, and it counts as a review.** The quiz starts right after the learner has seen all the cards (`Lesson.jsx:85`). Each item was on screen seconds earlier, so a right answer there mostly shows short-term memory. It still moves the item to box 1 and sets `known: true`.
3. **Some lesson items never enter the review system.** `makeQuestions(items, …, Math.min(items.length, 10))` quizzes at most 10 items. 63 of the 295 lessons have more than 10 items, so 187 items are never quizzed in their lesson. They get no `progress` doc and only come up again in Practice > "New".
4. **Almost every check is recognition, not recall.**
   - Quiz: all three question types are 4-option multiple choice (`quiz.js:7`).
   - Flashcards: the front shows the Arabic and the pronunciation, and the learner judges themself after flipping (`Practice.jsx` `mark()`).
   - Nothing asks the learner to say or build the Arabic from Bangla without seeing it, except the hand-written "Build your reply" tiles, and only some lessons have those.
5. **A wrong answer isn't tried again in the same session.** It is due again in 10 minutes, but only if the learner opens Practice > Due. A lapse also drops the item all the way to box 0, even from box 5.
6. **Distractors are easy to rule out.** Wrong options come from the whole item pool (`quiz.js:16`), so they are usually from another topic. Learners can guess by topic.

**Fixes:** see B1-B4 and the scheduler in section C.

## 2. Four strands balance (Nation): score 2/5

I estimated the share of time from the screens a learner goes through on the main path: a lesson (learn cards, then the quiz, then sometimes reply tiles), a Practice session, and now and then a conversation.

| Strand | Estimated share | Where it happens |
|---|---|---|
| (a) Meaning-focused listening input | **~10%** | Conversations "Listen / Play all" (10 beginner dialogues). Card audio is heard with the text on screen, so it counts as (c). |
| (b) Meaning-focused output (speaking) | **~3%** | No spoken output anywhere. Reply tiles and the conversation "Your turn" choices are tapping, not speaking. |
| (c) Language-focused learning | **~85%** | Learn cards, notes, MC quiz, flashcards |
| (d) Fluency development | **~2%** | No timed or speed drills, and no re-reading or re-listening of easy material |

**(a), (b) and (d) are all under 15%.** For workers who need to *say* "I am sick, I need a day off" to a supervisor, the missing speaking strand matters most.

**Fixes**
- (a) Add "listen-only" review that plays the audio with no text, and add more conversations. The 10 beginner dialogues are a good model.
- (b) Add "say it, then check": record with `MediaRecorder` and play back next to the model (B6). Add a spoken role-play mode in Conversations where the learner *says* their line aloud before the choices appear.
- (d) Add a "Speed round" with only box-3-and-up items, a 5-second timer per card, audio only, at least 20 cards, and a target like "beat yesterday's time" (B11).

## 3. Listening and pronunciation: score 2/5

**What works**
- Each item's file has two voices: a male take (Abdulrahman) and a female take (Heba Mansuri), joined (`AUDIO.md`). Survival day 1 uses real human recordings. Conversation lines use one voice per speaker (Sultan and Abdulrahman).
- Audio plays automatically on cards, and there is a 0.7× slow button (`SlowAudioButton`).
- Per `AUDIO.md`, every published course now has audio. The 32 unpublished lessons from 2026-12-13 don't. Items without a file fall back to the phone's `ar-SA` voice (`speak.js:46`). That is usually an MSA-trained voice, so learners will hear non-Saudi pronunciation (for example ق said as *q*).

**Problems**
1. **The "listen" question isn't a listening question.** In `QuizRunner.jsx`, the `listen` type uses the same branch as `ar-bn` (lines ~104-118), so it shows the pronunciation in big letters and the Arabic. Learners read the answer instead of listening for it. Of the three question types, two now test reading.
2. **No minimal-pair drills** for ع/ا, ح/ه, خ, ق(g)/ك, غ, ص/س, ط/ت, ض/د. None are in the content and there's no UI for them.
3. **No way to speak and compare** with the model.
4. **The Bangla transliteration merges the hard sounds.** Some examples:
   - ح and ه are both হ: রিহলা for رحلة, যাহাব for ذهاب.
   - ع is often silent or only shown with an apostrophe: আওদা for عودة, ইদফা for ادفع, সি'র for سعر.
   - ص/س and ط/ত use the same Bangla letters.

   Most learners will read only the Bangla line, so they never find out these sounds differ.
5. All items use the same two voices at the same speed. Learners never hear the fast speech of a supervisor, a Riyadh shopkeeper or a Yemeni grocer.

**Fixes:** B1, B6, B9 and B10.

## 4. Dialect and content quality: score 3/5

**What works**
- There is a written dialect rule (`docs/claude-memory/white-dialect-content-rule.md`): Saudi "white dialect", the Riyadh form when there's a tie, and regional words in the note.
- ق is written as *g* consistently: 384 of 391 items with ق. The 7 exceptions are all fair: formal or MSA words such as قوى (Qiwa), مسجد قباء, the letter name, and مغلق read off a sign.
- MSA markers such as سوف, لماذا and ماذا appear in 0 items. Everyday forms are used: أبغى (54 items), وين (40), الحين, زين, مو, ليش.
- Transliteration is almost always consistent. Only 2 Arabic strings have two romanisations, and both are deliberate (اتصل علي "call me" vs "he called me"; أصلي "original" vs "I pray").
- The ordering is useful: Survival 7 days, then Work and Daily life, then job packs (`src/lib/path.js`).

**Problems that need a decision or a native speaker**

| # | Issue | Evidence |
|---|---|---|
| 1 | "What" is taught two ways. وش (Najdi) is in 16 items, including **Survival day 1** (`s7-d1-11`, `s7-d1-15`), but the white-dialect rule picks إيش (25 items: `fs-l1-05`, `hd-l4-01` …). A beginner learns وش اسمك on day 1 and إيش اسم مدينتك later, with no note linking them. | packs |
| 2 | كيف حالك (`s7-d1-10`) is pan-Arab and close to MSA. A native speaker should confirm it's the best greeting to teach first, and whether شلونك or كيفك should be in the note. | survival |
| 3 | Some phrases might be MSA or written forms: حجز طيران, رحلة مباشرة, ذهاب وعودة (airport pack), رمز التحقق (OTP). They may be correct as signage words, but a native speaker should mark which ones Saudis actually *say*. | airport-travel, iqama-offices |
| 4 | Gender. Most phrases use the masculine "you" (حالك, اسمك, أبشر). That suits male workers, but domestic workers (many women) need the feminine forms too. The `man-woman-group` course covers this, but only late on the path. | survival |
| 5 | 2,189 of 2,789 items (78%) have no `note_bn`, including politeness-sensitive ones such as معليش and أبشر in different contexts. | packs |
| 6 | No native-speaker review has happened yet (known gap in CLAUDE.md). | |

**Priority list.** Usefulness ordering already exists through the path, but there is no small **core set** that every learner masters before branching out. Here is a proposed "Core 100", to be built mostly from existing items and checked by a native speaker. I list them in English so each can be matched to an item id, not with new Arabic.

1. **Social basics:** hello; reply to hello; good morning; how are you; fine, thank God; thank you; God give you strength (to a worker); reply to that; sorry; no problem
2. **Understanding:** I don't understand; say it again please; slowly please; what does … mean; how do I say … in Arabic; I speak a little Arabic; I don't speak Arabic well; write it for me; yes / OK / right away (abshir); I don't know
3. **Me and my papers:** my name is …; I'm from Bangladesh / India; I work as …; my sponsor / company is …; this is my iqama; my phone number is …; I live in …; I've been here … years; my boss's name is …; I'm new here
4. **Work instructions:** what should I do now?; finished / done; I'll do it now; where do I put this?; show me how; is this right?; I need more time; I'm going on a break; where is the supervisor?; come here
5. **Problems at work:** I'm sick; I need a day off; I'm late because …; the machine is broken; I got hurt; call an ambulance; that's not my job (politely); I haven't been paid; when is the salary?; I want to talk to the manager
6. **Numbers and money:** 1-10, 20, 100, 1,000; how much?; too expensive, lower the price; do you have change?; cash or card?; receipt please; what time is it?; today / tomorrow / yesterday; morning / evening shift; days of the week
7. **Getting around:** where is …?; right / left / straight; stop here; how much to …?; take me to …; near / far; the location on WhatsApp; I'm outside; wait a minute; I'm lost
8. **Shop and food:** I want …; do you have …?; give me …; one / two of this; water; bread / rice / chicken; no spice / spicy; take away; bill please; this is fine
9. **Health and safety:** I have a fever / pain here; where is the pharmacy / hospital?; I need a doctor; medicine; allergy; dangerous!; careful!; fire; police; help!
10. **Respect and Islam:** in shā' allāh; mā shā' allāh; al-ḥamdu lillāh; God reward you; Ramadan Kareem / Eid Mubarak; condolence formula; prayer time; excuse me (entering); please, go ahead; goodbye

## 5. Multimedia and cognitive load: score 3/5

**What works**
- One item per screen on the learn stage (`Lesson.jsx` learn stage) and on flashcards. Big touch targets, and "focus mode" hides the menus.
- The learner's own language is used. Bangla meanings, Bangla pronunciation and the Bangla "Good to know" note are all shown, and the interface is in Bangla by default.
- The pronunciation is shown big and the Arabic small (`Lesson.jsx` ~line 170), which suits learners who can't read Arabic. The Read Arabic course swaps them. This choice is sensible for low-literacy learners.
- Audio comes with the text, and there are no decorative images.

**Problems**
1. **Too many new items per lesson.** Lessons have a median of 9 items, but 28 lessons have more than 12. Survival day 1 has 19 and day 2 has 18. That's the very first lesson. The learner reads 19 cards in a row, then a quiz on only 10 of them.
2. Each card shows 4 to 5 text elements at once: type chip, pronunciation, Arabic, meaning, note, plus 2 audio buttons and nav. With little Bangla literacy, the pronunciation and the meaning are enough. The Arabic script could be optional for non-reading courses (a setting: "Show Arabic letters").
3. **Hindi and Urdu learners (Indian and Pakistani workers) get English meanings and English transliteration** (`locales.js`, `content: "en"`). For many of them, English is a third language. This is a big gap for half the target audience.
4. There are no images. For concrete nouns (tools, food, body parts, signs), a simple picture would help low-literacy learners more than text (dual coding).

**Fixes:** B5, B12, B14.

## 6. Progression and motivation: score 3/5

**What works**
- There's a learning path with 6 numbered steps and "You are here" (`path.js`), and lessons unlock in order (`courses.js:16`).
- Streak, XP, daily goal (20 answers by default), and instant right/wrong feedback that shows the right answer and plays it (`QuizRunner.jsx` feedback bar).
- The result screen lists mistakes, and Progress shows hardest words and mastery.

**Problems**
1. **No CEFR-style levels.** 62 of 63 packs say `"level": "beginner"`. Path steps are only "beginner" or "intermediate", and items in the packs carry no level.
2. **A lesson counts as done whatever the score** (`completeLesson` with any score, `courses.js` unlock). A learner can tap through at 0% and unlock the next lesson.
3. **No can-do goals.** Lessons have titles ("Day 2: Yes, no and thank you") but no "After this lesson I can …" statement, and no self-check at the end.
4. XP is given for wrong answers too (`XP_WRONG = 2`). That's fine for keeping learners going, but the result screen doesn't show what the learner *can now do*.

**Fixes:** B7, B12, B13.

---

## A. Scorecard

| Principle | Score | Top issue |
|---|---|---|
| 1. Spaced retrieval | 3 | Right answers move items up even when they aren't due, so one afternoon of quizzes can reach 30-day intervals; checks are recognition only |
| 2. Four strands | 2 | No spoken output and no fluency work (~85% is form-focused) |
| 3. Listening and pronunciation | 2 | The "listen" question shows the answer's pronunciation; no minimal pairs; no record-and-compare |
| 4. Dialect and content | 3 | Good white-dialect rule, but وش and إيش are mixed from day 1 and no native speaker has reviewed it |
| 5. Cognitive load and media | 3 | Up to 19 new items per lesson; Hindi and Urdu learners get English, not their own language |
| 6. Progression and motivation | 3 | No A1/A2 levels or can-do goals; 0% still passes a lesson |

## B. Prioritised fix list

Effort: S = under half a day, M = 1-3 days, L = a week or more. They're ordered by impact divided by effort.

| # | Fix | Impact | Effort | Where |
|---|---|---|---|---|
| B1 | **Make "listen" questions audio-only.** In the `listen` branch, show only the big play button, with no pronunciation and no Arabic. Show the text in the feedback bar after the learner answers. | High | S | `QuizRunner.jsx` question card: add `question.type === "listen"` before the `arabicFirst` check |
| B2 | **No promotion before an item is due.** In `nextEntry`, if `entry.next_review_at > now` and the answer is right, keep the box and only update the counts. See section C. | High | S | `progress.js:86` |
| B3 | **Every lesson item enters the review system.** Quiz all items (split long lessons into two quizzes), or after the quiz write box-0 entries for items that weren't asked. | High | S | `Lesson.jsx:85` |
| B4 | **Retry missed items in the same session.** Put each wrong item back 3 to 4 questions later (once). A lesson ends with every item answered right at least once. | High | S-M | `QuizRunner.jsx` `next()`; Practice `mark()` |
| B5 | **Smaller chunks.** Learn 5 to 6 cards, then a mini-check, then the next chunk. Or split lessons with more than 10 items into parts a and b. Start with Survival days 1, 2, 5, 6 and 7. | High | M | `Lesson.jsx` stages, or content packs |
| B6 | **Say it and compare.** A mic button on learn cards and flashcards: record with `MediaRecorder`, then play "you, then the model" in a row. Stays on the phone, so no upload or Storage is needed. | High | M | new `RecordCompare.jsx` |
| B7 | **Pass mark.** A lesson only counts as completed at 70% or more (or after redoing the mistakes). Otherwise "Try the mistakes again". | Med | S | `Lesson.jsx finishQuiz`, `completeLesson` |
| B8 | **Recall-direction flashcards.** Practice mode "Say it": the front shows the Bangla meaning only. The learner says it aloud, then flips to hear the model, then rates it. Store the result separately (section C). | High | M | `Practice.jsx`, `Flashcard.jsx` |
| B9 | **Minimal-pair drills.** New question type `pair`: hear one word, choose between two items that differ in one sound (حال/هال, عمل/أمل, قلب/كلب, صيف/سيف, طين/تين, ضرب/درب). Needs a small content pack of about 40 pairs with audio. | Med | M | `quiz.js`, new pack |
| B10 | **Bangla transliteration key.** Pick one marking for the 8 hard sounds (for example a dot or underline for ح ص ط ض, and ʿ for ع) and add a one-screen "Sounds Bangla doesn't have" guide with audio. Then apply it to `bn_transliteration`. A field-meaning change: check with the Android app first. | High | M-L | content packs, `meta` |
| B11 | **Speed round (fluency).** Box 3 and up only, audio first, a 5-second timer, at least 20 cards, and show the time to beat. | Med | M | `Practice.jsx` |
| B12 | **Can-do goals and levels.** Add optional `can_do_bn` and `can_do_en` to lessons ("I can ask for a day off"), show them on the lesson start and result screens, and give path steps A1, A1+ and A2 tags. | Med | M | lesson docs, `ResultScreen.jsx`, `path.js` |
| B13 | **Distractors from the same lesson or topic.** Pick wrong options first from the same lesson, then the same category, then the rest. | Med | S | `quiz.js:14` |
| B14 | **Hindi and Urdu meanings.** Add `hindi` and `urdu` meaning fields (or a `meanings` map) for the Core 100 first. | High (for half the audience) | L | content, `useLocale.meaningOf` |
| B15 | **Dialect clean-up.** Decide between وش and إيش for beginners. Add a note on each `وش` item ("also إيش"). Check كيف حالك vs شلونك. Owner and native speaker decide. | Med | S | packs + Admin |
| B16 | **Phone voice fallback.** When an item has no audio file, show "no recording yet" instead of the MSA phone voice in quiz "listen" questions, or skip those items in listen questions. | Med | S | `speak.js`, `quiz.js` |

## C. Spaced-repetition scheduler that fits the current data

The existing fields stay as they are, so the Android app keeps working: `users/{uid}/progress/{itemId}`: `known`, `box`, `times_correct`, `times_wrong`, `next_review_at`. The changes below only add **optional** fields, which older readers ignore. Please confirm with the Android side before shipping.

```
box:            0..5 (unchanged)
INTERVALS:      box 0 = 10 min (learning), 1 = 1 d, 2 = 3 d, 3 = 7 d, 4 = 16 d, 5 = 35 d
new optional:   last_reviewed_at (timestamp), lapses (number),
                prod_box, prod_next_review_at  (recall direction, for B8)
known:          box >= 2  (instead of "last answer was right")
```

Rules (an adapted Leitner, simpler than SM-2):

1. **First sight in a lesson** (learn card shown): create `box 0`, due in 10 min. Don't count it as a review.
2. **Lesson quiz, first right answer**: box 0 to 1 (due tomorrow). The same-day guard stops it moving any higher today.
3. **Right answer when due** (`next_review_at <= now`): `box + 1`. The next review is `INTERVALS[box] × random(0.9 to 1.1)`. The ±10% spreads the reviews so 50 items learned on the same day don't all come due on the same day.
4. **Right answer before it's due**: the box stays the same and only `times_correct` goes up. This is the guard (B2).
5. **Wrong answer**: `lapses + 1`. The new box is `max(0, box - 2)`, not 0, so a box-5 item that is forgotten once comes back in about 3 days instead of starting over. Due in 10 min, and it goes back into the current session (B4).
6. **Self-rated flashcards** ("I knew it" / "I didn't"): same as 3 and 5. Optionally add a third button, "Hard", that keeps the box and sets a due date of `INTERVALS[box] / 2`.
7. **Daily queue**: due items, oldest first, at most 30. Then up to 10 new items only if fewer than 15 are due. That keeps a backlog from building up after missed days.

```js
// progress.js: drop-in replacement for nextEntry (sketch)
const INTERVALS = [10 * MINUTE, 1 * DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY];
const MAX_BOX = INTERVALS.length - 1;

// fuzz: a number from 0.9 to 1.1, made in the event handler (not while rendering)
export function nextEntry(entry, correct, now, fuzz = 1) {
  const box = entry?.box ?? 0;
  const due = !entry || (entry.next_review_at ?? 0) <= now;
  let newBox;
  if (!correct) newBox = Math.max(0, box - 2);
  else if (due) newBox = Math.min(box + 1, MAX_BOX);
  else newBox = box; // early, so no promotion
  const wait = correct ? (due ? INTERVALS[newBox] * fuzz : null) : INTERVALS[0];
  return {
    known: newBox >= 2,
    box: newBox,
    times_correct: (entry?.times_correct ?? 0) + (correct ? 1 : 0),
    times_wrong: (entry?.times_wrong ?? 0) + (correct ? 0 : 1),
    lapses: (entry?.lapses ?? 0) + (correct ? 0 : 1),
    last_reviewed_at: now,
    next_review_at: wait == null ? entry.next_review_at : now + wait,
  };
}
```

The cost stays the same as today: one write per answer, batched with the profile, and no new reads.

## D. Evaluation plan

### D1. A 20-item spoken test (pre and post)

The test is given 1-to-1 on WhatsApp voice notes, about 10 minutes. The tester speaks Bangla or Hindi for the prompts. There are **two equivalent forms (A and B)**, counterbalanced: half the learners take A first, half take B. Half the items in each section come from the pilot content (**taught**) and half from courses the pilot doesn't cover (**untaught**). The untaught items act as a control for general exposure from living in Saudi Arabia.

| Section | Items | Task | Example |
|---|---|---|---|
| 1. Say it | 6 | Bangla situation → say it in Arabic | "Tell your supervisor you're sick today" |
| 2. Respond | 6 | Hear a Saudi question (audio from a voice not used in the app), answer it | "وش اسمك؟", "متى تخلص؟", "كم الحساب؟" |
| 3. Understand | 4 | Hear a short sentence, explain it in Bangla | "خلّص هذا وبعدين روح المستودع" |
| 4. Mini role-play | 4 | Two-turn exchange with the tester (shop, taxi, boss, pharmacy) | Taxi: destination + price |

Scoring, 0-2 per item:
- 0 = no answer or not understandable
- 1 = understandable but wrong form or wrong word
- 2 = understandable and fitting for the situation

For sections 1, 2 and 4, add a pronunciation score from 0 to 2 for the target hard sound in each item. Two native raters score the recordings without knowing whether a recording is pre or post. Report the raters' agreement (Cohen's κ).

What counts as success: the **gain on taught items is larger than the gain on untaught items**, plus a delayed post-test at about day 28 to check retention.

### D2. Analytics events

To keep reads and writes cheap, buffer events in memory. Write **one doc per session**, `analytics_sessions/{uid}_{startMillis}` with an `events` array (at most about 200 per doc), when the app goes to the background (`visibilitychange`). This needs a new rule (owner-only create). Mirror the main ones to GA4 with `logEvent` once the measurement id is set.

| Event | Fields |
|---|---|
| `session_start` / `session_end` | screen, duration_ms, locale, online |
| `card_view` | item_id, lesson_id, dwell_ms, audio_plays, slow_plays, note_shown |
| `quiz_answer` | item_id, q_type (ar-bn / bn-ar / listen / pair), correct, latency_ms, box_before, was_due, source (lesson / quiz / practice) |
| `flashcard_mark` | item_id, mode, flipped_after_ms, known |
| `recall_attempt` (B8) | item_id, self_rating, recorded (bool), record_ms |
| `reply_attempt` | lesson_id, exercise_id, correct, tries |
| `conversation_step` | conversation_id, stage, line, correct |
| `audio_fallback` | item_id (no file, phone voice used) |
| `lesson_complete` | lesson_id, score, items_count, duration_ms |
| `review_queue` | due_count, done_count (at the start and end of a Practice > Due session) |

### D3. Two-week pilot with 10 users

- **Recruiting (week 0):** 10 Bangladeshi workers in Riyadh (mixed jobs, at least 3 with little reading in Bangla, at least 2 women if possible). Android phones, accounts created at an in-person meetup. Consent in Bangla covering what is recorded and why. Take pre-test form A or B.
- **The routine:** 10 to 15 minutes a day. Days 1-7: Survival 7 days, one lesson a day, plus Practice > Due. Days 8-14: Work Arabic lessons 1-4 plus their job pack, plus 2 conversations. A WhatsApp group gets one reminder a day, and nothing else, so it doesn't add extra teaching.
- **Days 3 and 7:** a 5-minute call: what is confusing, which audio is unclear, which screens they skip.
- **Day 14:** post-test (the other form), a SUS-style ease-of-use questionnaire in Bangla (5 questions), and "Which 3 phrases did you use at work this week?"
- **Day 28:** delayed post-test (sections 1 and 2 only).
- **What to look at:** test gains (taught vs untaught), days active out of 14, reviews done vs due, accuracy by question type (expect listen to fall once B1 ships), most-missed items, how often the phone voice fallback plays, and lessons skipped or redone.
- **Before the pilot:** B1-B4 and B7 are all small. Ship them first, so the pilot measures the learning design and not known bugs.

## E. What only a native speaker or a real learner can check

**Native Saudi speaker (ideally one from Riyadh and one from Jeddah)**
1. Is each of the 2,789 items said that way in everyday Saudi speech? Is it rude, too formal or MSA? Start with Survival, Work and Understanding Saudis (slang).
2. وش or إيش for beginners. كيف حالك vs شلونك. Where Riyadh and Jeddah forms should be in the notes.
3. Whether the ElevenLabs voices (Abdulrahman, Heba, Sultan) sound Saudi, including ق as *g*, ج, and stress. Whether single letters in Read Arabic are said by sound or by name.
4. The airport and office phrases (حجز طيران, رمز التحقق …): said aloud, or only written?
5. Politeness and power: what a worker should say *to* a Saudi boss or customer vs to a co-worker (أبشر, معليش, يعطيك العافية, "that's not my job").
6. Gender forms for women workers and for talking to women customers.
7. The 10 conversations: do they sound natural, and are the replies ones a real Saudi would accept?
8. The minimal pairs in B9: real words, and safe ones (no rude pairs).
9. Rating the D1 test.

**Real learners (Bangladeshi, Indian or Pakistani workers)**
1. Can they read the Bangla transliteration and say it close to the audio? Which letters do they misread?
2. Do they read the Arabic script line at all, or does it get in the way?
3. Is 0.7× slow enough, and are the two voices on each item helpful or confusing?
4. Are the lesson lengths (9 to 19 cards) tiring on a phone after a 10-hour shift?
5. Which phrases they actually *needed* that week, and which were missing (to correct the Core 100).
6. For Hindi and Urdu speakers: can they use the app with English meanings at all?
7. Do streaks and XP matter to them, or do reminders through WhatsApp work better?
8. Do they feel safe recording their voice (B6), and on shared or low-storage phones?
9. Data use and offline use: do they have mobile data at work?
