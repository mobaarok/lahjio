// Builds content-packs/conversations-beginner-1.json: the first 10 beginner
// conversations (CONVERSATIONS-PLAN.md, section 7). Load the file in
// Admin > Import. Run from the project folder:  node scripts/content-packs/conversations.mjs
//
// Written in Node, not Python like the course scripts, because Python isn't
// installed on this computer. It reads the course packs in content-packs/.
//
// Beginner rule: every line is made of items that already exist in the
// courses the conversation recommends, so learners can study every word first.
// The script stops with an error if a line uses an item from another course.
//
// A line: L(speaker, [item ids], { overrides })
// - Without overrides, the line's Arabic, pronunciations and meanings are the
//   items' own, joined in order (meanings lose their "(...)" explanations).
// - Overrides: arabic, bn_tr, en_tr, bangla, english, note_bn, note_en.
//   Use them when the joined text doesn't read well, or the line has a word
//   that isn't an item (a name, "kāsh" repeated from the line before).
// - wrong: item ids whose pronunciations are the wrong choices in "Your turn"
//   (only on the learner's lines). Pick replies that are clearly wrong there.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PACKS = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "content-packs");
const OUT = join(PACKS, "conversations-beginner-1.json");

// ----- Every item and course from the course packs -----
const itemById = {};
const courseItems = {}; // course id -> Set of item ids its lessons use
for (const file of readdirSync(PACKS)) {
  const pack = JSON.parse(readFileSync(join(PACKS, file), "utf8"));
  if (!pack.course) continue; // reply and conversation files
  for (const item of pack.items) itemById[item.id] ??= item;
  courseItems[pack.course.id] = new Set(pack.course.lessons.flatMap((l) => l.item_ids));
}

// ----- Helpers -----
const L = (speaker, ids, extra = {}) => ({ speaker, ids, ...extra });

// "Fine, thank God (reply)" -> "Fine, thank God"; "Here you are / Please" -> "Here you are"
const plainMeaning = (text) => text.replace(/\s*\([^)]*\)/g, "").split(" / ")[0].trim();

// Joins parts with a comma, or a space after a part that ends in ? or .
function joinParts(parts, comma) {
  return parts.reduce((all, part, i) => {
    if (i === 0) return part;
    return /[?؟.!]$/.test(all) ? `${all} ${part}` : `${all}${comma} ${part}`;
  }, "");
}

// The next part of an English meaning starts small, unless a sentence ended
function joinEnglish(parts) {
  return joinParts(
    parts.map((p, i) => (i > 0 && !/^I\b/.test(p) ? p[0].toLowerCase() + p.slice(1) : p)),
    ","
  );
}

function makeLine(conversation, spec, index) {
  const items = spec.ids.map((id) => {
    const item = itemById[id];
    if (!item) throw new Error(`${conversation.id}: item "${id}" doesn't exist`);
    return item;
  });
  const line = {
    id: `l${index + 1}`,
    speaker: spec.speaker,
    arabic: spec.arabic ?? joinParts(items.map((i) => i.arabic), "،"),
    bn_transliteration: spec.bn_tr ?? joinParts(items.map((i) => i.bn_transliteration), ","),
    en_transliteration: spec.en_tr ?? joinParts(items.map((i) => i.en_transliteration), ","),
    bangla: spec.bangla ?? joinParts(items.map((i) => plainMeaning(i.bangla)), ","),
    english: spec.english ?? joinEnglish(items.map((i) => plainMeaning(i.english))),
    item_ids: spec.ids,
  };
  // Audio made with scripts/audio-takes/conv.mjs (one file per line, in the speaker's voice)
  const audio = `audio/conv/${conversation.id}-${line.id}.mp3`;
  if (existsSync(join(PACKS, "..", "public", audio))) line.audio = audio;
  if (spec.note_bn) line.note_bn = spec.note_bn;
  if (spec.note_en) line.note_en = spec.note_en;
  if (spec.wrong) {
    line.wrong_bn = spec.wrong.map((id) => itemById[id]?.bn_transliteration);
    line.wrong_en = spec.wrong.map((id) => itemById[id]?.en_transliteration);
    if (line.wrong_bn.includes(undefined)) throw new Error(`${conversation.id} ${line.id}: a wrong item doesn't exist`);
  }
  return line;
}

// Two speakers: a (the other person) and b (the learner)
const people = (aBn, aEn, aVoice, bBn, bEn) => [
  { id: "a", name_bn: aBn, name_en: aEn, role_bn: aBn, role_en: aEn, voice: aVoice },
  { id: "b", name_bn: bBn, name_en: bEn, role_bn: bBn, role_en: bEn, voice: "male" },
];

// ----- The conversations -----
const conversations = [
  {
    id: "cv-coworker",
    title_bn: "নতুন সহকর্মীর সাথে পরিচয়",
    title_en: "Meeting a new coworker",
    scene_bn: "কাজের প্রথম দিন। একজন সৌদি সহকর্মী এসে কথা বলছেন।",
    scene_en: "It's your first day at work. A Saudi coworker comes over to talk.",
    courses: ["survival-7-days"],
    speakers: people("সাদ (সহকর্মী)", "Saad (coworker)", "male", "কর্মী", "Worker"),
    lines: [
      L("a", ["s7-d1-01"]),
      L("b", ["s7-d1-02"], { wrong: ["s7-d1-18", "s7-d2-09"] }),
      L("a", ["s7-d1-10"]),
      L("b", ["s7-d1-12", "s7-d1-13"], {
        bangla: "আলহামদুলিল্লাহ, ভালো আছি। আর আপনি?",
        english: "Fine, thank God. And you?",
        wrong: ["s7-d3-01", "s7-d6-01"],
      }),
      L("a", ["s7-d1-12", "s7-d1-15"], {
        bangla: "আলহামদুলিল্লাহ, ভালো। আপনার নাম কী?",
        english: "Fine, thank God. What's your name?",
      }),
      L("b", ["s7-d1-16", "s7-d3-16"], {
        bangla: "আমার নাম রহিম। আমি বাংলাদেশ থেকে।",
        english: "My name is Rahim. I'm from Bangladesh.",
        note_bn: "রহিমের জায়গায় নিজের নাম বলুন: ইসমি + আপনার নাম।",
        note_en: "Say your own name instead of Rahim: ismī + your name.",
        wrong: ["s7-d1-11", "s7-d6-14"],
      }),
      L("a", ["s7-d1-17", "s7-d1-05"], {
        bangla: "পরিচিত হয়ে খুশি হলাম, স্বাগতম।",
        english: "Nice to meet you, welcome.",
      }),
      L("b", ["s7-d1-14"], {
        bangla: "আল্লাহ আপনাকে নিরাপদ রাখুন (ধন্যবাদ)",
        english: "God keep you safe (thank you)",
        note_bn: "কেউ স্বাগত জানালে বা ভালো কিছু বললে সৌদিরা ধন্যবাদ হিসেবে এটা বলে।",
        note_en: "Saudis say this as a thank-you when someone welcomes them or says something kind.",
        wrong: ["s7-d6-15", "s7-d1-08"],
      }),
    ],
  },
  {
    id: "cv-say-again",
    title_bn: "\"আবার বলবেন?\" কাস্টমার খুব দ্রুত বলছেন",
    title_en: "\"Say it again?\" A customer speaks too fast",
    scene_bn: "একজন কাস্টমার খুব দ্রুত কিছু জিজ্ঞেস করলেন। আপনি বুঝতে পারেননি।",
    scene_en: "A customer asks you something very fast, and you don't catch it.",
    courses: ["survival-7-days"],
    speakers: people("কাস্টমার", "Customer", "male", "কর্মী", "Worker"),
    lines: [
      L("a", ["s7-d2-14", "s7-d7-03"], {
        bangla: "শুনছেন, টয়লেট কোথায়?",
        english: "Excuse me, where's the toilet?",
        note_bn: "সৌদিরা প্রায়ই খুব দ্রুত বলে। না বুঝলে লজ্জার কিছু নেই, আবার বলতে বলুন।",
        note_en: "Saudis often speak fast. Not catching it is normal: ask them to say it again.",
      }),
      L("b", ["s7-d2-16", "s7-d3-01", "s7-d3-04"], {
        bangla: "দুঃখিত, বুঝিনি। আবার বলবেন?",
        english: "Sorry, I didn't understand. Can you say it again?",
        wrong: ["s7-d3-03", "s7-d6-14"],
      }),
      L("a", ["s7-d7-03"], {
        note_bn: "উনি আবার বললেন, কিন্তু আগের মতোই দ্রুত।",
        note_en: "He says it again, just as fast.",
      }),
      L("b", ["s7-d3-08", "s7-d3-07"], {
        bangla: "আমি অল্প আরবি বলি। একটু আস্তে বলুন, প্লিজ।",
        english: "I speak a little Arabic. Please speak slowly.",
        wrong: ["s7-d6-12", "s7-d1-04"],
      }),
      L("a", ["s7-d2-17", "s7-d7-03"], {
        bangla: "কিছু মনে করবেন না। টয়লেট... কোথায়?",
        english: "Sorry. Where... is the toilet?",
      }),
      L("b", ["s7-d3-03", "s7-d7-13", "s7-d7-05"], {
        bangla: "বুঝেছি। ওখানে, ডানে।",
        english: "I understand. Over there, on the right.",
        wrong: ["s7-d6-01", "s7-d1-08"],
      }),
      L("a", ["s7-d2-10"]),
      L("b", ["s7-d2-13"], { wrong: ["s7-d1-02", "s7-d6-10"] }),
    ],
  },
  {
    id: "cv-baqala",
    title_bn: "বাকালায়: \"দাম কত?\"",
    title_en: "At the baqala: \"How much?\"",
    scene_bn: "আপনি পাড়ার মুদি দোকানে (বাকালা) কিছু কিনছেন এবং দাম কমাতে চান।",
    scene_en: "You're buying something at the corner shop (baqala) and want a better price.",
    courses: ["survival-7-days", "daily-life-arabic"],
    speakers: people("দোকানদার", "Shopkeeper", "male", "ক্রেতা", "Customer"),
    lines: [
      L("a", ["s7-d1-05"]),
      L("b", ["s7-d6-14", "s7-d6-01"], {
        bangla: "আমি এটা চাই। দাম কত?",
        english: "I want this. How much?",
        wrong: ["s7-d6-15", "s7-d1-11"],
      }),
      L("a", ["s7-d6-06"]),
      L("b", ["s7-d6-08", "s7-d6-12"], {
        bangla: "দামি, একটু কমান।",
        english: "That's expensive, bring it down a bit.",
        wrong: ["s7-d1-06", "s7-d3-13"],
      }),
      L("a", ["s7-d2-05", "s7-d4-08", "s7-d6-04"], {
        arabic: "طيب، سبعة ريال",
        bn_tr: "তাইয়েব, সাবআ রিয়াল",
        en_tr: "ṭayyib, sabʿa riyāl",
        bangla: "আচ্ছা, সাত রিয়াল",
        english: "OK, seven riyals",
      }),
      L("b", ["dl-l4-09"], { wrong: ["s7-d7-04", "s7-d3-15"] }),
      L("a", ["s7-d6-16"]),
      L("b", ["s7-d2-15"], {
        arabic: "كاش، تفضل",
        bn_tr: "কাশ, তাফাদ্দাল",
        en_tr: "kāsh, tfaḍḍal",
        bangla: "নগদ, এই নিন",
        english: "Cash, here you are",
        note_bn: "কাশ মানে নগদ টাকা, শাবাকা মানে কার্ড (মেশিনে)।",
        note_en: "Kāsh is cash; shabaka is paying by card (on the machine).",
        wrong: ["s7-d7-05", "s7-d1-10"],
      }),
    ],
  },
  {
    id: "cv-uber-batha",
    title_bn: "উবারে বাতহা",
    title_en: "An Uber to Batha",
    scene_bn: "আপনি উবার ডেকেছেন। ড্রাইভার (ক্যাপ্টেন) ফোন করছেন, তারপর আপনাকে বাতহা নিয়ে যাচ্ছেন।",
    scene_en: "You ordered an Uber. The driver (the captain) calls you, then takes you to Batha.",
    courses: ["survival-7-days", "daily-life-arabic", "getting-around"],
    speakers: people("ক্যাপ্টেন (ড্রাইভার)", "Captain (driver)", "male", "যাত্রী", "Passenger"),
    lines: [
      L("a", ["s7-d1-01", "s7-d7-02"], {
        bangla: "আসসালামু আলাইকুম, আপনি কোথায়?",
        english: "Peace be upon you, where are you?",
      }),
      L("b", ["gc-l2-03"], { wrong: ["s7-d6-18", "s7-d2-04"] }),
      L("a", ["dl-l1-01"]),
      L("b", ["gc-l3-06"], {
        arabic: "البطحاء، جنب المسجد",
        bn_tr: "আল-বাতহা, জাম্ব আল-মাসজিদ",
        en_tr: "al-baṭḥa, janb al-masjid",
        bangla: "বাতহা, মসজিদের পাশে",
        english: "Batha, next to the mosque",
        note_bn: "বাতহা রিয়াদের পুরোনো বাজার এলাকা, অনেক বাংলাদেশির দোকান সেখানে।",
        note_en: "Batha is an old market area of Riyadh, with many Bangladeshi shops.",
        wrong: ["s7-d6-11", "s7-d1-15"],
      }),
      L("a", ["s7-d7-12"], { bangla: "এখানে?", english: "Here?", arabic: "هنا؟", bn_tr: "হিনা?", en_tr: "hina?" }),
      L("b", ["s7-d2-03", "s7-d7-10", "s7-d7-17"], {
        bangla: "না, সামনে, সিগন্যালের কাছে।",
        english: "No, further on, at the traffic light.",
        wrong: ["s7-d1-07", "s7-d6-17"],
      }),
      L("a", ["s7-d2-05"]),
      L("b", ["s7-d7-16", "s7-d2-10"], {
        bangla: "এখানে থামুন, ধন্যবাদ।",
        english: "Stop here, thanks.",
        wrong: ["s7-d6-14", "s7-d1-15"],
      }),
    ],
  },
  {
    id: "cv-restaurant",
    title_bn: "রেস্টুরেন্টে অর্ডার",
    title_en: "Ordering at a restaurant",
    scene_bn: "আপনি একটা ছোট রেস্টুরেন্টে খাবার নিয়ে যেতে (পার্সেল) অর্ডার দিচ্ছেন।",
    scene_en: "You order food to take away at a small restaurant.",
    courses: ["survival-7-days", "daily-life-arabic"],
    speakers: people("ওয়েটার", "Waiter", "male", "কাস্টমার", "Customer"),
    lines: [
      L("a", ["s7-d1-05", "s7-d2-15"], { bangla: "স্বাগতম, আসুন।", english: "Welcome, come in." }),
      L("b", ["dl-l5-02", "dl-l5-03"], {
        bangla: "আমি অর্ডার দিতে চাই। আপনাদের কী আছে?",
        english: "I want to order. What do you have?",
        wrong: ["dl-l6-07", "s7-d7-03"],
      }),
      L("a", ["dl-l5-12", "dl-l5-13"], { bangla: "শাওয়ারমা, ব্রোস্টেড চিকেন", english: "Shawarma, broasted chicken" }),
      L("b", ["dl-l5-12", "dl-l5-07"], {
        bangla: "শাওয়ারমা, পেঁয়াজ ছাড়া।",
        english: "Shawarma, no onions.",
        wrong: ["dl-l8-04", "s7-d7-06"],
      }),
      L("a", ["dl-l5-04"]),
      L("b", ["dl-l5-05", "dl-l5-11"], {
        arabic: "سفري، وعصير",
        bn_tr: "সাফারি, ওয়া আসীর",
        en_tr: "safari, w-ʿaṣīr",
        bangla: "নিয়ে যাব। আর একটা জুস।",
        english: "Takeaway. And a juice.",
        wrong: ["s7-d1-08", "dl-l6-09"],
      }),
      L("a", ["s7-d2-07"]),
      L("b", ["dl-l5-14"], { wrong: ["s7-d1-15", "dl-l6-12"] }),
    ],
  },
  {
    id: "cv-pharmacy",
    title_bn: "মাথা ব্যথা নিয়ে ফার্মেসিতে",
    title_en: "At the pharmacy with a headache",
    scene_bn: "আপনার মাথা ব্যথা করছে। আপনি ফার্মেসিতে ওষুধ কিনতে গেছেন।",
    scene_en: "You have a headache and go to a pharmacy for medicine.",
    courses: ["survival-7-days", "daily-life-arabic", "hospital-doctor"],
    speakers: people("ফার্মাসিস্ট", "Pharmacist", "male", "কাস্টমার", "Customer"),
    lines: [
      L("a", ["s7-d1-03", "s7-d2-15"], { bangla: "হ্যালো, বলুন।", english: "Hi, go ahead." }),
      L("b", ["dl-l6-07"], { wrong: ["dl-l5-02", "s7-d6-11"] }),
      L("a", ["hd-l4-06"]),
      L("b", ["s7-d2-03"], { wrong: ["dl-l7-02", "s7-d1-17"] }),
      L("a", ["hd-l5-07", "hd-l5-02"], {
        arabic: "هذا مسكن. حبة الصبح وحبة بالليل",
        bn_tr: "হাদা মুসাক্কিন। হাব্বা আস-সুবহ ও হাব্বা বিল-লেইল",
        en_tr: "hādha musakkin. ḥabba aṣ-ṣubḥ w-ḥabba bil-lēl",
        bangla: "এটা ব্যথার ওষুধ। সকালে একটা, রাতে একটা।",
        english: "This is a painkiller. One in the morning, one at night.",
      }),
      L("b", ["hd-l5-04", "hd-l5-05"], {
        arabic: "قبل الأكل ولا بعد الأكل؟",
        bn_tr: "গাবল আল-আকল ওয়াল্লা বা'দ আল-আকল?",
        en_tr: "gabl al-akl walla baʿd al-akl?",
        bangla: "খাওয়ার আগে, নাকি পরে?",
        english: "Before food or after food?",
        note_bn: "ওয়াল্লা মানে \"নাকি\": দুটোর মধ্যে একটা বেছে নিতে বলা।",
        note_en: "Walla means \"or\" in a question: this or that?",
        wrong: ["s7-d1-12", "s7-d1-09"],
      }),
      L("a", ["hd-l5-05"]),
      L("b", ["s7-d6-01"], { wrong: ["s7-d1-02", "s7-d7-06"] }),
      L("a", ["s7-d6-06"]),
    ],
  },
  {
    id: "cv-sim-card",
    title_bn: "সিম কার্ড কেনা",
    title_en: "Buying a SIM card",
    scene_bn: "আপনি মোবাইলের দোকানে নতুন সিম কিনতে গেছেন।",
    scene_en: "You go to a mobile shop to buy a new SIM card.",
    courses: ["survival-7-days", "daily-life-arabic"],
    speakers: people("দোকানের কর্মী", "Shop assistant", "male", "কাস্টমার", "Customer"),
    lines: [
      L("a", ["s7-d1-05"]),
      L("b", ["dl-l7-02"], { wrong: ["dl-l5-07", "s7-d7-04"] }),
      L("a", ["s7-d2-05", "dl-l7-03", "s7-d2-14"], {
        arabic: "طيب، البصمة لو سمحت",
        bn_tr: "তাইয়েব, আল-বাসমা লাও সামাহত",
        en_tr: "ṭayyib, al-baṣma law samaḥt",
        bangla: "আচ্ছা, আঙুলের ছাপ দিন, প্লিজ।",
        english: "OK, your fingerprint, please.",
        note_bn: "সৌদিতে সিম নিতে ইকামা আর আঙুলের ছাপ লাগে।",
        note_en: "In Saudi you need your iqama and a fingerprint to get a SIM.",
      }),
      L("b", ["s7-d2-15"], { wrong: ["s7-d6-08", "dl-l6-06"] }),
      L("a", ["dl-l7-06", "dl-l7-07"], {
        arabic: "تبي باقة نت؟",
        bn_tr: "তিবি বাগা নেত?",
        en_tr: "tibi bāga net?",
        bangla: "ইন্টারনেট প্যাকেজ চান?",
        english: "Do you want a data package?",
        note_bn: "তিবি মানে \"আপনি চান\" (ওয়েন তিবি? = কোথায় যেতে চান?)।",
        note_en: "Tibi means \"you want\" (as in wēn tibi? where do you want to go?).",
      }),
      L("b", ["s7-d2-01", "s7-d6-01"], {
        bangla: "হ্যাঁ। দাম কত?",
        english: "Yes. How much?",
        wrong: ["s7-d1-18", "s7-d7-15"],
      }),
      L("a", ["s7-d6-07"]),
      L("b", ["s7-d6-08", "dl-l7-05"], {
        bangla: "দামি। আমি বিশ রিয়াল রিচার্জ করতে চাই।",
        english: "That's expensive. I want to top up twenty.",
        wrong: ["dl-l6-09", "s7-d7-11"],
      }),
    ],
  },
  {
    id: "cv-send-money",
    title_bn: "দেশে টাকা পাঠানো",
    title_en: "Sending money home",
    scene_bn: "বেতন এসেছে। আপনি মানি এক্সচেঞ্জের কাউন্টারে বাংলাদেশে টাকা পাঠাতে গেছেন।",
    scene_en: "Your salary came in. You go to a money transfer counter to send money to Bangladesh.",
    courses: ["survival-7-days", "daily-life-arabic", "sending-money"],
    speakers: people("কাউন্টারের কর্মী", "Counter clerk", "male", "কাস্টমার", "Customer"),
    lines: [
      L("a", ["s7-d1-03", "s7-d2-15"], { bangla: "হ্যালো, বলুন।", english: "Hi, go ahead." }),
      L("b", ["sm-l1-01"], { wrong: ["dl-l5-07", "s7-d7-03"] }),
      L("a", ["sm-l1-04", "sm-l1-06"], {
        arabic: "استلام نقدي ولا على بكاش؟",
        bn_tr: "ইসতিলাম নাগদি ওয়াল্লা আলা বিকাশ?",
        en_tr: "istilām nagdi walla ʿala bikāsh?",
        bangla: "নগদ তোলা, নাকি বিকাশে?",
        english: "Cash pickup, or to bKash?",
      }),
      L("b", ["sm-l1-06", "sm-l2-02"], {
        bangla: "বিকাশে। আজ রেট কত?",
        english: "To bKash. What's the rate today?",
        wrong: ["dl-l6-07", "s7-d6-12"],
      }),
      L("a", ["s7-d5-12"], {
        arabic: "ثلاثين تاكا",
        bn_tr: "সালাসীন তাকা",
        en_tr: "thalāthīn taka",
        bangla: "ত্রিশ টাকা (এক রিয়ালে)",
        english: "Thirty taka (for one riyal)",
        note_bn: "আসল রেট প্রতিদিন বদলায়; এখানে শুধু উদাহরণ।",
        note_en: "The real rate changes every day; this is just an example.",
      }),
      L("b", ["dl-l8-08"], {
        arabic: "فيه رسوم؟",
        bn_tr: "ফি রুসূম?",
        en_tr: "fīh rusūm?",
        bangla: "কোনো ফি আছে?",
        english: "Are there any fees?",
        note_bn: "ফি মানে \"আছে\" (ফি খাসম? = ছাড় আছে?)।",
        note_en: "Fīh means \"is there\" (as in fīh khaṣm? is there a discount?).",
        wrong: ["s7-d7-17", "dl-l5-08"],
      }),
      L("a", ["sm-l2-04"]),
      L("b", ["s7-d2-06", "s7-d2-15"], {
        bangla: "ঠিক আছে, এই নিন।",
        english: "All good, here you are.",
        wrong: ["s7-d1-10", "dl-l6-09"],
      }),
    ],
  },
  {
    id: "cv-mosque-way",
    title_bn: "মসজিদের রাস্তা জিজ্ঞেস করা",
    title_en: "Asking the way to the mosque",
    scene_bn: "নামাজের সময় হয়ে আসছে। আপনি রাস্তায় একজনকে মসজিদের পথ জিজ্ঞেস করছেন।",
    scene_en: "It's nearly prayer time. You ask someone in the street the way to the mosque.",
    courses: ["survival-7-days", "getting-around"],
    speakers: people("পথচারী", "Passer-by", "male", "পথ খুঁজছেন যিনি", "Person asking"),
    lines: [
      L("b", ["s7-d1-01", "s7-d2-14", "s7-d7-04"], {
        bangla: "আসসালামু আলাইকুম। শুনছেন, মসজিদ কোথায়?",
        english: "Peace be upon you. Excuse me, where's the mosque?",
        wrong: ["s7-d6-02", "s7-d1-17"],
      }),
      L("a", ["s7-d1-02", "gc-l3-03"], {
        bangla: "ওয়া আলাইকুমুস সালাম। সোজা হাঁটুন।",
        english: "And peace be upon you. Walk straight on.",
      }),
      L("b", ["gc-l3-02"], { wrong: ["s7-d6-11", "s7-d1-13"] }),
      L("a", ["s7-d7-14", "gc-l3-04"], {
        bangla: "কাছে। সিগন্যালে ডানে ঘুরুন।",
        english: "Near. Turn right at the light.",
      }),
      L("b", ["s7-d7-05"], {
        arabic: "يمين؟",
        bn_tr: "ইয়ামীন?",
        en_tr: "yamīn?",
        bangla: "ডানে?",
        english: "Right?",
        note_bn: "নিশ্চিত হতে শেষ শব্দটা প্রশ্নের সুরে আবার বলুন।",
        note_en: "To check, repeat the last word as a question.",
        wrong: ["s7-d7-06", "s7-d6-04"],
      }),
      L("a", ["s7-d2-01", "s7-d7-05"], { bangla: "হ্যাঁ, ডানে।", english: "Yes, right." }),
      L("b", ["s7-d2-10", "s7-d2-11"], {
        bangla: "ধন্যবাদ, আল্লাহ আপনাকে শক্তি দিন।",
        english: "Thanks, God give you strength.",
        wrong: ["s7-d6-17", "s7-d3-14"],
      }),
      L("a", ["s7-d2-12"]),
    ],
  },
  {
    id: "cv-boss-jobs",
    title_bn: "বস আজকের কাজ বুঝিয়ে দিচ্ছেন",
    title_en: "The boss gives today's jobs",
    scene_bn: "সকালে কাজে এসেছেন। বস আজকের কাজ বলে দিচ্ছেন।",
    scene_en: "You arrive at work in the morning. The boss tells you today's jobs.",
    courses: ["survival-7-days", "work-arabic"],
    speakers: people("বস", "Boss", "male", "কর্মী", "Worker"),
    lines: [
      L("a", ["s7-d1-06", "wk-l1-10"], { bangla: "শুভ সকাল। শোনো।", english: "Good morning. Listen." }),
      L("b", ["s7-d1-07"], { wrong: ["s7-d1-08", "s7-d6-01"] }),
      L("a", ["wk-l2-13"]),
      L("b", ["wk-l3-01"], { wrong: ["s7-d6-15", "s7-d3-10"] }),
      L("a", ["wk-l1-07", "wk-l7-04", "wk-l2-08"], {
        arabic: "نظف المكان، بعدين جيب لي الكرتون",
        bn_tr: "নাদ্দিফ আল-মাকান, বা'দেইন জীব লি আল-কারতূন",
        en_tr: "naẓẓif al-makān, baʿdēn jīb li l-kartūn",
        bangla: "জায়গাটা পরিষ্কার করো, তারপর আমাকে কার্টনটা এনে দাও।",
        english: "Clean the place, then bring me the box.",
      }),
      L("b", ["wk-l3-02"], { wrong: ["s7-d6-08", "s7-d7-15"] }),
      L("a", ["wk-l3-04"], {
        arabic: "خلصت؟",
        bn_tr: "খাল্লাসত?",
        en_tr: "khallaṣt?",
        bangla: "শেষ করেছ?",
        english: "Have you finished?",
        note_bn: "একই শব্দে \"আমি শেষ করেছি\" আর \"তুমি শেষ করেছ?\" দুটোই হয়; প্রশ্নের সুরেই পার্থক্য।",
        note_en: "The same word means \"I've finished\" and \"have you finished?\"; the question tone makes the difference.",
      }),
      L("b", ["wk-l3-04"], { wrong: ["s7-d1-11", "s7-d6-03"] }),
      L("a", ["s7-d2-11"]),
      L("b", ["s7-d2-12"], { wrong: ["s7-d1-15", "s7-d6-02"] }),
    ],
  },
];

// ----- Build and check -----
const problems = [];
const output = conversations.map(({ courses, lines, ...conversation }, index) => {
  for (const id of courses) if (!courseItems[id]) problems.push(`${conversation.id}: no course "${id}"`);
  const allowed = new Set(courses.flatMap((id) => [...(courseItems[id] ?? [])]));
  const built = lines.map((spec, i) => makeLine(conversation, spec, i));
  for (const line of built) {
    for (const id of line.item_ids) {
      if (!allowed.has(id)) problems.push(`${conversation.id} ${line.id}: item ${id} isn't in ${courses.join(", ")}`);
    }
  }
  return {
    ...conversation,
    level: "beginner",
    order: (index + 1) * 10,
    languages: ["bn", "en"],
    is_free: true,
    recommended_course_ids: courses,
    learner_speaker: "b",
    lines: built,
  };
});

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// A copy of every item the lines use. A course import stores a word that
// already existed (same Arabic and Bangla) under the older id, so a pack id
// like gc-l3-06 may be saved as dl-l2-10. With the copies, Admin > Import
// finds each word by id, or by its Arabic and meaning, and the lines point to
// the item that is really in the database.
const usedIds = [...new Set(output.flatMap((c) => c.lines.flatMap((line) => line.item_ids)))];
const items = usedIds.map((id) => itemById[id]);

const pack = { type: "conversations", name: "Beginner conversations 1", items, conversations: output };
writeFileSync(OUT, JSON.stringify(pack, null, 2) + "\n");
const lineCount = output.reduce((n, c) => n + c.lines.length, 0);
console.log(`Wrote ${output.length} conversations, ${lineCount} lines, to ${OUT}`);
