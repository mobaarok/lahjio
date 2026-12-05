// Puts the app's top bar (src/components/Navbar.jsx) and footer
// (src/components/Footer.jsx) on the plain HTML pages in public/:
// - header: the blog articles and the Learning guide (the pages that had the
//   small <header class="top">); the delete-account page keeps its own header
// - footer: every page, including delete-account
// The words come from src/i18n/messages/bn.js and en.js (nav.* and footer.*
// keys), so they always match the app. The look is in public/site-layout.css.
//
// Run after adding a page or changing the text:  node scripts/static-layout.mjs
// (npm run deploy runs it too, through "predeploy"). Safe to run again: it
// replaces what it wrote before.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import bn from "../src/i18n/messages/bn.js";
import en from "../src/i18n/messages/en.js";
import { ARTICLES, TOPICS } from "./blog-articles.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const START = "<!-- SITE FOOTER: written by scripts/static-layout.mjs, don't edit here -->";
const END = "<!-- /SITE FOOTER -->";
const HEAD_START = "<!-- SITE HEADER: written by scripts/static-layout.mjs, don't edit here -->";
const HEAD_END = "<!-- /SITE HEADER -->";
const CSS_LINK = '<link rel="stylesheet" href="/site-layout.css" />';
// The names this script had before it also wrote the header
const OLD_START = "<!-- SITE FOOTER: written by scripts/static-footer.mjs, don't edit here -->";
const OLD_CSS_LINK = '<link rel="stylesheet" href="/site-footer.css" />';

// Contact details, the same as in src/components/Footer.jsx
const WHATSAPP_URL = "https://wa.me/966567506579";
const WHATSAPP_LABEL = "+966 56 750 6579";
const EMAIL = "lahjioapp@gmail.com";
const WHATSAPP_ICON =
  "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm-3 5c.4 0 .6 0 .8.5l.7 1.6c.1.3 0 .5-.2.7l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.4-.3.7-.2l1.6.7c.5.2.5.4.5.8 0 1-1 2-2 2-3.6 0-7-3.4-7-7 0-1 1-2 2-2z";
// Social pages: add a page's full link to `url` (in Footer.jsx too) to switch it on
const SOCIAL = [
  { name: "Facebook", url: "", path: "M14 8h2V5h-2.5C11 5 10 6.6 10 8.7V10H8v3h2v7h3v-7h2.4l.6-3h-3V9c0-.6.4-1 1-1z" },
  { name: "YouTube", url: "", path: "M6 5h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4zm4 4v6l5-3z" },
  { name: "WhatsApp", url: WHATSAPP_URL, path: WHATSAPP_ICON },
  { name: "TikTok", url: "", path: "M14 3h3a4 4 0 0 0 4 4v3a7 7 0 0 1-4-1.3V15a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3z" },
];

const escape = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const bnDigits = (text) => String(text).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

function footer(lang) {
  const messages = lang === "bn" ? bn : en;
  const t = (key) => escape(messages[key] ?? en[key]);
  const year = new Date().getFullYear();
  const svg = (path) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><path d="${path}" /></svg>`;

  // App pages are in the React app (# links); the guide and articles are plain pages
  const learn = [
    ["/#/courses", "nav.courses"],
    ["/#/words", "nav.words"],
    ["/#/practice", "nav.practice"],
    ["/#/quiz", "nav.quiz"],
    [lang === "bn" ? "/guide/" : "/guide/en/", "nav.guide"],
    [`/${lang}/blog/`, "footer.articles"],
  ];
  const about = [
    ["/#/account", "footer.feedback"],
    ["/#/privacy", "footer.privacy"],
    ["/#/terms", "footer.terms"],
    ["/delete-account/", "footer.deleteAccount"],
  ];
  const links = (list) => list.map(([href, key]) => `<li><a href="${href}">${t(key)}</a></li>`).join("");
  const social = SOCIAL.map((s) =>
    s.url
      ? `<li><a href="${s.url}" target="_blank" rel="noreferrer" aria-label="${s.name}">${svg(s.path)}</a></li>`
      : `<li><span title="${s.name}: ${t("footer.soon")}">${svg(s.path)}</span></li>`
  ).join("");
  const copyright = t("footer.copyright").replace("{year}", lang === "bn" ? bnDigits(year) : year);

  return `${START}
    <footer class="site-footer">
      <div class="sf-wrap">
        <div class="sf-grid">
          <div class="sf-about">
            <a class="sf-logo" href="/" aria-label="Lahjio">lahjio<span>.</span></a>
            <p>${t("footer.tagline")}</p>
            <p>${t("footer.madeFor")}</p>
            <ul class="sf-social">${social}</ul>
          </div>
          <div>
            <p class="sf-title">${t("footer.learn")}</p>
            <ul class="sf-links">${links(learn)}</ul>
          </div>
          <div>
            <p class="sf-title">Lahjio</p>
            <ul class="sf-links">${links(about)}</ul>
          </div>
        </div>

        <div class="sf-help">
          <div class="sf-help-text">
            <p class="sf-help-title">${t("footer.helpTitle")}</p>
            <p>${t("footer.helpText")}</p>
          </div>
          <div class="sf-help-buttons">
            <a class="sf-button dark" href="${WHATSAPP_URL}" target="_blank" rel="noreferrer">${svg(WHATSAPP_ICON)}${t("footer.whatsapp")} <span class="sf-number" dir="ltr">${WHATSAPP_LABEL}</span></a>
            <a class="sf-button light" href="mailto:${EMAIL}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></svg><span dir="ltr">${EMAIL}</span></a>
          </div>
        </div>

        <div class="sf-notes">
          <p>${t("footer.install")}</p>
          <p>${t("footer.beta")}</p>
        </div>

        <p class="sf-copy">${copyright}</p>
      </div>
    </footer>
    ${END}`;
}

// The top bar: logo, the main links (wide screens), the page's language switch,
// "Log in" and "Get started", like the app's Navbar for a logged-out visitor.
// current: which link is this page ("guide" or "blog").
// langSwitch: the <a> that opens this page in the other language (kept from the page).
// topic: on blog pages, the article's topic id ("" on the index pages). Blog
// pages don't get the app's menu: they get a bar of article topics instead.
function header(lang, current, langSwitch, topic) {
  const messages = lang === "bn" ? bn : en;
  const t = (key) => escape(messages[key] ?? en[key]);
  const nav = [
    ["/#/courses", "nav.courses", ""],
    ["/#/words", "nav.words", ""],
    ["/#/practice", "nav.practice", ""],
    ["/#/quiz", "nav.quiz", ""],
    [lang === "bn" ? "/guide/" : "/guide/en/", "nav.guide", "guide"],
    [`/${lang}/blog/`, "footer.articles", "blog"],
  ];
  const links =
    current === "blog"
      ? ""
      : `
        <div class="sh-links">${nav
          .map(([href, key, id]) =>
            id && id === current ? `<a href="${href}" aria-current="page">${t(key)}</a>` : `<a href="${href}">${t(key)}</a>`
          )
          .join("")}</div>`;
  // On blog pages the logo is followed by a "Blog" link to this language's blog home
  const home = '<a class="sh-logo" href="/" aria-label="Lahjio">lahjio<span>.</span></a>';
  const logo =
    current === "blog"
      ? `<div class="sh-brand">${home}<a class="sh-blog" href="/${lang}/blog/">${lang === "bn" ? "ব্লগ" : "Blog"}</a></div>`
      : home;
  return `${HEAD_START}
    <header class="site-header">
      <nav class="sh-wrap">
        ${logo}${links}
        <div class="sh-actions">
          ${langSwitch}
          <a class="sh-login" href="/#/login">${t("nav.login")}</a>
          <a class="sh-start" href="/#/signup">${t("nav.start")}</a>
        </div>
      </nav>${current === "blog" ? topicBar(lang, topic) : ""}
    </header>
    ${HEAD_END}`;
}

// The blog topic bar: "All articles" and one link per topic (to its part of
// the index page). It scrolls sideways on phones. Topic names: scripts/blog-articles.mjs
function topicBar(lang, topic) {
  const index = `/${lang}/blog/`;
  const here = (on) => (on ? ' aria-current="page"' : "");
  const all = escape(lang === "bn" ? bn["footer.articles"] : en["footer.articles"]);
  const links = TOPICS.filter((x) => ARTICLES.some((a) => a.topic === x.id))
    .map((x) => `<a href="${index}#${x.id}"${here(x.id === topic)}>${escape(x[lang])}</a>`)
    .join("");
  return `
      <nav class="sh-topics" aria-label="${lang === "bn" ? "বিষয়" : "Topics"}">
        <div class="sh-topics-wrap"><a href="${index}"${here(!topic)}>${all}</a>${links}</div>
      </nav>`;
}

// Every .html file in public/, except the app itself (public/index.html isn't there; the
// app's page is the root index.html) and anything inside the audio folder
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "audio" ? [] : htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

for (const file of htmlFiles(PUBLIC)) {
  // Redirect pages (old /learn/ addresses, /blog/) stay bare: no header or footer
  if (readFileSync(file, "utf8").includes('http-equiv="refresh"')) continue;
  let html = readFileSync(file, "utf8").replace(OLD_START, START).replace(OLD_CSS_LINK, CSS_LINK);
  const lang = /<html lang="en"/.test(html) ? "en" : "bn";

  // Take out the footer written last time, or the page's own small footer
  if (html.includes(START)) {
    html = html.slice(0, html.indexOf(START)).trimEnd() + "\n" + html.slice(html.indexOf(END) + END.length).trimStart();
  } else {
    html = html.replace(/\s*<footer>[\s\S]*?<\/footer>/, "");
  }

  // The footer goes after <main>, full width, just before </body>
  html = html.replace(/\s*<\/body>/, `\n    ${footer(lang)}\n  </body>`);
  if (!html.includes(CSS_LINK)) html = html.replace(/\s*<\/head>/, `\n    ${CSS_LINK}\n  </head>`);

  // The header replaces the page's small <header class="top"> (or the one
  // written last time), keeping the page's own language switch link
  let langSwitch = "";
  if (html.includes(HEAD_START)) {
    const block = html.slice(html.indexOf(HEAD_START), html.indexOf(HEAD_END) + HEAD_END.length);
    langSwitch = block.match(/<a class="sh-lang"[^>]*>[^<]*<\/a>/)?.[0] ?? "";
    html = html.replace(block, "@@HEADER@@");
  } else if (html.includes('<header class="top">')) {
    const old = html.match(/\s*<header class="top">[\s\S]*?<\/header>/)[0];
    langSwitch = (old.match(/<a class="lang-switch"[^>]*>[^<]*<\/a>/)?.[0] ?? "").replace(
      'class="lang-switch"',
      'class="sh-lang"'
    );
    html = html.replace(old, "").replace("<body>", "<body>\n    @@HEADER@@");
  }
  if (html.includes("@@HEADER@@")) {
    const path = relative(PUBLIC, file).replace(/\\/g, "/");
    const current = path.startsWith("guide/") ? "guide" : /^(bn|en)\/blog\//.test(path) ? "blog" : "";
    // The article's slug is the folder name: bn/blog/<slug>/ or en/blog/<slug>/
    const slug = path.replace(/^(bn|en)\/blog\/?/, "").replace(/\/?index\.html$/, "");
    const topic = ARTICLES.find((a) => a.slug === slug)?.topic ?? "";
    html = html.replace("@@HEADER@@", header(lang, current, langSwitch, topic));
  }

  writeFileSync(file, html);
  console.log(`${html.includes(HEAD_START) ? "Header and footer" : "Footer"} (${lang}): ${relative(ROOT, file)}`);
}
