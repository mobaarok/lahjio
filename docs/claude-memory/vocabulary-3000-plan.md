---
name: vocabulary-3000-plan
description: "Agreed plan (2026-12-03) for Lahjio's 3,000-word core vocabulary, taught mainly through phrases"
metadata:
  node_type: memory
  type: project
  originSessionId: 2fd4bd1a-b41e-44f0-870b-3c44befdf12f
  modified: 2026-12-05T15:31:36.441Z
---

**Status 2026-12-05: the owner deleted all of this work at their request** (branch `version2` locally and on GitHub, the plan docs, the Level 1 draft and the demo lesson). Nothing of it exists in the repo now; `main` and `version1` stay at `ef3f1eb`. The notes below record what was discussed, in case the owner brings it back; don't assume the plan is still wanted.

Agreed in chat 2026-12-03 (plan only; owner says when to start building):

- This is Lahjio's **master course path**, working name "Ultimate Arabic Pro": the main zero-to-fluent path, not just a vocabulary list. The 13 live courses stay alongside it, unchanged, for quick practical needs; the master path is for serious learners who want to become fluent (owner, 2026-12-03). Full plan in the repo at `docs/master-course-path.md`. The plan docs and a version2 README live only on branch `version2` (commit 599eece, pushed 2026-12-03, made from `ef3f1eb`); `main` and `version1` stay at `ef3f1eb` without them. The owner calls it the "Lahjio Arabic Pro master course".

- Goal: 3,000 base words of Saudi white dialect ([[white-dialect-content-rule]]). Levels 1-3 (2,000 words) first; Level 4 "Advanced" (words 2,001-3,000) only after the Phase 5 real-user test, picked from what learners need, and a likely paid course later.
- Levels: 1 Survival (~500), 2 Simple talk (~500), 3 Daily life (~1,000), 4 Advanced (~1,000).
- **Taught through real-life situations** (owner, 2026-12-03): each unit is a real expat situation (baqala, taxi, boss, landlord) with a short dialogue, key phrases, a swap pattern, natural-speed listening, a "your turn" reply, then spaced review. The 3,000 words are tracked behind the scenes, placed in situations. Needs a dialogue feature and "your turn" questions in the app later (roadmap step 3 `dialogue` field).
- **Never change the current database (owner rule, 2026-12-03):** no edits, renames, removals or new fields on any existing Firestore collection, field or document (items, categories, courses/lessons, meta/content, admins, users profile fields, progress, lesson_progress, activity, feedback). Only add new collections/documents; existing security rules stay, new rules are only added. **Why:** live app, live audio and the Android app depend on it.
- **Own database (planned 2026-12-03, not built):** new collections only, live ones untouched: `paths/{id}` with `levels/` and `lessons/` (dialogue, phrase_ids, patterns, word_ids, note), top-level `phrases/` (word-by-word `words` breakdown + note) and `words/` (3,000-word bank with forms + note), `meta/path_content`, and `users/{uid}/path_progress` + `path_lesson_progress`. Ids like uap, uap-l1, uap-l1-03, uap-l1-03-p02, w0012. Load per level + device cache to stay within free-plan reads. Full plan: `docs/master-path-database.md`.
- Count by base words, teach through phrases: each word appears inside 1-3 short real phrases. Plus ~50 sentence patterns (أبغى ___، وين ___؟، كم ___؟، ما أقدر ___) and the common forms of the top ~150 verbs (I / you m / you f / he / we, command, negative) and pronoun endings (بيتي، بيتك).
- The 773 live items count toward the total but are never changed ([[white-dialect-content-rule]]); new content goes in new files/courses only.
- Work order: master list (spreadsheet) with level/topic and "already in app" mark -> phrases -> native-speaker review -> new content packs -> audio -> import.

- **Level 1 draft (2026-12-03, uncommitted on version2; owner said "not now" to committing):** `scripts/master-path/level1_data.py` (22 situations, 486 words) + `build_level1.py` -> `docs/master-path/level-1-words.csv` and `level-1-situations.md`. 298 already in live items, 12 maybe, 176 new. Waiting for the owner's review.

**Why:** Arabic words change form a lot, so learners remember and use phrases better than single words; patterns let them build their own sentences.

**How to apply:** use this structure when the owner asks to start the word list.
