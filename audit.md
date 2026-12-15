# Lahjio QA and security audit

Date: 2026-12-15. Read-only audit of the code (branch `version2`) and the live site https://lahjio.com.
Nothing was changed, deployed or written to Firestore during the audit.

Notes on the setup:

- The site runs on **GitHub Pages**, not Firebase Hosting.
- There is no Firebase Storage and no `storage.rules`.
- `firebase.json` only points to the rules and the emulators.
- Lighthouse was not run (not installed).

Line numbers are as of this date; check them again before fixing.

---

## Critical (fix before more users arrive)

### 1. Every new visitor downloads all the content, about 2,700 Firestore reads

- **Where:** `src/lib/content.js:51-98`, called from `src/pages/Landing.jsx:37`, so guests do it too.
- **What happens:** the app loads every published item (2,357), lesson (221), course, category and conversation on a device's first visit. Every admin edit bumps `meta/content.version`, so every returning learner downloads everything again on their next visit.
- **Why it matters:** the free plan allows 50,000 reads a day. That runs out after about 18 new or refreshed devices. When it does, the app stops working for everyone until the next day, which a social-media post or the 10 to 20 tester phase could easily cause. If you're on Blaze, it's real money instead. Each new device also downloads about 1 MB of data (the saved copy is 966 KB).
- **Status:** both fixes done 2026-12-15 and deployed (Deploy 5c5e3e1). The landing page uses `meta/content.summary` (`useSiteSummary`). Everything else loads `content/content.json`, made at each deploy by `scripts/export-content.mjs`. Firestore is used only when content changed after the last deploy; Admin shows a notice then.
- **Fix:**
  - Short term: on the landing page, show the live numbers from a small stored doc (for example, counts in `meta/content`) instead of calling `useContent()`.
  - Proper fix: at deploy time, write the published content to a static file such as `public/content/<version>.json`, served free from GitHub Pages' CDN. The app then reads only `meta/content` from Firestore and fetches that JSON when the version changes.

---

## High

### 2. Someone could get admin access by faking an email

- **Where:** `src/lib/adminAccess.js:49-51` finds the person by the `email` field in `users/{uid}`, which the learner's own device writes. `firestore.rules:80-87` doesn't check that field.
- **What happens:** an attacker can store someone else's email in their profile. They can also sign up with that email directly, because nothing checks email ownership (see 3). If you later add that email in Admin > Admins, the attacker's account might be the one picked (`limit(1)`), and it becomes an admin.
- **Status:** fixed 2026-12-15 and deployed. The rules are published in `lahjio`.
- **Fix, both parts:**
  - In the rules, on create and update: `request.resource.data.email == request.auth.token.email && request.auth.token.email_verified == true` (or block learners from writing `email` at all).
  - In `findUserByEmail`, drop `limit(1)` and refuse when more than one profile matches. Also check that the profile's email is verified.

### 3. Email addresses are never verified

- **Where:** there is no `sendEmailVerification` anywhere in `src/`.
- **Why it matters:** anyone can sign up with someone else's email. That makes issue 2 possible, and password-reset and delete-account emails can go to people who never signed up.
- **Status:** fixed 2026-12-15 and deployed.
- **Fix:** call `sendEmailVerification(user)` after email signup. Show a "check your inbox" banner until `user.emailVerified` is true. Google sign-in is already verified.

### 4. The main JavaScript file is large for mobile data

- **Status:** done 2026-12-15 (tested on a local build and with the emulators, deployed 2026-12-15 as Deploy 0c61a90). Main file 746 KB → 157 KB; Firebase (294 KB) and React (258 KB) in their own cached files; Hindi/Urdu texts, Login, Signup and Not found load only when needed. First visit 800 → 709 KB (238 → 215 KB gzipped); after later deploys returning visitors download about 44 KB instead of about 219 KB.

- **Numbers:** `dist/assets/index-*.js` is **758 KB (224 KB gzipped)**, and Vite warns about chunks over 500 KB. `CLAUDE.md` still says 385 KB, so that note is out of date.
- **Why:** Firebase Auth and Firestore are in the main file. The landing page, dashboard, login and signup are loaded up front, not lazy-loaded.
- **Fix:**
  - In `vite.config.js`, put Firebase in its own file (`build.rolldownOptions.output` chunking, or `manualChunks: { firebase: [...] }`) so phones keep it cached across deploys.
  - Lazy-load `Home`/`Dashboard`, `Login` and `Signup` (`src/App.jsx:5-8`).
  - Load Google Analytics after the first screen has shown.

### 5. The Firebase SDK is old, and `npm audit` reports 20 vulnerabilities (2 critical, 6 high, 12 moderate)

- **Status:** done 2026-12-15 (tested in the emulators: login, admin import and publish, a lesson and its quiz, saved progress and XP, the backup script; not yet deployed). `firebase` 9.14 → 13.5, `firebase-admin` 13.10 → 14.6; `npm audit` finds 0 vulnerabilities. Firestore 13 makes the Firebase file bigger (294 → 439 KB, 90 → 131 KB gzipped) even though `re2js`, a regex library only its unused "pipelines" need, is replaced by `src/lib/stubs/re2js.js` (`resolve.alias` in `vite.config.js`).

`firebase` is 9.14.0, from 2022.

| Package | Severity | Comes from | Fix |
|---|---|---|---|
| `websocket-driver` ≤0.8.2 | critical | firebase → database (Node side) | `npm audit fix` |
| `cross-spawn` 7.0.0-7.1.0 | critical | dev tooling | `npm audit fix` |
| `ws` 8.0-8.22.2 | high | firebase → auth-compat → selenium | `npm audit fix` |
| `protobufjs`, `@grpc/proto-loader`, `@firebase/firestore(-compat)`, `firebase` | high | firebase 9 | upgrade firebase (major) |
| `firebase-admin` chain (`teeny-request`, `@google-cloud/storage`) | moderate | dev only (backup scripts) | update `firebase-admin` |

- Most of these run only in Node or on your computer, not in learners' browsers, so the real risk is low.
- Still, upgrade `firebase` to the current major. Test login, lessons and admin in the emulators first, because the major versions change some behaviour.

---

## Medium

### 6. No security headers

- **Status:** CSP done 2026-12-15 (local, tested on an emulator build, not yet deployed). `vite.config.js` adds a CSP `<meta>` tag to `index.html` in every build (not in `npm run dev`, which needs inline scripts). It allows only our own files, Google Fonts, Firebase, Google sign-in and Google Analytics, and blocks plugins and injected inline scripts. HSTS, `X-Content-Type-Options` and `frame-ancestors` still need Cloudflare or Firebase Hosting. When the app starts using a new outside service, add its address in `vite.config.js`.

GitHub Pages can't set them, so the site has no HSTS, CSP, `X-Content-Type-Options` or `X-Frame-Options`/`frame-ancestors`, and the admin pages could be framed by another site.

- **Fix:** put Cloudflare's free plan in front and add the headers there. Or move to Firebase Hosting, which sets them in `firebase.json` (`hosting.headers`).
- **Quick win now:** add a CSP `<meta http-equiv>` in `index.html` allowing `'self'`, `fonts.googleapis.com`, `fonts.gstatic.com`, `*.googleapis.com`, `www.googletagmanager.com`, `www.google-analytics.com` and the Firebase auth domain. A meta tag can't set `frame-ancestors`.

### 7. Hashed assets are only cached for 10 minutes

Every file, including `index-*.js` and the audio, comes with `Cache-Control: max-age=600`. Phones re-check them every 10 minutes on mobile data. The same Cloudflare or Firebase Hosting move fixes this:

- `assets/**` and `audio/**`: `public, max-age=31536000, immutable`
- `index.html`: `no-cache`

### 8. "Deleted" accounts can still use their data, and the deletion can be undone

- **Status:** fixed 2026-12-15 in `firestore.rules` (tested in the emulators, published in `lahjio` 2026-12-15).

- **Where:** `firestore.rules:79` lets a learner hard-delete their own `users/{uid}` doc and then create it again without `is_deleted`.
- The sign-out of deleted accounts happens only in the app (`AuthProvider`). Through the API, a deleted user can still read and write their own progress.
- **Fix:**
  - Change it to `allow delete: if false;`.
  - On the progress subcollections, require that the profile isn't marked deleted: `get(/databases/$(database)/documents/users/$(userId)).data.get("is_deleted", false) != true`.
  - The comment at `firestore.rules:82-83` ("only the owner can, in the Firebase Console") is now out of date.

### 9. Learners can write any fields to their own profile

- **Status:** fixed 2026-12-15 in `firestore.rules` (tested in the emulators, published in `lahjio` 2026-12-15). Values are checked only on the fields a write changes, so older profiles keep working.

XP, streaks, name and email aren't type- or size-checked, so a learner can give themself 10 million XP, a 1 MB name, or a fake email (see 2).

- **Fix:** add `request.resource.data.keys().hasOnly([...])` plus type and length checks to the `users` rules.

### 10. Activity and feedback have no limits

- **Status:** fixed 2026-12-15 in `firestore.rules` (tested in the emulators, published in `lahjio` 2026-12-15). Feedback rate limit added 2026-12-15 (tested in the emulators; **rules not yet published, code not yet deployed**): one message a minute per learner. The app writes the message and `feedback_limits/{uid}` (`last_sent_at`, `last_feedback_id`) in one batch, and the rules accept the message only when that doc points at it and a minute has passed. A plain `addDoc` to `feedback` is now refused, so the Android app must send feedback the same way.

- `activity` accepts any `day` string, so one user can create unlimited documents. Fix: add `request.resource.data.day.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$')` and `keys().hasOnly(["uid","day"])`.
- `feedback` has no rate limit. Fix: limit keys and check `created_at == request.time`.

### 11. WhatsApp and Facebook shares show no picture

- **Status:** fixed 2026-12-15 and deployed. `public/og-image.png` (Bangla) and `og-image-en.png` (English), made from `brand/social/og-image.html` by `node scripts/make-og-image.mjs`. `index.html` and the Bangla static pages use the Bangla picture, the English pages the English one (`scripts/static-layout.mjs`).

`index.html` has no `og:image` and no `twitter:card`.

- **Fix:** add a 1200×630 PNG and include `og:image`, `og:image:width`/`og:image:height` and `twitter:card=summary_large_image`.

### 12. lahjio.com/courses shows GitHub's English 404 page

- **Status:** fixed 2026-12-15 and deployed. `public/404.html` sends app addresses to their `/#/` form and shows a Bangla and English "page not found" for the rest.

The app uses `#/` links, so deep links without the `#` fail.

- **Fix:** add a `public/404.html` that sends `/<path>` to `/#/<path>` and keeps the static `/bn/` and `/en/` pages.

### 13. Admin > Analytics will get expensive as learners grow

`src/lib/analytics.js:30,38,177` reads every user, every lesson result and, with "Load word stats", every progress doc, with no limit. This was already planned (move the sums to a daily Cloud Function); do it before roughly 500 active learners.

### 14. Offline

- **Status:** done 2026-12-15 (tested on an emulator build with the web server and Firebase switched off; not yet deployed). No new packages:
  - `src/service-worker.js` is a template; the `lahjio-service-worker` plugin in `vite.config.js` fills in the build's file list and writes `dist/sw.js`, registered in `src/main.jsx` (builds only). It keeps the app files (not the admin pages) for offline start, and saves each audio file and font when first used (up to 800, cache-first, with byte ranges for the audio player).
  - `src/firebase.js` turns on Firestore's offline cache (IndexedDB): offline, progress loads from the phone and new answers are kept there and sent when the phone is back online.
  - The content copy is still in `localStorage` (moving it to IndexedDB is left for later).

There's no service worker, so the app needs a network to load the app files. The 966 KB content copy is in `localStorage` and is parsed on the main thread on every visit, which is slow on cheap Android phones.

- **Fix:** add a small service worker for the app files (for example `vite-plugin-pwa`). Later, move the content copy to IndexedDB.

---

## Low / nice to have

- **`.env` is committed.** It holds only the Firebase web config, which is public by design and already in the bundle, so it isn't a leak. Do these in the Google Cloud Console:
  - Restrict the API key to HTTP referrers `lahjio.com/*` and `localhost`, and to the Firebase APIs only.
  - Done 2026-12-15 (owner): `lahjio.app` removed from Auth's "Authorized domains".
- **Fonts:** done 2026-12-15 (not yet deployed): self-hosted with Fontsource packages, imported in `src/main.jsx`; no request to Google, and only the scripts a page uses download. Was: four Google Font families load as render-blocking CSS. Self-host only the needed subsets, or at least preload the Bangla and Arabic files.
- **Google Analytics** loads without a consent prompt. The English text mentions analytics, but check that the Privacy page names Google Analytics.
- **RTL:**
  - `<html dir>` follows the language (`src/context/LocaleContext.jsx:30`), and every Arabic text has `lang="ar" dir="rtl"`.
  - Done 2026-12-15 for the language picker (`ps-3 pe-7`, `ms-1`); `left-5` in Flashcard already had `rtl:` versions, the `text-right` ones are in the English-only admin, and the rest are decorative circles. Was: a few physical classes (`ml-`, `pl-3`, `pr-7`, `left-5`, 8× `text-right`) could become logical ones (`ms-`, `ps-`, `start-`, `text-end`) so they flip correctly in Urdu.
  - Fixed 2026-12-15: the Arabic line in `AuthCard.jsx` now sits at the start of the panel in every language (was `dir="rtl"` with `text-left`).
  - Done 2026-12-15: Hindi uses Hind, Hind Siliguri's Devanagari partner font. Was: no Devanagari web font.
  - Urdu uses Naskh, not Nastaliq. That's acceptable.
- `console.warn` at `src/pages/Signup.jsx:63` logs an error object only. That's fine.

---

## Checked and fine

**Code:**

- No `dangerouslySetInnerHTML`, `eval`, leftover TODOs or `debugger`.
- No `onSnapshot` listeners that could leak.
- No Tailwind class names built from template strings.
- Logged-in routes are guarded in the UI, and every private path is also protected by the rules (`isOwner` / `isAdmin`).
- `firebase-admin` is only in dev scripts, and the built bundle contains no admin credentials.
- `tools/`, `backups/` and `.env.elevenlabs` are git-ignored.
- Admin pages are lazy-loaded.

**Live site:**

- The Let's Encrypt certificate is valid until 2027-02-12.
- http→https and www→apex both redirect with 301.
- `/.env` returns 404.
- `robots.txt` allows everything, the sitemap has 53 URLs, and there's a canonical link, a meta description and no `noindex`.
- There are no console errors, failed requests or mixed content.

---

## Manual test checklist (real Android phone, mobile data, test accounts)

1. **Sign up with email:** the confirmation arrives, and the phone-number field accepts a Saudi and a Bangladeshi number.
2. **Sign up with a fake or someone else's email:** it currently works. After fix 3, check that the app asks for verification.
3. **Google sign-up and login**, from Chrome and from the home-screen PWA.
4. **Password reset:** the email arrives (check spam), the link works on the phone, and the new password works.
5. **First visit on 4G with the cache cleared:** time until the landing page and the Courses page are usable.
6. **Complete a lesson:** the learn stage, quiz and results. Then close the app, reopen it, and check that XP, streak and the next lesson unlocked are kept.
7. **Audio:**
   - A real recording (`s7-d1-*`) plays both voices fully. This tests the old Android "Info frame" bug.
   - An item with no file falls back to the phone's Arabic voice.
   - The 0.7× button works.
   - Audio still works with the phone on silent or vibrate.
8. **Offline:** turn on airplane mode mid-lesson, then reopen the app offline. Check what fails, and that it recovers when you're back online.
9. **Two devices on one account:** progress made on phone A appears on phone B.
10. **Languages:** switch to Urdu and check that the whole layout mirrors and nothing overflows. Switch to Hindi and check the English content notice.
11. **Delete account:** check that you're signed out, that logging in again is blocked with the notice, and that Admin > Users shows "Deleted" and Restore works.
12. **Try to read another user's data:** with test account A signed in, open DevTools via `chrome://inspect` and run `getDoc(doc(db,"users","<B's uid>"))` and a read of `users/<B>/progress`. Both must fail with "permission denied". Also check that `/#/admin` sends A home, and that writing an `items` doc fails.

---

## Top 5 things to fix first

1. **Stop guests and new devices from downloading the whole library** (Critical 1). At minimum, take `useContent()` out of the landing page.
2. **Lock the `email` field in the rules and make Admin > Admins refuse duplicate matches** (High 2).
3. **Add email verification** (High 3).
4. **Tighten the user rules:** no hard delete, field checks, the `activity` day format (Medium 8 to 10). It's one `firestore.rules` change you can test in the emulators. Publish the rules afterwards.
5. **Add `og:image` and a `404.html`** (Medium 11 and 12). Both are quick and help with sharing.
