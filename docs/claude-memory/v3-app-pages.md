---
name: v3-app-pages
description: "v3 redesign of the logged-in app pages from the design canvas; steps 1-5 built and LIVE on lahjio.com since 2026-12-15; what is left (Progress, Login, Account, Conversations), how each step was done, and the rules"
metadata:
  type: project
---

**Decision (owner, 2026-12-15):** after the v3 landing page went live, the owner asked to update the other
pages from the v3 artboards on https://claude.ai/artifact/34iscKSmiwAQvJxP13gFY9 (page "Version 3 (richer)",
read the `project/V3*.dc.html` files with the artifacts `read_file` tool). Done in steps the owner tests one at
a time; each step got its own commit.

**Status (end of 2026-12-15):** steps 1-5 plus focus mode and slow audio are committed on `version2`
(last code commit df11035) and **deployed to https://lahjio.com**. Local `main` was moved to the same commit.
Neither `version2` nor `main` was pushed to GitHub at the end of that session: ask the owner before pushing.
Before any deploy, `git fetch` and check GitHub has nothing local lacks (on 2026-12-15 a deploy from a stale
local `main` briefly dropped the phone-number feature from the live site).

**Done:**
- Step 1, shared base: `src/index.css` remaps emerald/slate/ink/paper/lime/coral/lilac to the v3 values
  (indigo #5145E5, midnight #13102B, lime #C8F26D, peach #FF8A6B, paper #F6F4EF), so every page gets the v3
  colours; extra tokens `midnight-*`, `brand-*`, `zest*`, `peach*`, `sand*`, `deep*`, `coral-ink`. `lib/styles.js`:
  flat rounded buttons (`go` = lime, the one "next step" button per screen), thin soft borders on cards, chips
  and inputs, no press-shadow. Navbar = floating white bar, segmented menu, peach streak, pale indigo XP, indigo
  avatar. BottomNav = floating midnight bar, lime pill with the open tab's name (others icon only).
- Step 2, Dashboard ("Dashboard v3", "Home v3 (phone)"): main column + right rail (goal ring, last 7 days from
  the current streak only, peach word of the day with its note, midnight guide link); phones get a midnight top.
- Step 3, Courses + Course page ("Courses (learning path)", "Course detail"): midnight header, course search
  (new, client-side), views path / all courses / job packs (`?filter=` still opens one step), current step =
  indigo panel with a lime continue button, later steps folded. Course page: midnight header, lesson rows
  done / next (indigo + lime button) / locked (dashed, unlock hint on the first).
- Step 4, Words ("Words library"): midnight search panel, topic chips (first 7, then "+ N more"), word cards with
  a status pill new / known / hard only (progress only stores whether the last answer was right), 24 per page.
- Step 5, lesson screens ("Lesson card", "Quiz", "Lesson results", "Flashcards"): `components/DarkStage.jsx`
  (midnight full-width frame + CloseButton); quiz bar per answer, dark answer rows, lime/peach feedback bar;
  QuizRunner calls onFinish(score, wrongItems). ResultScreen: indigo top, lime score ring, real praise phrase by
  score (fs-l5-06, ts-l7-04, wk-l1-03), "look again" list. Flashcards: indigo card stack with "Box N"; Practice
  modes as a switch in the session. ReplyBuilder lost its thick outlines.
- Focus mode (owner's request): `hooks/useFocusMode.js`. Layout hides top bar, tab bar and footer on
  `/courses/:id/lessons/:id`, and while a Quiz or Practice session or its result shows (`useFocusSession(active)`;
  start screens keep the menus). Lessons and practice fill exactly one screen; the `short:` variant in index.css
  (max-height 700px) tightens spacing; the quiz feedback bar is sticky at the bottom.
- Slow audio (owner's request): `SlowAudioButton` ("0.7×") next to play on the lesson card;
  `playWord(item, { rate })` in lib/speak.js (audio files at 0.7 speed, phone voice slowed to match).

- Step 6 (2026-12-15, later session; local, not deployed at the time of writing): Progress (stat tiles
  streak/XP/known/lessons, lime goal ring with a 10/20/30/50 switch, word-level bar mastered/learning/new, midnight
  hardest words, topics in two columns; no "hard" level because progress has no such state), AuthCard
  (midnight brand panel on lg with the landing quote and two true checks, Log in / New account switch; used by
  Login, Signup, ForgotPassword; keys login.new, login.signupLink, signup.haveAccount removed), Account (midnight
  profile card, name + language side by side, phone, feedback, list rows with icon tiles incl. logout, quiet peach
  delete button), LanguageSwitcher (grid of 4), Conversations (midnight header, white cards, level count tags),
  Conversation + ConversationLine (thin borders, learner bubbles pale indigo, lime next button).

- Conversation page, full v3 screen (owner asked, 2026-12-15; no artboard): focus mode on
  `/conversations/:id` (useFocusMode), DarkStage with CloseButton and a three-part lime step bar, scene on a
  midnight card with a peach hint, ConversationLine bubbles (others: paper bubble + peach letter avatar; learner:
  indigo bubble + lime avatar; open word = small midnight card), quiz-style reply rows, lime/peach answer bar,
  sticky bottom bar with a midnight fade; role-play scrolls the newest line into view (chatEnd ref).

**Next steps:** all artboards are built. Possible extra: slow button in quiz listen questions.

**How each step was done:** read the artboard, then the page code; keep features and data; new texts as keys in
bn/en/hi/ur (hi/ur may reuse English on landing-only keys), remove keys that become unused, add dynamic keys to
`scripts/check-i18n.mjs`; `npx eslint src`, `npm run check:i18n`, `npm run build`; check logged in with the
emulators at 1440 px and 375 px (and 360x640 for full-screen views), in a background browser tab because the
owner uses the pane. Emulator data: the emulators may already be running (another session); `npm run
seed:emulators` adds test accounts; a scratch script copied into `scripts/_tmp-*.mjs` (then deleted) loaded the
survival-7-days and work-arabic packs as published courses and two finished Survival lessons for the learner.

**Rules:** change the look only, keep features, texts and Firestore untouched; pronunciation big, Arabic small
(except Read Arabic); touch targets >= 44 px; no invented numbers (lesson minutes, XP per lesson); ask before
commit, push or deploy.
