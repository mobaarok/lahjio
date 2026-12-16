# Lahjio Android app design (2026-12-16)

Screen designs for the redesigned Android app, made as a Claude design canvas.
View them at https://claude.ai/artifact/HjyXbKsstCJ6zykHhQu1bg (private to the owner until shared).

This folder is a copy of the canvas files, kept so the design is in the repo. The
`.dc.html` files need the canvas to render (they load its `support.js`), so open the
link above to look at or play through them. Nothing here is part of the website build.

## Pages on the canvas

- **All screens:** the full design (files without a prefix), 48 phone screens plus `TabBar.dc.html`.
- **Ready now (website has it):** `Now-*.dc.html`. Screens that use only what lahjio.com and the
  `lahjio` Firebase project already have, trimmed to match (no chest or badges on the path, no
  answer-streak pill, no job, reminders, sound or downloads in Settings, no feedback topics, 4 tabs).
- **Needs project updates:** `Later-*.dc.html`. Pick your job, reminders (push), guest save,
  Quick help and Show to a Saudi, downloads and offline page, streak milestones, chest, badges,
  step unlocked, course complete and share, plus the full versions of the trimmed screens.

`canvas.json` holds the layout, page list and notes.

## Design decisions

- Duolingo-style structure (path, streak, XP, short lessons, rewards) with real-life content
  and a Quick help tab; no hearts/lives, no childish mascot, no leagues for now.
- v3 look of the website: midnight `#13102B`, indigo `#5145E5`, lime `#C8F26D`, peach `#FF8A6B`,
  paper `#F6F4EF`; fonts Hind Siliguri, Bricolage Grotesque, Noto Naskh Arabic; the smiling-face logo.
- Bangla interface; pronunciation big, Arabic small; 44 px tap targets; daily goal counts answers.
- Sample numbers (streak, XP, the name মোহাম্মদ করিম) are mock data. Quick help phrases were written
  for the design and need a native-speaker check.
