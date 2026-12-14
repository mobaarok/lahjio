---
name: conversation-audio
description: "Conversation lines get one ElevenLabs take each in the speaker's voice: Sultan for the other person, Abdulrahman for the learner's side"
metadata:
  type: project
  modified: 2026-12-13
---

Conversation audio is one file per line, `public/audio/conv/<conversationId>-<lineId>.mp3`, in the voice of whoever speaks: the other person (speaker `a`) is Sultan `UF91E28OCq9e1PjZKjWd`, the learner's side (`b`) is Abdulrahman `KfYUTAF49N2CPU3iKuMi`. Lines with the same text and voice share one take. The first 10 conversations (80 takes) cost 681 credits on 2026-12-13.

**Why:** learners must hear two different people talking; Abdulrahman is the voice of every item, so the learner's own lines sound like the words they studied. Items keep their own male + female recipe.

**How to apply:** follow "Conversations" in `AUDIO.md` (helper `scripts/audio-takes/conv.mjs`: prompts, grab, place). Add vowel marks for new tricky words to its `SAY` table before generating. After placing, rebuild the conversations file so lines get their `audio` path, commit, deploy, then re-import (Back to draft first if published). Related: [[conversations-section]], [[audio-sessions-save-tokens]].
