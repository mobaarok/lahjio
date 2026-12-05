// The guides in the "Learn" section (https://lahjio.com/bn/learn/ and /en/learn/).
// Used by scripts/make-guide-page.mjs (the Learn home pages), by
// scripts/static-layout.mjs (the bar of guides at the top of every Learn page)
// and by scripts/make-blog-index.mjs (the sitemap).
// Each guide has a page in public/bn/learn/<slug>/ and public/en/learn/<slug>/.
// "how-to-learn-arabic" is made by make-guide-page.mjs from the app's guide.* text;
// the others are written by hand like the blog articles (phrase lists filled by
// python scripts/blog-phrases.py). They show in this order.
export const GUIDES = [
  {
    slug: "how-to-learn-arabic",
    short: { bn: "আরবি কীভাবে শিখবে", en: "How to learn Arabic" }, // the name in the bar at the top of Learn pages
    bn: { title: "আরবি কীভাবে শিখবে", desc: "সৌদি আরবি ভালোভাবে শেখার উপায়, প্রতিদিনের রুটিন, আর Lahjio কীভাবে সাহায্য করে।" },
    en: { title: "How to learn Arabic", desc: "How to learn Saudi Arabic well, a daily routine, and how Lahjio can help." },
  },
  {
    slug: "learning-how-to-learn",
    short: { bn: "শেখার কৌশল", en: "Learning how to learn" }, // the name in the bar at the top of Learn pages
    bn: {
      title: "লার্নিং হাউ টু লার্ন: বারবারা ওকলির কৌশলে আরবি শেখা",
      desc: "ফোকাসড আর ডিফিউজ চিন্তা, চাঙ্কিং, পোমোডোরো আর মনে করে বলা: প্রতিটি কৌশল দিয়ে কীভাবে সৌদি আরবি শিখবে।",
    },
    en: {
      title: "Learning How to Learn: Barbara Oakley's methods for learning Arabic",
      desc: "Focused and diffuse thinking, chunking, the Pomodoro technique and recall, and how to use each one for Saudi Arabic.",
    },
  },
  {
    slug: "saudi-arabic-in-30-days",
    short: { bn: "৩০ দিনের পরিকল্পনা", en: "A 30-day plan" }, // the name in the bar at the top of Learn pages
    bn: {
      title: "৩০ দিনে সৌদি আরবি শেখা যায়? একটা বাস্তব পরিকল্পনা",
      desc: "৩০ দিনে কী পারবে আর কী পারবে না, আর সপ্তাহ ধরে ধরে প্রতিদিন ২০ মিনিটের পরিকল্পনা।",
    },
    en: {
      title: "Can you learn Saudi Arabic in 30 days? A realistic plan",
      desc: "What 30 days can and can't do, and a week-by-week plan of 20 minutes a day.",
    },
  },
  {
    slug: "15-minutes-after-work",
    short: { bn: "দিনে ১৫ মিনিট", en: "15 minutes a day" }, // the name in the bar at the top of Learn pages
    bn: {
      title: "কাজের পরে মাত্র ১৫ মিনিটে আরবি শেখা",
      desc: "লম্বা ডিউটির পরে ক্লান্ত? ১৫ মিনিটের সহজ রুটিন, আর খুব ক্লান্ত দিনের জন্য ২ মিনিটের নিয়ম।",
    },
    en: {
      title: "Learning Arabic with only 15 minutes after work",
      desc: "Tired after a long shift? A simple 15-minute routine, and a 2-minute rule for the hardest days.",
    },
  },
  {
    slug: "speak-without-reading",
    short: { bn: "না পড়ে কথা বলা", en: "Speak without reading" }, // the name in the bar at the top of Learn pages
    bn: {
      title: "আরবি অক্ষর না পড়েই কথা বলা শেখো",
      desc: "আগে কথা, পরে অক্ষর: শুনে শুনে বলা, নতুন উচ্চারণগুলো, আর কখন অক্ষর শিখবে, অডিওসহ।",
    },
    en: {
      title: "How to learn speaking without reading Arabic script",
      desc: "Speak first, read later: listening and copying, the new sounds, and when to learn the letters, with audio.",
    },
  },
];
