# Builds content-packs/replies-survival-7-days.json: "Build your reply"
# exercises for the Survival course (shape in src/lib/reply.js).
# Load it in Admin > Import. It replaces the exercises of these lessons only.
# Run from this folder:  python replies_survival.py
#
# Every answer uses Arabic the course already teaches: an item's pronunciation
# (copied from the course pack, so it always matches), or a few numbers said
# one after another. Tiles never contain Arabic letters.
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
PACKS = os.path.join(HERE, "..", "..", "content-packs")
course = json.load(open(os.path.join(PACKS, "survival-7-days.json"), encoding="utf-8"))
items = {i["id"]: i for i in course["items"]}

def say(item_id, scene, meaning, wrong):
    """Meaning -> pronunciation tiles, answer = the item's pronunciation."""
    item = items[item_id]
    return {
        "direction": "to_pronunciation", "item_id": item_id,
        "scene_bn": scene[0], "scene_en": scene[1],
        "prompt_bn": meaning[0], "prompt_en": meaning[1],
        "answer_bn": item["bn_transliteration"], "answer_en": item["en_transliteration"],
        "wrong_bn": wrong[0], "wrong_en": wrong[1],
    }

def understand(item_id, scene, answer, wrong):
    """Pronunciation -> meaning tiles, prompt = the item's pronunciation."""
    item = items[item_id]
    return {
        "direction": "to_meaning", "item_id": item_id,
        "scene_bn": scene[0], "scene_en": scene[1],
        "prompt_bn": item["bn_transliteration"], "prompt_en": item["en_transliteration"],
        "answer_bn": answer[0], "answer_en": answer[1],
        "wrong_bn": wrong[0], "wrong_en": wrong[1],
    }

def free(direction, scene, prompt, answer, wrong):
    """Written in full (numbers in a row), with no single item to play."""
    return {
        "direction": direction, "item_id": None,
        "scene_bn": scene[0], "scene_en": scene[1],
        "prompt_bn": prompt[0], "prompt_en": prompt[1],
        "answer_bn": answer[0], "answer_en": answer[1],
        "wrong_bn": wrong[0], "wrong_en": wrong[1],
    }

lessons = {
  "survival-day-1": [
    say("s7-d1-02",
        ("দোকানে ঢুকতেই দোকানদার বলল: আসসালামু আলাইকুম", "You walk into a shop and the shopkeeper says: as-salāmu ʿalaykum"),
        ("আপনার ওপরও শান্তি বর্ষিত হোক", "And peace be upon you"),
        (["আসসালামু", "মাসা", "আহলান"], ["as-salāmu", "masā", "ahlan"])),
    say("s7-d1-12",
        ("কাজে পৌঁছাতেই কলিগ জিজ্ঞেস করল: কেইফ হালাক?", "You arrive at work and a coworker asks: kēf ḥālak?"),
        ("আলহামদুলিল্লাহ, ভালো আছি", "Fine, thank God"),
        (["হালা", "মাআস", "ইসমি"], ["hala", "maʿa", "ismī"])),
    understand("s7-d1-15",
        ("নতুন এক কলিগ আপনাকে জিজ্ঞেস করছে", "A new coworker asks you"),
        ("আপনার নাম কী?", "What's your name?"),
        (["কেমন", "কোথায়", "আছেন?"], ["How", "Where", "from?"])),
  ],
  "survival-day-2": [
    say("s7-d2-04",
        ("দোকানদার আরও কিছু নিতে বলছে, কিন্তু আপনার লাগবে না", "The shopkeeper offers you more, but you don't need it"),
        ("না, ধন্যবাদ", "No, thank you"),
        (["আইওয়া", "তামাম", "মাশকুর"], ["aywa", "tamām", "mashkūr"])),
    say("s7-d2-12",
        ("কাজ শেষে ম্যানেজার বলল: ইয়াতিক আল-আফিয়া", "After work your manager says: yaʿṭīk al-ʿāfya"),
        ("আল্লাহ আপনাকেও ভালো রাখুন", "God keep you well"),
        (["ইয়াতিক", "আল-আফু", "শুকরান"], ["yaʿṭīk", "al-ʿafu", "shukran"])),
    understand("s7-d2-18",
        ("ভুল করে কারও গায়ে ধাক্কা লেগে গেল, তিনি হেসে বললেন", "You bump into someone by mistake and they smile and say"),
        ("কোনো সমস্যা নেই", "No problem"),
        (["ধন্যবাদ", "দুঃখিত", "আছে"], ["Thanks", "Sorry", "here"])),
  ],
  "survival-day-3": [
    say("s7-d3-07",
        ("ডেলিভারির লোক ফোনে খুব দ্রুত কথা বলছে", "The delivery man is talking very fast on the phone"),
        ("একটু আস্তে বলুন, প্লিজ", "Please speak slowly"),
        (["মা", "ফিহিমত", "মাররা"], ["mā", "fhimt", "marra"])),
    say("s7-d3-16",
        ("ট্যাক্সি ড্রাইভার জিজ্ঞেস করছে আপনি কোন দেশের", "The taxi driver asks where you're from"),
        ("আমি বাংলাদেশ থেকে", "I'm from Bangladesh"),
        (["হিনা", "জাদীদ", "আরিফ"], ["hina", "jadīd", "aʿrif"])),
    understand("s7-d3-01",
        ("কলিগের কথা ধরতে পারেননি, তাই আপনি বললেন", "You didn't catch what your coworker said, so you say"),
        ("আমি বুঝিনি", "I didn't understand"),
        (["জানি", "বুঝেছি", "না"], ["know", "understood", "don't"])),
  ],
  "survival-day-4": [
    free("to_meaning",
        ("রিসেপশন থেকে আপনার রুম নম্বর বলছে", "The receptionist tells you your room number"),
        ("ওয়াহিদ সিফর খামসা", "wāḥid ṣifr khamsa"),
        ("এক শূন্য পাঁচ", "one zero five"),
        (["দুই", "সাত", "দশ"], ["two", "seven", "ten"])),
    free("to_pronunciation",
        ("ফোনে বন্ধুকে আপনার ফ্ল্যাট নম্বর বলছেন: ৩৮২", "On the phone you tell a friend your flat number: 382"),
        ("তিন আট দুই", "three eight two"),
        ("সালাসা সামানিয়া ইসনেইন", "thalātha thamānya ithnēn"),
        (["সাবআ", "সিত্তা", "তিসআ"], ["sabʿa", "sitta", "tisʿa"])),
    free("to_meaning",
        ("অফিসের লোক আপনার ইকামার শেষ তিনটা সংখ্যা পড়ছে", "The office clerk reads the last three digits of your iqama"),
        ("সিত্তা আরবাআ সিফর", "sitta arbaʿa ṣifr"),
        ("ছয় চার শূন্য", "six four zero"),
        (["নয়", "দুই", "আট"], ["nine", "two", "eight"])),
  ],
  "survival-day-5": [
    free("to_meaning",
        ("দোকানদার দাম বলল", "The shopkeeper tells you the price"),
        ("খামসা ওয়া ইশরীন রিয়াল", "khamsa w-ʿishrīn riyāl"),
        ("পঁচিশ রিয়াল", "twenty-five riyals"),
        (["পঞ্চাশ", "পনেরো", "দশ"], ["fifty", "fifteen", "ten"])),
    free("to_pronunciation",
        ("ট্যাক্সি ড্রাইভার জিজ্ঞেস করছে কত দেবেন; আপনি ত্রিশ রিয়াল দিতে চান", "The taxi driver asks what you'll pay; you offer thirty riyals"),
        ("ত্রিশ রিয়াল", "thirty riyals"),
        ("সালাসীন রিয়াল", "thalāthīn riyāl"),
        (["সালাসা", "সালাতাশ", "সিত্তীন"], ["thalātha", "thalaṭaʿsh", "sittīn"])),
    free("to_pronunciation",
        ("ডেলিভারির লোক জিজ্ঞেস করছে বিল কত হয়েছে; বিল একশো রিয়াল", "The delivery man asks how much the bill is; it's one hundred riyals"),
        ("একশো রিয়াল", "one hundred riyals"),
        ("মিয়া রিয়াল", "miya riyāl"),
        (["ইশরীন", "তিসঈন", "আশারা"], ["ʿishrīn", "tisʿīn", "ʿashara"])),
  ],
  "survival-day-6": [
    say("s7-d6-02",
        ("দোকানে একটা জ্যাকেট পছন্দ হলো, দামের ট্যাগ নেই", "You like a jacket in a shop, but it has no price tag"),
        ("এটার দাম কত?", "How much is this?"),
        (["ওশ", "আবগা", "গালি"], ["wesh", "abgha", "ghāli"])),
    say("s7-d6-12",
        ("দোকানদার পঞ্চাশ রিয়াল চাইছে, আপনার কাছে বেশি মনে হচ্ছে", "The shopkeeper wants fifty riyals, which feels too much"),
        ("একটু কমান", "Bring it down a bit"),
        (["গালি", "মাররা", "রাখীস"], ["ghāli", "marra", "rakhīṣ"])),
    understand("s7-d6-16",
        ("কাউন্টারে ক্যাশিয়ার জিজ্ঞেস করল", "At the counter the cashier asks"),
        ("নগদ নাকি কার্ড?", "Cash or card?"),
        (["ভাংতি", "বিল", "দাম"], ["change", "bill", "price"])),
  ],
  "survival-day-7": [
    say("s7-d7-03",
        ("মলে ঘুরতে ঘুরতে টয়লেটে যাওয়া দরকার", "You're at the mall and need the toilet"),
        ("টয়লেট কোথায়?", "Where is the toilet?"),
        (["আল-মাসজিদ", "ইয়ামীন", "হিনা"], ["al-masjid", "yamīn", "hina"])),
    say("s7-d7-16",
        ("ট্যাক্সি আপনার বিল্ডিংয়ের সামনে পৌঁছেছে", "The taxi has reached your building"),
        ("এখানে থামুন", "Stop here"),
        (["হিনাক", "লিফ", "সিদা"], ["hnāk", "liff", "sīda"])),
    understand("s7-d7-09",
        ("রাস্তায় একজন আপনাকে পথ দেখিয়ে বলল", "Someone on the street shows you the way and says"),
        ("ডানে ঘুরুন", "Turn right"),
        (["বামে", "সোজা", "থামুন"], ["left", "straight", "stop"])),
  ],
}

ARABIC = re.compile(r"[؀-ۿ]")
clean = lambda t: re.sub(r"[,?.!।]", "", t).lower()

# Number the exercises and check them like the admin form does
for lesson_id, exercises in lessons.items():
    for n, ex in enumerate(exercises, 1):
        ex["id"] = f"{lesson_id}-r{n}"
        for value in ex.values():
            for text in value if isinstance(value, list) else [value or ""]:
                assert not ARABIC.search(text), (ex["id"], text)
        for lang in ("bn", "en"):
            answer = {clean(w) for w in ex[f"answer_{lang}"].split()}
            for w in ex[f"wrong_{lang}"]:
                assert clean(w) not in answer, (ex["id"], w)

pack = {"type": "reply-exercises", "course_id": course["course"]["id"], "lessons": lessons}
out = os.path.join(PACKS, "replies-survival-7-days.json")
with open(out, "w", encoding="utf-8") as f:
    json.dump(pack, f, ensure_ascii=False, indent=2)
print(f"Wrote {out}: {sum(len(e) for e in lessons.values())} exercises in {len(lessons)} lessons")
