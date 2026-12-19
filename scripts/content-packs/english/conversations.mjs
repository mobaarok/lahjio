// Lahjio Spoken English conversations (GUIDELINE.md section 4: real
// conversations from A1 up, with Listen, Read and Your turn). Builds
//   content-packs/english/conversations-a1-a2.json   (Admin > English > Import)
//   docs/spoken-english/review/conversations-review.md (the owner's review list)
//
//   node scripts/content-packs/english/conversations.mjs           build the files
//   node scripts/content-packs/english/conversations.mjs --check   only check, write nothing
//
// Run pilot.mjs first: the lines are built from the items in content-packs/english/.
//
// Each line is [speaker, parts, wrong?]:
// - speaker: "a" (the other person) or "b" (the learner, in "Your turn")
// - parts: an item id, or a list of item ids and { en, bn, helper } pieces.
//   An item whose Bangla doesn't fit the line can get its own: { id, bn }.
//   Item meanings lose their "/ other meanings" and "(notes)" in a line.
//   The parts are joined into one line: "I'm fine, thank you." + "How about you?"
//   Item parts give the line its words to tap ("you know 5 of 8 words").
//   A1 conversations should use items wherever they can (beginners know them).
// - wrong: only on the learner's lines: 2 English replies that don't fit here.
// Ids never change once imported: progress points to them.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PACK_DIR = join(ROOT, "content-packs", "english");
const OUT_FILE = join(PACK_DIR, "conversations-a1-a2.json");
const REVIEW_FILE = join(ROOT, "docs", "spoken-english", "review", "conversations-review.md");
const CHECK = process.argv.includes("--check");

// A piece of a line that isn't an item
const say = (en, bn, helper) => ({ en, bn, helper });
// An item with a Bangla meaning that fits this line better
const as = (id, bn) => ({ id, bn });

const CONVERSATIONS = [
  // ---------------------------------------------------------------- A1
  {
    id: "se-cv-a1-01",
    level: "a1",
    title_en: "Meeting someone new",
    title_bn: "নতুন কারো সাথে পরিচয়",
    scene_en: "At an English club in Dhaka, you meet Sarah for the first time.",
    scene_bn: "ঢাকার একটা ইংলিশ ক্লাবে প্রথমবার সারার সাথে দেখা।",
    courses: ["se-a1-1"],
    speakers: [
      ["Sarah", "সারা", "Club member", "ক্লাবের সদস্য", "female"],
      ["Rahim", "রহিম", "You", "তুমি", "male"],
    ],
    lines: [
      ["a", "se-a1-1-l5-01"],
      ["b", ["se-a1-1-l5-02", "se-a1-1-l5-03"], ["It's seven o'clock.", "See you next week."]],
      ["a", ["se-a1-1-l5-04", "se-a1-1-l1-01"]],
      ["b", "se-a1-1-l1-02", ["I'm a student.", "It's Monday."]],
      ["a", ["se-a1-1-l1-04", "se-a1-1-l2-01"]],
      ["b", ["se-a1-1-l2-02", "se-a1-1-l1-06"], ["I'm hungry.", "It's fifty taka."]],
      ["a", [say("I'm from Canada.", "আমি কানাডা থেকে এসেছি।", "আইম ফ্রম ক্যানাডা।"), "se-a1-1-l3-01"]],
      ["b", ["se-a1-1-l3-02", "se-a1-1-l3-03"], ["I'm fine, thank you.", "Turn left."]],
      ["a", "se-a1-1-l5-06"],
      ["b", "se-starter-1-l1-08", ["How much is it?", "I'm tired."]],
    ],
  },
  {
    id: "se-cv-a1-02",
    level: "a1",
    title_en: "At a café",
    title_bn: "ক্যাফেতে",
    scene_en: "You order a tea at a small café and pay.",
    scene_bn: "ছোট একটা ক্যাফেতে চা অর্ডার করে দাম দিচ্ছ।",
    courses: ["se-a1-3", "se-a1-4"],
    speakers: [
      ["Jamal", "জামাল", "Café worker", "ক্যাফের কর্মী", "male"],
      ["Nadia", "নাদিয়া", "You", "তুমি", "female"],
    ],
    lines: [
      ["a", "se-a1-4-l5-01"],
      ["b", "se-a1-8-l4-05", ["Where is the bank?", "I'm a teacher."]],
      ["a", "se-a1-8-l4-06"],
      ["b", "se-a1-8-l4-07", ["Turn left.", "Nice to meet you."]],
      ["a", "se-a1-3-l2-02"],
      ["b", "se-a1-3-l2-07", ["Sorry, I'm late.", "It's Monday."]],
      ["a", "se-starter-1-l2-01"],
    ],
  },
  {
    id: "se-cv-a1-03",
    level: "a1",
    title_en: "Asking the way",
    title_bn: "রাস্তা জিজ্ঞেস করা",
    scene_en: "You need cash. You ask a man on the street for an ATM.",
    scene_bn: "তোমার টাকা তোলা দরকার। রাস্তায় একজনকে ATM কোথায় জিজ্ঞেস করছ।",
    courses: ["se-a1-5"],
    speakers: [
      ["Tanvir", "তানভীর", "A man on the street", "রাস্তার একজন", "male"],
      ["Mitu", "মিতু", "You", "তুমি", "female"],
    ],
    lines: [
      ["b", as("se-starter-1-l2-06", "এই যে, শুনছেন?"), ["Good night.", "I'm bored."]],
      ["a", say("Yes?", "জি, বলুন?", "ইয়েস?")],
      ["b", "se-a1-5-l4-03", ["I have a fever.", "What's your name?"]],
      ["a", "se-a1-5-l4-06"],
      ["b", "se-a1-5-l2-05", ["I'm fine, thank you.", "Do you have children?"]],
      ["a", ["se-a1-5-l2-06", "se-a1-5-l3-03"]],
      ["a", ["se-a1-5-l3-04", "se-a1-5-l3-05"]],
      ["b", "se-starter-1-l2-01", ["Turn right.", "Call the police!"]],
      ["a", "se-starter-1-l2-03"],
    ],
  },
  {
    id: "se-cv-a1-04",
    level: "a1",
    title_en: "Calling in sick",
    title_bn: "অসুস্থ, তাই ছুটি চাওয়া",
    scene_en: "You wake up with a fever. You call your manager before work.",
    scene_bn: "ঘুম থেকে উঠে দেখলে জ্বর। কাজের আগে ম্যানেজারকে ফোন করছ।",
    courses: ["se-a1-7"],
    speakers: [
      ["Mr. Hasan", "হাসান সাহেব", "Your manager", "তোমার ম্যানেজার", "male"],
      ["Sakib", "সাকিব", "You", "তুমি", "male"],
    ],
    lines: [
      ["a", "se-starter-1-l1-01"],
      ["b", ["se-starter-1-l1-03", "se-a1-7-l5-01"], ["I'm happy.", "It fits well."]],
      ["a", say("Oh no. What's wrong?", "ওহ না। কী হয়েছে?", "ও নো। হোয়াটস রং?")],
      ["b", ["se-a1-7-l2-02", "se-a1-7-l2-06"], ["I'm from Bangladesh.", "I'm just looking."]],
      ["a", say("Do you need a day off?", "তোমার কি ছুটি লাগবে?", "ডু ইউ নিড আ ডে অফ?")],
      ["b", ["se-starter-1-l3-01", "se-a1-7-l5-02", "se-a1-7-l5-04"], ["Turn right.", "I'd like a cup of tea."]],
      ["a", say("OK. Get well soon.", "ঠিক আছে। তাড়াতাড়ি সুস্থ হয়ে ওঠো।", "ওকে। গেট ওয়েল সুন।")],
      ["b", ["se-starter-1-l2-01", "se-a1-7-l5-05"], ["I don't eat meat.", "How much is it?"]],
    ],
  },
  {
    id: "se-cv-a1-05",
    level: "a1",
    title_en: "Talking about family",
    title_bn: "পরিবার নিয়ে কথা",
    scene_en: "At lunch, you show a coworker a photo of your family.",
    scene_bn: "লাঞ্চের সময় এক সহকর্মীকে পরিবারের ছবি দেখাচ্ছ।",
    courses: ["se-a1-2"],
    speakers: [
      ["Mina", "মিনা", "Your coworker", "তোমার সহকর্মী", "female"],
      ["Sakib", "সাকিব", "You", "তুমি", "male"],
    ],
    lines: [
      ["b", "se-a1-2-l3-01", ["I'm sad.", "Where is the bank?"]],
      ["a", "se-a1-2-l3-07"],
      ["b", "se-a1-2-l5-01", ["It's seven o'clock.", "I have a cold."]],
      ["a", "se-a1-2-l3-02"],
      ["b", ["se-a1-2-l3-03", "se-a1-2-l5-05"], ["It's around the corner.", "I'd like a cup of tea."]],
      ["a", say("Who is this?", "এটা কে?", "হু ইজ দিস?")],
      ["b", ["se-a1-2-l2-02", "se-a1-2-l2-06"], ["He is my brother.", "I live in Dhaka."]],
      ["a", say("You have a nice family.", "তোমার পরিবারটা খুব সুন্দর।", "ইউ হ্যাভ আ নাইস ফ্যামিলি।")],
      ["b", ["se-starter-1-l2-01", "se-a1-2-l5-07"], ["Sorry, I'm late.", "Turn left."]],
    ],
  },

  // ---------------------------------------------------------------- A2
  {
    id: "se-cv-a2-01",
    level: "a2",
    title_en: "Making weekend plans",
    title_bn: "উইকেন্ডের পরিকল্পনা",
    scene_en: "Your friend Tania calls to make a plan for Saturday.",
    scene_bn: "বান্ধবী তানিয়া শনিবারের পরিকল্পনা করতে ফোন করেছে।",
    courses: ["se-a2-3"],
    speakers: [
      ["Tania", "তানিয়া", "Your friend", "তোমার বান্ধবী", "female"],
      ["Rahim", "রহিম", "You", "তুমি", "male"],
    ],
    lines: [
      ["a", "se-a2-3-l5-01"],
      ["b", "se-a2-8-l4-06", ["I went to the market.", "I have a sore throat."]],
      ["a", ["se-a2-3-l5-02", "se-a2-3-l5-03"]],
      ["b", "se-a2-3-l5-05", ["I lost my keys.", "Once a week."]],
      ["a", ["se-a2-3-l5-04", "se-a2-3-l2-01"]],
      ["b", [say("Great!", "দারুণ!", "গ্রেইট!"), "se-a2-3-l5-07"], ["I didn't go to work.", "It's going to rain."]],
    ],
  },
  {
    id: "se-cv-a2-02",
    level: "a2",
    title_en: "At the doctor's",
    title_bn: "ডাক্তারের কাছে",
    scene_en: "You have had a fever for two days, so you see a doctor.",
    scene_bn: "দুই দিন ধরে জ্বর, তাই ডাক্তার দেখাতে গেছ।",
    courses: ["se-a2-4"],
    speakers: [
      ["Dr. Rahman", "ডা. রহমান", "Doctor", "ডাক্তার", "male"],
      ["Nadia", "নাদিয়া", "You", "তুমি", "female"],
    ],
    lines: [
      ["a", "se-a2-4-l3-01"],
      ["b", "se-a2-4-l2-01", ["I'd like to open a bank account.", "I enjoy reading."]],
      ["a", "se-a2-4-l3-03"],
      ["b", as("se-a1-6-l3-03", "না, নেই।"), ["Twice a week.", "It's done."]],
      ["a", "se-a2-4-l3-04"],
      ["b", ["se-starter-1-l3-02", "se-a2-4-l2-02"], ["I'm going to buy a laptop.", "Next, please."]],
      ["a", "se-a2-4-l3-05"],
      ["a", ["se-a2-4-l5-04", "se-a2-4-l5-05"]],
      ["b", "se-a2-4-l5-07", ["Sign here, please.", "I'm still working on it."]],
      ["a", "se-a2-4-l5-06"],
    ],
  },
  {
    id: "se-cv-a2-03",
    level: "a2",
    title_en: "Sending money at the bank",
    title_bn: "ব্যাংকে টাকা পাঠানো",
    scene_en: "You want to send money to your family from the bank counter.",
    scene_bn: "ব্যাংকের কাউন্টার থেকে পরিবারের কাছে টাকা পাঠাতে চাও।",
    courses: ["se-a2-5"],
    speakers: [
      ["Ms. Sultana", "সুলতানা আপা", "Bank officer", "ব্যাংক কর্মকর্তা", "female"],
      ["Karim", "করিম", "You", "তুমি", "male"],
    ],
    lines: [
      ["a", ["se-a2-5-l5-01", "se-a2-5-l5-02"]],
      ["b", "se-a2-5-l1-02", ["I'm calling about the meeting.", "I feel dizzy."]],
      ["a", "se-a2-5-l1-03"],
      ["b", say("Ten thousand taka.", "দশ হাজার টাকা।", "টেন থাউজ্যান্ড টাকা।"), ["Three times a month.", "At four o'clock."]],
      ["a", ["se-a2-5-l5-03", "se-a2-5-l5-05"]],
      ["b", as("se-a1-3-l2-07", "এই যে, নিন।"), ["Watch out!", "I'm just looking."]],
      ["a", "se-a2-5-l5-04"],
      ["b", "se-a2-6-l4-03", ["How often do you exercise?", "What did you do yesterday?"]],
      ["a", ["se-a2-5-l5-06", "se-a2-5-l5-07"]],
      ["b", ["se-starter-1-l3-02", "se-a1-4-l5-06"], ["Yes, I did.", "Be careful!"]],
    ],
  },
  {
    id: "se-cv-a2-04",
    level: "a2",
    title_en: "A phone call to an office",
    title_bn: "অফিসে ফোন",
    scene_en: "You call a company to speak to Mr. Karim, but he is out.",
    scene_bn: "করিম সাহেবের সাথে কথা বলতে একটা অফিসে ফোন করেছ, কিন্তু উনি নেই।",
    courses: ["se-a2-6"],
    speakers: [
      ["Lisa", "লিসা", "Receptionist", "রিসেপশনিস্ট", "female"],
      ["Rahim", "রহিম", "You", "তুমি", "male"],
    ],
    lines: [
      ["a", "se-a2-6-l5-01"],
      ["b", "se-a2-6-l1-01", ["I have a toothache.", "I'm going to study tonight."]],
      ["a", "se-a2-6-l1-02"],
      ["b", "se-a2-6-l1-03", ["Take a deep breath.", "Once a week."]],
      ["a", "se-a2-6-l1-04"],
      ["a", ["se-starter-1-l2-05", "se-a2-6-l1-05", "se-a2-6-l1-06"]],
      ["b", "se-a2-6-l1-07", ["I've run out of data.", "Turn left."]],
      ["a", ["se-starter-1-l3-03", "se-a2-6-l5-06"]],
      ["b", as("se-a2-6-l5-07", "বাই, ভালো থাকবেন।"), ["I'm hungry.", "Do I need a prescription?"]],
    ],
  },
  {
    id: "se-cv-a2-05",
    level: "a2",
    title_en: "Asking your boss for a day off",
    title_bn: "বসের কাছে ছুটি চাওয়া",
    scene_en: "You need next Monday off. You talk to your boss.",
    scene_bn: "আগামী সোমবার ছুটি দরকার। বসের সাথে কথা বলছ।",
    courses: ["se-a2-7"],
    speakers: [
      ["Mr. Ahmed", "আহমেদ সাহেব", "Your boss", "তোমার বস", "male"],
      ["Nadia", "নাদিয়া", "You", "তুমি", "female"],
    ],
    lines: [
      ["b", as("se-a2-7-l2-06", "আপনার কি এক মিনিট সময় হবে?"), ["Wet floor", "I slept well."]],
      ["a", say("Sure. What is it?", "অবশ্যই। কী ব্যাপার?", "শিওর। হোয়াট ইজ ইট?")],
      ["b", "se-a2-7-l4-02", ["Can I have the menu, please?", "I'm bored."]],
      ["a", say("When?", "কবে?", "হোয়েন?")],
      ["b", [say("Next Monday.", "আগামী সোমবার।", "নেক্সট মানডে।"), "se-a2-7-l4-05"], ["Last weekend.", "I went to the gym."]],
      ["a", ["se-starter-1-l3-03", "se-a2-7-l1-02"]],
      ["b", as("se-a2-3-l2-03", "চিন্তা করবেন না, আমি করে দেবো।"), ["Is it far?", "I have a cold."]],
      ["a", "se-starter-1-l2-01"],
    ],
  },
];

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
const items = {};
for (const file of readdirSync(PACK_DIR)) {
  if (!/^se-.*\.json$/.test(file)) continue;
  for (const item of JSON.parse(readFileSync(join(PACK_DIR, file), "utf8")).items) items[item.id] = item;
}

// "আমি একজন ছাত্র / ছাত্রী" -> "আমি একজন ছাত্র"; "সুপ্রভাত (সকালে)" -> "সুপ্রভাত"
function cleanBangla(text) {
  return text.split(" / ")[0].replace(/\s*\([^)]*\)/g, "").trim();
}

// Bangla parts are joined into sentences: each ends with । ? or !
function endSentence(text) {
  return /[।?!]$/.test(text) ? text : `${text}।`;
}

const problems = [];
const LEVEL_ORDER = { starter: 0, a1: 100, a2: 200, b1: 300, b2: 400, c1: 500 };
const levelCount = {};
const ids = new Set();

const conversations = CONVERSATIONS.map((conv) => {
  if (ids.has(conv.id)) problems.push(`${conv.id}: id used twice`);
  ids.add(conv.id);
  levelCount[conv.level] = (levelCount[conv.level] ?? 0) + 1;

  const lines = conv.lines.map(([speaker, partsIn, wrong], li) => {
    const where = `${conv.id} line ${li + 1}`;
    const parts = (Array.isArray(partsIn) ? partsIn : [partsIn]).map((part) => {
      if (typeof part !== "string" && !part.id) return part;
      const id = typeof part === "string" ? part : part.id;
      const item = items[id];
      if (!item) {
        problems.push(`${where}: unknown item ${id}`);
        return { en: "?", bn: "?", helper: "?" };
      }
      return { en: item.english, bn: part.bn ?? cleanBangla(item.bangla), helper: item.bn_helper, item };
    });
    if (speaker !== "a" && speaker !== "b") problems.push(`${where}: speaker must be "a" or "b"`);
    parts.forEach((p) => {
      if (!p.en || !p.bn || !p.helper) problems.push(`${where}: a part needs en, bn and helper`);
    });
    const english = parts.map((p) => p.en).join(" ");
    const itemParts = parts.filter((p) => p.item);
    const line = {
      id: `l${li + 1}`,
      speaker,
      english,
      bangla: parts.map((p) => endSentence(p.bn)).join(" "),
      bn_helper: parts.map((p) => p.helper).join(" "),
      item_ids: [...new Set(itemParts.map((p) => p.item.id))],
      audio: "",
    };
    // A line that is exactly one item keeps that item's "Good to know"
    if (parts.length === 1 && itemParts[0]?.item.note_bn) {
      line.note_bn = itemParts[0].item.note_bn;
      line.note_en = itemParts[0].item.note_en;
    }
    if (speaker === "b") {
      if (!Array.isArray(wrong) || wrong.length !== 2) problems.push(`${where}: the learner's line needs 2 wrong replies`);
      else if (wrong.some((w) => w.trim().toLowerCase() === english.trim().toLowerCase())) problems.push(`${where}: a wrong reply equals the right one`);
      line.wrong_en = wrong ?? [];
    } else if (wrong) {
      problems.push(`${where}: only the learner's lines have wrong replies`);
    }
    return line;
  });
  if (!lines.some((l) => l.speaker === "b")) problems.push(`${conv.id}: the learner never speaks`);

  return {
    id: conv.id,
    title_en: conv.title_en,
    title_bn: conv.title_bn,
    scene_en: conv.scene_en,
    scene_bn: conv.scene_bn,
    level: conv.level,
    order: (LEVEL_ORDER[conv.level] ?? 900) + levelCount[conv.level] * 10,
    is_free: true,
    recommended_course_ids: conv.courses,
    learner_speaker: "b",
    speakers: conv.speakers.map(([name_en, name_bn, role_en, role_bn, voice], si) => ({
      id: si === 0 ? "a" : "b",
      name_en,
      name_bn,
      role_en,
      role_bn,
      voice,
    })),
    lines,
  };
});

if (problems.length > 0) {
  console.error("Problems:\n" + problems.join("\n"));
  process.exit(1);
}

const pack = { type: "english_conversations", name: "Spoken English · Conversations A1–A2", conversations };

// The owner's review list: one table per conversation
function reviewList() {
  const cell = (text) => (text ?? "").replace(/\|/g, "\\|");
  const lines = [
    "# Spoken English: review list (conversations)",
    "",
    `${conversations.length} conversations, ${conversations.reduce((s, c) => s + c.lines.length, 0)} lines.`,
    "",
    "Made by `node scripts/content-packs/english/conversations.mjs` (don't edit here; fix the script and run it again).",
    "Check each line: is the English natural, is the Bangla right, does the helper sound right,",
    "and are the two wrong replies clearly wrong? Mark problems by id (for example \"se-cv-a1-02 l4: …\").",
    "",
  ];
  for (const conv of conversations) {
    const names = Object.fromEntries(conv.speakers.map((s) => [s.id, s.name_en]));
    lines.push(`## ${conv.title_en} · ${conv.title_bn} (\`${conv.id}\`, ${conv.level.toUpperCase()})`, "");
    lines.push(`${conv.scene_en} · ${conv.scene_bn}`, "");
    lines.push("| Line | Who | English | Bangla | Helper | Wrong replies |", "|---|---|---|---|---|---|");
    for (const line of conv.lines) {
      const who = line.speaker === conv.learner_speaker ? `${names[line.speaker]} (learner)` : names[line.speaker];
      lines.push(
        `| ${line.id} | ${cell(who)} | ${cell(line.english)} | ${cell(line.bangla)} | ${cell(line.bn_helper)} | ${cell((line.wrong_en ?? []).join(" / "))} |`
      );
    }
    lines.push("");
  }
  return lines.join("\n") + "\n";
}

const outputs = [
  [OUT_FILE, JSON.stringify(pack, null, 2) + "\n"],
  [REVIEW_FILE, reviewList()],
];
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
console.log(`${conversations.length} conversations, ${conversations.reduce((s, c) => s + c.lines.length, 0)} lines; ${changed} file(s) ${CHECK ? "would change" : "written"}.`);
