// The list of blog articles (public/bn/blog/ and public/en/blog/) and the
// topics they're grouped in.
// One place for both languages. It is used by:
// - scripts/make-blog-index.mjs: the two index pages (/bn/blog/ and /en/blog/)
//   and the blog part of public/sitemap.xml
// - scripts/static-layout.mjs: the topic bar at the top of every blog page
//
// To add an article: write public/bn/blog/<slug>/index.html (Bangla) and
// public/en/blog/<slug>/index.html (English), add it below, then run
// npm run pages. The full writing plan is in BLOG-ARTICLES-PLAN.md.

// Topics, in the order they show in the top bar and on the index pages.
// The id is the #anchor on the index page, such as /en/blog/#jobs.
export const TOPICS = [
  { id: "start", bn: "শুরু এখানে", en: "Start here" },
  { id: "jobs", bn: "কাজ অনুযায়ী আরবি", en: "Arabic for your job" },
  { id: "work", bn: "কাজের জায়গায়", en: "At work" },
  { id: "life", bn: "দৈনন্দিন জীবন", en: "Daily life" },
  { id: "official", bn: "জরুরি ও কাগজপত্র", en: "Emergencies and papers" },
  { id: "culture", bn: "বাক্য ও আদব", en: "Phrases and manners" },
  { id: "language", bn: "ভাষা ও শেখা", en: "Language and learning" },
];

// Short text for each topic, shown under its heading on the index pages
export const TOPIC_INTROS = {
  start: {
    bn: "নতুন? এখান থেকে শুরু করো: প্রথম শব্দ, সংখ্যা, অক্ষর আর সৌদি যাওয়ার আগের প্রস্তুতি।",
    en: "New here? Start with your first words, numbers, letters and getting ready for Saudi Arabia.",
  },
  jobs: {
    bn: "তোমার কাজের জন্য দরকারি আরবি: দোকান, গাড়ি, রেস্টুরেন্ট, নির্মাণকাজ আর আরও।",
    en: "The Arabic your job needs: shops, driving, restaurants, building sites and more.",
  },
  work: {
    bn: "বস, সহকর্মী আর গ্রাহকের সাথে কথা: বেতন, ছুটি, নির্দেশ আর ফোন।",
    en: "Talking with your boss, coworkers and customers: salary, leave, instructions and calls.",
  },
  life: {
    bn: "দোকান, ট্যাক্সি, ব্যাংক আর ডাক্তার: প্রতিদিনের কাজে দরকারি আরবি।",
    en: "Shops, taxis, the bank and the doctor: Arabic for everyday errands.",
  },
  official: {
    bn: "পুলিশ, অ্যাম্বুলেন্স, দুর্ঘটনা আর ইকামার কাজে দরকারি শব্দ।",
    en: "Words for the police, ambulances, accidents and iqama paperwork.",
  },
  culture: {
    bn: "সালাম, ধন্যবাদ আর সৌদিদের আদব: কোন কথায় কী উত্তর দিতে হয়।",
    en: "Greetings, thanks and Saudi manners: what to say, and how to reply.",
  },
  language: {
    bn: "কোন আরবি শিখবে, কীভাবে মনে রাখবে, আর আরবি ভাষার গল্প।",
    en: "Which Arabic to learn, how to remember it, and the story of the language.",
  },
};

// Articles: newest first inside each topic. Every slug has a Bangla page at
// /bn/blog/<slug>/ and an English page at /en/blog/<slug>/.
export const ARTICLES = [
  // ---------- Start here ----------
  {
    slug: "learn-saudi-arabic-beginners-guide",
    topic: "start",
    bn: {
      title: "সৌদি আরবি শেখা: প্রবাসীদের জন্য শুরুর গাইড",
      desc: "কোথা থেকে শুরু করবে, প্রথম ২০টি বাক্য আর প্রতিদিনের সহজ রুটিন, অডিওসহ।",
    },
    en: {
      title: "Learn Saudi Arabic: a beginner's guide for expats",
      desc: "Where to start, your first 20 phrases and a simple daily routine, with audio.",
    },
  },
  {
    slug: "50-phrases-before-flying",
    topic: "start",
    bn: {
      title: "সৌদি যাওয়ার আগে শেখার ৫০টি বাক্য",
      desc: "বিমানবন্দর থেকে প্রথম কাজের দিন পর্যন্ত দরকারি ৫০টি বাক্য, অডিওসহ।",
    },
    en: {
      title: "50 phrases to learn before flying to Saudi Arabia",
      desc: "The 50 phrases you need from the airport to your first day at work, with audio.",
    },
  },
  {
    slug: "arabic-letters",
    topic: "start",
    bn: {
      title: "আরবি অক্ষর: ২৮টি হরফ সহজে চেনার উপায়",
      desc: "আরবির ২৮টি অক্ষর, কীভাবে জোড়া লাগে, আর বাংলাভাষীদের জন্য কঠিন শব্দগুলো, অডিওসহ।",
    },
    en: {
      title: "Arabic letters: an easy way to learn all 28",
      desc: "The 28 Arabic letters, how they join, and the sounds that are new for Bangla speakers, with audio.",
    },
  },
  {
    slug: "arabic-numbers",
    topic: "start",
    bn: {
      title: "আরবি সংখ্যা: ০ থেকে ১০০, আর দামের ট্যাগ পড়া",
      desc: "আরবি অঙ্ক চেনা, ০ থেকে ১০০ পর্যন্ত গোনা আর দামের ট্যাগ পড়া, অডিওসহ।",
    },
    en: {
      title: "Arabic numbers: 0 to 100, and reading price tags",
      desc: "Read Arabic digits, count from 0 to 100 and read price tags, with audio.",
    },
  },

  // ---------- Arabic for your job ----------
  {
    slug: "arabic-for-shop-salesmen",
    topic: "jobs",
    bn: {
      title: "দোকানের সেলসম্যানদের জন্য সৌদি আরবি: গ্রাহক সামলানোর ৩০টি বাক্য",
      desc: "স্বাগত জানানো, সাইজ আর রং, দাম, অফার, পেমেন্ট আর ফেরত, অডিওসহ।",
    },
    en: {
      title: "Saudi Arabic for shop salesmen: 30 sentences to serve customers",
      desc: "Greeting customers, sizes and colours, prices, offers, payment and returns, with audio.",
    },
  },
  {
    slug: "arabic-for-drivers",
    topic: "jobs",
    bn: {
      title: "ড্রাইভারদের জন্য সৌদি আরবি: ৩৫টি দরকারি বাক্য",
      desc: "পেট্রোল পাম্প, রাস্তা, কফিলের পরিবার আর পুলিশের সাথে দরকারি আরবি, অডিওসহ।",
    },
    en: {
      title: "Saudi Arabic for drivers: 35 useful phrases",
      desc: "Arabic for the petrol station, the road, your kafeel's family and the police, with audio.",
    },
  },

  // ---------- At work ----------
  {
    slug: "whatsapp-arabic",
    topic: "work",
    bn: {
      title: "হোয়াটসঅ্যাপের আরবি: ছোট মেসেজ আর ভয়েস নোটের বাক্য",
      desc: "তাম, আবশির, ওয়েনাক?: বস আর গ্রাহকের সাথে হোয়াটসঅ্যাপে দরকারি ছোট আরবি, অডিওসহ।",
    },
    en: {
      title: "WhatsApp Arabic: short messages and voice note phrases",
      desc: "tamm, abshir, wēnak?: short Saudi Arabic for WhatsApp with your boss and customers, with audio.",
    },
  },

  // ---------- Daily life ----------
  {
    slug: "how-much-in-saudi-arabic",
    topic: "life",
    bn: {
      title: "সৌদি আরবিতে \"দাম কত?\" কীভাবে বলবে",
      desc: "বিকাম, কাম আস-সি'র, আখির সি'র: দাম জিজ্ঞেস করা, দামাদামি আর টাকা দেওয়া, অডিওসহ।",
    },
    en: {
      title: "How to say \"How much?\" in Saudi Arabic",
      desc: "bikam, kam as-siʿr, ākhir siʿr: asking prices, bargaining and paying, with audio.",
    },
  },
  {
    slug: "arabic-at-the-doctor",
    topic: "life",
    bn: {
      title: "ডাক্তার আর ফার্মেসিতে সৌদি আরবি: অসুখের কথা বলার বাক্য",
      desc: "ফার্মেসি, ক্লিনিক আর ইন্স্যুরেন্সে দরকারি বাক্য, ব্যথা আর জ্বরের কথা, অডিওসহ।",
    },
    en: {
      title: "Saudi Arabic at the doctor and the pharmacy",
      desc: "Phrases for the pharmacy, the clinic and insurance, pain and fever, with audio.",
    },
  },

  // ---------- Emergencies and papers ----------
  {
    slug: "emergency-phrases",
    topic: "official",
    bn: {
      title: "বিপদের সময়ের সৌদি আরবি: পুলিশ, অ্যাম্বুলেন্স আর আগুন",
      desc: "কোন নম্বরে ফোন করবে, কী হয়েছে আর কোথায় আছ কীভাবে বলবে, অডিওসহ।",
    },
    en: {
      title: "Emergency phrases in Saudi Arabic: police, ambulance and fire",
      desc: "The numbers to call, how to say what happened and where you are, with audio.",
    },
  },

  // ---------- Phrases and manners ----------
  {
    slug: "saudi-greetings-and-replies",
    topic: "culture",
    bn: {
      title: "সৌদি সালাম, আর কোন সালামের কী উত্তর",
      desc: "সালাম, হালা, সাবাহ আল-খের, কেফ হালাক: প্রতিটি সালাম আর তার সঠিক উত্তর, অডিওসহ।",
    },
    en: {
      title: "Saudi greetings and the right way to reply",
      desc: "salām, hala, ṣabāḥ al-khēr, kēf ḥālak: each greeting and its proper reply, with audio.",
    },
  },
  {
    slug: "saudi-polite-phrases",
    topic: "culture",
    bn: {
      title: "সৌদিদের মতো ভদ্রভাবে কথা বলো: দোয়া, ধন্যবাদ আর প্রতিক্রিয়া",
      desc: "তাল উমরাক, মা গাসসারত, কাফু: সৌদিদের ধন্যবাদ, অনুরোধ আর প্রতিক্রিয়ার বাক্য।",
    },
    en: {
      title: "Speak politely, the Saudi way: blessings, thanks and reactions",
      desc: "ṭāl ʿumrak, mā gaṣṣart, kafu: how Saudis thank, ask and react.",
    },
  },

  // ---------- Language and learning ----------
  {
    slug: "why-cant-i-understand-riyadh",
    topic: "language",
    bn: {
      title: "রিয়াদের মানুষের কথা কেন বুঝি না? ৬টি কারণ আর সমাধান",
      desc: "ওশ, আবি, গাহওয়া, মাদরি: নাজদি শব্দ, বদলে যাওয়া উচ্চারণ আর বাঁধা বাক্য, আর কী করলে বুঝবে।",
    },
    en: {
      title: "Why can't I understand people in Riyadh? 6 reasons, and what helps",
      desc: "wesh, abi, gahwa, madri: Najdi words, changed sounds and fixed phrases, and how to start understanding.",
    },
  },
  {
    slug: "arabic-words-in-bangla",
    topic: "language",
    bn: {
      title: "যে আরবি শব্দগুলো তুমি বাংলা থেকেই জানো",
      desc: "কিতাব, হিসাব, খবর, বাকি: একই মানের শব্দ, আর যেগুলোর মানে সৌদিতে আলাদা, অডিওসহ।",
    },
    en: {
      title: "Arabic words you already know from Bangla",
      desc: "kitāb, ḥisāb, khabar, bāgi: words that mean the same, and the false friends, with audio.",
    },
  },
  {
    slug: "arabic-words-in-hindi-urdu",
    topic: "language",
    bn: {
      title: "যে আরবি শব্দগুলো তুমি হিন্দি আর উর্দু থেকে জানো",
      desc: "ওয়াক্ত, গলত, মুমকিন, জুকাম: যে শব্দগুলো সৌদিতে কাজে লাগে, আর যেগুলো নিয়ে সাবধান, অডিওসহ।",
    },
    en: {
      title: "Arabic words you already know from Hindi and Urdu",
      desc: "waqt, ghalat, mumkin, zukām: the words that work in Saudi Arabia, and the false friends, with audio.",
    },
  },
  {
    slug: "arabic-dialects",
    topic: "language",
    bn: {
      title: "ফুসহা, সৌদি, মিশরীয়: আরবির কোন ভাষা শিখবে?",
      desc: "নাজদি, হিজাজি, গালফ আর মিশরীয় আরবির পার্থক্য, আর সৌদির \"সাদা উপভাষা\" কী।",
    },
    en: {
      title: "Fusha, Saudi or Egyptian: which Arabic should you learn?",
      desc: "How Najdi, Hijazi, Gulf and Egyptian Arabic differ, and what Saudi \"white dialect\" is.",
    },
  },
  {
    slug: "science-of-learning",
    topic: "language",
    bn: {
      title: "আরবি মনে রাখার বিজ্ঞান: ৫টি প্রমাণিত পদ্ধতি",
      desc: "শব্দ শিখে ভুলে যাও? গবেষণায় প্রমাণিত ৫টি উপায় আর প্রতিদিনের ১৫ মিনিটের রুটিন।",
    },
    en: {
      title: "The science of remembering Arabic: 5 proven methods",
      desc: "Forget words a week after learning them? Five research-backed fixes and a 15-minute daily routine.",
    },
  },
  {
    slug: "history-of-arabic",
    topic: "language",
    bn: {
      title: "আরবি ভাষার ইতিহাস: মরুভূমির কবিতা থেকে কোটি মানুষের ভাষা",
      desc: "সেমিটিক ভাষা পরিবার, কুরআন, বাগদাদের বিজ্ঞান আর বাংলায় আরবি শব্দ।",
    },
    en: {
      title: "The history of Arabic: from desert poetry to a language of millions",
      desc: "The Semitic family, the Quran, the scholars of Baghdad and Arabic words in Bangla.",
    },
  },
];
