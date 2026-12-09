---
name: audio-sessions-save-tokens
description: "Owner wants audio sessions to use few tokens; follow AUDIO.md only, don't explore the project code"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 814e1081-c19a-43d1-a4bb-e3d0a6ab15d0
  modified: 2026-12-09T22:53:50.424Z
---

For audio-making sessions, don't read or query the project code, content packs or make-audio.mjs; follow `AUDIO.md` only, and keep progress messages short (per course, not per batch).

**Why:** on 2026-12-10 the owner said exploring the whole project drained too many tokens.

**How to apply:** start an audio session by reading `AUDIO.md`, then run `scripts/audio-takes/next.mjs`. Always ask `creative_get_flow_run_status` for exactly 20 sessions so the result goes to a file. Related: [[audio-backlog]].
