---
name: android-app-design
description: "Android app redesign canvas (2026-12-16): game style, pages 'ready now' vs 'needs project updates', where the files are"
metadata:
  type: project
  modified: 2026-12-16
---

**Decision (owner, 2026-12-16):** the Android app gets a "little game style" redesign: Duolingo-like
path, streak, XP and rewards, with Lahjio's real-life content and a Quick help tab. No hearts/lives,
no mascot, no leagues for now.

**Where:** canvas https://claude.ai/artifact/HjyXbKsstCJ6zykHhQu1bg; a copy of its files is in
`docs/android-app-design/` (see its README). Page 1 "All screens" is the full design and the owner
asked to keep it as it is. Page 2 "Ready now" (`Now-*`) = screens the current website and Firebase
data support; page 3 "Needs project updates" (`Later-*`) = new features (job field, push reminders,
guest save, Quick help phrasebook, course downloads, badges, chest, share card).

**How to apply:** when building the Android app, start from page 2. Anything from page 3 that changes
Firestore (job field, badges, reminder time, feedback topics) must be agreed with the owner first and
kept compatible with the web app and `firestore.rules`.
