# Lahjio

A web app that teaches Saudi Arabic to Bangla-speaking expats in Saudi Arabia.
Learners study words and phrases, take lessons in courses, practise with
flashcards and quizzes, and build a daily streak. The interface is Bangla or
English, with Hindi and Urdu interfaces that show English lesson content for now.

Live site: https://lahjio.com (custom domain on GitHub Pages since 2026-11-14, before that lahjio.app; `public/CNAME` keeps it on every deploy, so never delete or change that file without the owner).
Code: https://github.com/mobaarok/lahjio (renamed from `lahjio-beta` on 2026-11-09; GitHub redirects the old name). The local folder is still called `lahjio-beta`.

## Project status (last updated 2026-11-09)

**Built and live** (`version1` = `main` as of 2026-11-09: 13 courses, the new Firebase project `lahjio`; the domain moved to lahjio.com on 2026-11-14):

- **Landing page:** premium design with a phone mockup, real-life phrases with audio, a try-it question, an FAQ and live content numbers
- **Logged-in dashboard:** streak, XP, daily goal, next lesson and word of the day
- **Words library:** search, word and phrase filter, topic filter, and card or list view
- **Courses and lessons:** lessons unlock in order. Each lesson has a learn stage, a quiz and results. Cards show the Bangla/English pronunciation big and the Arabic small (reading courses swap this), play the audio automatically, and show the item's "Good to know" note.
- **Practice:** flashcards in four modes (due review, new, hard, all) with spaced repetition
- **Quiz:** 10 questions of three types (read, pick the Arabic, listen), with the pronunciation shown next to the Arabic and audio played automatically. Guests can play too.
- **Progress page:** stats, daily goal setting, mastery levels, progress by topic and hardest words
- **Account:** edit name, language, feedback, logout and "Delete account" (soft delete since 2026-11-14: it sets `is_deleted: true` and `deleted_at` on `users/{uid}` and removes nothing; `AuthProvider` signs that account out again on every login and shows a notice; Admin > Users shows a "Deleted" badge. Learners can't undo it; to restore someone, set `is_deleted` to false in the Firebase Console. The Android app should do the same check)
- **Public delete-account page:** `public/delete-account/index.html` (plain HTML, Bangla and English), live at https://lahjio.com/delete-account/ and given to Google Play as the "Delete account URL" (2026-11-15). It promises: the account closes at once (in-app button, or an email to lahjioapp@gmail.com), and the login, profile, progress, lesson results, activity and feedback are **permanently deleted within 30 days**; only anonymous totals are kept, and the account can be restored on request within those 30 days. So the owner must really delete accounts marked `is_deleted` within 30 days (by hand in the Firebase Console for now; a purge tool isn't built yet). The Privacy page has a matching "Deleting your account" section; keep both in step.
- **Auth:** email and Google login, signup, password reset, privacy and terms pages
- **Admin dashboard (`/admin`):** items (draft, published, archived; duplicate check: the same Arabic with the same Bangla is blocked, the same Arabic with another meaning saves as its own item with a notice; Bangla/English notes), categories, courses and lessons (item picker and ordering, "Publish everything"), analytics, users, admins (owner adds or removes admins by email; built 2026-12-09), learner feedback, content import, and "Start fresh" (backup, then delete all content)
- **Languages:** Bangla (default), English, Hindi and Urdu (right to left). Hindi and Urdu have their own interface text but see English lessons and meanings, with a notice saying so
- **PWA manifest:** the app can be added to a phone home screen. There is no offline service worker yet.
- **Testing setup:** local Firebase emulators with seed data and test accounts
- **Backup and restore scripts** (`npm run backup`, `npm run restore`) for moving a whole Firebase project

**Firebase project:** `lahjio` (Firestore in `nam5`), since 2026-11-09. Everything was moved from the old project `lahjio-beta` (the owner deleted it in the Firebase Console on 2026-12-09; Google can restore it until about 2027-01-08, after that the local backup below is the only copy): all 979 documents and the 4 login accounts with the same user ids, so progress and admin access carried over. The one email/password account came over without its password and needs "Forgot password" once. The backup used for the move is in `backups/lahjio-beta-2026-11-09/` (not in git).

**Real Firestore content** (replaced on 2026-11-04: all old courses, items and categories were deleted with Start fresh):

- 53 published courses, all free for now (`is_free: true`) and for Bangla and English learners, in this order: Survival Arabic: 7 days, Work Arabic, Daily Life Arabic, Understanding Saudis, 8 job packs (drivers, delivery riders, construction, restaurant staff, cleaners, security, sales, optical shop), Read Arabic in 10 days, then (published 2026-12-09) Numbers, money, time and dates; Make your own sentences; Hospital and doctor; Housing and room; Ramadan, Eid and mosque; Phone calls; Family and small talk, then (published 2026-12-09, second batch) Iqama, Absher and offices; Getting around the city; Barber, laundry and tailor; Clothes and the mall; Cooking and food at home; Weather and seasons; Police, lost items and problems; Sending money and post, then (published 2026-12-09, third batch) eight more job packs: office boy and tea boy, storekeeper and warehouse, mechanic, farm and shepherd, electrician and plumber, supermarket, petrol station and car wash, hotel staff, then (published 2026-12-09, fourth batch, after deploying the same-Arabic import rule) seventeen more: Everyday verbs; Talking about the past; Plans and the future; Telling a story; Talking to a man, a woman or a group; Describing people and things; Feelings; Broken Arabic, fixed; Airport and travel home; Life events; Hospitality and the majlis; Respect and taboo; Finding or changing a job; Umrah and Hajj; job packs AC technician, carpenter, painter
- 221 lessons and 2,357 items (Admin > Items, 2026-12-09; all published) in Saudi (Riyadh/Jeddah) dialect, many with Bangla and English notes. Not yet reviewed by a native speaker.
- The owner's plan: Survival and Read Arabic lesson 1 stay free; the other courses become paid once payments exist (Phase 6)
- Admins: the owner adds and removes them in **Admin > Admins** (by the email they signed up with; they must have opened the app once). Only an admin whose `admins/{uid}` has `owner: true` can do that, and nobody can remove themself, so the owner always stays. `owner: true` is set by hand in the Firebase Console, never from the app. In `lahjio` only the owner (`mobarokhrsa@gmail.com`) is an admin so far; the old project's second admin was not moved.

**Known gaps:**

- Native speakers haven't reviewed the 773 items yet
- Audio files exist for every item (2026-11-12): real recordings for Survival day 1 (`s7-d1-01` to `s7-d1-19`), ElevenLabs voices for the rest. Native speakers haven't checked the ElevenLabs pronunciation yet, and single letters in Read Arabic may be said by name instead of sound
- **Audio through the ElevenLabs connector (since 2026-12-09, no API key):** the owner's account is on the Starter plan (40,000 credits a month). Claude makes each take with the connector (`creative_generate_speech`, `eleven_v4`, one take, same two voices), reads the download links from `creative_get_flow_run_status` (ask for 20 sessions at a time so the result is saved to a file), downloads them as `<id>-m.mp3` / `<id>-f.mp3`, and joins them with `npm run audio -- --join <folder>`. Items whose Arabic and transliteration match an item that already has a file get a copy instead. Short words that TTS may misread are sent with vowel marks (رِجْل, نُصّ, رُبْع, أُصَلِّي); the app text stays unchanged. Done one course at a time (each course: make, join, check, commit; the owner pushes, deploys and clicks Link audio files): Numbers, money, time and dates; Make your own sentences; Hospital and doctor (all committed 2026-12-09, 6bc1ea8); **Housing** (51 files + 11 copies, 6951926) and **Ramadan, Eid and mosque** (38 files + 1 copy, 75c653d), committed 2026-12-10, not pushed or deployed yet. **`phone-calls` in progress (2026-12-10):** `tools/audio-takes/phone-calls/prompts.tsv` holds all 39 prompts (vowelled where needed); takes for the first 10 items (pc-l1-01 to pc-l2-02) are downloaded; start the rest from pc-l2-03. Flow `qg4AHkUCP3nB01YeLwmr` holds the takes. Credits left on 2026-12-10: about 33,000 of 40,000; about 1,260 items still need audio (about 26,000 credits). Next after phone-calls: `family-small-talk`, then the later batches in the order of `tools/audio-takes/next.mjs`.
- **About 1,668 published items had no audio file** (counted 2026-12-09, before the connector work above): the 1,176 new items of the three batches published later that day (second batch 324, third 268, fourth 584) plus about 490 from the first 2026-12-09 batch (numbers, sentence patterns, hospital, housing, Ramadan, phone calls, family). The app falls back to the phone's Arabic voice for them. The owner plans to make the audio in a new session: `npm run audio` skips items that already have a file, so `--all` makes only the missing ones (it needs an ElevenLabs API key again, see below); then commit, deploy and click **Link audio files** in Admin > Items. To list the missing ids: every item id in `content-packs/*.json` without `public/audio/<id>.mp3`. `npm run audio -- --all --dry` (no key, no credits) counted 1,581 texts, 1,601 files, about 30,918 characters (both voices) on 2026-12-09: about 31,000 ElevenLabs credits at 1 credit per character (check the `eleven_v4` rate), so plan for about 37,000 with redos. **Fix the script first:** it groups items by Arabic text and skips a text if any id already has a file, so the same-Arabic, new-meaning items get no audio: `at-l2-02` الصالة should just copy `jn-l3-02`'s file, but `ev-l2-08` أصلي (aṣalli, I pray) and `pt-l2-09` اتصل علي (ittaṣal, he called me) need their own recording from vowelled text (أُصَلِّي, اتَّصَلَ عَلَيَّ), or ElevenLabs reads them as aṣli and ittaṣil.
- Audio is entered as a path or link in the admin form. There is no upload yet (Phase 2).
- No payments (every course is free)

**Audio files:** `public/audio/<itemId>.mp3` (named by item id, one flat folder), deployed with the site, so they're served at `https://lahjio.com/audio/<itemId>.mp3`. The item's `audio` field stores the relative path `audio/<itemId>.mp3` (no leading slash). The web app plays it as is; other apps add `https://lahjio.com/` in front. To replace a recording, use a new file name (for example `-v2`) so phones don't keep the cached old file.

**ElevenLabs audio (`npm run audio`):** `scripts/make-audio.mjs` makes `public/audio/<itemId>.mp3` from the content packs with ElevenLabs model `eleven_v4`: Abdulrahman (male, `KfYUTAF49N2CPU3iKuMi`) says the Arabic, a short gap (about 0.3 s, like the owner's s7-d1 recordings), then Heba Mansuri (female, `v7UCHHCrHj1KBa4E41gb`). The joined file must not keep ElevenLabs' "Info" frame: Android's player trusts it and stops after the male voice. Options: `--test`, `--ids a,b`, `--all`, `--dry`, and `--fix` (cleans existing files without calling ElevenLabs). It skips items that already have a file. It needs an ElevenLabs API key in `.env.elevenlabs` (git-ignored; the owner writes it, Claude never reads it). Since 2026-12-09 that file is deleted: the owner's ElevenLabs account is now the `mobarokhrsa@gmail.com` one and they use the ElevenLabs connector in Claude instead of a key, so `npm run audio` won't run until a key from that account is added again and a paid ElevenLabs plan (library voices aren't allowed on the free API). After making files: commit, deploy, then the owner clicks **Link audio files** in Admin > Items (it checks each file on the live site, so deploy first).

**Android app:** the owner is building an Android app in a separate project that uses the same Firebase project (`lahjio`) and the same Firestore data. Keep data changes compatible with it: don't rename fields or change what a field holds without checking with the owner.
- The main JavaScript bundle is about 385 KB and the Firebase bundle about 267 KB (114 KB and 82 KB gzipped)

**Loose ends from the 2026-11-09 move** (check with the owner):

- The one email/password learner must use "Forgot password" once
- The old project's second admin is not an admin in `lahjio`; add their uid to `admins` if needed
- Login on https://lahjio.com works and the Google sign-in branding is verified (owner confirmed 2026-11-14)
- The Android app must use `https://lahjio.com/` in front of audio paths; `lahjio.app` no longer serves the site

## What to do next

Agreed roadmap, in order. Ask the owner which step to start; they decide each session.

1. **Native-speaker review:** a Saudi speaker (ideally one from Riyadh and one from Jeddah) checks the Arabic, transliterations and notes of all 773 items, starting with Survival and the slang in Understanding Saudis. Fix mistakes in `scripts/content-packs/` (to keep the local copy right) and in Admin > Items.
2. **Phase 2, audio upload:** upload recordings from the admin item form. First check if Firebase Storage needs the paid (Blaze) plan; if the owner won't add a card, compare a free host like Cloudinary.
3. **Lessons:** add short dialogues and sentence practice to lessons (the `dialogue` field is planned on lessons).
4. **Phase 5, real-user test:** give the app to 10 to 20 Bangladeshi expats in Riyadh for 2 to 4 weeks. Read feedback in Admin > Feedback and usage in Admin > Analytics.
5. **Hindi and Urdu lessons:** the interfaces exist; add Hindi/Urdu fields to items and follow the steps in `src/i18n/locales.js`.
6. **Phase 6, business:** free and paid tiers (planned: Survival and Read Arabic lesson 1 free, the rest paid; the "Free course" tick exists but isn't enforced yet). Payments must update `users.plan` from a secure server (Cloud Functions), never the browser, and paid content needs its own protected documents. Later, a React Native app reusing the same Firebase data.

### Course ideas (planned 2026-12-09, not built)

The 36 courses cover places and situations; the main gap is building your own sentences and holding a conversation. The owner picks what to build; suggested order: 1–4, then 8, 13 and 10, 23, 24. Built 2026-12-09: 1–5, 7–11, 13–15 and 23, plus AC technician, carpenter and painter job packs (see Content packs).

- **A. Speaking skills:** (1) Everyday verbs: the 50–80 most-used verbs for I/you/he/she/we/they; (2) Talking about the past; (3) Plans and the future; (4) Telling a story: then, because, when, so, but; (5) Describing people and things, comparisons; (6) Opinions, agreeing and arguing politely; (7) Feelings and comforting a friend; (8) Talking to a man, a woman or a group (انت / انتي / انتو)
- **B. Social life with Saudis:** (9) Hospitality and the majlis; (10) Life events: congratulations and condolences (عظم الله أجرك), visiting the sick; (11) Respect and taboo; (12) Making friends and neighbours
- **C. Life and admin:** (13) Airport and travel home; (14) Umrah and Hajj; (15) Finding or changing a job; (16) Car, licence, Najm and Muroor fines; (17) Money between people: lending, the savings circle (جمعية), debts; (18) Family visa life: school, children; (19) Apps and customer service: Noon, Amazon, STC/Mobily complaints, refunds
- **D. Free time:** (20) Cafés and fast food; (21) Sports and fun: football, cricket, gym, desert trips, Riyadh Season
- **E. Real Arabic:** (22) Riyadh vs Jeddah speech; (23) "Broken" Gulf Arabic (the expat pidgin) and the proper Saudi way to say it; (24) Real conversations: its own app section with beginner to advanced levels, not a course; full plan in `CONVERSATIONS-PLAN.md` (replaces the old `dialogue` field idea); (25) Read Arabic part 2: Absher and bank SMS, WhatsApp, labels, signs

## Stack

- React 19 + Vite 8, plain JavaScript (no TypeScript)
- Tailwind CSS v4 through `@tailwindcss/vite`; theme fonts and the `full-bleed` utility live in `src/index.css`
- React Router 7 with `HashRouter` (GitHub Pages can't serve deep links on refresh)
- Firebase 9 modular SDK: Auth (email/password and Google) and Firestore
- Deployed to GitHub Pages with `npm run deploy` (builds, then pushes `dist` to the `gh-pages` branch)

## Commands

- `npm run dev`: dev server on http://localhost:5173, using the **real** Firebase project
- `npm run build`, `npx eslint src`
- `npm run check:i18n`: every text key used in the code exists in every language file
- `npm run deploy`: publishes the current local code to the live site (https://lahjio.com)
- `npm run backup` / `npm run restore`: see "Backup and restore" below

### Testing logged-in pages safely (local emulators)

Fake Firebase on this computer, so tests never touch real users or data:

1. `npm run emulators` (run it in the background): starts the emulators with the Java 21 and firebase-tools kept in `tools/` (not in git; see `scripts/emulators.mjs`). Android Studio's Java (`C:\Program Files\Android\Android Studio\jbr`) is the backup. Don't download them again; if `tools/` is missing, ask the owner first.
2. `npm run seed:emulators`: loads `scripts/seed-data.json` (5 categories, 42 items) and creates the test accounts listed in `scripts/seed-emulators.mjs`
3. `npm run dev:emulators`: the app with `.env.emulators` (project `demo-lahjio`). `.claude/launch.json` has it as `lahjio-emulators` on port 5180.

The admin test account can open `/admin`. `npm run seed:learners` adds 8 fake learners with activity and lesson results for Admin > Analytics (import a course first). Emulator data disappears when the emulators stop.

### Analytics

- **Admin > Analytics** and **Admin > Users** read Firestore directly (`src/lib/analytics.js`): every user profile and lesson result on each load, count queries for daily activity, and all saved answers only when "Load word stats" is clicked. Fine on the free plan for a few thousand learners; after that, move the sums to a daily Cloud Function.
- `VisitTracker` saves a visit when the app opens and a heartbeat every 3 minutes while it's on screen ("online now" = seen in the last 5 minutes). Country comes from the phone's time zone (`src/lib/countries.js`), so it's a good guess, not exact.
- Google Analytics (`src/lib/googleAnalytics.js`, `PageViewTracker`) covers visitors who don't sign up. It's off until `VITE_FIREBASE_MEASUREMENT_ID` is in `.env`, and always off with the emulators. Its reports are in the Firebase Console, not the admin.

### Backup and restore

- `npm run backup` saves a whole project to `backups/<project>-<date>/` (all documents, accounts, published rules, a SCHEMA.md). It needs a service account key in `tools/service-account.json`, which only the owner can create.
- `npm run restore -- backups/<folder>` loads a backup into a new, empty project, keeping user ids. Both have `:emulators` versions for testing.
- Without a key, the 2026-11-09 move used the Firebase CLI (`auth:export` / `auth:import`) for accounts and the owner's admin session in the app for Firestore.

### Content packs

- One JSON file per course in `content-packs/` (made 2026-11-04): `survival-7-days`, `work-arabic`, `daily-life-arabic`, `understanding-saudis`, `job-*` (8 job packs) and `read-arabic`. They are the local copy of what is in Firestore. Added and published 2026-12-09 (no audio files yet): `numbers-time-dates` (`numbers.py`, prefix `nt`) and `sentence-patterns` (`patterns.py`, prefix `sp`), the two foundation courses; and five life-situation courses built by `life.py`: `hospital-doctor` (`hd`), `housing` (`hs`), `ramadan-eid-mosque` (`re`), `phone-calls` (`pc`) and `family-small-talk` (`fs`). Imported and published 2026-12-09 (no audio for their new items yet): `iqama-offices` (`offices.py`, prefix `io`, category `offices`): 6 lessons, 71 items (16 shared with other courses); and seven everyday courses built by `everyday.py`: `getting-around` (`gc`), `barber-laundry` (`bl`), `clothes-mall` (`cm`), `cooking-home` (`ck`), `weather-seasons` (`wt`), `police-lost` (`pl`) and `sending-money` (`sm`), 33 lessons and 291 items (23 shared). Each has its own new category (`city`, `services`, `clothes`, `cooking`, `weather`, `police`, `remittance`). Imported and published 2026-12-09 (no audio for their new items yet): eight more job packs by `jobs2.py`: `job-office` (`jt`), `job-warehouse` (`jw`), `job-mechanic` (`jm`), `job-farm` (`ja`), `job-maintenance` (`je`, electrician and plumber), `job-supermarket` (`jk`), `job-petrol` (`jp`, petrol station and car wash) and `job-hotel` (`jh`): 32 lessons, 277 items (9 shared), each with its own new category. Imported and published 2026-12-09 (no audio for their new items yet): eight courses from the course ideas below, by `speaking.py` (`everyday-verbs` `ev`, `talking-past` `pt`, `plans-future` `fu`, `telling-story` `ts`, `man-woman-group` `mw`, `broken-arabic` `bg`) and `occasions.py` (`airport-travel` `at`, `life-events` `le`): 38 lessons, 309 items (16 shared). `broken-arabic` cards show the proper Saudi phrase and each note quotes the broken version, so its phrases must stay new items (a shared item would lose its note). Also imported and published 2026-12-09: nine more, by `social.py` (`feelings` `fe`, `describing` `ds`, `hospitality-majlis` `hp`, `respect-taboo` `rs`), `occasions.py` (`job-hunting` `jb`, `umrah-hajj` `um`) and `jobs3.py` (`job-ac` `jac`, `job-carpenter` `jcp`, `job-painter` `jpt`): 40 lessons, 308 items (17 shared). Rule for clashes: same Arabic and same meaning, copy the existing row exactly (shared item); same Arabic with a different meaning, make it a new item with the same Arabic and its own meaning (e.g. الصالة: `jn-l3-02` living room, `at-l2-02` airport terminal; أصلي: `jsl-l2-05` aṣli original, `ev-l2-08` aṣalli I pray; اتصل علي: `dl-l2-11` call me, `pt-l2-09` he called me); if a shared item would lose a note the course depends on, write a fresh example sentence instead.
- They are generated by the Python scripts in `scripts/content-packs/` (`build.py` holds the shared topic list and `make_pack()`; one script per course). Edit a script and run it to rebuild its JSON. An item is the same word when its Arabic **and** its Bangla meaning match: those are imported once and shared, so copy the existing row exactly. The same Arabic with a different meaning is a separate item with its own id, pronunciation and audio (owner's rule, 2026-12-09; `wordKey` in `src/lib/contentPack.js`).
- Course type `reading` (Read Arabic) shows the Arabic big and the pronunciation small in lessons and lesson quizzes; every other course shows the pronunciation first.

New content is written as a JSON file in `content-packs/` (categories, items, and one course with lessons). The owner loads it in **Admin > Import**, which adds everything as drafts and skips what already exists (same id, or same Arabic and same Bangla meaning). **Publish everything** on a course page publishes the course, its draft lessons and their draft items. Logic: `src/lib/contentPack.js` and `publishCourse()` in `src/lib/admin.js`.

## How the code is organised

- `src/pages/`: one file per screen. `Landing.jsx` is the public home page and `Dashboard.jsx` is home for logged-in learners; `Home.jsx` picks between them. `src/pages/admin/` is the English-only admin area.
- `src/components/`: shared pieces. `ui.jsx` has small building blocks (Spinner, Alert, Badge, Field, ProgressBar, StatCard, PageHeader, EmptyState). `Icon.jsx` has the line icons, and `components/landing/` holds the landing page parts.
- `src/lib/`: logic without UI.
  - `content.js`: loads published content and caches it on the device by `meta/content.version`
  - `admin.js`: admin writes; every write bumps the content version
  - `progress.js`: spaced repetition (boxes 0-5), XP, streaks, daily goal
  - `courses.js`: lesson unlock order and `coursesForLocale()`
  - `quiz.js`: builds quiz questions
  - `speak.js`: plays an item's audio file, falling back to Web Speech (ar-SA)
  - `account.js`: sending feedback
  - `styles.js`: shared Tailwind class strings (`buttonClass`, `inputClass`, `cardClass`, `chipClass`)
  - `format.js`: `dayKey`, `shuffled`, `normalizeArabic`, `byOrder`
  - `constants.js`: admin labels for item types, levels, statuses and course types
- `src/hooks/`:
  - `useAuth`: user and isAdmin
  - `useProgress`: learner progress and the functions that save it
  - `useContent`: published content
  - `useLocale`: language and translation helpers
  - `useNow`: the current time, safe to use while rendering
- `src/context/`: the providers behind `useAuth`, `useProgress` and `useLocale`. Context objects live in the hook files, so provider files only export components (a React Fast Refresh lint rule).
- `src/i18n/`: `locales.js` lists the languages; `messages/bn.js`, `en.js`, `hi.js` and `ur.js` hold all learner text.
- `public/bn/blog/` and `public/en/blog/`: the blog articles, plain HTML, each in Bangla (`/bn/blog/<slug>/`) and English (`/en/blog/<slug>/`); `public/blog/` holds their shared `style.css` and `play.js`, and `/blog/` redirects to the Bangla blog. Until 2026-12-06 the blog was at `/learn/` and `/learn/en/`; `public/learn/` now only holds redirect pages for those old links (don't delete them, they're shared and indexed). The article list and topics are in `scripts/blog-articles.mjs`, which builds both index pages, the topic bar (blog pages have no app menu) and the sitemap. Phrase lists and sample conversations come from content-pack item ids (`python scripts/blog-phrases.py`), so every phrase has audio. The writing plan is `BLOG-ARTICLES-PLAN.md`. After a change: `npm run pages`.
- `public/bn/learn/` and `public/en/learn/`: the Learn section. `/<lang>/learn/` lists the guides (from `scripts/learn-guides.mjs`), and `/<lang>/learn/how-to-learn-arabic/` is the Learning guide, built from the app's `guide.*` text by `scripts/make-guide-page.mjs`. The in-app guide page and its survey were removed on 2026-12-06: `/#/guide` now sends visitors to the static guide (`src/pages/GuideRedirect.jsx`), and `public/guide/` only holds redirects from the old `/guide/` addresses. The app's navbar has a "Learn" link to `/<lang>/learn/`; static page addresses are in `src/lib/staticPages.js`. Blog and Learn pages share one header (`scripts/static-layout.mjs`): "lahjio. | Blog" or "lahjio. | Learn", then the section's own menu, no app menu.
- `scripts/`: emulators (`emulators.mjs`, `seed-emulators.mjs`, `seed-data.json`, `seed-learners.mjs`, `emulators.env`), `check-i18n.mjs`, `backup-firebase.mjs`, `restore-firebase.mjs`, and `content-packs/` (the Python scripts that build the course JSON files)
- The app reads its Firebase config from `.env`

## Firestore data

```
items/{itemId}               words and phrases: type, arabic, bangla, english,
                             bn_transliteration, en_transliteration, category_ids,
                             level, audio, status (draft|published|archived),
                             note_bn, note_en (optional tip: when to say it, or why;
                             shown as "Good to know" in lessons, word cards, flashcards)
categories/{categoryId}      name_en, name_bn, order (also used as lesson topics)
courses/{courseId}           title_bn/en, description_bn/en, type, level,
                             languages, order, status, is_free, lesson_count
  lessons/{lessonId}         title_bn/en, category_id, item_ids (teaching order),
                             order, status, is_free
                             reply_exercises (optional, web only since 2026-12-05:
                             "Build your reply" tiles; shape in src/lib/reply.js)
meta/content                 version, bumped on every content change
admins/{uid}                 exists = admin (the Android app checks the same).
                             owner: true on the owner's doc only (set in the Console);
                             docs made in Admin > Admins also have email, name,
                             added_by (owner uid), added_at. Never edited, only added/removed
users/{uid}                  xp, current_streak, longest_streak, last_active_date,
                             today_key, today_count, daily_goal (never plan from the app),
                             name, email, locale, time_zone, signed_up_at, last_seen_at
                             is_deleted, deleted_at (set by "Delete account"; never undone from the app)
                             (written by VisitTracker on every visit, for analytics)
  progress/{itemId}          known, box, times_correct, times_wrong, next_review_at
  lesson_progress/{lessonId} course_id, status, best_score
feedback/{id}                uid, email, message, created_at
activity/{uid}_{day}         uid, day: one note per learner per day they open the app
```

Security rules are in `firestore.rules`. They are **not** deployed automatically. Publish them after any change, with the owner's OK, either in Firebase Console > Firestore > Rules or with the Firebase CLI in `tools/` (signed in as the owner):
`node tools/firebase-tools/node_modules/firebase-tools/lib/bin/firebase.js deploy --only firestore:rules --project lahjio`.
The published rules in `lahjio` match this file (2026-12-09, with the owner-only admins rules for Admin > Admins; the owner's `admins/{uid}` has `owner: true`).

## Languages (i18n)

- The learner interface is Bangla (default), English, Hindi or Urdu, chosen with the language switcher and saved in localStorage. Each language in `src/i18n/locales.js` has a `content` language: Hindi and Urdu use `"en"`, so `meaningOf`, `localized` and `coursesForLocale` show English content and courses ticked for English learners. `ContentLanguageNotice` tells them. Urdu sets `<html dir="rtl">`.
- Every key must exist in `messages/bn.js`, `en.js`, `hi.js` and `ur.js`.
- Never hard-code learner text. Add a key to all four message files (`bn`, `en`, `hi`, `ur`) and use `const { t } = useLocale()`. Fill values with `t("words.found", { count })`.
- Run `npm run check:i18n` after adding text. If a key is built from a variable, such as ``t(`level.${x}`)``, add it to `dynamicKeys` in `scripts/check-i18n.mjs`.
- Show numbers with `num()`, and word meanings with `meaningOf(item)` and `pronunciationOf(item)` from `useLocale()`. English falls back to Bangla when an item has no English yet.
- Translated Firestore fields end in `_bn` / `_en`; read them with `localized(object, "title")`.
- Courses show only for the languages ticked on the course (`languages`). Use `coursesForLocale()`.
- Errors from hooks (`useContent`, `useProgress`) are message keys, shown with `t(error)`.

## Conventions

- The admin area is English only. Code and comments are English.
- Firestore fields use snake_case.
- Item ids: the emulator seed items use numeric string ids ("1" to "42"); real content uses pack prefixes such as `s7-d1-01` or `wk-l1-01`. Never change an id, because progress and lessons point to it.
- Never remove an item by deleting it: set `status: "archived"`, because progress and lessons point to items. The one exception is **Admin > Import > Start fresh**, which downloads a JSON backup and then deletes all courses, lessons, items and categories (learners' accounts, XP, streaks and saved progress stay; pages ignore progress for items and lessons that no longer exist).
- Only published content reaches learners, and queries must filter `status == "published"` or the rules reject them.
- Don't call `Date.now()` or `Math.random()` while rendering (React purity lint). Use `useNow()`, or do it in event handlers.
- Keep components small and commented. The owner is learning React and wants code others can follow.
- Don't use fake reviews or made-up user numbers on the landing page.

## Working with the owner

- They build step by step and like to test each step themselves before moving on.
- Make code changes directly in the project, and explain what changed.
- Ask before pushing, deploying, or writing to the real Firestore database.
- Branches: new work goes on `main`. `version1` is the last known-good release (moved to match `main` on 2026-11-09), and the owner moves it forward when they ask. Since 2026-12-05 it is the rollback point to the old design (0bda20f): `main` and `version2` both hold the Bold redesign, which is live, and the owner chose to keep `version1` on the old design. `gh-pages` is the published site, written only by `npm run deploy`.
- Never sign in to the real Firebase project with the owner's credentials. Use the local emulators for logged-in testing. When real data must be read or written, the owner signs in themselves (in the browser pane) and approves it.
- The Firebase CLI in `tools/` is signed in as the owner. Use it only for what the owner asks (publishing rules, `auth:export`), and never read its stored tokens.
- The browser pane can't open Google (Firebase Console) or GitHub settings pages, so the owner does Console and GitHub settings steps. `gh` (GitHub CLI) isn't installed.
- Plan and roadmap discussions happen in chat first; the owner says when to start coding.
