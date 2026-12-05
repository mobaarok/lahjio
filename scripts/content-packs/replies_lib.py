# Shared helpers for the "Build your reply" files (shape in src/lib/reply.js).
# A course script lists, per lesson, which item each exercise uses and a
# hand-written scene. Prompt and answer come from the item itself, so they
# always match what the lesson teaches; wrong tiles are words from the
# lesson's other items.
import json, os, random, re

HERE = os.path.dirname(os.path.abspath(__file__))
PACKS = os.path.join(HERE, "..", "..", "content-packs")

ARABIC = re.compile("[؀-ۿ]")
PUNCT = re.compile(r"[,?.!।]")


def clean_meaning(text):
    """'Hello (warm)' -> 'Hello'. Explanations in brackets aren't tiles."""
    return re.sub(r"\s*\(.*?\)", "", text or "").strip()


def bare(word):
    return PUNCT.sub("", word).lower()


def S(item_id, scene_bn, scene_en):
    """Say it: see the meaning, build the pronunciation."""
    return ("to_pronunciation", item_id, scene_bn, scene_en)


def U(item_id, scene_bn, scene_en):
    """Understand it: see the pronunciation, build the meaning."""
    return ("to_meaning", item_id, scene_bn, scene_en)


def pick_wrong(answer, pool, seed):
    """Three words from pool that aren't words of the answer."""
    taken = {bare(w) for w in answer.split()}
    words = []
    for text in pool:
        for w in text.split():
            w = w.strip(",;")  # a word cut from a longer meaning keeps no comma
            if not any(ch.isalpha() for ch in w) or w.startswith("-"):
                continue  # "/", "-o" and other pieces aren't words
            if bare(w) and bare(w) not in taken and bare(w) not in {bare(x) for x in words}:
                words.append(w)
    random.Random(seed).shuffle(words)
    return words[:3]


def build(course_id, lessons):
    """Checks every exercise and writes content-packs/replies-<course_id>.json."""
    pack = json.load(open(os.path.join(PACKS, f"{course_id}.json"), encoding="utf-8"))
    items = {i["id"]: i for i in pack["items"]}
    lesson_items = {l["id"]: l["item_ids"] for l in pack["course"]["lessons"]}

    out = {}
    for lesson_id, rows in lessons.items():
        assert lesson_id in lesson_items, f"unknown lesson {lesson_id}"
        exercises = []
        for n, (direction, item_id, scene_bn, scene_en) in enumerate(rows, 1):
            assert item_id in lesson_items[lesson_id], f"{item_id} is not in {lesson_id}"
            item = items[item_id]
            ex_id = f"{lesson_id}-r{n}"
            meaning = {"bn": clean_meaning(item["bangla"]), "en": clean_meaning(item["english"])}
            sound = {"bn": item["bn_transliteration"], "en": item["en_transliteration"]}
            prompt, answer = (meaning, sound) if direction == "to_pronunciation" else (sound, meaning)

            # Wrong tiles: same kind of words as the answer, from the lesson's other items
            others = [items[i] for i in lesson_items[lesson_id] if i != item_id]
            if len(others) < 4:
                others += [i for i in items.values() if i["id"] != item_id]
            wrong = {}
            for lang in ("bn", "en"):
                if direction == "to_pronunciation":
                    pool = [o[f"{lang}_transliteration"] for o in others]
                else:
                    pool = [clean_meaning(o["bangla" if lang == "bn" else "english"]) for o in others]
                wrong[lang] = pick_wrong(answer[lang], pool, f"{ex_id}-{lang}")

            ex = {
                "id": ex_id,
                "direction": direction,
                "item_id": item_id,
                "item_arabic": item["arabic"],  # lets the loader find a shared item stored under another id
                "scene_bn": scene_bn, "scene_en": scene_en,
                "prompt_bn": prompt["bn"], "prompt_en": prompt["en"],
                "answer_bn": answer["bn"], "answer_en": answer["en"],
                "wrong_bn": wrong["bn"], "wrong_en": wrong["en"],
            }

            # The same checks as the admin form, plus: at least two answer tiles
            for key, value in ex.items():
                if key == "item_arabic":
                    continue
                for text in value if isinstance(value, list) else [value or ""]:
                    assert not ARABIC.search(text), (ex_id, key, text)
            for lang in ("bn", "en"):
                assert len(ex[f"answer_{lang}"].split()) >= 2, (ex_id, lang, "one-tile answer", ex[f"answer_{lang}"])
                assert "/" not in ex[f"answer_{lang}"] + ex[f"prompt_{lang}"], (ex_id, lang, "slash")
                assert len(ex[f"wrong_{lang}"]) == 3, (ex_id, lang, "too few wrong tiles")
            exercises.append(ex)
        out[lesson_id] = exercises

    data = {"type": "reply-exercises", "course_id": course_id, "lessons": out}
    path = os.path.join(PACKS, f"replies-{course_id}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return sum(len(e) for e in out.values()), len(out)
