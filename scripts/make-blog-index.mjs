// Builds the two blog index pages from scripts/blog-articles.mjs:
//   public/bn/blog/index.html  https://lahjio.com/bn/blog/  (Bangla)
//   public/en/blog/index.html  https://lahjio.com/en/blog/  (English)
// Shared files stay in public/blog/ (style.css, play.js), and
// https://lahjio.com/blog/ itself sends visitors to the Bangla blog.
// Articles are grouped by topic; each topic has an anchor (#jobs, #life ...)
// that the topic bar at the top of every blog page links to.
// It also rewrites the blog part of public/sitemap.xml (everything after the
// "Blog articles" comment), so every article is listed in both languages.
//
// Run after adding an article:  node scripts/make-blog-index.mjs
// (npm run pages and npm run deploy run it too). Then static-layout.mjs adds
// the site header and footer to the new pages.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ARTICLES, TOPIC_INTROS, TOPICS } from "./blog-articles.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const SITE = "https://lahjio.com";

const escape = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const bnDigits = (text) => String(text).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

// Address of an article (or of the index when slug is empty) in one language
const url = (lang, slug = "") => `/${lang}/blog/${slug ? slug + "/" : ""}`;

// Stop early if an article in the list has no page yet in one of the languages
for (const article of ARTICLES) {
  for (const lang of ["bn", "en"]) {
    const file = join(PUBLIC, url(lang, article.slug), "index.html");
    if (!existsSync(file)) throw new Error(`Missing page: public${url(lang, article.slug)}index.html`);
  }
}

// Words on the index pages
const words = {
  bn: {
    title: "সৌদি আরবি শেখার লেখা",
    description: "সৌদি আরবি শেখা, কাজের বাক্য আর সৌদিতে জীবন নিয়ে বাংলায় সহজ লেখা, অডিওসহ।",
    intro: "কাজের আরবি, দৈনন্দিন জীবনের বাক্য আর সৌদিদের আদব। প্রতিটি বাক্যের অডিও আছে।",
    count: (n) => `${bnDigits(n)}টি লেখা`,
    jump: "বিষয়:",
    other: "English",
  },
  en: {
    title: "Articles on learning Saudi Arabic",
    description: "Simple articles on learning Saudi Arabic, useful phrases for work, and life in Saudi Arabia, with audio.",
    intro: "Arabic for your job, phrases for daily life and Saudi manners. Every phrase has audio.",
    count: (n) => `${n} ${n === 1 ? "article" : "articles"}`,
    jump: "Topics:",
    other: "বাংলা",
  },
};

function page(lang) {
  const w = words[lang];
  const other = lang === "bn" ? "en" : "bn";

  // One section per topic that has articles
  const sections = TOPICS.map((topic) => {
    const list = ARTICLES.filter((a) => a.topic === topic.id);
    if (list.length === 0) return "";
    const items = list
      .map(
        (a) => `
          <li>
            <a href="${url(lang, a.slug)}">
              <span class="title">${escape(a[lang].title)}</span>
              <span class="desc">${escape(a[lang].desc)}</span>
            </a>
          </li>`
      )
      .join("");
    return `
      <section class="topic" id="${topic.id}">
        <h2>${escape(topic[lang])} <span class="count">${w.count(list.length)}</span></h2>
        <p>${escape(TOPIC_INTROS[topic.id][lang])}</p>
        <ul class="list">${items}
        </ul>
      </section>`;
  }).join("");

  return `<!doctype html>
<!--
  List of all blog articles, ${lang === "bn" ? "Bangla" : "English"} version (${SITE}${url(lang)}).
  Made by scripts/make-blog-index.mjs from scripts/blog-articles.mjs: don't edit here,
  edit the list there and run npm run pages.
-->
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${w.title} · Lahjio</title>
    <meta name="description" content="${escape(w.description)}" />
    <meta name="theme-color" content="#3a2ef0" />

    <link rel="canonical" href="${SITE}${url(lang)}" />
    <link rel="alternate" hreflang="bn" href="${SITE}${url("bn")}" />
    <link rel="alternate" hreflang="en" href="${SITE}${url("en")}" />
    <link rel="alternate" hreflang="x-default" href="${SITE}${url("bn")}" />

    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escape(w.title)}" />
    <meta property="og:description" content="${escape(w.description)}" />
    <meta property="og:url" content="${SITE}${url(lang)}" />

    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="stylesheet" href="/blog/style.css" />
  </head>
  <body>
    <header class="top">
      <a class="lang-switch" href="${url(other)}" hreflang="${other}" lang="${other}">${w.other}</a>
    </header>
    <main class="index">
      <h1>${w.title}</h1>
      <p class="lead">${w.intro}</p>
${sections}
    </main>
  </body>
</html>
`;
}

for (const lang of ["bn", "en"]) {
  const dir = join(PUBLIC, url(lang));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), page(lang));
  console.log(`Blog index (${lang}): public${url(lang)}index.html`);
}

// ---------- Sitemap: the blog part is rewritten from the list ----------
const SITEMAP = join(PUBLIC, "sitemap.xml");
const MARK = "<!-- Blog articles";
const today = new Date().toISOString().slice(0, 10);
let sitemap = readFileSync(SITEMAP, "utf8");
// Keep the date an article was last listed with, so unchanged pages keep their date
const oldDates = Object.fromEntries(
  [...sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]])
);
const entry = (path) => {
  const loc = SITE + path;
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${oldDates[loc] ?? today}</lastmod>\n  </url>`;
};
const blog = [url("bn"), url("en"), ...ARTICLES.flatMap((a) => [url("bn", a.slug), url("en", a.slug)])];
sitemap =
  sitemap.slice(0, sitemap.indexOf(MARK)) +
  `${MARK}: made by scripts/make-blog-index.mjs from scripts/blog-articles.mjs -->\n` +
  blog.map(entry).join("\n") +
  "\n</urlset>\n";
writeFileSync(SITEMAP, sitemap);
console.log(`Sitemap: ${blog.length} blog pages`);
