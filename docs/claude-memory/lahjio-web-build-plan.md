---
name: lahjio-web-build-plan
description: "Roadmap and not-yet-built decisions for the Lahjio web app; All 15 steps were built and deployed by 2026-11-02."
metadata:
  node_type: memory
  type: project
  originSessionId: f7d3510b-14f1-486f-bc32-53b1df822860
  modified: 2026-11-01T22:18:53.977Z
---

- [stated] Steps 1-8 are finished as of 2026-11-02: setup, routing/layout, Home page, Firebase setup, AuthContext + useAuth, email signup/login, Google login + logout, protected route
- [stated] Step 8 protects Flashcards only; on 2026-11-02 the user chose to keep Words public for anyone for now
- [stated] Step 9 was built on 2026-11-02 as src/data/words.json with 42 starter words; Claude wrote the Arabic, Bangla, English and both transliterations, and a native speaker has not reviewed them yet
- [stated] Each word has id, category_id, category (English), bn_category, arabic, bangla, english, bn_transliteration, en_transliteration and audio, which suits both the English and Bangla courses in [[lahjio-startup]]
- [stated] Step 10 was built on 2026-11-02: word list page with card/list view, search and category filter
- [stated] Step 11 was built on 2026-11-02: Web Speech audio button on each word; the user confirmed the sound works
- [stated] Step 12 code was built on 2026-11-02: playWord plays a word's audio file and falls back to Web Speech; no real recordings exist yet, and they go in public/audio with the path set in the word's audio field (for example audio/1.mp3)
- [stated] Step 13 was built on 2026-11-02: flashcards with flip animation, next/previous and shuffle, confirmed good by the user; Bangla pronunciation shows on both sides at the user's request
- [stated] Step 14 code was built on 2026-11-02: "জানি/জানি না" buttons save to users/{uid}/progress/{wordId} via useProgress; rules are in firestore.rules. The user set up Firestore in the Console and confirmed saving works
- [stated] Step 15 was deployed on 2026-11-02 with `npm run deploy` to https://mobaarok.github.io/lahjio-beta/; the user added mobaarok.github.io as an Authorized domain and confirmed live Google login works; the repo is public
- [stated] Word list data starts as a local JSON file and may move to Firestore later
- [stated] Each word has an optional audio field, falling back to the Web Speech API (ar-SA) when there is no file
- [stated] Google login needs the GitHub Pages domain added as an Authorized domain in the Firebase Console at the deploy step
- [stated] The public Firebase API key is acceptable, but Firestore use needs proper security rules

**Why:** These decisions and the step order are not visible in the code yet.

**How to apply:** Check the latest commit before relying on the step status, since it moves as work lands. Part of [[lahjio-startup]].
