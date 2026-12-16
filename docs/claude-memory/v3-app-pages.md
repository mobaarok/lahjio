---
name: v3-app-pages
description: "v3 look (midnight, indigo, lime) for every learner page, live on lahjio.com since 2026-12-15; what each page got, how changes are checked, and the owner's design rules"
metadata:
  type: project
  modified: 2026-12-15
---

**Decision (owner, 2026-12-15):** after the v3 landing page ([[landing-v3-redesign]]) went live, the owner asked
to update the other pages from the v3 artboards on https://claude.ai/artifact/34iscKSmiwAQvJxP13gFY9 (page
"Version 3 (richer)"; read the `project/V3*.dc.html` files with the artifacts `read_file` tool). It replaced the
"Bold" design of 2026-12-05 (the old design before that is on `version1`).

**Status (2026-12-15):** every artboard is built, deployed to https://lahjio.com and pushed to GitHub on
`version2`, together with the accessibility fixes (darker grey text, 44 px tap targets, labelled tabs). Possible extra: a slow "0.7×" button in
quiz listen questions. Before any deploy, `git fetch` and check GitHub has nothing local lacks (on 2026-12-15 a
deploy from a stale local `main` briefly dropped the phone-number feature from the live site).

**What each page got:**
- Shared base: `src/index.css` maps emerald/slate/ink/paper/lime/coral/lilac to the v3 values (indigo #5145E5,
  midnight #13102B, lime #C8F26D, peach #FF8A6B, paper #F6F4EF) plus tokens `midnight-*`, `brand-*`, `zest*`,
  `peach*`, `sand*`, `deep*`, `coral-ink`. `lib/styles.js`: flat rounded buttons (`go` = lime, the one "next step"
  button per screen), thin soft borders, every button and chip at least 44 px. Navbar = floating white bar.
  BottomNav = floating midnight bar; every tab shows its icon and name, the open tab is a lime pill
  (owner chose names on all tabs, 2026-12-15; Conversations uses the short `nav.conversationsShort`).
- Dashboard: main column + right rail (goal ring, last 7 days, word of the day, guide link); midnight top on phones.
- Courses and Course: midnight header, search, path / all courses / job packs views; lesson rows done / next / locked.
- Words: midnight search panel, topic chips, word cards with a new / known / hard pill, 24 per page.
- Lesson screens: `components/DarkStage.jsx` frame with CloseButton; quiz with a lime/peach answer bar;
  ResultScreen with a lime score ring; flashcards as an indigo card stack.
- Focus mode (`hooks/useFocusMode.js`): no top bar, tab bar or footer in lessons, quiz and practice sessions and
  `/conversations/:id`; each fills one screen (`short:` variant in index.css for screens under 700 px tall).
- Slow audio: `SlowAudioButton` ("0.7×") on the lesson card, `playWord(item, { rate })` in `lib/speak.js`.
- Progress, AuthCard (Login, Signup, ForgotPassword), Account, LanguageSwitcher, Conversations and the
  Conversation screen got the v3 look last.

**How a change is checked:** keep features and data; new texts as keys in bn/en/hi/ur, remove keys that become
unused; `npx eslint src`, `npm run check:i18n`, `npm run build`; check logged in with the emulators at 1440 px,
375 px and 360 px. The emulators may already run for another session; `npm run seed:emulators` adds the test
accounts. Another session's dev server may hold port 5180, so the preview may start on 5181.

**Owner's design rules:** change the look only, keep features, texts and Firestore untouched; pronunciation big,
Arabic small (except Read Arabic, `course.type === "reading"`); touch targets >= 44 px; no invented numbers
(lesson minutes, XP per lesson, fake reviews); "Build your reply" never asks the learner to read Arabic letters
(build the phrase from pronunciation tiles, or the meaning from word tiles); ask before commit, push or deploy.
