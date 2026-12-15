---
name: v3-app-pages
description: "v3 redesign of the logged-in app pages from the design canvas (started 2026-12-15); what is done, the order, and the rules"
metadata:
  type: project
---

**Decision (owner, 2026-12-15):** after the v3 landing page went live, the owner asked to update the other
pages from the v3 artboards on https://claude.ai/artifact/34iscKSmiwAQvJxP13gFY9 (page "Version 3 (richer)").
Done in steps the owner tests one at a time.

**Done (2026-12-15, uncommitted on `version2` = `main`):**
- Step 1, shared base: `src/index.css` now remaps emerald/slate/ink/paper/lime/coral/lilac to the v3 values
  (indigo #5145E5, midnight #13102B, lime #C8F26D, peach #FF8A6B, paper #F6F4EF), so every page gets the v3
  colours. `lib/styles.js`: flat rounded buttons (new `go` = lime, the one "next step" button per screen), thin
  soft borders on cards, chips and inputs, no press-shadow. Navbar = floating white bar, segmented menu, peach
  streak, pale indigo XP, indigo avatar. BottomNav = floating midnight bar, lime pill with the open tab's name.
- Step 2, Dashboard (artboards "Dashboard v3" and "Home v3 (phone)"): main column + right rail (goal ring,
  last 7 days from the current streak only, peach word of the day with its note, midnight guide link). Pronunciation
  stays big and Arabic small (the artboards drew Arabic big). No invented lesson minutes or XP numbers.

- Step 3, Courses + Course page (artboards "Courses (learning path)" and "Course detail"): midnight header with step and lessons done, course search (new, client-side), views path / all courses / job packs (`?filter=` still opens one step), finished steps open, current step = indigo panel with a lime continue button, later steps folded into one row. Course page: midnight header, lesson rows done / next (indigo + lime button) / locked (dashed, lock, unlock hint on the first).

- Step 4, Words (artboard "Words library"): title with count and words known, icon card/list switch, midnight search panel with all/word/phrase (lime), topic chips (first 7, then "+ N more"), white word cards with a status pill (new / known / hard: only these three, since progress only stores whether the last answer was right; hard cards are midnight), 24 per page (was 15).

- Step 5, lesson screens (artboards "Lesson card", "Quiz", "Lesson results", "Flashcards"): `components/DarkStage.jsx` (midnight full-width frame + close button) for the lesson learn stage and quizzes; quiz bars per answer (lime / peach), answers as dark rows, lime or peach feedback bar with +XP; QuizRunner now calls onFinish(score, wrongItems). ResultScreen: indigo top with a lime score ring and a real praise phrase (fs-l5-06, ts-l7-04 or wk-l1-03 by score), paper sheet with XP / streak / right, "look again" list of wrong answers. Flashcards: indigo card stack with "Box N"; Practice: modes as a switch on the session screen. ReplyBuilder lost its thick outlines. Focus mode (owner, 2026-12-15): `hooks/useFocusMode.js`; Layout hides top bar, tab bar and footer on `/courses/:id/lessons/:id` and while a Quiz or Practice session or its result shows (`useFocusSession(active)`; their start screens keep the menus); the quiz feedback bar sticks to the bottom, and the lesson fills exactly one screen (`short:` variant in index.css tightens it on phones under 700 px tall). Slow audio: `SlowAudioButton` ("0.7×") next to play on the lesson card; `playWord(item, { rate })` in lib/speak.js.

**Next steps (suggested order):** Progress, Login/sign-up, Account. Conversations and Conversation (no artboard) still have
`border-2 border-ink` outlines and `press-shadow` in their own code; give them the v3 look too.

**Rules:** same as the Bold redesign: change the look only, keep features, texts and Firestore untouched;
pronunciation big, Arabic small (except Read Arabic); touch targets >= 44 px; new texts in all four languages.
Test logged-in pages in the emulators (a scratch loader can add content packs as published courses).
