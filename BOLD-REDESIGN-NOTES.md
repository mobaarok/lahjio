# Bold redesign: handoff notes (branch `version2`)

Started 2026-12-05. Work in progress, nothing committed yet.

## What we're doing

Rebuilding the learner app in the "Bold" look from the design canvas
(https://claude.ai/artifact/P1hJ5e6qx6ivNZ4x19MPz8, page "Concept B: Bold"),
on the `version2` branch only.

- Live on lahjio.com since 2026-12-05 (commit 4b30097, with the Learn articles).
  `main` was moved to the same commit, so `main` and `version2` match.
- Roll back to the old design: `git switch version1` (0bda20f, the last
  release before the redesign), then `npm run deploy`.

## Rules

- Change the look only. The live site's content, texts and features stay the same.
- No database changes: no Firestore fields, documents or reads/writes change.
- Bangla and English only. Hindi and Urdu are turned off ("coming soon"); a
  saved Hindi or Urdu choice falls back to Bangla on the device.
- Pronunciation and meaning big, Arabic small. Only the Read Arabic course keeps
  the Arabic big.
- Mobile first: keep the bottom tab bar on phones, big touch targets.

## Done

- `index.html`: new fonts (Bricolage Grotesque, Inter, Hind Siliguri, Noto Naskh Arabic).
- `src/index.css`: new colours (indigo brand, warm ink and paper, lime, coral),
  display font for headings, the pressable button shadow.
- Shared styles: `src/lib/styles.js` (pill buttons with the pressable ink edge,
  ink-outlined cards, tall inputs, ink chips) and `src/components/ui.jsx`
  (big PageHeader, thicker ProgressBar, StatCard, coral/lime alerts).
- Hindi and Urdu off (`enabled: false` in `src/i18n/locales.js`); language
  switcher restyled.
- Top bar (paper, ink line, ink pills, ink/lime streak, coral avatar), phone tab
  bar (lime pill on the open tab), dark footer with a lime "Need help?" box,
  manifest colours.
- Logo as in the design: the word "lahjio." (Bricolage, ink with an indigo dot;
  `light` = white with a lime dot in the footer). No icon in the top bar.
  `public/icon.svg` (browser tab and home-screen icon) is unchanged.
- Landing page rebuilt like the design's Bold home page, with the design's
  wording (owner asked 2026-12-05): hero, a dark band of everyday phrases,
  five method cards, the real course list, job-pack chips, and the indigo
  "يلا نبدأ" ending. Kept from the earlier page: the phone picture (in the
  hero), the try-it question, the learning guide box and the FAQ. Every
  Arabic phrase is a real content-pack item with its pronunciation.
  Hindi and Urdu got the English landing texts (both are turned off).
- Dashboard: streak (ink), today's goal (lime) and XP (white) cards, indigo
  next-lesson card, pressable link cards, coral word of the day with
  pronunciation big and Arabic small.
- AudioButton: black circle with a lime speaker (used on every page).
- Pronunciation big, Arabic small: word cards (card and list view), flashcards
  (solid indigo front), hardest words on Progress, and a big "404" with the
  Arabic word small. No gradients left: course header is solid indigo, the
  guide's daily routine is an ink card. The danger button is coral.

- Logged-in pages rebuilt like the design: dashboard, courses (filters),
  course (full-width indigo header and progress card), words, practice and
  flashcard, quiz, lesson, results, progress and account. Pronunciation stays
  big where the design drew Arabic big. The admin area has no design; it uses
  the shared Bold styles.

## Build your reply (built 2026-12-05, web only)

- New optional lesson field `reply_exercises` (shape in `src/lib/reply.js`):
  scene, prompt, answer and wrong tiles in Bangla and English, a direction
  (meaning -> pronunciation tiles, or pronunciation -> meaning tiles) and an
  optional item for audio. Existing fields are unchanged; lessons without the
  field work as before, and the Android app ignores it.
- Admin > Courses > a lesson: "Build your reply" section (`AdminReplyExercises.jsx`)
  with "Fill prompt and answer from item". It refuses Arabic letters, and a
  wrong tile that is also a word of the answer.
- Learners get it after the lesson quiz (`ReplyBuilder.jsx`), with Skip. Owner
  compared other places (inside the quiz, after each word, a Practice mode)
  and chose to keep it after the quiz (2026-12-05). The
  lesson's best score still comes from the quiz only; replies give no XP.
- An exercise without an English answer is hidden from English learners.
- Content: `content-packs/replies-<course>.json`, made by
  `scripts/content-packs/replies_survival.py` (Survival) and
  `replies_courses.py` + `replies_lib.py` (the other 11 courses; Read Arabic has
  none). Load them in Admin > Import. Survival (21) is in the real Firebase
  since 2026-12-05; the other 138 were tested in the emulators.

## Still to do

6. Test on phone and desktop with the local emulators.
7. Lint, language check and build, then commit (with the owner's OK).
