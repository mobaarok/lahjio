// Builds the public Learning guide pages from the app's own guide text:
//   public/guide/index.html     https://lahjio.com/guide/     (Bangla)
//   public/guide/en/index.html  https://lahjio.com/guide/en/  (English)
// Plain HTML with a clean address (no #), so it can be shared and Google can
// read it. The text comes from src/i18n/messages/bn.js and en.js, the same
// keys the in-app guide (src/pages/Guide.jsx) uses, so the two never differ.
// Run after changing guide text:  node scripts/make-guide-page.mjs
// (npm run deploy runs it too, through "predeploy").
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import bn from "../src/i18n/messages/bn.js";
import en from "../src/i18n/messages/en.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://lahjio.com";

// The same parts and order as src/pages/Guide.jsx
const generalTips = [["little", "⏱️"], ["spaced", "🔁"], ["aloud", "🗣️"], ["use", "🛒"], ["mistakes", "💪"]];
const arabicTips = [["dialect", "🇸🇦"], ["phrases", "🧰"], ["listen", "👂"], ["known", "🤝"], ["script", "✍️"]];
const features = [
  ["courses", "/#/courses"],
  ["practice", "/#/practice"],
  ["quiz", "/#/quiz"],
  ["words", "/#/words"],
  ["goal", "/#/progress"],
  ["progress", "/#/progress"],
];
const routine = ["lesson", "review", "quiz", "real"];

// Words that aren't in the app's language files (page frame and links)
const extra = {
  bn: {
    other: "English",
    otherLang: "en",
    home: "lahjio.com",
    allArticles: "সব লেখা",
    privacy: "গোপনীয়তা",
    ctaTitle: "আজ থেকেই শুরু করো, বিনামূল্যে",
    ctaText: "সারভাইভাল আরবি: ৭ দিনে সৌদিতে দরকারি প্রথম বাক্যগুলো।",
    ctaButton: "কোর্স দেখো",
    surveyButton: "অ্যাপে মতামত দাও",
    locale: "bn_BD",
  },
  en: {
    other: "বাংলা",
    otherLang: "bn",
    home: "lahjio.com",
    allArticles: "All articles",
    privacy: "Privacy",
    ctaTitle: "Start today, for free",
    ctaText: "Survival Arabic: the first phrases you need in Saudi, in 7 days.",
    ctaButton: "See the courses",
    surveyButton: "Answer in the app",
    locale: "en_US",
  },
};

const escape = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const bnDigits = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

function page(lang) {
  const t = (key) => escape((lang === "bn" ? bn : en)[key] ?? en[key]);
  const x = extra[lang];
  const num = (n) => (lang === "bn" ? bnDigits(n) : String(n));
  const url = lang === "bn" ? `${SITE}/guide/` : `${SITE}/guide/en/`;
  const otherUrl = lang === "bn" ? "/guide/en/" : "/guide/";
  const learnUrl = lang === "bn" ? "/learn/" : "/learn/en/";

  const tips = (part, list) =>
    list
      .map(
        ([key, emoji]) => `
          <li><strong>${emoji} ${t(`guide.${part}.${key}`)}</strong><br />${t(`guide.${part}.${key}Text`)}</li>`
      )
      .join("");

  const section = (n, id, body) => `
        <h2 id="${id}"><span class="num">${num(n)}</span>${t(`guide.${id}.title`)}</h2>
        <p>${t(`guide.${id}.intro`)}</p>${body}`;

  return `<!doctype html>
<!--
  Learning guide, ${lang === "bn" ? "Bangla" : "English"} version. MADE BY scripts/make-guide-page.mjs: don't edit
  this file; change the guide.* text in src/i18n/messages/${lang}.js and run the script.
-->
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${t("guide.title")} · Lahjio</title>
    <meta name="description" content="${t("guide.subtitle")}" />
    <meta name="theme-color" content="#059669" />

    <!-- The Bangla and English versions of this page, for Google -->
    <link rel="canonical" href="${url}" />
    <link rel="alternate" hreflang="bn" href="${SITE}/guide/" />
    <link rel="alternate" hreflang="en" href="${SITE}/guide/en/" />
    <link rel="alternate" hreflang="x-default" href="${SITE}/guide/" />

    <!-- Preview card when the link is shared on Facebook or WhatsApp -->
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${t("guide.title")} · Lahjio" />
    <meta property="og:description" content="${t("guide.subtitle")}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:locale" content="${x.locale}" />

    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="/learn/style.css" />
  </head>
  <body>
    <main>
      <header class="top">
        <img src="/icon.svg" alt="" />
        <a class="brand" href="/">Lahjio</a>
        <a class="lang-switch" href="${otherUrl}" hreflang="${x.otherLang}" lang="${x.otherLang}">${x.other}</a>
      </header>

      <article>
        <h1>${t("guide.title")}</h1>
        <p class="lead">${t("guide.subtitle")}</p>
${section(1, "general", `
        <ul>${tips("general", generalTips)}
        </ul>`)}
${section(2, "arabic", `
        <ul>${tips("arabic", arabicTips)}
        </ul>`)}
${section(3, "app", `
        <ul>${features
          .map(
            ([key, href]) => `
          <li><strong><a href="${href}">${t(`guide.app.${key}`)}</a></strong><br />${t(`guide.app.${key}Text`)}</li>`
          )
          .join("")}
        </ul>

        <div class="in-app">
          <p class="label">${t("guide.routine.title")}</p>
          <p>${t("guide.routine.intro")}</p>
          <ol>${routine
            .map((step) => `
            <li><strong>${t(`guide.routine.${step}`)}</strong>: ${t(`guide.routine.${step}Text`)}</li>`)
            .join("")}
          </ol>
          <p>${t("guide.routine.weekly")}</p>
        </div>`)}
${section(4, "survey", `
        <p><a href="/#/guide">${x.surveyButton} →</a></p>`)}

        <div class="cta">
          <h2>${x.ctaTitle}</h2>
          <p>${x.ctaText}</p>
          <a href="/#/courses">${x.ctaButton}</a>
        </div>
      </article>

      <footer>
        <p>© Lahjio · <a href="${learnUrl}">${x.allArticles}</a> · <a href="/#/privacy">${x.privacy}</a> · <a href="/">${x.home}</a></p>
      </footer>
    </main>
  </body>
</html>
`;
}

for (const [lang, path] of [["bn", "public/guide/index.html"], ["en", "public/guide/en/index.html"]]) {
  const file = join(ROOT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(lang));
  console.log(`Wrote ${path}`);
}
