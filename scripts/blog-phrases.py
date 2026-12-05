"""
Fill the phrase lists in the blog articles and Learn guides (public/<lang>/blog/, public/<lang>/learn/)
from the content packs.

In an article, a list is marked like this:
    <!-- PHRASES:jd-l1-03,jd-l1-02 -->
    <!-- /PHRASES -->
This script replaces whatever is between the two comments with one row per item:
a play button (audio/<itemId>.mp3), the Arabic, the pronunciation, the meaning and
the item's "Good to know" note. Bangla pages (lang="bn") get the Bangla fields,
every other page gets the English ones.

A sample conversation is marked like this (labels in the page's language;
a ">" before a label puts that line on the right, for "you"):
    <!-- DIALOGUE:Shopkeeper=wk-l4-02;>You=s7-d6-02 -->
    <!-- /DIALOGUE -->
and becomes chat bubbles, each with its own play button.

Run it again after changing the ids or the content packs:

    python scripts/blog-phrases.py
"""

import glob
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Every item from every content pack, by id
items = {}
for path in glob.glob(os.path.join(ROOT, "content-packs", "*.json")):
    with open(path, encoding="utf-8") as f:
        for item in json.load(f).get("items", []):
            items[item["id"]] = item

DIALOGUE = re.compile(r"(<!-- DIALOGUE:(.*?) -->)(.*?)(\n(\s*)<!-- /DIALOGUE -->)", re.S)
MARKER = re.compile(r"(<!-- PHRASES:([\w,-]+) -->)(.*?)(\n(\s*)<!-- /PHRASES -->)", re.S)


def row(item, bangla, indent):
    """One <li> for an item, in Bangla or English."""
    esc = html.escape
    say = item["bn_transliteration"] if bangla else item["en_transliteration"]
    mean = item["bangla"] if bangla else (item.get("english") or item["bangla"])
    note = item.get("note_bn") if bangla else item.get("note_en")
    label = "শোনো" if bangla else "Listen"
    audio = f"/audio/{item['id']}.mp3"
    if not os.path.exists(os.path.join(ROOT, "public", "audio", f"{item['id']}.mp3")):
        sys.exit(f"No audio file for {item['id']}")
    lines = [
        "<li>",
        f'  <button class="play" type="button" data-audio="{audio}" aria-label="{label}: {esc(say)}">▶</button>',
        '  <span class="phrase-text">',
        f'    <span lang="ar">{esc(item["arabic"])}</span>',
        f'    <span class="say">{esc(say)}</span>',
        f'    <span class="mean">{esc(mean)}</span>',
    ]
    if note:
        lines.append(f'    <span class="note">{esc(note)}</span>')
    lines += ["  </span>", "</li>"]
    return "\n".join(indent + "  " + line for line in lines)


def bubble(item, label, me, bangla, indent):
    """One chat bubble <li> for a sample conversation."""
    esc = html.escape
    say = item["bn_transliteration"] if bangla else item["en_transliteration"]
    mean = item["bangla"] if bangla else (item.get("english") or item["bangla"])
    listen = "শোনো" if bangla else "Listen"
    if not os.path.exists(os.path.join(ROOT, "public", "audio", f"{item['id']}.mp3")):
        sys.exit(f"No audio file for {item['id']}")
    lines = [
        '<li class="me">' if me else "<li>",
        f'  <button class="play" type="button" data-audio="/audio/{item["id"]}.mp3" aria-label="{listen}: {esc(say)}">▶</button>',
        '  <span class="line">',
        f'    <span class="who">{esc(label)}</span>',
        f'    <span lang="ar">{esc(item["arabic"])}</span>',
        f'    <span class="say">{esc(say)}</span>',
        f'    <span class="mean">{esc(mean)}</span>',
        "  </span>",
        "</li>",
    ]
    return "\n".join(indent + "  " + line for line in lines)


def fill(path):
    with open(path, encoding="utf-8") as f:
        page = f.read()
    bangla = '<html lang="bn">' in page

    def replace(match):
        start, ids, _old, end, indent = match.groups()
        missing = [i for i in ids.split(",") if i not in items]
        if missing:
            sys.exit(f"{path}: unknown item ids {missing}")
        rows = "\n".join(row(items[i], bangla, indent) for i in ids.split(","))
        return f'{start}\n{indent}<ul class="phrases">\n{rows}\n{indent}</ul>{end}'

    def replace_dialogue(match):
        start, spec, _old, end, indent = match.groups()
        rows = []
        for part in spec.split(";"):
            label, item_id = part.rsplit("=", 1)
            me = label.startswith(">")
            if item_id not in items:
                sys.exit(f"{path}: unknown item id {item_id}")
            rows.append(bubble(items[item_id], label.lstrip(">"), me, bangla, indent))
        rows = "\n".join(rows)
        return f'{start}\n{indent}<ul class="dialogue">\n{rows}\n{indent}</ul>{end}'

    page, dialogues = DIALOGUE.subn(replace_dialogue, page)
    new_page, count = MARKER.subn(replace, page)
    count += dialogues
    if count:
        with open(path, "w", encoding="utf-8", newline="") as f:
            f.write(new_page)
        print(f"{os.path.relpath(path, ROOT)}: {count} lists")


for lang in ("bn", "en"):
    for section in ("blog", "learn"):
        for page in glob.glob(os.path.join(ROOT, "public", lang, section, "**", "index.html"), recursive=True):
            fill(page)
