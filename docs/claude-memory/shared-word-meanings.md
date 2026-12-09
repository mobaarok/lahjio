---
name: shared-word-meanings
description: "Same Arabic with a different meaning becomes a new item (own id); same Arabic and same meaning is shared"
metadata:
  node_type: memory
  type: feedback
  originSessionId: edb28c87-6cfa-4ee8-a37a-160f0377b243
  modified: 2026-12-09T17:39:49.936Z
---

When a new course needs an Arabic word that already exists in another course with a different meaning, make a **new item with the same Arabic** and the new meaning (its own id, pronunciation and audio). Don't merge the meanings into one item and don't reword the Arabic. Examples: الصالة = `jn-l3-02` living room and `at-l2-02` airport terminal; أصلي = `jsl-l2-05` aṣli (original) and `ev-l2-08` aṣalli (I pray).

**Why:** the owner wants learners to meet the real word people use; items are linked by id, so two items with the same Arabic are fine (decided 2026-12-09). Separate items also handle words spelled alike but pronounced differently.

**How to apply:** Admin > Import now treats an item as the same word only when Arabic AND Bangla meaning match (`wordKey` in `src/lib/contentPack.js`); Admin > Items blocks only an exact duplicate and shows a notice for the same Arabic with another meaning. Same Arabic with the same meaning: copy the existing row exactly. If a shared item would lose a note the course depends on (Broken Arabic course), write a fresh example sentence. Related: [[white-dialect-content-rule]].
