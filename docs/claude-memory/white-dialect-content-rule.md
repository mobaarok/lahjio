---
name: white-dialect-content-rule
description: "Lahjio content uses Saudi \"white dialect\" (one word per meaning); other regional words go in the Good to know note"
metadata:
  node_type: memory
  type: project
  originSessionId: 2fd4bd1a-b41e-44f0-870b-3c44befdf12f
  modified: 2026-12-03T18:29:09.631Z
---

Decided 2026-12-03 with the owner: Lahjio's word lists and content (including the planned ~2,000-word core list, 500 / 1,000 / 2,000 levels) teach the Saudi **white dialect** (اللهجة البيضاء), not separate Najdi and Hijazi columns.

How to pick the one word per meaning:
1. Same word in both regions: use it.
2. They differ: the word understood across all of Saudi Arabia (often Gulf-wide), e.g. إيش for "what", طيب for "okay", الحين for "now", أبغى for "I want".
3. Still a tie: the Riyadh form (most learners live there).

Other regional words that learners will often hear (e.g. Najdi وش for "what") go in the item's existing `note_bn` / `note_en` ("Good to know"), only where Claude judges it important, roughly 50-100 very common words. No new Firestore fields.

**Why:** learners need one word to say that everyone understands, but must still recognise common Riyadh street words; reusing the note field keeps the data compatible with the Android app.

**Do not touch the live courses (owner, 2026-12-03):** when building the 2,000-word list, change nothing in the 13 current courses, their 773 items or their content packs / build scripts, even where an item uses a non-white-dialect word (e.g. وش). They are live and already have generated audio. New words go in new files only; existing items that overlap are just marked as "already in app". Any fix to a live item is the owner's call, item by item.

**How to apply:** follow this in any new content pack or word list. The ~1,200 new words (beyond the 773 existing items) are not generated yet; the owner decides when to start. Related: [[lahjio-startup]], [[database-design]].
