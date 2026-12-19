// Lahjio Spoken English content: builds one content pack per unit in
// content-packs/english/ and review lists for the owner in docs/spoken-english/review/.
//   - the pilot (phase 2): Starter + A1 units 1–3, in this file -> pilot-review.md
//   - phase 3: A1 units 4–8 (units-a1.mjs) and A2 (units-a2.mjs) -> a1-a2-review.md
//   - the student unit for the Fast track (units-student.mjs) -> student-review.md
//
//   node scripts/content-packs/english/pilot.mjs           build the files
//   node scripts/content-packs/english/pilot.mjs --check   only check, write nothing
//
// Each item row is [english, bangla, bn_helper, note_bn?, note_en?], or an
// item id (a string) to reuse an item from an earlier unit (review lessons):
// - english: American English (owner's choice, 2026-12-19)
// - bangla: the meaning, in the app's friendly "তুমি" style
// - bn_helper: how to say it, in Bangla letters (shown at A1, faded later)
// - notes: a "Good to know" tip, mainly mistakes Bangla speakers make
// Ids never change once imported: progress points to them.
// The same English with the same Bangla is one shared item (first id wins).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { A1_REST } from "./units-a1.mjs";
import { A2 } from "./units-a2.mjs";
import { STUDENT } from "./units-student.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PACK_DIR = join(ROOT, "content-packs", "english");
const REVIEW_DIR = join(ROOT, "docs", "spoken-english", "review");
const CHECK = process.argv.includes("--check");

// ---------------------------------------------------------------------------
// Units (one course each). Lessons: [title_en, title_bn, rows]
// ---------------------------------------------------------------------------
const PILOT = [
  {
    id: "se-starter-1",
    level: "starter",
    cefr: "pre_a1",
    unit: 1,
    order: 10,
    title_en: "First words",
    title_bn: "প্রথম শব্দ",
    description_en: "Hello, thank you, yes and no, numbers 1–10, and what to say when you don't understand.",
    description_bn: "হ্যালো, থ্যাংক ইউ, হ্যাঁ-না, ১–১০ সংখ্যা, আর না বুঝলে কী বলবে।",
    lessons: [
      [
        "Hello and goodbye",
        "হ্যালো আর বিদায়",
        [
          ["Hello.", "হ্যালো / নমস্কার / আসসালামু আলাইকুম", "হ্যালো", "যেকোনো সময়, যে কাউকে বলা যায়।", "Fine at any time, with anyone."],
          ["Hi.", "হাই (বন্ধুদের সাথে)", "হাই", "বন্ধু আর পরিচিতদের সাথে। অফিসে বড়দের সাথে \"Hello\" বলা ভালো।", "For friends and people you know. With seniors at work, \"Hello\" is safer."],
          ["Good morning.", "সুপ্রভাত (সকালে)", "গুড মর্নিং"],
          ["Good afternoon.", "শুভ দুপুর (দুপুর ১২টার পর)", "গুড আফটারনুন"],
          ["Good evening.", "শুভ সন্ধ্যা", "গুড ইভনিং", "দেখা হলে বলে। বিদায় নেওয়ার সময় রাতে বলে \"Good night\"।", "Said when you meet. When you leave at night, say \"Good night\"."],
          ["Good night.", "শুভ রাত্রি (বিদায় বা ঘুমানোর আগে)", "গুড নাইট"],
          ["Goodbye.", "বিদায়", "গুডবাই"],
          ["See you.", "আবার দেখা হবে", "সি ইউ"],
        ],
      ],
      [
        "Thank you, sorry, please, excuse me",
        "থ্যাংক ইউ, সরি, প্লিজ, এক্সকিউজ মি",
        [
          ["Thank you.", "ধন্যবাদ", "থ্যাংক ইউ"],
          ["Thanks a lot.", "অনেক ধন্যবাদ", "থ্যাংকস আ লট"],
          ["You're welcome.", "স্বাগতম (ধন্যবাদের উত্তরে)", "ইউর ওয়েলকাম", "কেউ ধন্যবাদ দিলে এভাবে উত্তর দাও।", "The answer when someone thanks you."],
          ["Please.", "প্লিজ / দয়া করে", "প্লিজ", "চাওয়ার সময় শেষে যোগ করো: \"Water, please.\" এতে কথা ভদ্র শোনায়।", "Add it when you ask for something: \"Water, please.\" It sounds polite."],
          ["Sorry.", "দুঃখিত", "সরি"],
          ["Excuse me.", "এক্সকিউজ মি / শুনছেন? / একটু সরুন", "এক্সকিউজ মি", "কারো মনোযোগ চাইতে, বা ভিড়ে জায়গা চাইতে বলো।", "To get someone's attention, or to get past people."],
          ["No problem.", "কোনো সমস্যা নেই", "নো প্রবলেম"],
        ],
      ],
      [
        "Yes, no, OK, I don't know",
        "হ্যাঁ, না, ঠিক আছে, জানি না",
        [
          ["Yes.", "হ্যাঁ", "ইয়েস"],
          ["No.", "না", "নো"],
          ["OK.", "ঠিক আছে", "ওকে"],
          ["Sure.", "অবশ্যই / নিশ্চয়ই", "শিওর"],
          ["Of course.", "অবশ্যই", "অফ কোর্স"],
          ["Maybe.", "হয়তো", "মেইবি"],
          ["I don't know.", "আমি জানি না", "আই ডোন্ট নো"],
        ],
      ],
      [
        "Numbers 1–10",
        "সংখ্যা ১–১০",
        [
          ["one", "এক (১)", "ওয়ান"],
          ["two", "দুই (২)", "টু"],
          ["three", "তিন (৩)", "থ্রি", "\"th\" বলতে জিভের আগা দাঁতের মাঝে হালকা রাখো: \"থ্রি\", \"ট্রি\" নয়।", "For \"th\", put your tongue lightly between your teeth: \"three\", not \"tree\"."],
          ["four", "চার (৪)", "ফোর"],
          ["five", "পাঁচ (৫)", "ফাইভ", "\"v\" বলতে ওপরের দাঁত নিচের ঠোঁটে রাখো: \"ফাইভ\", \"ফাইব\" নয়।", "For \"v\", put your top teeth on your bottom lip: \"five\", not \"fibe\"."],
          ["six", "ছয় (৬)", "সিক্স"],
          ["seven", "সাত (৭)", "সেভেন"],
          ["eight", "আট (৮)", "এইট"],
          ["nine", "নয় (৯)", "নাইন"],
          ["ten", "দশ (১০)", "টেন"],
        ],
      ],
      [
        "When you don't understand",
        "যখন বুঝতে পারো না",
        [
          ["I don't understand.", "আমি বুঝতে পারছি না", "আই ডোন্ট আন্ডারস্ট্যান্ড"],
          ["Again, please.", "আবার বলো, প্লিজ", "আগেইন, প্লিজ"],
          ["Slowly, please.", "ধীরে বলো, প্লিজ", "স্লোলি, প্লিজ"],
          ["Can you repeat that?", "আবার বলতে পারবে?", "ক্যান ইউ রিপিট দ্যাট?"],
          ["What does this mean?", "এর মানে কী?", "হোয়াট ডাজ দিস মিন?"],
          ["How do you say this in English?", "এটা ইংলিশে কীভাবে বলে?", "হাউ ডু ইউ সে দিস ইন ইংলিশ?"],
          ["I speak a little English.", "আমি একটু ইংলিশ বলতে পারি", "আই স্পিক আ লিটল ইংলিশ"],
        ],
      ],
    ],
  },
  {
    id: "se-a1-1",
    level: "a1",
    cefr: "a1",
    unit: 1,
    order: 20,
    title_en: "Me and you",
    title_bn: "আমি আর তুমি",
    description_en: "Say your name, where you're from and what you do, and have your first short conversation.",
    description_bn: "নিজের নাম, কোথা থেকে এসেছ আর কী করো বলা, আর প্রথম ছোট কথোপকথন।",
    lessons: [
      [
        "My name is…",
        "আমার নাম…",
        [
          ["What's your name?", "তোমার নাম কী?", "হোয়াটস ইউর নেইম?"],
          ["My name is Rahim.", "আমার নাম রহিম", "মাই নেইম ইজ রহিম", "\"Rahim\"-এর জায়গায় নিজের নাম বলো।", "Say your own name instead of \"Rahim\"."],
          ["I'm Nadia.", "আমি নাদিয়া", "আইম নাদিয়া", "\"I'm\" মানে \"I am\"। কথায় সবাই ছোট রূপটাই বলে।", "\"I'm\" is short for \"I am\". In speech, everyone uses the short form."],
          ["Nice to meet you.", "তোমার সাথে পরিচিত হয়ে ভালো লাগলো", "নাইস টু মিট ইউ"],
          ["Nice to meet you too.", "তোমার সাথে পরিচিত হয়েও ভালো লাগলো", "নাইস টু মিট ইউ টু"],
          ["And you?", "আর তুমি?", "অ্যান্ড ইউ?"],
        ],
      ],
      [
        "Where are you from?",
        "তুমি কোথা থেকে এসেছ?",
        [
          ["Where are you from?", "তুমি কোথা থেকে এসেছ? / তোমার বাড়ি কোথায়?", "হোয়্যার আর ইউ ফ্রম?"],
          ["I'm from Bangladesh.", "আমি বাংলাদেশ থেকে এসেছি", "আইম ফ্রম বাংলাদেশ", "বলো \"I'm from…\", \"I am coming from…\" নয়।", "Say \"I'm from…\", not \"I am coming from…\"."],
          ["I'm Bangladeshi.", "আমি বাংলাদেশি", "আইম বাংলাদেশি"],
          ["Where do you live?", "তুমি কোথায় থাকো?", "হোয়্যার ডু ইউ লিভ?", "প্রশ্নে \"do\" লাগে: \"Where you live?\" ভুল।", "Questions need \"do\": \"Where you live?\" is wrong."],
          ["I live in Dhaka.", "আমি ঢাকায় থাকি", "আই লিভ ইন ঢাকা", "\"live\"-এর \"v\" ঠোঁটে দাঁত রেখে বলো, \"লিব\" নয়।", "Say the \"v\" in \"live\" with teeth on your lip, not \"lib\"."],
          ["Which city are you from?", "তুমি কোন শহর থেকে এসেছ?", "হুইচ সিটি আর ইউ ফ্রম?"],
        ],
      ],
      [
        "What do you do?",
        "তুমি কী করো?",
        [
          ["What do you do?", "তুমি কী করো? (কী কাজ বা পড়াশোনা)", "হোয়াট ডু ইউ ডু?", "এটা কাজ বা পেশা জানতে চাওয়া, এই মুহূর্তে কী করছ তা নয়।", "This asks about your job or studies, not what you are doing right now."],
          ["I'm a student.", "আমি একজন ছাত্র / ছাত্রী", "আইম আ স্টুডেন্ট", "পেশার আগে \"a\" লাগে: \"I'm student\" নয়, \"I'm a student\"।", "Jobs need \"a\": not \"I'm student\" but \"I'm a student\"."],
          ["I study at a university.", "আমি একটা বিশ্ববিদ্যালয়ে পড়ি", "আই স্টাডি অ্যাট আ ইউনিভার্সিটি"],
          ["I'm a teacher.", "আমি একজন শিক্ষক", "আইম আ টিচার"],
          ["I work in an office.", "আমি একটা অফিসে কাজ করি", "আই ওয়ার্ক ইন অ্যান অফিস", "স্বরধ্বনির আগে \"an\": an office, an engineer।", "Before a vowel sound use \"an\": an office, an engineer."],
          ["I'm a freelancer.", "আমি একজন ফ্রিল্যান্সার", "আইম আ ফ্রিল্যান্সার"],
          ["I'm looking for a job.", "আমি চাকরি খুঁজছি", "আইম লুকিং ফর আ জব"],
        ],
      ],
      [
        "I am, you are, he is, she is",
        "আমি, তুমি, সে: am, are, is",
        [
          ["I am happy.", "আমি খুশি", "আই অ্যাম হ্যাপি", "I-এর সাথে am, he/she/it-এর সাথে is, you/we/they-এর সাথে are।", "am with I, is with he/she/it, are with you/we/they."],
          ["You are right.", "তুমি ঠিক বলেছ", "ইউ আর রাইট"],
          ["He is my friend.", "সে (ছেলে) আমার বন্ধু", "হি ইজ মাই ফ্রেন্ড"],
          ["She is a doctor.", "সে (মেয়ে) একজন ডাক্তার", "শি ইজ আ ডক্টর", "\"She\" বলতে \"শ\", \"সি\" নয়। \"see\" মানে দেখা।", "Say \"she\" with \"sh\", not \"see\"."],
          ["We are students.", "আমরা ছাত্রছাত্রী", "উই আর স্টুডেন্টস"],
          ["They are busy.", "তারা ব্যস্ত", "দেয় আর বিজি"],
          ["It is hot today.", "আজ গরম", "ইট ইজ হট টুডে", "আবহাওয়া বলতে \"It\" দিয়ে শুরু করো: It's hot, It's raining।", "Weather starts with \"It\": It's hot, It's raining."],
        ],
      ],
      [
        "A first conversation",
        "প্রথম কথোপকথন",
        [
          ["Hi, how are you?", "হাই, কেমন আছো?", "হাই, হাউ আর ইউ?"],
          ["I'm fine, thank you.", "আমি ভালো আছি, ধন্যবাদ", "আইম ফাইন, থ্যাংক ইউ"],
          ["How about you?", "তুমি কেমন আছো? / আর তোমার?", "হাউ অ্যাবাউট ইউ?"],
          ["Not bad.", "খারাপ না / মোটামুটি", "নট ব্যাড"],
          ["This is my friend Karim.", "এ আমার বন্ধু করিম", "দিস ইজ মাই ফ্রেন্ড করিম", "কাউকে পরিচয় করাতে \"This is…\" বলো।", "Introduce someone with \"This is…\"."],
          ["See you later.", "পরে দেখা হবে", "সি ইউ লেইটার"],
        ],
      ],
    ],
  },
  {
    id: "se-a1-2",
    level: "a1",
    cefr: "a1",
    unit: 2,
    order: 30,
    title_en: "Family and people",
    title_bn: "পরিবার ও মানুষ",
    description_en: "Family words, he or she, talking about your family and describing people.",
    description_bn: "পরিবারের শব্দ, he না she, নিজের পরিবারের কথা বলা আর মানুষের বর্ণনা।",
    lessons: [
      [
        "Family words",
        "পরিবারের শব্দ",
        [
          ["mother", "মা", "মাদার", "কথায় অনেকে বলে \"mom\" (মম)।", "In everyday talk many people say \"mom\"."],
          ["father", "বাবা", "ফাদার", "কথায় অনেকে বলে \"dad\" (ড্যাড)।", "In everyday talk many people say \"dad\"."],
          ["brother", "ভাই", "ব্রাদার"],
          ["sister", "বোন", "সিস্টার"],
          ["husband", "স্বামী", "হাজব্যান্ড"],
          ["wife", "স্ত্রী", "ওয়াইফ"],
          ["son", "ছেলে (সন্তান)", "সান"],
          ["daughter", "মেয়ে (সন্তান)", "ডটার"],
        ],
      ],
      [
        "He or she?",
        "He না she?",
        [
          ["He is my brother.", "সে আমার ভাই", "হি ইজ মাই ব্রাদার", "বাংলায় \"সে\" ছেলে-মেয়ে দুজনের জন্যই। ইংলিশে ছেলে হলে he, মেয়ে হলে she।", "Bangla \"সে\" is for both. In English: he for a man, she for a woman."],
          ["She is my sister.", "সে আমার বোন", "শি ইজ মাই সিস্টার", "মেয়েদের জন্য সবসময় she। ভুল করে he বলা খুব সাধারণ ভুল।", "Always she for a woman. Saying he by mistake is very common."],
          ["Where is he?", "সে (ছেলে) কোথায়?", "হোয়্যার ইজ হি?"],
          ["Where is she?", "সে (মেয়ে) কোথায়?", "হোয়্যার ইজ শি?"],
          ["His name is Sakib.", "তার (ছেলের) নাম সাকিব", "হিজ নেইম ইজ সাকিব", "ছেলের জিনিস his, মেয়ের জিনিস her।", "his for a man's, her for a woman's."],
          ["Her name is Nadia.", "তার (মেয়ের) নাম নাদিয়া", "হার নেইম ইজ নাদিয়া"],
          ["He is very busy.", "সে (ছেলে) খুব ব্যস্ত", "হি ইজ ভেরি বিজি", "\"very\"-এর \"v\" ঠোঁটে দাঁত রেখে, \"ভেরি\"; \"বেরি\" নয়।", "Say \"very\" with a real \"v\", not \"berry\"."],
        ],
      ],
      [
        "Do you have…?",
        "তোমার কি… আছে?",
        [
          ["This is my family.", "এ আমার পরিবার", "দিস ইজ মাই ফ্যামিলি"],
          ["Do you have any brothers?", "তোমার কি কোনো ভাই আছে?", "ডু ইউ হ্যাভ এনি ব্রাদার্স?"],
          ["Yes, I have two brothers.", "হ্যাঁ, আমার দুই ভাই আছে", "ইয়েস, আই হ্যাভ টু ব্রাদার্স", "একের বেশি হলে শেষে -s: one brother, two brothers।", "More than one gets -s: one brother, two brothers."],
          ["No, I don't have a sister.", "না, আমার কোনো বোন নেই", "নো, আই ডোন্ট হ্যাভ আ সিস্টার"],
          ["Do you have children?", "তোমার কি ছেলেমেয়ে আছে?", "ডু ইউ হ্যাভ চিলড্রেন?", "child এর বহুবচন children, \"childs\" নয়।", "The plural of child is children, not \"childs\"."],
          ["I have one son.", "আমার একটা ছেলে আছে", "আই হ্যাভ ওয়ান সান"],
          ["How many people are in your family?", "তোমার পরিবারে কতজন মানুষ?", "হাউ মেনি পিপল আর ইন ইউর ফ্যামিলি?"],
        ],
      ],
      [
        "Describing people",
        "মানুষের বর্ণনা",
        [
          ["tall", "লম্বা", "টল"],
          ["short", "খাটো", "শর্ট"],
          ["young", "অল্পবয়সী", "ইয়াং"],
          ["old", "বয়স্ক / পুরনো", "ওল্ড", "মানুষের জন্য \"older\" বা \"elderly\" বেশি ভদ্র।", "For people, \"older\" or \"elderly\" is more polite."],
          ["kind", "দয়ালু", "কাইন্ড"],
          ["friendly", "মিশুক / বন্ধুসুলভ", "ফ্রেন্ডলি"],
          ["smart", "বুদ্ধিমান / স্মার্ট", "স্মার্ট"],
        ],
      ],
      [
        "Talking about my family",
        "আমার পরিবারের কথা",
        [
          ["There are five people in my family.", "আমার পরিবারে পাঁচজন মানুষ", "দেয়ার আর ফাইভ পিপল ইন মাই ফ্যামিলি"],
          ["I live with my parents.", "আমি বাবা-মায়ের সাথে থাকি", "আই লিভ উইথ মাই পেরেন্টস", "parents মানে বাবা-মা দুজন।", "parents means mother and father."],
          ["My father is a businessman.", "আমার বাবা একজন ব্যবসায়ী", "মাই ফাদার ইজ আ বিজনেসম্যান"],
          ["My mother is a homemaker.", "আমার মা গৃহিণী", "মাই মাদার ইজ আ হোমমেকার"],
          ["My brother lives in Chittagong.", "আমার ভাই চট্টগ্রামে থাকে", "মাই ব্রাদার লিভস ইন চিটাগং", "he/she-এর পরে ক্রিয়ায় -s: he lives, she works।", "After he/she the verb gets -s: he lives, she works."],
          ["I'm the youngest.", "আমি সবার ছোট", "আইম দ্য ইয়াংগেস্ট"],
          ["I love my family.", "আমি আমার পরিবারকে ভালোবাসি", "আই লাভ মাই ফ্যামিলি"],
        ],
      ],
    ],
  },
  {
    id: "se-a1-3",
    level: "a1",
    cefr: "a1",
    unit: 3,
    order: 40,
    title_en: "Numbers, money and time",
    title_bn: "সংখ্যা, টাকা ও সময়",
    description_en: "Bigger numbers, prices in taka, telling the time, days and dates.",
    description_bn: "বড় সংখ্যা, টাকায় দাম, সময় বলা, দিন আর তারিখ।",
    lessons: [
      [
        "Numbers 11–100",
        "সংখ্যা ১১–১০০",
        [
          ["eleven", "এগারো (১১)", "ইলেভেন"],
          ["twelve", "বারো (১২)", "টুয়েলভ"],
          ["fifteen", "পনেরো (১৫)", "ফিফটিন", "-teen শেষে জোর দাও: fifTEEN। -ty শুরুতে: FIFty (৫০)।", "Stress the end of -teen: fifTEEN. With -ty, stress the start: FIFty (50)."],
          ["twenty", "বিশ (২০)", "টুয়েন্টি"],
          ["thirty", "ত্রিশ (৩০)", "থার্টি", "thirteen (১৩) আর thirty (৩০) আলাদা করে শোনো।", "Listen for the difference between thirteen (13) and thirty (30)."],
          ["fifty", "পঞ্চাশ (৫০)", "ফিফটি"],
          ["one hundred", "একশো (১০০)", "ওয়ান হান্ড্রেড"],
        ],
      ],
      [
        "Prices",
        "দাম",
        [
          ["How much is it?", "এটার দাম কত?", "হাউ মাচ ইজ ইট?"],
          ["It's fifty taka.", "এটা পঞ্চাশ টাকা", "ইটস ফিফটি টাকা"],
          ["That's too expensive.", "এটা অনেক দামি", "দ্যাটস টু এক্সপেনসিভ"],
          ["Can you give me a discount?", "একটু কম রাখতে পারবে?", "ক্যান ইউ গিভ মি আ ডিসকাউন্ট?"],
          ["OK, I'll take it.", "ঠিক আছে, আমি এটা নেবো", "ওকে, আইল টেইক ইট"],
          ["Do you have change?", "তোমার কাছে ভাংতি আছে?", "ডু ইউ হ্যাভ চেইঞ্জ?"],
          ["Here you are.", "এই নাও", "হিয়ার ইউ আর", "কিছু হাতে দেওয়ার সময় বলো।", "Say it when you hand something to someone."],
        ],
      ],
      [
        "What time is it?",
        "কয়টা বাজে?",
        [
          ["What time is it?", "কয়টা বাজে?", "হোয়াট টাইম ইজ ইট?"],
          ["It's seven o'clock.", "সাতটা বাজে", "ইটস সেভেন আ-ক্লক"],
          ["It's nine thirty.", "সাড়ে নয়টা বাজে", "ইটস নাইন থার্টি", "\"half past nine\"-ও বলা যায়; আমেরিকায় \"nine thirty\" বেশি চলে।", "\"half past nine\" also works; Americans usually say \"nine thirty\"."],
          ["It's a quarter to five.", "পাঁচটা বাজতে পনেরো মিনিট বাকি", "ইটস আ কোয়ার্টার টু ফাইভ"],
          ["What time does it start?", "এটা কয়টায় শুরু?", "হোয়াট টাইম ডাজ ইট স্টার্ট?"],
          ["It starts at ten.", "দশটায় শুরু", "ইট স্টার্টস অ্যাট টেন", "সময়ের আগে \"at\": at ten, at 7:30।", "Use \"at\" before a time: at ten, at 7:30."],
          ["Sorry, I'm late.", "দুঃখিত, আমার দেরি হয়ে গেছে", "সরি, আইম লেইট"],
        ],
      ],
      [
        "Days of the week",
        "সপ্তাহের দিন",
        [
          ["What day is it today?", "আজ কী বার?", "হোয়াট ডে ইজ ইট টুডে?"],
          ["It's Monday.", "আজ সোমবার", "ইটস মানডে", "দিনের নাম বড় হাতের অক্ষরে শুরু: Monday, Friday।", "Day names start with a capital letter: Monday, Friday."],
          ["today", "আজ", "টুডে"],
          ["tomorrow", "আগামীকাল", "টুমরো"],
          ["yesterday", "গতকাল", "ইয়েস্টারডে"],
          ["I'm free on Friday.", "শুক্রবারে আমি ফ্রি", "আইম ফ্রি অন ফ্রাইডে", "দিনের আগে \"on\": on Friday, on Monday।", "Use \"on\" before a day: on Friday, on Monday."],
          ["See you next week.", "আগামী সপ্তাহে দেখা হবে", "সি ইউ নেক্সট উইক"],
        ],
      ],
      [
        "Dates and phone numbers",
        "তারিখ আর ফোন নম্বর",
        [
          ["What's the date today?", "আজ কত তারিখ?", "হোয়াটস দ্য ডেইট টুডে?"],
          ["It's May fifth.", "আজ ৫ মে", "ইটস মে ফিফথ", "তারিখ বলতে fifth, tenth, twenty-first এভাবে বলো।", "For dates say fifth, tenth, twenty-first."],
          ["When is your birthday?", "তোমার জন্মদিন কবে?", "হোয়েন ইজ ইউর বার্থডে?"],
          ["My birthday is in June.", "আমার জন্মদিন জুন মাসে", "মাই বার্থডে ইজ ইন জুন", "মাসের আগে \"in\": in June। তারিখের আগে \"on\": on June 5th।", "\"in\" before a month: in June. \"on\" before a date: on June 5th."],
          ["What's your phone number?", "তোমার ফোন নম্বর কত?", "হোয়াটস ইউর ফোন নাম্বার?"],
          ["My number is 01712 345678.", "আমার নম্বর ০১৭১২ ৩৪৫৬৭৮", "মাই নাম্বার ইজ জিরো ওয়ান সেভেন ওয়ান টু, থ্রি ফোর ফাইভ সিক্স সেভেন এইট", "ফোন নম্বর এক এক অঙ্ক করে বলো। 0 কে \"zero\" বা \"oh\" বলে।", "Say phone numbers one digit at a time. 0 is \"zero\" or \"oh\"."],
          ["Could you spell that?", "বানানটা বলতে পারবে?", "কুড ইউ স্পেল দ্যাট?"],
        ],
      ],
    ],
  },
];

// Every unit, in order, with the review list it belongs to
const UNITS = [
  ...PILOT.map((u) => ({ ...u, review: "pilot-review.md" })),
  ...A1_REST.map((u) => ({ ...u, review: "a1-a2-review.md" })),
  ...A2.map((u) => ({ ...u, review: "a1-a2-review.md" })),
  ...STUDENT.map((u) => ({ ...u, review: "student-review.md" })),
];

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
const pad = (n) => String(n).padStart(2, "0");
const isPhrase = (english) => /[\s.?!,]/.test(english.trim());
const keyOf = (english, bangla) => `${english.trim().toLowerCase()}|${bangla.trim()}`;

const shared = new Map(); // english|bangla -> item id (first wins)
const allIds = new Set(); // every item id made so far, for review-lesson references
const packs = [];
const problems = [];

for (const unit of UNITS) {
  const items = [];
  const lessons = unit.lessons.map(([title_en, title_bn, rows], li) => {
    const lessonId = `${unit.id}-l${li + 1}`;
    const itemIds = rows.map((row, ri) => {
      // A string is a reference to an item from an earlier unit
      if (typeof row === "string") {
        if (!allIds.has(row)) problems.push(`${lessonId} row ${ri + 1}: unknown item ${row}`);
        return row;
      }
      const [english, bangla, bn_helper, note_bn, note_en] = row;
      if (!english || !bangla || !bn_helper) problems.push(`${lessonId} row ${ri + 1}: missing a field`);
      if ((note_bn && !note_en) || (!note_bn && note_en)) problems.push(`${lessonId} row ${ri + 1}: note in one language only`);
      const key = keyOf(english, bangla);
      if (shared.has(key)) return shared.get(key);
      const id = `${lessonId}-${pad(ri + 1)}`;
      shared.set(key, id);
      allIds.add(id);
      items.push({
        id,
        type: isPhrase(english) ? "phrase" : "word",
        english,
        bangla,
        bn_helper,
        ...(note_bn ? { note_bn, note_en } : {}),
        cefr: unit.cefr,
        audio: "",
      });
      return id;
    });
    if (itemIds.length < 5 || itemIds.length > 12) problems.push(`${lessonId}: ${itemIds.length} items (want 6–12)`);
    return { id: lessonId, title_en, title_bn, order: (li + 1) * 10, item_ids: itemIds, is_free: true };
  });

  packs.push({
    review: unit.review,
    file: `${unit.id}.json`,
    pack: {
      type: "english",
      name: `Spoken English · ${unit.title_en}`,
      course: {
        id: unit.id,
        title_en: unit.title_en,
        title_bn: unit.title_bn,
        description_en: unit.description_en,
        description_bn: unit.description_bn,
        level: unit.level,
        cefr: unit.cefr,
        unit: unit.unit,
        order: unit.order,
        is_free: true,
        lessons: lessons,
      },
      items,
    },
  });
}

if (problems.length > 0) {
  console.error("Problems:\n" + problems.join("\n"));
  process.exit(1);
}

// A review list for the owner: one table per lesson, for the packs of one list
function reviewList(fileName) {
  const listPacks = packs.filter((p) => p.review === fileName);
  const lines = [
    `# Spoken English: review list (${fileName.replace("-review.md", "")})`,
    "",
    "Made by `node scripts/content-packs/english/pilot.mjs` (don't edit here; fix the script and run it again).",
    "Check each row: is the English natural American English, is the Bangla meaning right,",
    "does the Bangla-letter helper sound right, and is the note true and useful?",
    "Mark problems by item id (for example \"se-a1-2-l3-04: Bangla should be…\").",
    "",
  ];
  for (const { pack } of listPacks) {
    const { course } = pack;
    const byId = Object.fromEntries(pack.items.map((i) => [i.id, i]));
    lines.push(`## ${course.title_en} · ${course.title_bn} (\`${course.id}\`, ${course.level.toUpperCase()})`, "");
    for (const lesson of course.lessons) {
      lines.push(`### ${lesson.title_en} · ${lesson.title_bn}`, "");
      lines.push("| Id | English | Bangla | Helper | Note |", "|---|---|---|---|---|");
      for (const id of lesson.item_ids) {
        const item = byId[id] ?? findItem(id);
        const cell = (text) => (text ?? "").replace(/\|/g, "\\|");
        const note = item.note_bn ? `${cell(item.note_bn)}<br>*${cell(item.note_en)}*` : "";
        const shown = byId[id] ? id : `${id} (shared)`;
        lines.push(`| ${shown} | ${cell(item.english)} | ${cell(item.bangla)} | ${cell(item.bn_helper)} | ${note} |`);
      }
      lines.push("");
    }
  }
  const total = listPacks.reduce((sum, { pack }) => sum + pack.items.length, 0);
  const lessonsCount = listPacks.reduce((sum, { pack }) => sum + pack.course.lessons.length, 0);
  lines.splice(2, 0, `${listPacks.length} units, ${lessonsCount} lessons, ${total} new items (rows marked "shared" reuse an earlier item).`, "");
  return lines.join("\n") + "\n";
}

function findItem(id) {
  for (const { pack } of packs) {
    const item = pack.items.find((i) => i.id === id);
    if (item) return item;
  }
  throw new Error(`unknown item ${id}`);
}

const outputs = packs.map(({ file, pack }) => [join(PACK_DIR, file), JSON.stringify(pack, null, 2) + "\n"]);
for (const fileName of new Set(packs.map((p) => p.review))) outputs.push([join(REVIEW_DIR, fileName), reviewList(fileName)]);

let changed = 0;
for (const [path, text] of outputs) {
  let old = null;
  try {
    old = readFileSync(path, "utf8");
  } catch {
    // new file
  }
  if (old === text) continue;
  changed++;
  if (CHECK) {
    console.log(`would change: ${path}`);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    console.log(`wrote ${path}`);
  }
}
const total = packs.reduce((sum, { pack }) => sum + pack.items.length, 0);
console.log(`${packs.length} units, ${packs.reduce((s, { pack }) => s + pack.course.lessons.length, 0)} lessons, ${total} items; ${changed} file(s) ${CHECK ? "would change" : "written"}.`);
