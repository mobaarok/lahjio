---
name: bold-redesign-version2
description: "Bold visual redesign of the learner app (built on version2 from 2026-12-05, merged to main and live since 2026-12-06); decisions and owner rules"
metadata:
  node_type: memory
  type: project
  originSessionId: 2fd4bd1a-b41e-44f0-870b-3c44befdf12f
  modified: 2026-12-05T17:21:21.121Z
---

**Goal (owner, 2026-12-05):** rebuild the live app in the "Bold" look from the design canvas, on branch `version2` only. The owner will deploy from `version2` (`git switch version2; npm run deploy`) and roll back by deploying `main` again if learners don't like it. Design reference: artifact https://claude.ai/artifact/P1hJ5e6qx6ivNZ4x19MPz8, page "Concept B: Bold" (landing, dashboard, courses, course, words, practice, quiz, progress, account, log in, phone lesson, shared nav and footer).

**Owner's rules for this work:**
- Change the LOOK only. Keep the live site's content, texts, features and logic exactly; everything keeps working.
- Never change Firestore data, fields or reads/writes (see [[vocabulary-3000-plan]] "never change the current database").
- Bangla and English only: turn off Hindi and Urdu by setting `enabled: false` for `hi` and `ur` in `src/i18n/locales.js` (keep hi.js/ur.js). Safe: the locale lives only in localStorage and `savedLocale()` in `context/LocaleContext.jsx` already falls back to bn for a disabled code.
- Pronunciation (Bangla or English transliteration) and meaning BIG, Arabic SMALL everywhere; learners can't read Arabic. Exception: the Read Arabic course (`course.type === "reading"`, `arabicFirst`) keeps Arabic big, as now.
- Mobile-first, smooth: keep the phone BottomNav (better than the design's top menu on phones), touch targets >= 44px.
- Ask before commit, push or deploy.

**Done so far (uncommitted on version2; version2 = main at 0bda20f, local only, not pushed):**
- `index.html`: fonts Bricolage Grotesque (700/800), Inter, Hind Siliguri, Noto Naskh Arabic (dropped Hind); theme-color #FBF8F3.
- `src/index.css`: remaps Tailwind `emerald` -> indigo brand (#3A2EF0 at 600) and `slate` -> warm ink greys on paper (50 #FBF8F3, 900 #111014); adds colors ink, paper, lime #D4F25C, lime-soft, coral #FF6B4A, coral-soft, lilac; `--font-display` for h1/h2 (negative letter-spacing only for English); `press-shadow` utility; reduced-motion rule.

- Steps 1 and 2 done (2026-12-05, second session): styles.js, ui.jsx, hi/ur off, LanguageSwitcher. Lint, i18n and build pass.

- Step 3 done (2026-12-05): Navbar, BottomNav, Footer, LanguageSwitcher `onDark`, manifest. Logo = design's text wordmark "lahjio." (ink + indigo dot; light: white + lime dot), no icon in the top bar; owner rejected a redrawn icon.svg, so icon.svg stays the original green.

- Step 4 done (2026-12-05): Landing, PhoneMockup, TryItDemo, Dashboard, AudioButton (ink + lime). Landing situation items got bn/en_transliteration copied from content packs. Next-lesson card not yet seen in emulators (seed has no course).

- Step 5 done (2026-12-05): WordCard, Flashcard, Progress hardest words, NotFound ("404" big, عفواً small; no transliteration in packs so none invented), Course header and Guide routine without gradients, danger button coral. Course page and hardest words not seen in emulators (no course in seed, no wrong answers yet).

- Landing page (2026-12-05): owner asked to make it like the design INCLUDING the design's wording (exception to "texts stay the same" for the landing page only), keeping the old phone mockup in the hero plus try-it, guide box and FAQ. Design examples not in the packs were swapped for real pack phrases (no invented pronunciations); "Say it back / app checks speech" became "Quiz yourself" because the app has no speech check; streak card shows no made-up number. Content packs can be loaded into the emulators with a one-off script (writes published courses/lessons/items as the emulator admin).

- Logged-in pages rebuilt like the design (2026-12-05): Dashboard, Courses (filters by course id groups), Course (full-width indigo header), Words, Practice + Flashcard (white on tilted coral), QuizRunner (dots, type chips, big answer cards), Lesson learn stage, ResultScreen, Progress, Account. Pronunciation stays big where the design drew Arabic big. Admin area has no design in the canvas.
- "Build your reply" exercise (owner wants it, from the design's lesson artboard): web only for now; the Android app is in Play review and can't change, so nothing existing in Firestore may change. Owner's rule: no Arabic letters as the task; either show the Bangla/English meaning and build the phrase from PRONUNCIATION tiles, or show the pronunciation and build the Bangla/English meaning from word tiles. DECIDED 2026-12-05: build it with a NEW OPTIONAL database field (hand-written exercises: scene line, answer, wrong tiles; plus an admin form), never changing existing fields. Owner will start it in a separate session with their own command; do not start it unasked.

**Remaining steps (1 to 5 are done):**
1. `lib/styles.js` (pill buttons, secondary = white + ink border + press-shadow, cards rounded-3xl ink border, chips ink active, taller inputs) and `components/ui.jsx` (PageHeader big display h1, thicker ProgressBar, StatCard).
2. hi/ur off in `locales.js`; LanguageSwitcher styles.
3. Navbar (paper, ink border, ink active pills, streak pill ink/lime, coral avatar), BottomNav (lime pill on active tab), Footer (dark ink background, lime "Need help?" box; same content and links), Wordmark (new colours plus a light version for the dark footer). `public/manifest.webmanifest` colours. 
4. Landing: remove gradients (hero, try section, final CTA), lime highlight on title; `PhoneMockup` and `TryItDemo` show pronunciation big (TryItDemo word needs bn_transliteration "শুকরান", en_transliteration "shukran"); situation cards Arabic small. Dashboard: Bold cards (streak ink/lime, XP lime, indigo next-lesson card), word of the day pronunciation big, Arabic small.
5. Pronunciation big / Arabic small: `WordCard.jsx`, `Flashcard.jsx` front (solid indigo, no gradient), `Progress.jsx` hardest words, `NotFound.jsx`. Gradients still in `Course.jsx` and `Guide.jsx`. `ResultScreen.jsx` uses emoji (keep or swap for icons).
6. Test phone (375px) and desktop with emulators: `npm run emulators` in background, `npm run seed:emulators`, preview `lahjio-emulators` (port 5180). Another session's dev server may already run in this folder.
7. `npx eslint src`, `npm run check:i18n`, `npm run build`; then ask the owner about committing.
