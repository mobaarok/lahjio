# Conversations pack (see CLAUDE.md, "Conversations"). Writes
# content-packs/conversations-1.json, which Admin > Import loads as drafts.
# Run from this folder:  python conversations.py
#
# Each conversation belongs to one step of the learning path (path_step_id, the
# step ids in src/lib/path.js) and recommends the courses it builds on.
# A line lists the items it uses (item_ids). The script checks that every item
# exists in the course packs and that its Arabic really appears in the line,
# so beginner conversations only use words the courses teach.
import glob, json, os, re

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "content-packs")

# Speakers: (id, name_bn, name_en, role_bn, role_en, voice)
def speaker(sid, name_bn, name_en, role_bn, role_en, voice):
    return {"id": sid, "name_bn": name_bn, "name_en": name_en,
            "role_bn": role_bn, "role_en": role_en, "voice": voice}

# Line: (speaker, arabic, bn_tr, en_tr, bangla, english, item_ids, extra)
# extra may hold note_bn/note_en and, on the learner's lines, wrong_bn/wrong_en:
# the wrong choices shown with the right reply (Bangla and English pronunciation).
def line(spk, ar, bn_tr, en_tr, bn, en, item_ids, **extra):
    return {"speaker": spk, "arabic": ar, "bn_transliteration": bn_tr,
            "en_transliteration": en_tr, "bangla": bn, "english": en,
            "item_ids": item_ids, **extra}


CONVERSATIONS = [
    {
        "id": "conv-meet-coworker",
        "path_step_id": "start",
        "level": "beginner",
        "order": 10,
        "title_bn": "নতুন সহকর্মীর সাথে পরিচয়",
        "title_en": "Meeting a new coworker",
        "scene_bn": "কাজের প্রথম দিন, একজন সৌদি সহকর্মী তোমাকে সালাম দিচ্ছে",
        "scene_en": "Your first day at work, and a Saudi coworker greets you",
        "recommended_course_ids": ["survival-7-days"],
        "learner_speaker": "b",
        "speakers": [
            speaker("a", "ফাহাদ", "Fahad", "সহকর্মী", "Coworker", "male"),
            speaker("b", "তুমি", "You", "নতুন কর্মী", "New worker", "male"),
        ],
        "lines": [
            line("a", "السلام عليكم", "আসসালামু আলাইকুম", "as-salāmu ʿalaykum",
                 "আসসালামু আলাইকুম", "Peace be upon you", ["s7-d1-01"]),
            line("b", "وعليكم السلام", "ওয়া আলাইকুমুস সালাম", "wa ʿalaykum as-salām",
                 "ওয়ালাইকুমুস সালাম", "And peace be upon you", ["s7-d1-02"],
                 wrong_bn=["মাআস সালামা", "সাবাহ আন-নূর"],
                 wrong_en=["maʿa s-salāma", "ṣabāḥ an-nūr"]),
            line("a", "هلا والله، وش اسمك؟", "হালা ওয়াল্লাহ, ওশ ইসমাক?", "hala wallāh, wesh ismak?",
                 "আরে, স্বাগতম! তোমার নাম কী?", "Hi, great to see you! What's your name?",
                 ["s7-d1-04", "s7-d1-15"]),
            line("b", "اسمي رحيم، أنا جديد هنا", "ইসমি রহিম, আনা জাদীদ হিনা", "ismī Rahim, ana jadīd hina",
                 "আমার নাম রহিম, আমি এখানে নতুন", "My name is Rahim, I'm new here",
                 ["s7-d1-16", "s7-d3-17"],
                 note_bn="'রহিম'-এর জায়গায় নিজের নাম বলো।",
                 note_en="Say your own name instead of Rahim.",
                 wrong_bn=["মা আরিফ", "লা, শুকরান"],
                 wrong_en=["mā aʿrif", "lā, shukran"]),
            line("a", "أهلاً وسهلاً، كيف حالك؟", "আহলান ওয়া সাহলান, কেইফ হালাক?", "ahlan wa sahlan, kēf ḥālak?",
                 "স্বাগতম, কেমন আছ?", "Welcome, how are you?", ["s7-d1-05", "s7-d1-10"]),
            line("b", "الحمد لله، بخير، وانت؟", "আলহামদুলিল্লাহ, বিখেইর, ওয়া ইনতা?", "al-ḥamdu lillāh, bikhēr, w-inta?",
                 "আলহামদুলিল্লাহ, ভালো আছি। আর তুমি?", "Fine, thank God. And you?",
                 ["s7-d1-12", "s7-d1-13"],
                 note_bn="কেমন আছ জিজ্ঞেস করলে সৌদিরা আগে 'আলহামদুলিল্লাহ' বলে।",
                 note_en="Saudis answer 'how are you' with 'al-hamdu lillah' first.",
                 wrong_bn=["মা ফিহিমত", "ওশ হাদা?"],
                 wrong_en=["mā fihimt", "wesh hāda?"]),
        ],
    },
    {
        "id": "conv-sim-card",
        "path_step_id": "life",
        "level": "beginner",
        "order": 10,
        "title_bn": "সিম কার্ড কেনা",
        "title_en": "Buying a SIM card",
        "scene_bn": "তুমি মোবাইলের দোকানে নতুন সিম কিনছ",
        "scene_en": "You buy a new SIM card at a mobile shop",
        "recommended_course_ids": ["daily-life-arabic", "survival-7-days"],
        "learner_speaker": "b",
        "speakers": [
            speaker("a", "দোকানদার", "Shopkeeper", "মোবাইলের দোকান", "Mobile shop", "male"),
            speaker("b", "তুমি", "You", "কাস্টমার", "Customer", "male"),
        ],
        "lines": [
            line("a", "هلا، تفضل", "হালা, তাফাদ্দাল", "hala, tfaḍḍal",
                 "হ্যালো, আসুন", "Hi, come in", ["s7-d1-03", "s7-d2-15"]),
            line("b", "السلام عليكم، أبغى شريحة جديدة", "আসসালামু আলাইকুম, আবগা শারীহা জিদীদা",
                 "as-salāmu ʿalaykum, abgha sharīḥa jdīda",
                 "আসসালামু আলাইকুম, আমি নতুন সিম চাই", "Hello, I want a new SIM card",
                 ["s7-d1-01", "dl-l7-02"],
                 wrong_bn=["আবগা আশহান বি-ইশরীন", "মা ফি শাবাকা"],
                 wrong_en=["abgha ashḥan bi-ʿishrīn", "mā fīh shabaka"]),
            line("a", "تمام، بصمة لو سمحت", "তামাম, বাসমা লাও সামাহত", "tamām, baṣma law samaḥt",
                 "ঠিক আছে, আঙুলের ছাপ দিন, প্লিজ", "OK, your fingerprint please",
                 ["s7-d2-06", "dl-l7-03", "s7-d2-14"],
                 note_bn="সৌদিতে সিম কিনতে ইকামা আর আঙুলের ছাপ (বাসমা) লাগে।",
                 note_en="In Saudi Arabia a SIM needs your iqama and a fingerprint (basma)."),
            line("b", "طيب، كم السعر؟", "তাইয়েব, কাম আস-সির?", "ṭayyib, kam as-siʿr?",
                 "আচ্ছা, দাম কত?", "OK, how much is it?", ["s7-d2-05", "s7-d6-03"],
                 wrong_bn=["গালি মাররা", "মা আবগা"],
                 wrong_en=["ghāli marra", "mā abgha"]),
            line("a", "خمسين ريال، كاش ولا شبكة؟", "খামসীন রিয়াল, কাশ ওয়াল্লা শাবাকা?",
                 "khamsīn riyāl, kāsh walla shabaka?",
                 "পঞ্চাশ রিয়াল। নগদ নাকি কার্ড?", "Fifty riyals. Cash or card?",
                 ["s7-d6-07", "s7-d6-16"],
                 note_bn="এখানে 'শাবাকা' মানে কার্ড মেশিন, মোবাইলের নেটওয়ার্ক না।",
                 note_en="Here 'shabaka' means the card machine, not the phone network."),
            line("b", "تفضل، خمسين ريال", "তাফাদ্দাল, খামসীন রিয়াল", "tfaḍḍal, khamsīn riyāl",
                 "এই নিন, পঞ্চাশ রিয়াল", "Here you are, fifty riyals", ["s7-d2-15", "s7-d6-07"],
                 wrong_bn=["ওশ ইসমাক?", "সাবাহ আন-নূর"],
                 wrong_en=["wesh ismak?", "ṣabāḥ an-nūr"]),
        ],
    },
    {
        "id": "conv-boss-today",
        "path_step_id": "work",
        "level": "beginner",
        "order": 10,
        "title_bn": "বস আজকের কাজ দিচ্ছে",
        "title_en": "The boss gives today's jobs",
        "scene_bn": "সকালে বস এসে তোমাকে কাজ বুঝিয়ে দিচ্ছে",
        "scene_en": "In the morning your boss tells you today's work",
        "recommended_course_ids": ["work-arabic", "survival-7-days"],
        "learner_speaker": "b",
        "speakers": [
            speaker("a", "আবু সালেহ", "Abu Saleh", "বস", "Boss", "male"),
            speaker("b", "তুমি", "You", "কর্মী", "Worker", "male"),
        ],
        "lines": [
            line("a", "صباح الخير", "সাবাহ আল-খেইর", "ṣabāḥ al-khēr",
                 "শুভ সকাল", "Good morning", ["s7-d1-06"]),
            line("b", "صباح النور", "সাবাহ আন-নূর", "ṣabāḥ an-nūr",
                 "শুভ সকাল (উত্তরে)", "Good morning (reply)", ["s7-d1-07"],
                 wrong_bn=["মাসা আন-নূর", "মাআস সালামা"],
                 wrong_en=["masā an-nūr", "maʿa s-salāma"]),
            line("a", "نظف المكان، بسرعة", "নাদ্দিফ আল-মাকান, বিসুরআ", "naẓẓif al-makān, bsurʿa",
                 "জায়গাটা পরিষ্কার করো, তাড়াতাড়ি", "Clean the place, quickly",
                 ["wk-l1-07", "wk-l1-09"]),
            line("b", "حاضر، على راسي", "হাদির, আলা রাসি", "ḥāḍir, ʿala rāsi",
                 "জি, এখনই। অবশ্যই করব", "Yes, right away. With pleasure",
                 ["wk-l3-01", "wk-l3-02"],
                 note_bn="বসকে 'হাদির' বা 'আবশির' বললে বোঝায় তুমি খুশি মনে কাজটা করবে।",
                 note_en="Saying 'hadir' or 'abshir' to your boss shows you'll do it gladly.",
                 wrong_bn=["ওশ ইসমাক?", "তাশাররাফনা"],
                 wrong_en=["wesh ismak?", "tsharrafna"]),
            line("a", "خلاص؟ يعطيك العافية", "খালাস? ইয়াতিক আল-আফিয়া", "khalāṣ? yaʿṭīk al-ʿāfya",
                 "শেষ? আল্লাহ তোমাকে শক্তি দিন", "Done? God give you strength",
                 ["wk-l3-03", "s7-d2-11"],
                 note_bn="কাজের পর সৌদিরা ধন্যবাদ হিসেবে 'ইয়াতিক আল-আফিয়া' বলে।",
                 note_en="After work, Saudis say 'yaʿtik al-ʿafya' as thanks."),
            line("b", "الله يعافيك", "আল্লাহ ইয়াফিক", "allāh yʿāfīk",
                 "আল্লাহ আপনাকেও ভালো রাখুন", "God keep you well", ["s7-d2-12"],
                 wrong_bn=["ওয়া আলাইকুমুস সালাম", "তাশাররাফনা"],
                 wrong_en=["wa ʿalaykum as-salām", "tsharrafna"]),
        ],
    },
]


def arabic_key(text):
    """Arabic without vowel marks and punctuation, for the 'item is in the line' check."""
    text = re.sub(r"[ً-ْٰ]", "", text)
    text = text.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا")
    return re.sub(r"[؟?،,.!]", " ", text)


def load_items():
    items = {}
    for path in glob.glob(os.path.join(OUT, "*.json")):
        pack = json.load(open(path, encoding="utf8"))
        for item in pack.get("items", []):
            items.setdefault(item["id"], item)
    return items


def check(conv, items, course_ids):
    cid = conv["id"]
    speakers = {s["id"] for s in conv["speakers"]}
    assert conv["learner_speaker"] in speakers, f"{cid}: learner_speaker is not a speaker"
    for course in conv["recommended_course_ids"]:
        assert course in course_ids, f"{cid}: unknown course {course}"
    for n, ln in enumerate(conv["lines"], start=1):
        where = f"{cid} line {n}"
        assert ln["speaker"] in speakers, f"{where}: unknown speaker"
        for item_id in ln["item_ids"]:
            assert item_id in items, f"{where}: unknown item {item_id}"
            part = " ".join(arabic_key(items[item_id]["arabic"]).split())
            whole = " ".join(arabic_key(ln["arabic"]).split())
            assert part in whole, f"{where}: {item_id} ({items[item_id]['arabic']}) is not in the line"
        if ln["speaker"] == conv["learner_speaker"]:
            assert len(ln.get("wrong_bn", [])) == 2 == len(ln.get("wrong_en", [])), \
                f"{where}: the learner's lines need 2 wrong_bn and 2 wrong_en choices"


def main():
    items = load_items()
    course_ids = set()
    for path in glob.glob(os.path.join(OUT, "*.json")):
        course = json.load(open(path, encoding="utf8")).get("course")
        if course:
            course_ids.add(course["id"])

    out = []
    for conv in CONVERSATIONS:
        check(conv, items, course_ids)
        lines = [{"id": f"l{n}", **ln, "audio": None} for n, ln in enumerate(conv["lines"], start=1)]
        out.append({**conv, "languages": ["bn", "en"], "is_free": True, "lines": lines})

    pack = {"type": "conversations", "name": "Conversations 1: first three (beginner)", "conversations": out}
    path = os.path.join(OUT, "conversations-1.json")
    with open(path, "w", encoding="utf8", newline="\n") as f:
        json.dump(pack, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"conversations-1.json: {len(out)} conversations, {sum(len(c['lines']) for c in out)} lines")


main()
