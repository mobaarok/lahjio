// The guides in the "Learn" section (https://lahjio.com/bn/learn/ and /en/learn/).
// Used by scripts/make-guide-page.mjs (the Learn home pages) and by
// scripts/static-layout.mjs (the bar of guides at the top of every Learn page).
// Each guide has a page in public/bn/learn/<slug>/ and public/en/learn/<slug>/.
// Guides listed on /bn/learn/ and /en/learn/. Each has its own folder in
// public/<lang>/learn/<slug>/. Title and text in both languages.
export const GUIDES = [
  {
    slug: "how-to-learn-arabic",
    bn: { title: "আরবি কীভাবে শিখবে", desc: "সৌদি আরবি ভালোভাবে শেখার উপায়, প্রতিদিনের রুটিন, আর Lahjio কীভাবে সাহায্য করে।" },
    en: { title: "How to learn Arabic", desc: "How to learn Saudi Arabic well, a daily routine, and how Lahjio can help." },
  },
];
