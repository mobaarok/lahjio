// Lahjio Spoken English: the planned levels, units and Fast track
// (docs/spoken-english/OUTLINE.md). Phase 1 shows this plan with "coming
// soon"; lessons come later from Firestore (en_courses), one course per unit.
// Titles are read with localized(object, "title"): Bangla learners get _bn,
// everyone else _en.

// exam: about how many questions the level's final exam has
export const LEVELS = [
  {
    id: "starter",
    cefr: "Pre-A1",
    name_en: "Starter",
    name_bn: "শুরু",
    goal_en: "Your first words: hello, thank you, numbers, and asking someone to speak slowly.",
    goal_bn: "প্রথম শব্দ: হ্যালো, থ্যাংক ইউ, সংখ্যা, আর ধীরে বলতে বলা।",
    exam: 25,
    units: [{ id: "s1", title_en: "First words", title_bn: "প্রথম শব্দ" }],
  },
  {
    id: "a1",
    cefr: "A1",
    name_en: "Beginner",
    name_bn: "বিগিনার",
    goal_en: "Ask and answer simple questions about yourself, your family and what you need.",
    goal_bn: "নিজের, পরিবারের আর প্রয়োজনের বিষয়ে সহজ প্রশ্ন করা ও উত্তর দেওয়া।",
    exam: 40,
    units: [
      { id: "a1-1", title_en: "Me and you", title_bn: "আমি আর তুমি" },
      { id: "a1-2", title_en: "Family and people", title_bn: "পরিবার ও মানুষ" },
      { id: "a1-3", title_en: "Numbers, money and time", title_bn: "সংখ্যা, টাকা ও সময়" },
      { id: "a1-4", title_en: "Shopping and food", title_bn: "কেনাকাটা ও খাবার" },
      { id: "a1-5", title_en: "Where is it?", title_bn: "কোথায়?" },
      { id: "a1-6", title_en: "My day", title_bn: "আমার দিন" },
      { id: "a1-7", title_en: "Feelings and health", title_bn: "অনুভূতি ও স্বাস্থ্য" },
      { id: "a1-8", title_en: "A1 review", title_bn: "A1 রিভিউ" },
    ],
  },
  {
    id: "a2",
    cefr: "A2",
    name_en: "Elementary",
    name_bn: "এলিমেন্টারি",
    goal_en: "Handle everyday tasks, talk about the past and your plans, make phone calls.",
    goal_bn: "প্রতিদিনের কাজ সামলানো, অতীত আর পরিকল্পনা নিয়ে কথা বলা, ফোনে কথা বলা।",
    exam: 40,
    units: [
      { id: "a2-1", title_en: "Daily routine", title_bn: "প্রতিদিনের রুটিন" },
      { id: "a2-2", title_en: "Yesterday", title_bn: "গতকাল" },
      { id: "a2-3", title_en: "Plans", title_bn: "পরিকল্পনা" },
      { id: "a2-4", title_en: "Doctor and pharmacy", title_bn: "ডাক্তার ও ফার্মেসি" },
      { id: "a2-5", title_en: "Bank, bKash and mobile", title_bn: "ব্যাংক, বিকাশ ও মোবাইল" },
      { id: "a2-6", title_en: "Phone calls", title_bn: "ফোনে কথা" },
      { id: "a2-7", title_en: "At work", title_bn: "কাজের জায়গায়" },
      { id: "a2-8", title_en: "A2 review", title_bn: "A2 রিভিউ" },
    ],
  },
  {
    id: "b1",
    cefr: "B1",
    name_en: "Intermediate",
    name_bn: "ইন্টারমিডিয়েট",
    goal_en: "Keep a conversation going, tell stories, give your opinion, do a job interview.",
    goal_bn: "কথোপকথন চালিয়ে যাওয়া, গল্প বলা, মতামত দেওয়া, চাকরির ইন্টারভিউ দেওয়া।",
    exam: 40,
    units: [
      { id: "b1-1", title_en: "Telling a story", title_bn: "গল্প বলা" },
      { id: "b1-2", title_en: "Experiences", title_bn: "অভিজ্ঞতা" },
      { id: "b1-3", title_en: "Opinions", title_bn: "মতামত" },
      { id: "b1-4", title_en: "Problems and complaints", title_bn: "সমস্যা ও অভিযোগ" },
      { id: "b1-5", title_en: "Job interview", title_bn: "চাকরির ইন্টারভিউ" },
      { id: "b1-6", title_en: "Office English", title_bn: "অফিসের ইংলিশ" },
      { id: "b1-7", title_en: "Study and online work", title_bn: "পড়াশোনা ও অনলাইন কাজ" },
      { id: "b1-8", title_en: "Travel abroad", title_bn: "বিদেশ ভ্রমণ" },
      { id: "b1-9", title_en: "B1 review", title_bn: "B1 রিভিউ" },
    ],
  },
  {
    id: "b2",
    cefr: "B2",
    name_en: "Upper intermediate",
    name_bn: "আপার ইন্টারমিডিয়েট",
    goal_en: "Talk easily and naturally: fluent English for work, study and daily life.",
    goal_bn: "সহজে ও স্বাভাবিকভাবে কথা বলা: কাজ, পড়াশোনা ও জীবনের জন্য সাবলীল ইংলিশ।",
    exam: 40,
    units: [
      { id: "b2-1", title_en: "Sounding natural", title_bn: "স্বাভাবিকভাবে বলা" },
      { id: "b2-2", title_en: "Phrasal verbs that matter", title_bn: "দরকারি ফ্রেজাল ভার্ব" },
      { id: "b2-3", title_en: "If…", title_bn: "যদি…" },
      { id: "b2-4", title_en: "Persuading and negotiating", title_bn: "বোঝানো ও দরদাম" },
      { id: "b2-5", title_en: "Explaining and presenting", title_bn: "ব্যাখ্যা ও প্রেজেন্টেশন" },
      { id: "b2-6", title_en: "Understanding fast English", title_bn: "দ্রুত ইংলিশ বোঝা" },
      { id: "b2-7", title_en: "Idioms and culture", title_bn: "ইডিয়ম ও সংস্কৃতি" },
      { id: "b2-8", title_en: "B2 review", title_bn: "B2 রিভিউ" },
    ],
  },
  {
    id: "c1",
    cefr: "C1",
    name_en: "Advanced",
    name_bn: "অ্যাডভান্সড",
    goal_en: "Precise, flexible English for work and study: debates, meetings and real-speed listening.",
    goal_bn: "কাজ ও পড়াশোনার জন্য নিখুঁত ইংলিশ: বিতর্ক, মিটিং আর আসল গতির কথা বোঝা।",
    exam: 40,
    units: [
      { id: "c1-1", title_en: "Precise vocabulary", title_bn: "সঠিক শব্দ বাছাই" },
      { id: "c1-2", title_en: "Advanced grammar in speech", title_bn: "কথায় উন্নত গ্রামার" },
      { id: "c1-3", title_en: "Discussion and debate", title_bn: "আলোচনা ও বিতর্ক" },
      { id: "c1-4", title_en: "Professional English", title_bn: "পেশাদার ইংলিশ" },
      { id: "c1-5", title_en: "Stories and humour", title_bn: "গল্প ও রসিকতা" },
      { id: "c1-6", title_en: "Hedging and diplomacy", title_bn: "নরম ও কূটনৈতিক ভাষা" },
      { id: "c1-7", title_en: "Real-world listening", title_bn: "আসল জীবনের শোনা" },
      { id: "c1-8", title_en: "C1 review", title_bn: "C1 রিভিউ" },
    ],
  },
];

// The Fast track ("Speak in 30 days"): 30 daily lessons picked from Starter,
// A1 and A2, in three blocks of ten days, then a final exam
export const FAST_TRACK = {
  days: 30,
  exam: 25,
  // The lesson for each day, in order (ids from the content packs; a day whose
  // lesson isn't published yet shows "coming soon"). Picked from
  // docs/spoken-english/OUTLINE.md: the most useful lessons for speaking soon.
  dayLessons: [
    // Days 1–10: first conversations
    "se-starter-1-l1", "se-starter-1-l2", "se-starter-1-l5", "se-a1-1-l1", "se-a1-1-l2",
    "se-a1-1-l3", "se-a1-1-l5", "se-a1-2-l3", "se-a1-3-l2", "se-a1-4-l2",
    // Days 11–20: everyday life
    "se-a1-3-l3", "se-a1-5-l2", "se-a1-5-l5", "se-a1-6-l1", "se-a1-6-l3",
    "se-a1-7-l1", "se-a1-7-l4", "se-a2-1-l1", "se-a2-2-l1", "se-a2-2-l2",
    // Days 21–30: getting things done
    "se-a2-2-l5", "se-a2-3-l1", "se-a2-3-l4", "se-a2-4-l2", "se-a2-5-l1",
    "se-a2-6-l1", "se-a2-6-l2", "se-a2-7-l2", "se-a2-7-l3", "se-a2-8-l4",
  ],
  blocks: [
    {
      from: 1,
      to: 10,
      title_en: "First conversations",
      title_bn: "প্রথম কথোপকথন",
      about_en: "Greetings, introducing yourself, numbers, prices and asking for what you want.",
      about_bn: "সালাম-শুভেচ্ছা, নিজের পরিচয়, সংখ্যা, দাম আর যা চান তা চাওয়া।",
    },
    {
      from: 11,
      to: 20,
      title_en: "Everyday life",
      title_bn: "প্রতিদিনের জীবন",
      about_en: "Directions, your day, feelings and health, and talking about yesterday.",
      about_bn: "রাস্তা চেনা, আপনার দিন, অনুভূতি ও স্বাস্থ্য, আর গতকালের কথা।",
    },
    {
      from: 21,
      to: 30,
      title_en: "Getting things done",
      title_bn: "কাজ সেরে ফেলা",
      about_en: "Plans, phone calls, the doctor, the bank and polite requests at work or college.",
      about_bn: "পরিকল্পনা, ফোনে কথা, ডাক্তার, ব্যাংক আর কাজে বা কলেজে ভদ্রভাবে অনুরোধ।",
    },
  ],
};

export function findLevel(id) {
  return LEVELS.find((level) => level.id === id) ?? null;
}
