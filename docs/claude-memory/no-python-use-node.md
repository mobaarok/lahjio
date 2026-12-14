---
name: no-python-use-node
description: "Python isn't installed on the owner's computer (only the Windows Store shortcut), so new generator scripts are written in Node"
metadata:
  type: reference
  modified: 2026-12-13
---

On 2026-12-13 `python` on the owner's Windows computer is only the Microsoft Store placeholder; no Python is installed, so the Python course scripts in `scripts/content-packs/` and `scripts/blog-phrases.py` can't run here.

**Why:** found when building the conversations file; Node 24 is installed and used for everything else.

**How to apply:** write new generators in Node (`.mjs`), like `scripts/content-packs/conversations.mjs`. To change a Python-built course pack, edit the `.py` script and rebuild with `node scripts/content-packs/pypack.mjs <script>.py` (made 2026-12-13; reads the script's course(...) calls and writes the same JSON as make_pack; checked byte for byte on speaking.py and social.py). Other scripts may use helpers it doesn't know yet: run with `--check` first. Don't install Python without asking. Related: [[conversations-section]].
