---
name: product-roadmap
description: "Agreed six-phase plan (2026-11-02) to turn Lahjio into a real product, from admin dashboard to paid courses."
metadata:
  node_type: memory
  type: project
  originSessionId: f7d3510b-14f1-486f-bc32-53b1df822860
  modified: 2026-11-02T23:25:00.219Z
---

Agreed on 2026-11-02. The user expects this plan to change as the app grows.

Status on 2026-11-03: Phases 1, 3 and 4 are done, and the Phase 5 code is done. The Bangla/English interface and a premium landing page are live. Next is content, then Phase 2 audio upload, then real-user testing. The repo's CLAUDE.md "Project status" and "What to do next" sections hold the full details.

1. **Phase 1, admin dashboard and Firestore content:** built and live since November 2026
2. **Phase 2, audio upload:** add recordings from the admin page. Confirm whether Firebase Storage needs the pay-as-you-go plan, and compare a free option such as Cloudinary. Still open: whether the user will add a payment card.
3. **Phase 3, better learning:** practice only "জানি না" words, quizzes, a progress page with streaks, Bangla login and signup pages.
4. **Phase 4, real lessons:** courses and topic lessons such as At the shop, Taxi and At work, with words, sentences, a short dialogue and a quiz, unlocking in order.
5. **Phase 5, test with real people:** installable PWA, analytics, feedback button, privacy page, account deletion, then 10 to 20 Bangladeshi testers in Riyadh.
6. **Phase 6, business:** free and paid tiers, payment methods chosen from what testers can use, the English course for Indian learners, then the Android app.

The user will record native audio and check the words themselves later.

**Why:** A word list alone won't be paid for. Expats need help with real situations, and Phase 5 tests demand before more is built.

**How to apply:** Follow this order unless the user changes it, and use [[database-design]] for all data work. This extends [[lahjio-startup]].
