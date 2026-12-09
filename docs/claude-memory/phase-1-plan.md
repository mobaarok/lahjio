---
name: phase-1-plan
description: "Phase 1 (admin dashboard, Firestore content) and most of Phases 3-5 were built on 2026-11-03 in commit e25b03d; rules publish, logged-in testing, push and deploy are pending."
metadata:
  node_type: memory
  type: project
  originSessionId: f7d3510b-14f1-486f-bc32-53b1df822860
  modified: 2026-11-02T23:16:04.337Z
---

Status on 2026-11-03:

- Steps 1-3 were done and confirmed by the user (admin access, rules, 42 items imported).
- When the user asked to "do all phases", one local commit (e25b03d) built:
  - the full admin dashboard: items, categories, courses, lessons, feedback
  - content loaded from Firestore with a device cache, and words.json removed
  - Phase 3: practice modes, quizzes, spaced repetition, progress page, XP, streaks, daily goal, Bangla auth pages, password reset
  - Phase 4: courses and lessons that unlock in order
  - Phase 5 code: PWA manifest, privacy page, feedback, account deletion
  - a new mobile-first design and CLAUDE.md
- The user published the course rules on 2026-11-03.
- All flows were tested on local emulators, and fixes were committed as e33038b. Logout and deletion now land on Home, and deletion checks for a recent login first.
- The emulators need Java 21 and firebase-tools 15.34.2, both unpacked in the session scratchpad, not installed system-wide.
- Pushed and deployed live on 2026-11-03 at e33038b, and the live site was checked.
- On 2026-11-03 Claude created the real course "সৌদি আরবি: শুরুর কোর্স" (id luYFpqwN5ZDgPRR8uFck), published and free, with 5 published lessons: greetings 9, numbers 10, food 9, shopping 5, daily 9.
- The user also made mobarokhrsa@gmail.com an admin.
- On 2026-11-03 Claude added the Bangla/English interface (Hindi slot disabled) and a premium landing page in commit 67cd9c1. The user had it pushed and deployed live the same day, and moved version1 to 67cd9c1 too. The real course has languages ["bn"] only, so English users see "coming soon" until "English learners" is ticked in admin.
- On 2026-11-03 the user asked for a safe restore point: the branch version1 marks the last known-good release. The user moves it forward on request; it was at 67cd9c1 on 2026-11-03. Don't commit to version1 directly; new work goes on main.
- Not built:
  - Phase 2 audio upload: the admin form takes an audio path or link instead
  - Phase 5 real-user testing
  - Phase 6 payments and the Android app

**How to apply:** Check this status before suggesting next work. Follow [[database-design]] and [[readable-code]].
