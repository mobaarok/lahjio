---
name: conversations-section
description: "Conversations section: built, deployed and the first 10 beginner conversations published on 2026-12-13; menu choice and import rules"
metadata:
  type: project
  modified: 2026-12-13
---

The Conversations section (roadmap step 3, summary in CLAUDE.md, "Conversations") went live on 2026-12-13: learner pages `/#/conversations` (Listen, Read, Your turn with 3 reply choices, results with XP), Admin > Conversations, conversation files in Admin > Import, Firestore rules published to `lahjio`, and the first 10 beginner conversations (`cv-*`, 83 lines, with audio) imported and published.

**Menu (owner's choice, "option 1"):** Conversations took the Words place in the phone tab bar. The Words library opens from a card on Practice and a "See all words" link under the word of the day. Desktop navbar: Courses, Conversations, Words, Practice, Progress, Learn (Quiz is linked from Practice and the dashboard).

**Why:** the owner wanted conversations in the Words tab slot and asked where words should go; Practice already holds the word tools.

**How to apply:**
- New conversations: write them in `scripts/content-packs/conversations.mjs` (beginner lines only use items from the recommended courses; the script stops otherwise), run it, load the file in Admin > Import, then Publish in Admin > Conversations.
- The file must carry copies of the items its lines use: a course import stored a word that already existed under the older id (e.g. `gc-l3-06` is saved as `dl-l2-10`), and the import finds the real id by id or by Arabic + Bangla (see [[shared-word-meanings]]).
- Import replaces drafts and never changes published or archived conversations; to change a published one, Back to draft, re-import, Publish.
- Not done yet: a native speaker hasn't checked the 10 (text or audio); word tiles for intermediate and advanced. Audio recipe: [[conversation-audio]].
