# Lahjio UX and accessibility audit

Date: 2026-12-15. Read-only: no project file, deploy or production write was made.

**What was tested**

- **Live site https://lahjio.com, logged out:** landing, login, signup, password reset, courses, a course page, words, quiz, conversations, privacy, a 404 page, Bangla blog, Bangla and English Learn pages, the Bangla delete-account page. Each at 360×640, 390×844, 768×1024 and 1280×800, plus axe-core (WCAG 2.1 A/AA and best practice), Lighthouse mobile (simulated slow 4G, 4× slower CPU), a slow-4G film strip, blocked Firestore, and offline.
- **Logged-in screens on the local emulators** (branch `version2`, which is ahead of the live site): dashboard, courses, course, lesson, practice, progress, account, edit profile, words. I didn't see the live logged-in screens, because the browser pane was never signed in.
- **Code review** of `src/` (UI only).
- **Related audits:** QA and security in `audit.md`, learning science in `learning-audit.md`. Points already in them are only linked here.
- **Firestore cost of this audit:** about 4 visits with an empty browser on the live site, roughly 11,000 reads.

Line numbers are as of today.

---

## 1. Scorecard

| Area | Score /5 | Top issue |
|---|---|---|
| Layout and responsiveness | 4 | No page wider than the screen at any size; the footer jumps during loading (Courses CLS 0.59) |
| Accessibility (WCAG) | 3 | Lighthouse a11y 100 and few axe findings, but 36–38 px tap targets, a lot of 12–14 px text, grey text at 2.45:1 |
| Performance and data use | 1.5 | Lighthouse performance 50 (home), 23 (courses); 13 s to see courses on slow 4G; 1.3 MB first visit |
| Loading and error states | 2 | Text spinner with the footer under it; error message with no retry button; offline reload shows Chrome's error page |
| Forms | 3 | Right input types and autocomplete; 5 fields, no show-password, email required |
| Audio | 3 | Big play button, autoplay, 0.7× button; no loading or playing state, and "no voice" is shown only as a colour |
| Languages and scripts | 2.5 | Bangla is excellent; Hindi and Urdu are switched off, so Indian learners get English or Bangla |
| Fit for limited reading ability | 2 | Everything is text first; bottom-nav labels hidden; no spoken instructions |
| Home-screen install (PWA) | 2 | Manifest with only an SVG icon, no service worker, nothing works offline |
| Help and support | 4 | WhatsApp and email "Need help?" box in the footer; none inside lessons |

**Nielsen heuristics (0–5)**

| Heuristic | Score | Examples |
|---|---|---|
| Visibility of system status | 3 | Good: lesson progress bar and "5/19", quiz right/wrong bar, streak, XP. Weak: audio gives no "loading" or "playing" sign; a blank white screen before the app starts; a text spinner for up to 9 s on slow 4G |
| Match with the real world | 4 | Real Saudi situations, Bangla pronunciation first, Bangla numerals. The interface says তুমি but lesson notes say আপনি ("জেনে রাখুন … বলুন") |
| User control and freedom | 3 | Any course can be opened; previous/next in lessons. The ✕ in a lesson leaves at once and loses the card position; no undo for a flashcard mark |
| Consistency and standards | 4 | One shared button/card/chip system (`src/lib/styles.js`). Small buttons are 36 px, large 56 px; the Blog and Learn pages use another header |
| Error prevention | 3 | Locked lessons, required fields, minimum password length. Nothing asks before leaving a half-finished lesson or quiz |
| Recognition rather than recall | 3 | Dashboard "next lesson" card, "You are here" on the path. Inactive bottom-nav tabs show only icons; Progress is hidden inside Profile on phones |
| Flexibility and efficiency | 3 | Guest quiz, Google login, flashcard modes, topic filters. No way to continue a half-finished lesson; no offline use |
| Aesthetic and minimalist design | 4 | Focus mode in lessons is clean; the landing page is long but organised |
| Help users recover from errors | 2 | Clear Bangla error texts ("লেসন লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো।") but no "Try again" button anywhere; a wrong quiz answer shows the right one (good) |
| Help and documentation | 4 | Learning guide, FAQ, blog, WhatsApp and email support. No help or contact inside focus mode |

---

## 2. Issues

### Critical

**C1. The first visit is too slow and heavy for budget phones on mobile data**

- **Where:** live site; `src/lib/content.js:51-98`; `src/pages/Landing.jsx:37`.
- **What we measured:**
  - Lighthouse mobile: home FCP/LCP 5.5 s, time to interactive 8.6 s, 1,358 KB. Courses LCP 10.4 s, total blocking time 1,090 ms.
  - Slow-4G film strip of `/#/courses` with an empty browser: blank for about 2 s, then a "লোড হচ্ছে..." spinner from about 4 s to about 13 s, then the courses.
  - The biggest single download on the landing page is Firestore at 450 KB: the full content load described in `audit.md` Critical #1. Next come the 221 KB app bundle, 165 KB Google Analytics (`gtag`) and about 330 KB of fonts.
- **Why it matters:** many learners will give up before 13 s on a crowded network after work. Each new device costs them about 1.3 MB of paid data before they see one word.
- **Fix:**
  1. The landing page shouldn't load all content: show the numbers from a small stored doc (see `audit.md`).
  2. Load the course list first, and a lesson's items only when the lesson opens.
  3. Load `gtag` after the page is idle, or after a first tap.
  4. Self-host and subset the fonts (only the Bangla, Latin and Arabic letters used).
  5. Split the JavaScript per route with `React.lazy`, starting with the admin pages, which every learner downloads today (unused-javascript: 155 KB).

**C2. Indian and Pakistani learners can't get their language**

- **Where:** `src/i18n/locales.js:19-20` (`hi` and `ur` have `enabled: false`); `DEFAULT_LOCALE = "bn"` at line 23; no browser-language detection.
- **What happens:** every first visit opens in Bangla. A Hindi or Urdu speaker sees Bangla script, must find the small "বাং" box, and can only choose English. Hindi and Urdu show as "শীঘ্রই" (soon). Yet `hi.js` and `ur.js` are complete (529 keys each, the same as `bn.js`).
- **Why it matters:** the brief says the audience is mainly Bangladeshi and Indian. An Indian visitor who lands on Bangla will most likely leave within seconds.
- **Fix:**
  1. On the first visit, choose the language from `navigator.languages`: `bn` → Bangla, `hi`/`ur` → that interface, anything else → English. Keep the saved choice after that.
  2. Turn Hindi and Urdu back on. Their lessons stay in English, with the existing `ContentLanguageNotice`.
  3. Better still for low literacy, show a one-tap language screen on the first visit, with each language written in its own script and a short audio clip.

### High

**H1. Layout jumps while loading (CLS 0.59 on Courses, 0.27 on home)**

- **Where:**
  - Courses: the footer (`src/components/Footer.jsx`, rendered by `Layout.jsx`) shows under the spinner, then is pushed down when the content arrives (shift 0.589).
  - Home: the hero buttons (`components/landing/Hero.jsx`, the `flex flex-col gap-3` row) move when the Bangla web font replaces the fallback font (shift 0.270).
- **Why it matters:** a learner who taps while the page moves taps the wrong thing. Lighthouse rates anything over 0.25 as poor.
- **Fix:**
  - Courses: don't render the footer while the page shows `<Spinner>`, or give `<main>` `min-h-dvh`.
  - Home: preload the Hind Siliguri file that's used first (`<link rel="preload" as="font" crossorigin>`), and add a fallback `@font-face` with `size-adjust`, or use `font-display: optional` for body text.

**H2. No "Try again" button, and nothing works offline**

- **Where:**
  - `if (error) return <Alert>{t(error)}</Alert>` in `Courses.jsx:66`, `Course.jsx:32`, `Dashboard.jsx:34`, `Lesson.jsx:45`, `Practice.jsx:59`, `Progress.jsx:22`, `Conversations.jsx:27`, `Conversation.jsx:62`.
  - No service worker (`src/main.jsx`).
- **What we saw:**
  - With Firestore blocked, the Courses page shows the clear Bangla error message, but the page has no button. The learner must know to reload.
  - Offline after the content was saved: moving inside the app still works (the localStorage copy is used). But reloading, or opening the home-screen icon, shows Chrome's "No internet" dinosaur page.
- **Why it matters:** budget data plans run out and signal drops inside buildings. These are exactly the moments learners open the app on a break.
- **Fix:**
  1. Give `Alert` an optional `onRetry` and show a large "আবার চেষ্টা করো" button. `useContent` needs a `reload()` that runs `loadContent()` again.
  2. Add a small service worker (for example `vite-plugin-pwa` with Workbox) that caches the app files, fonts and audio already played. The app then opens offline with the saved content.
  3. Show a small "You're offline" bar from the `online`/`offline` events.

**H3. The audio button gives no feedback**

- **Where:** `src/components/AudioButton.jsx`, `src/lib/speak.js:8-32`.
- **What happens:**
  - On slow data, a tap waits for the mp3 with no sign that anything is happening. A second tap starts the download again.
  - There's no "playing" state.
  - When the phone has no Arabic voice (1,173 items have no file and rely on it), the button only turns peach-red. The explanation is in `title`, which phones never show.
- **Why it matters:** audio is the core of the app for learners who can't read Arabic. A silent button looks broken.
- **Fix:**
  1. Give the button three states: loading (a spinner ring until `canplay`), playing (a pulse until `ended`), and no voice.
  2. In the no-voice state, show a visible line under the button ("এই ফোনে আরবি ভয়েস নেই") with a link to a short guide on installing the Arabic voice in Google Text-to-Speech.
  3. Start loading the next card's audio while the current card is open (`new Audio(next.audio).preload = "auto"`).

**H4. Blank white screen before the app starts**

- **Where:** `index.html`: `<div id="root"></div>` is empty until the 221 KB script has run.
- **Why it matters:** on slow 4G the first 2–4 seconds are empty white, which looks like a broken site.
- **Fix:** put a tiny inline loading screen inside `#root` (logo, a CSS spinner and "লোড হচ্ছে…", in inline CSS). React replaces it when it starts. Change `theme-color` to the current background `#f6f4ef` too; it's still the old `#FBF8F3`, also in `public/manifest.webmanifest`.

**H5. Hard to use without reading well**

- **Where:**
  - `src/components/BottomNav.jsx:41`: inactive tabs show only an icon, with the name only in `aria-label`/`title`.
  - Instructions everywhere are text only: quiz types, practice modes, the reply builder.
  - The Practice mode cards are text-heavy (`src/pages/Practice.jsx`).
- **Why it matters:** an icon without a word works only once the learner already knows the app. Learners who read slowly need words they can match by shape, or sound.
- **Fix:**
  1. Always show a short label under each bottom-nav icon (12–13 px under a 24 px icon is the usual pattern).
  2. Add a small 🔊 "listen to the instructions" button on the first screen of a lesson, the quiz and practice. Record once per language.
  3. Use simple pictures for topic chips (food, taxi, hospital). The topics already exist as categories.

### Medium

**M1. Grey text below the contrast minimum**

- `slate-400` (#a8a3b3) is 2.45:1 on white and 2.23:1 on sand; WCAG AA needs 4.5:1. It's used for text in:
  - `Login.jsx:54` and `Signup.jsx:83` ("or with email")
  - `WordCard.jsx:63` (24 failures on the Words page)
  - `Footer.jsx:201,206`
  - `ReplyBuilder.jsx:92` (the tap hint)
  - every placeholder (`inputClass` in `styles.js`)
- The dashboard's course pill (`text-on-brand` on `bg-white/15`) is 3.39:1.
- **Fix:** use `slate-500` (5.2:1) for small text and placeholders, and `text-white` for the pill.

**M2. Tap targets under 44 px**

- From the scan at 360 px:
  - header "শুরু করো" button 84×36 and language select 82×36
  - landing language buttons 36 px
  - topic chips 38 px (`chipClass`)
  - FAQ questions 32 px tall
  - "পাসওয়ার্ড ভুলে গেছো?" link 20 px
  - Blog and Learn menu links 35 px, and the "ব্লগ"/"শেখা" header link 20 px
- Cause: `buttonSizes.sm` is `min-h-9` (36 px), in `src/lib/styles.js:28`.
- **Why it matters:** thumbs, gloves, cracked screens.
- **Fix:**
  - `sm` → `min-h-11`; add `min-h-11` to `chipClass`; `py-3` on FAQ `summary`.
  - Pad the inline links to 44 px (`inline-flex min-h-11 items-center`).
  - In `scripts/static-layout.mjs`, raise the Blog/Learn menu links to 44 px.

**M3. Most text is 14 px or smaller**

- At 360 px, the most common sizes on app screens are 14 px (`text-sm`) and 12–13 px (meta lines, hints, badges, the course "0/7" counts).
- Bangla letters in Hind Siliguri at 12 px are hard to read for anyone with weak eyesight or a cheap screen.
- **Fix:** 16 px for body and descriptions, at least 14 px for meta text and hints. That means changing the `text-sm` descriptions to `text-base` and `text-xs` to `text-sm` in learner pages; the admin pages can stay.

**M4. Signup asks too much**

- **Where:** `src/pages/Signup.jsx:88-117`.
- **What happens:** name, email (required), phone (optional), password and password again; no show-password button on Login or Signup.
- **Why it matters:** many workers use WhatsApp and a phone number but rarely email. Typing a password twice on a small Bangla/English keyboard causes errors.
- **Fix:**
  1. Remove the second password field.
  2. Add an eye toggle that switches `type` between `password` and `text`.
  3. Keep Google first (it already is).
  4. Later, consider phone-number sign-in with Firebase Phone Auth (it has an SMS cost).
  5. Show the 6-character rule as live feedback while typing.

**M5. Leaving a lesson loses your place**

- **Where:** `Lesson.jsx:31-36` keeps `stage` and `cardIndex` only in memory; `CloseButton` in `DarkStage.jsx` leaves at once.
- **Why it matters:** a phone call, a supervisor or the Android back button throws away 10 cards of work.
- **Fix:**
  - Save `{lessonId, stage, cardIndex}` in `sessionStorage` and restore it.
  - During the quiz, ask "Leave the quiz? Your answers so far are saved" before leaving.

**M6. Fonts for Urdu and Hindi**

- Urdu uses Noto Naskh Arabic (`index.css`, `html[lang="ur"] body`). Most Urdu readers expect Nastaliq.
- No Devanagari font is loaded; Android's Noto Sans Devanagari is fine.
- **Fix:** when Urdu is turned back on, load Noto Nastaliq Urdu for the interface (line-height about 2.0, because Nastaliq is tall) and keep Naskh for the Arabic lesson text.

**M7. Heavy work on the main thread**

- 1,090 ms total blocking time on Courses (Lighthouse), from parsing about 1 MB of cached JSON from localStorage and sorting 2,357 items.
- On a budget phone, taps right after the page appears do nothing for a second or more.
- The content split in C1 fixes this too.

**M8. Different tone in lesson notes**

- The interface says তুমি; "জেনে রাখুন" and the notes (e.g. "আগে এটা বলুন") say আপনি.
- Choose one register; the notes live in `scripts/content-packs/` and Admin > Items.

### Low

- **L1.** axe `landmark-unique` on every app page: two `<nav>`s without labels (top bar and bottom bar). Add `aria-label` to each.
- **L2.** axe `aria-progressbar-name` on Progress (the daily-goal ring, `.size-28`). Add `aria-label`.
- **L3.** The search inputs have `outline-none` and their wrapper has no focus style (`Words.jsx:211`, `Courses.jsx:133`). Add `focus-within:ring-4 focus-within:ring-emerald-600/30` to the `<label>`.
- **L4.** The quiz right/wrong bar (`QuizRunner.jsx:145`) isn't announced to screen readers. Add `role="status"`.
- **L5.** The manifest has only an SVG icon. Add 192 and 512 px PNGs and a maskable icon, so Android shows a proper install prompt and icon.
- **L6.** The bottom nav shows for guests, and Practice/Profile send them to login. Consider guest tabs of Home, Courses, Quiz and Log in.
- **L7.** GitHub Pages caches the hashed `assets/*` files for only 10 minutes (Lighthouse cache-insight: 312 KB). Returning visitors download them again. This can't be set on GitHub Pages; it would need Cloudflare in front, or Firebase Hosting.
- **L8.** Audio: 2,573 files, 123 MB, about 48 KB each, so a 19-card lesson is about 0.9 MB. Check the bitrate; speech at 48 kbps mono is about a third of 128 kbps stereo.
- **L9.** At 360 px, the Blog and Learn topic bars scroll sideways with no hint that more items exist. Add a fade at the edge.

**Things that already work well**

- No page is wider than the screen at any of the 4 sizes.
- Arabic is always in `lang="ar" dir="rtl"` with its own font and line height 1.6.
- `dir="rtl"` is set on `<html>` only for Urdu.
- Icon-only buttons have `aria-label`.
- Inputs use the right `type` and `autocomplete`.
- There's a `prefers-reduced-motion` rule.
- The main buttons are 44–56 px.
- The lesson cards are big and clear.
- There were no console errors on any page.

---

## 3. Top 10 quick wins (under 1 hour each)

1. Change `slate-400` text to `slate-500` (6 places, plus placeholders in `inputClass`). Fixes every axe contrast failure.
2. `buttonSizes.sm` → `min-h-11`; `chipClass` → `min-h-11`; FAQ `summary` → `py-3`.
3. Hide the footer while a page shows its spinner. Courses CLS goes from 0.59 to about 0.
4. Add a "আবার চেষ্টা করো" button to the content error (`Alert` + `reload()` in `useContent`).
5. Add an inline loading screen in `index.html`, and fix `theme-color`.
6. Always show bottom-nav labels.
7. Add a show-password toggle on Login and Signup, and remove "password again".
8. Add loading and playing states to `AudioButton`, with a visible "no Arabic voice" line.
9. On the first visit, pick the language from the browser language (`hi`/`ur`/other → English for now), instead of always Bangla.
10. Accessibility fixes: `aria-label` on both `<nav>`s and the progress ring, `role="status"` on the quiz feedback, a focus ring on the search boxes.

Also cheap: load `gtag` after the page is idle (saves 165 KB at start).

**Done 2026-12-15 (local, on `version2`, checked in the emulators at 360 px):**

- **1 (M1):** `slate-400` text → `slate-500` in Login, Signup, WordCard, ReplyBuilder, the Course lock icon, the search placeholders and `inputClass`; the dashboard course pill is `text-white`. The Footer's `slate-400` stays: it sits on midnight, where it passes.
- **2 (M2, part):** `buttonSizes.sm`, `chipClass`, the header language select, FAQ `summary` and the "forgot password" link are 44 px. Still open: the Blog/Learn menu links in `scripts/static-layout.mjs`, and the "শুরু করো" / "Learn" links on the static pages.
- **6 (H5, part):** every bottom-nav tab shows its name under the icon (12 px). Conversations uses the short label `nav.conversationsShort` ("Talk" in English), with the full name as `aria-label`. No label is cut at 360 px in Bangla or English.
- **10 (L1–L4):** `aria-label` on the top menu, the bottom tabs and the Account shortcuts `<nav>`; `aria-label` on the Progress goal ring; a lime or indigo focus ring on the Words and Courses search boxes; a hidden `role="status"` line in `QuizRunner` that reads out "right/wrong" and the answer.

---

## 4. Usability test script (30 minutes, one learner, one phone)

**Setup**
- Use the learner's own phone, on mobile data, not Wi-Fi.
- Clear the site data first, so it's a true first visit.
- Sit beside them and record the screen (with their permission).
- Speak their language. Don't help unless they're stuck for 60 seconds; note where they got stuck.

**Before (2 min)**
- Which phone is this?
- How do you usually learn Arabic words now?
- Do you read Bangla/Hindi easily? English? (Note the answer; don't test them.)

**Tasks**

1. **First look (1 min):** "Open lahjio.com." After 10 seconds, ask: "What is this? Who is it for? Is it free?" Note the time to first content and whether the language was right.
2. **Try without an account:** "Try one question without signing up." Count the taps; note whether they found "সাইন আপ ছাড়াই চেষ্টা করো".
3. **Sign up:** "Make an account the way you normally would." Watch: Google or email? Do they have an email? Mistakes in the second password?
4. **First lesson:** "Start your first lesson." Count the taps from the dashboard. On the first card: did the sound play? Do they find the 0.7× button? Do they read the "জেনে রাখুন" note?
5. **Interruption:** halfway through, say "Your phone rang, go back to home." Then: "Continue where you were." (Tests M5.)
6. **Quiz:** let them finish. Afterwards ask: "How many did you get right? What did you earn?"
7. **Progress:** "Where can you see how much you've learned?" (Progress is inside Profile on phones.)
8. **Next day (role-play):** "It's tomorrow. You open the app. What will you do?" Do they choose the next lesson or the reviews?
9. **Bad connection:** turn on airplane mode and say "Open a new lesson." Then turn it off: "Get it working again." (Tests H2.)
10. **No sound:** mute media and tap play; ask what they think happened. (Tests H3.)
11. **Help:** "The app isn't working for you. How would you ask for help?" Do they find the WhatsApp number?
12. **Home screen:** "Put Lahjio on your home screen like an app." Can they do it?

**After (5 min)**
- Ask for one thing that was easy and one that was hard.
- Would you use this tomorrow? When in your day?
- What would make you pay for it?
- Rate 1–5: "I could use this without help."

**Measure:** time to first content, taps to the first lesson, tasks finished without help, and any moment they said "what?" or tapped something twice.

---

## 5. Things only real users can tell you

- Whether the Bangla and Hindi pronunciation spelling matches how they actually hear the Arabic, and whether Saudis understand them when they say it.
- Whether the ElevenLabs voices and the phone's fallback voice sound Saudi enough to trust.
- When and where they study (bus, break, bed), so whether audio-first, offline or short sessions matter most.
- Whether the phone has an Arabic text-to-speech voice at all; this decides the no-audio fallback.
- Their real data budget, and whether 1 MB per lesson is acceptable.
- Whether তুমি or আপনি feels right from an app.
- Which of the 53 courses they would open first. The path order is a guess until people use it.
- Whether streaks and XP motivate them or feel childish.
- Whether they'd rather sign up with phone and WhatsApp than email and Google.
- How many would install it to the home screen, and whether they'd prefer the Play Store app.
- What they would pay, and how (STC Pay, mobile credit, a card).
