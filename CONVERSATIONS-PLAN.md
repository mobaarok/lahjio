# Real conversations: plan

Status: first version built on 2026-12-13, tested only in the local emulators (not deployed).

- **Menu (owner's choice, 2026-12-13):** Conversations replaced Words in the phone
  tab bar. The Words library opens from a card on the Practice page and a "See all
  words" link under the word of the day; the desktop navbar has Courses,
  Conversations, Words, Practice, Progress (Quiz moved out; it is linked from
  Practice and the dashboard). This replaces options A–C in section 3.
- **Built:** `/#/conversations` (list by level, "you know X of Y words", done tick),
  `/#/conversations/:id` (Listen with "Play all", Read with word cards, Your turn
  with 3 reply choices for every level, results with XP), saving to
  `users/{uid}/conversation_progress`, the two new blocks in `firestore.rules`, and
  two test conversations in `scripts/seed-conversations.json` for the emulators.
  Code: `src/lib/conversations.js`, `src/pages/Conversations.jsx`,
  `src/pages/Conversation.jsx`, `src/components/ConversationLine.jsx`.
- **Import and admin (built 2026-12-13):** a conversations file
  (`content-packs/conversations-*.json`, `"type": "conversations"`, with
  `conversations` and optional `items` / `categories`) loads in Admin > Import
  (`src/lib/conversationPack.js`). It checks every conversation (ids, two
  speakers, each line's speaker, arabic, bn_transliteration, bangla) and refuses
  the file with a list of problems; it warns about line items and recommended
  courses that don't exist (missing items are left out of the line). New
  conversations come in as drafts; a conversation that is still a draft is
  replaced by the file's version; published and archived ones are never changed.
  Pack items follow the course pack rule (same id, or same Arabic and Bangla,
  reuses the existing item). **Admin > Conversations** lists them with status,
  level, lines, lines without audio and unpublished words, with Publish (also
  publishes the draft items the lines use), Back to draft and Archive. Start
  fresh and its backup now include conversations.
- **First 10 beginner conversations (written 2026-12-13; imported and published in `lahjio` the same day, with audio):**
  `content-packs/conversations-beginner-1.json`, built by
  `node scripts/content-packs/conversations.mjs` (Node, because Python isn't
  installed on the owner's computer). Ids `cv-coworker`, `cv-say-again`,
  `cv-baqala`, `cv-uber-batha`, `cv-restaurant`, `cv-pharmacy`, `cv-sim-card`,
  `cv-send-money`, `cv-mosque-way`, `cv-boss-jobs`: 83 lines, 8–10 each (a bit
  longer than the 4–6 in section 2, so each has 4–5 replies). Every line is
  made of existing items from the courses it recommends; the script stops if
  not. The file carries a copy of those 93 items, because a course import
  stored a word that already existed under the older id (for example
  `gc-l3-06` is saved as `dl-l2-10`); the import matches them by id or by
  Arabic and Bangla, so no new items are made. A few lines add words that are
  not items: place and person names (Batha, Rahim), "kāsh" from the line
  before, "sabʿa riyāl", "thalāthīn taka" (an example rate) and "tibi", "fīh",
  "khallaṣt?" with a note. Tested in the emulators with the six courses
  imported: all 10 import with no warnings and play through.
- **Audio (2026-12-13):** every line of the 10 has its own file in
  `public/audio/conv/`, in two voices (Sultan for the other person, Abdulrahman
  for the learner's side), and the file's lines carry the `audio` path. Recipe
  in `AUDIO.md`, "Conversations". Rules published to `lahjio` and the section
  deployed on 2026-12-13.
- **Not built yet:** word tiles for intermediate and up (all levels use choices
  for now) and a native-speaker check of the 10 conversations (text and audio).

## 1. The idea

Courses teach words and phrases one at a time. **Conversations** show them in use:
two people talking in a real situation (a shop, a taxi, the boss), from beginner
to advanced. It is its own section of the app, not a course.

**Conversations follow the learning path** (owner, 2026-12-10). The Conversations
page uses the same numbered steps as the Courses page (`meta/path`, edited in
Admin > Path): Start here, Everyday life, Work, Job packs, Speak your own sentences,
People and culture. Each conversation belongs to one step and practises that step's
courses, so a learner finishes a step's courses and then talks through them.

Every conversation says which courses it builds on ("Best after: Survival Arabic,
Daily Life Arabic"). That is a **suggestion, not a lock**: a learner who has a
doctor's appointment tomorrow can open the hospital conversation today, like any
course can be opened on the Courses page.

## 2. Levels

Levels are a label on each conversation, not how the page is grouped (the path
steps do that). Steps 1–4 hold beginner conversations; Speak your own sentences
and People and culture hold intermediate and advanced ones, matching each step's
own level in `meta/path`. A step can have a few easy conversations first and a
harder one last.

| Level | Length | Speed | Language |
|---|---|---|---|
| **Beginner** | 4–6 short lines | Slow, clear | Words from Survival, Daily Life, Numbers; present tense; fixed phrases |
| **Intermediate** | 8–12 lines | Normal | Past and future tense, linking words (because, then, when), a little slang |
| **Advanced** | 12+ lines | Natural Saudi speed | Slang, fast speech, interruptions, jokes, polite refusals |

Rule for writing: a beginner conversation uses **only** words that are already
items in the courses it recommends (so learners can study every word first).
Intermediate and advanced may add new words; each new word becomes an item too.

## 3. What the learner sees

### Conversations page (`/#/conversations`)
- The same numbered steps as the Courses page, in the same order, read from
  `meta/path` (or the suggested path in `src/lib/path.js` until it is saved).
  Each step shows its title, its one-line "about" and its conversations in order.
- **"You are here"** sits on the same step as on the Courses page (the first step
  with an unfinished course), so both pages point the learner to the same place.
- Steps with no conversations yet are left out. The **Job packs** step shows only
  the conversations for job packs that are published; a learner's own trade could be
  shown first later.
- Conversations whose step no longer exists in the path (an admin removed or renamed
  it) appear under "More conversations" at the end, like "More courses".
- Each card: title, the scene in one line ("You buy a SIM card at a mobile shop"),
  level label, number of lines, and a done tick with the best score.
- A small line under the title: **"You know 18 of 24 words"**, worked out from the
  learner's saved progress (an item counts as known once its box is 1 or higher).
  Guests see "Best after: ..." instead.

### One conversation (`/#/conversations/:id`): three steps
1. **Listen.** The conversation plays line by line, as chat bubbles (speaker A on
   the left, speaker B on the right). Text is hidden at first, with only the speaker's
   name and a play button on each bubble. Button: "Show the words".
2. **Read.** Each bubble shows the pronunciation big and the Arabic small (like
   lessons), with the meaning underneath. Tap a word that is an item to see its
   card (meaning, audio, Good to know). Lines can have their own "Good to know" note
   ("Saudis answer the phone with 'hala'").
3. **Your turn (role-play).** The learner plays one side (usually the customer or
   the worker). The other side's lines play by themselves; at each of the learner's
   lines they answer:
   - **Beginner:** pick the right reply from 3 choices.
   - **Intermediate and up:** build the reply from word tiles. This reuses the
     existing "Build your reply" screen (`ReplyBuilder.jsx`, `src/lib/reply.js`).
   After answering, the right line plays with its audio.

Results screen like lessons: score, XP, "Practise again", "Next conversation",
and buttons to the recommended courses.

### Where it lives in the menu (decided 2026-12-10: option B)
The phone tab bar has 5 tabs (Home, Courses, Words, Practice, Profile).
**The owner chose B:** "Conversations" replaces "Words" in the phone tab bar, so it
becomes Home, Courses, Conversations, Practice, Profile. Words stays reachable from
Home and the desktop navbar (add a clear link to it on the dashboard so it isn't lost).
The desktop navbar gets a "Conversations" link too.

Options that were not chosen: A, put it on the Practice page with no new tab; C, a
sixth tab.

Links into the section from other places:
- At the end of a lesson: "Practise this in a conversation" when a conversation
  recommends that course.
- On the dashboard: "Today's conversation" next to the word of the day (later).

## 4. Data (Firestore)

A new top-level collection, separate from courses. One document holds the whole
conversation (they are small, so one read loads everything).

```
conversations/{conversationId}
  title_bn, title_en             "SIM কার্ড কেনা" / "Buying a SIM card"
  scene_bn, scene_en             the situation in one line
  path_step_id                   "life": the meta/path step it belongs to
  level                          beginner | intermediate | advanced (a label)
  order                          sort order inside its path step
  status                         draft | published | archived
  languages                      ["bn", "en"] (like courses)
  is_free                        true for now (Phase 6 decides)
  recommended_course_ids         ["survival-7-days", "daily-life-arabic"]
  learner_speaker                "b" (the side the learner plays)
  speakers: [
    { id: "a", name_bn, name_en, role_bn, role_en, voice: "male" | "female" },
    { id: "b", ... }
  ]
  lines: [
    {
      id: "l1",                  stable key, never changed
      speaker: "a",
      arabic, bn_transliteration, en_transliteration, bangla, english,
      item_ids: ["dl-l7-01"],    items used in this line (for "you know X of Y" and tap-to-see)
      audio: "audio/conv/<conversationId>-l1.mp3",
      note_bn, note_en,          optional Good to know
      wrong_bn: [...], wrong_en: [...]   only on the learner's lines: wrong choices
                                         (beginner) or extra tiles (intermediate+)
    }
  ]

users/{uid}/conversation_progress/{conversationId}
  status (done), best_score, last_played_at
```

Notes:
- Field names use snake_case and the same names as items (`arabic`, `bangla`,
  `bn_transliteration`...), so screens and the Android app can share display code.
- This **replaces** the old plan of a `dialogue` field on lessons.
- `path_step_id` points at a step id in `meta/path`; `meta/path` itself does not
  change. Admin > Path keeps editing only courses, and the Conversations page groups
  by step id. Renaming a step's title is safe; deleting a step sends its
  conversations to "More conversations" until they are given another step.
- Only published conversations reach learners; the rules must require
  `status == "published"`, like items and courses.
- Firestore rules need two new blocks (`conversations`, `conversation_progress`).
  Publishing the rules needs the owner's OK.
- The content cache (`src/lib/content.js`) also loads published conversations,
  so the cache and `meta/content.version` keep working as they do now.
- **Android app:** this is a new collection, so nothing existing changes. The
  owner should agree the shape before the Android app reads it.

## 5. Audio

- One file per line: `public/audio/conv/<conversationId>-<lineId>.mp3`, deployed
  with the site like item audio.
- Two voices per conversation (male and female, set on each speaker), so learners
  hear who is talking. ElevenLabs (`scripts/make-audio.mjs` would get a
  `--conversations` option) or real recordings by Saudi speakers.
- Without a file, the app falls back to the phone's Arabic voice (one voice only).
  It works, but this section is much weaker without real audio, so audio should be
  ready before a conversation is published.

## 6. Admin

- **Content pack import** (first version): a JSON file in `content-packs/`
  (`conversations-beginner-1.json`) with a `conversations` list, loaded in Admin >
  Import like course packs. It adds conversations as drafts and checks that every
  `item_id` and `recommended_course_id` exists.
- **Admin > Conversations**: a list with level, status and line count, and a
  "Publish" button. A full line editor comes later; until then, fixes go into the
  pack and a "replace draft" import.
- Written by a Python script in `scripts/content-packs/` like the courses, so the
  local copy stays right.

## 7. Conversations along the path

Grouped by path step, in the path's order. **First batch: 10 beginner conversations**
(marked ★), spread over steps 1–3 so the start of the path has conversations first.
The rest come later, step by step.

**Step 1. Start here** (Survival, Read Arabic, Numbers, Sentence patterns)

| # | Conversation | Learner plays | Level | Best after |
|---|---|---|---|---|
| ★1 | Meeting a new coworker | Worker | Beginner | Survival (days 1–2) |
| ★2 | "Sorry, say it again": someone speaks too fast | Worker | Beginner | Survival (day 3) |
| ★3 | Buying from the baqala: "how much?" | Customer | Beginner | Survival (day 6), Numbers |
| ★4 | Asking the way to the mosque | Person asking | Beginner | Survival (day 7) |

**Step 2. Everyday life** (Daily Life, Housing, Hospital, Getting around, Phone calls, Sending money...)

| # | Conversation | Learner plays | Level | Best after |
|---|---|---|---|---|
| ★5 | Taking an Uber to Batha | Passenger | Beginner | Daily Life (taxi), Getting around |
| ★6 | Ordering at a restaurant | Customer | Beginner | Daily Life (restaurant) |
| ★7 | At the pharmacy with a headache | Customer | Beginner | Daily Life (pharmacy), Hospital |
| ★8 | Buying a SIM card | Customer | Beginner | Daily Life (SIM and phone) |
| ★9 | Sending money home | Customer | Beginner | Sending money |
| 10 | The doctor's questions | Patient | Intermediate | Hospital and doctor |
| 11 | A landlord who wants more rent | Tenant | Intermediate | Housing |

**Step 3. Work** (Work Arabic, Finding or changing a job)

| # | Conversation | Learner plays | Level | Best after |
|---|---|---|---|---|
| ★12 | The boss gives today's jobs | Worker | Beginner | Work Arabic (lessons 1–3) |
| 13 | Explaining why you were late | Worker | Intermediate | Work Arabic |
| 14 | A problem with the salary | Worker | Intermediate | Work Arabic |
| 15 | A job interview | Applicant | Intermediate | Finding or changing a job |

**Step 4. Job packs**: one short conversation per published job pack, written
from that pack's own items (the driver and a passenger, the restaurant worker and a
customer, the guard at the gate...). The packs in Draft (electrician, supermarket,
petrol, hotel, AC, carpenter, painter) get theirs when they are published.

**Step 5. Speak your own sentences** (verbs, past, future, stories, feelings): intermediate
and advanced, for example "What did you do on the weekend?", plans for Eid
holidays, telling a friend about an accident, comforting a friend.

**Step 6. People and culture** (Understanding Saudis, small talk, the majlis, Ramadan,
Umrah): intermediate and advanced, for example a Saudi friend's fast slang,
a visit to a Saudi home, Ramadan greetings at work, a misunderstanding at a
checkpoint.

## 8. Steps to build (one at a time, the owner tests each)

1. **Data and import:** pack format, Python script, Admin > Import support, three
   draft conversations, tested with the emulators.
2. **Learner pages:** conversations list and the Read step (no audio yet), menu link.
3. **Listen and Your turn steps:** audio per line, choices and tiles, results, XP,
   `conversation_progress`, Firestore rules (publish with the owner's OK).
4. **"You know X of Y words"** and the links from lessons.
5. **The first 10 beginner conversations** (★ in section 7, steps 1–3 of the path) with audio, checked by a native speaker,
   then published. Show them in the Phase 5 real-user test.
6. Intermediate and advanced conversations, based on what learners use.

## 9. Questions for the owner

1. ~~**Menu:** option A, B or C (section 3)?~~ Decided 2026-12-10: **B**.
2. **Guests:** can visitors without an account try the first 1–2 conversations
   (good for the landing page), or are conversations for signed-up learners only?
3. **Free or paid (Phase 6):** are conversations part of the paid plan later?
4. **Audio:** ElevenLabs (needs a key and a paid plan again) or real Saudi
   recordings?
5. **Name:** "Conversations" / "কথোপকথন", or something like "Real talk" / "আসল কথা"?
6. **Android app:** should it show conversations too? If so, agree the data shape
   in section 4 first.
