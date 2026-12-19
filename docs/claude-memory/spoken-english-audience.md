---
name: spoken-english-audience
description: Spoken English course is for anyone in Bangladesh (not the Saudi expats), with American English audio
metadata:
  type: project
---

The planned Spoken English course (`/spoken-english/`, plan in `docs/spoken-english/GUIDELINE.md`) is for **anyone in Bangladesh who wants to speak English** (owner's decision, 2026-12-19), not the Saudi expat audience of the Arabic app. Owner stressed two groups: **students**, and **people who want to speak English fast** (a "Speak in 30 days" Fast track is planned; wording "start speaking", never "fluent in 30 days").

**Why:** the owner wants it as a separate product for the Bangladesh spoken-English market.

**How to apply:** examples use taka, Dhaka life, bKash, university, office, interviews and online clients; no Saudi situations. Name: "Lahjio Spoken English" (Bangla suggestion লাহজিও স্পোকেন ইংলিশ). Build: inside the current app at `#/english`, plus a static landing page at `/spoken-english/`. XP, streak and daily goal: separate for English (`users/{uid}/en_stats/summary`). Speech check: browser speech recognition allowed, with a notice, a skip button and a Privacy page line. Review: the owner reviews every course before publishing. Android: will get Spoken English later, so keep the en_* data shape stable and documented. Final exams: after every level and after the Fast track (70% pass, retake after 24 h, completion certificate image, never "CEFR certified", next level not locked). Free: everything for now (paid parts decided later). Accent: American English audio (decided 2026-12-19); exercises accept British and American spellings. All section 12 questions decided 2026-12-19. Phase 1 built 2026-12-19 (not deployed): `#/english` pages (src/pages/english/, plan data in src/lib/english/levels.js), course switch (components/CourseSwitch.jsx, lib/track.js, saved as `lahjio-track` in localStorage), static landing page public/spoken-english/index.html. Lessons follow the research-backed method list in GUIDELINE.md section 4b.
