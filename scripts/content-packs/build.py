# Shared builder for content packs. Each course script (work.py, daily.py,
# saudis.py, jobs.py, read.py) calls make_pack(), which writes one JSON file
# to content-packs/. Run from this folder, e.g.:  python work.py
# Row: (type, arabic, bangla, bn_tr, english, en_tr[, note_bn, note_en])
import json, os

W, P = "word", "phrase"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "content-packs")

# Every topic used by any course. A pack only carries the ones it uses;
# the import skips categories that already exist.
CATEGORIES = {c[0]: c for c in [
    ("greetings", "Greetings", "সালাম ও পরিচয়", 10),
    ("polite", "Yes, no and thanks", "হ্যাঁ, না ও ধন্যবাদ", 20),
    ("understand", "Understanding", "বোঝা ও জিজ্ঞেস করা", 30),
    ("numbers", "Numbers", "সংখ্যা", 40),
    ("money", "Prices and money", "দাম ও টাকা", 50),
    ("directions", "Directions", "পথ ও দিক", 60),
    ("boss", "Boss and instructions", "বস ও নির্দেশ", 70),
    ("customers", "Customers", "কাস্টমার", 80),
    ("time", "Time and waiting", "সময় ও অপেক্ষা", 90),
    ("problems", "Problems and complaints", "সমস্যা ও অভিযোগ", 100),
    ("transport", "Taxi and delivery", "ট্যাক্সি ও ডেলিভারি", 110),
    ("shopping", "Shopping and market", "বাজার ও কেনাকাটা", 120),
    ("food", "Restaurant and food", "রেস্টুরেন্ট ও খাবার", 130),
    ("health", "Pharmacy and clinic", "ফার্মেসি ও ক্লিনিক", 140),
    ("phone-bank", "Phone, bank and transfers", "ফোন, ব্যাংক ও টাকা পাঠানো", 150),
    ("slang", "Slang and fast speech", "সৌদি স্ল্যাং ও দ্রুত কথা", 160),
    ("papers", "Salary, leave and iqama", "বেতন, ছুটি ও ইকামা", 170),
    ("driving", "Driving", "গাড়ি চালানো", 180),
    ("construction", "Construction", "নির্মাণ কাজ", 190),
    ("cleaning", "Cleaning", "পরিষ্কারের কাজ", 200),
    ("security", "Security", "সিকিউরিটি", 210),
    ("sales", "Sales", "বিক্রি ও সেলস", 220),
    ("optical", "Optical shop", "চশমার দোকান", 225),
    ("letters", "Arabic letters", "আরবি অক্ষর", 230),
    ("signs", "Signs and menus", "সাইন ও মেনু", 240),
    ("dates", "Days and dates", "বার, মাস ও তারিখ", 95),
    ("patterns", "Sentence patterns", "বাক্যের ছাঁচ", 250),
    ("housing", "Housing and room", "বাসা ও রুম", 260),
    ("religion", "Ramadan, Eid and mosque", "রমজান, ঈদ ও মসজিদ", 270),
    ("calls", "Phone calls", "ফোনে কথা", 280),
    ("family", "Family and small talk", "পরিবার ও আলাপ", 290),
    ("offices", "Iqama and government offices", "ইকামা ও সরকারি অফিস", 300),
    ("city", "Getting around the city", "শহরে চলাফেরা", 310),
    ("services", "Barber, laundry and repairs", "নাপিত, লন্ড্রি ও মেরামত", 320),
    ("clothes", "Clothes and the mall", "কাপড় ও মল", 330),
    ("cooking", "Cooking at home", "বাসায় রান্না", 340),
    ("weather", "Weather and seasons", "আবহাওয়া ও ঋতু", 350),
    ("police", "Police and lost things", "পুলিশ ও হারানো জিনিস", 360),
    ("remittance", "Sending money and post", "টাকা পাঠানো ও পোস্ট", 370),
    ("office", "Office boy and tea boy", "অফিস বয় ও চা-বয়", 226),
    ("warehouse", "Warehouse and store", "গুদাম ও স্টোর", 227),
    ("mechanic", "Car workshop", "গাড়ির ওয়ার্কশপ", 228),
    ("farm", "Farm and animals", "খামার ও পশু", 229),
    ("maintenance", "Electrician and plumber", "ইলেকট্রিশিয়ান ও প্লাম্বার", 231),
    ("supermarket", "Supermarket", "সুপারমার্কেট", 232),
    ("petrol", "Petrol station and car wash", "পেট্রোল পাম্প ও কার ওয়াশ", 233),
    ("hotel", "Hotel", "হোটেল", 234),
    ("verbs", "Everyday verbs", "দৈনন্দিন ক্রিয়া", 251),
    ("past", "Talking about the past", "অতীতের কথা", 252),
    ("future", "Plans and the future", "পরিকল্পনা ও ভবিষ্যৎ", 253),
    ("story", "Telling a story", "গল্প বলা", 254),
    ("address", "Talking to a man, a woman or a group", "ছেলে, মেয়ে ও দলের সাথে কথা", 255),
    ("pidgin", "Broken Arabic, fixed", "ভাঙা আরবি ঠিক করা", 256),
    ("travel", "Airport and travel", "এয়ারপোর্ট ও সফর", 380),
    ("occasions", "Life events", "সুখ-দুঃখের অনুষ্ঠান", 390),
    ("feelings", "Feelings", "অনুভূতি", 257),
    ("describe", "Describing people and things", "মানুষ ও জিনিসের বর্ণনা", 258),
    ("hospitality", "Hospitality and the majlis", "মেহমানদারি ও মজলিস", 391),
    ("respect", "Respect and taboo", "সম্মান ও নিষেধ", 392),
    ("career", "Finding or changing a job", "চাকরি খোঁজা ও বদলানো", 393),
    ("umrah", "Umrah and Hajj", "উমরা ও হজ", 394),
    ("ac", "AC technician", "এসি টেকনিশিয়ান", 235),
    ("carpentry", "Carpenter", "কাঠমিস্ত্রি", 236),
    ("painting", "Painter", "রংমিস্ত্রি", 237),
]}


def make_pack(file_name, course, lessons, prefix, free_lessons=None):
    """course: dict without lessons. lessons: [(category, lesson_id, title_bn, title_en, rows)].
    free_lessons: lesson numbers (1-based) that stay free when the course is paid."""
    items, lesson_docs, seen, used_cats = [], [], set(), []
    for number, (cat, lesson_id, title_bn, title_en, rows) in enumerate(lessons, start=1):
        if cat not in used_cats:
            used_cats.append(cat)
        ids = []
        for n, row in enumerate(rows, start=1):
            typ, ar, bn, bn_tr, en, en_tr = row[:6]
            note_bn, note_en = (row[6], row[7]) if len(row) > 6 else ("", "")
            assert ar not in seen, f"duplicate in {file_name}: {ar}"
            assert len(row) in (6, 8), f"bad row in {file_name}: {row}"
            seen.add(ar)
            item_id = f"{prefix}-l{number}-{n:02d}"
            item = {"id": item_id, "type": typ, "arabic": ar, "bangla": bn, "english": en,
                    "bn_transliteration": bn_tr, "en_transliteration": en_tr, "category_ids": [cat]}
            if note_bn:
                item["note_bn"] = note_bn
            if note_en:
                item["note_en"] = note_en
            items.append(item)
            ids.append(item_id)
        is_free = course["is_free"] or number in (free_lessons or [])
        lesson_docs.append({"id": lesson_id, "title_bn": title_bn, "title_en": title_en,
                            "category_id": cat, "item_ids": ids, "order": number * 10,
                            "is_free": is_free})

    categories = [{"id": c, "name_en": CATEGORIES[c][1], "name_bn": CATEGORIES[c][2],
                   "order": CATEGORIES[c][3]} for c in used_cats]
    pack = {"name": course["title_en"], "categories": categories, "items": items,
            "course": {**course, "level": course.get("level", "beginner"),
                       "languages": ["bn", "en"], "lessons": lesson_docs}}
    path = os.path.join(OUT, file_name)
    with open(path, "w", encoding="utf8", newline="\n") as f:
        json.dump(pack, f, ensure_ascii=False, indent=2)
        f.write("\n")
    notes = sum(1 for i in items if "note_bn" in i)
    print(f"{file_name}: {len(lesson_docs)} lessons, {len(items)} items, {notes} with notes")
