---
name: landing-v3-redesign
description: "Approved v3 landing page design (midnight, indigo, lime) on the design canvas; owner asked on 2026-12-15 to build it into the live landing page; full build plan, real item ids, colours"
metadata:
  type: project
---

**Decision (owner, 2026-12-15):** rebuild the public landing page (`src/pages/Landing.jsx`) like the
artboard **"Landing page v3, shorter"** (`V3LandingLean.dc.html`) on the design canvas
https://claude.ai/artifact/34iscKSmiwAQvJxP13gFY9 (page "Version 3 (richer)"). Nothing was coded yet
when this note was written; the owner will start the build in a new session. The other v3 artboards
(dashboard, courses, words, progress, login, phone screens) are design ideas only, not approved for code.

**Status (2026-12-15):** built on `main` (commit b38d389) and deployed to lahjio.com the same day. Each section is its own file in
`src/components/landing/` (Hero, PhoneMockup, MomentCards, StreetArabic, TryItDemo, JobPacks, PathPreview,
Faq, FinalCta, landingStyles.js); colours are new tokens in `src/index.css` (`midnight*`, `brand*`, `zest*`,
`peach*`, `sand*`, `deep*`). Changes from the plan: the "কী?" row uses the real item `s7-d3-14` وش هذا؟
(ওশ হাদা?, "এটা কী?") against book ما هذا؟, because no single وش item exists; the floating phone badges
are hidden between 1024 and 1280 px (they covered the phone there). AudioButton got `tone="brand"` and
`size="xl"`. Hindi and Urdu got the English text for the new keys (their landing text was English already).

**How we got there:** v1 "Oasis" (green) and "Bold improved" were made and then deleted by the owner.
v3 = the live Bold look with richer colours. Three landing variants exist on the canvas: `V3Landing`
(live content, new look), `V3LandingPlus` (improved content), `V3LandingLean` (Plus minus 3 cuts:
"made for you" cards, the 4-step "how it works" section, and two FAQ questions). Owner chose Lean.

**v3 colours** (add as NEW theme tokens in `src/index.css`; don't remap the existing emerald/slate/lime/
coral tokens, other pages keep the current Bold look unless the owner asks):
midnight `#13102B` (hero, dark sections, dark text), midnight-2 `#1E1A3D` (cards on midnight),
line `#2C2752`, indigo `#5145E5` (brand), indigo-dark `#3B30C4`, indigo-tint `#EEECFF`,
on-indigo text `#DCD8FF`, muted on midnight `#B7B2D9`, lime `#C8F26D` (only for the main "next step"
button), lime-tint `#F2FADD`, peach `#FF8A6B` (streak), peach-tint `#FFEEE8`, peach text `#A8402A`,
paper `#F6F4EF`, border `#E9E5DD`, text `#1C1A2E`, soft text `#4A4660`, muted `#6E6A80`.
Buttons rounded 14–18 px, cards 24–32 px. Fonts stay: Bricolage Grotesque, Inter, Hind Siliguri, Noto Naskh Arabic.

**Sections, in order (Lean):**
1. Midnight hero with its own top bar look (logo "lahjio." with lime dot). Badge `landing.badge`; h1
   `landing.title1` + lime-highlighted `landing.titleHighlight` + `landing.title2`; NEW subtitle
   ("দোকানে, ট্যাক্সিতে, কাজের জায়গায় সৌদিরা যেভাবে কথা বলে, ঠিক সেই আরবি। বাংলা উচ্চারণ আর অডিওসহ, দিনে মাত্র ৫ মিনিট।");
   lime button `landing.ctaHero` -> /signup; second button NEW "সাইন আপ ছাড়াই চেষ্টা করো" scrolls to
   #try (HashRouter: use scrollIntoView, not href="#try"); NEW 3-point checklist (আরবি অক্ষর জানা লাগবে না ·
   প্রতিটি শব্দে অডিও · সব কোর্স এখন ফ্রি). Keep the language chips (`landing.learnIn`, LOCALES).
   Phone mockup restyled: indigo circle behind, phone rising from the hero's bottom edge, quiz card
   midnight, correct answer lime. Floating badges "৭ দিন টানা" and "+১০ XP" (owner may drop them later).
2. Indigo phrase band: the existing `bandPhrases` (pronunciation big, Arabic small, lime dots).
3. NEW "চেনা মুহূর্ত": title "সৌদিতে এই মুহূর্তগুলো চেনা লাগে?" + one-line intro; 4 cards, last one midnight.
   Use REAL pack items (copy the rows exactly, never invent pronunciations):
   - at work: `wk-l3-04` خلصت · খাল্লাসত · আমি শেষ করেছি · khallaṣt · I've finished
     (the canvas showed it as the boss's question "কাজ শেষ করেছো?"; reword the card label to "কাজ শেষে বসকে বলো")
   - shop: `s7-d6-03` كم السعر؟ · কাম আস-সির? · দাম কত? · kam as-siʿr? · What's the price?
   - taxi: `s7-d7-16` وقف هنا · ওয়াগগিফ হিনা · এখানে থামুন · wagguf hina · Stop here
   - not understanding: `s7-d3-01` ما فهمت · মা ফিহিমত · বুঝিনি · mā fhimt · I didn't understand
4. NEW "বইয়ের আরবি নয়। রাস্তাঘাটের আরবি।" midnight panel with a 5-row table (meaning | book Arabic |
   Saudis say). Saudi side = real items: وش (no single item found in packs; check before using, else
   swap the row), `sp-l1-01` أبغى আবগা আমি চাই, `nt-l6-06` الحين আল-হীন এখন, `s7-d7-01` وين؟ ওয়েন? কোথায়?,
   `us-l1-05` زين যেইন ভালো / ঠিক আছে. Book side (ماذا, أريد, الآن, أين, جيد) is plain text, not items;
   say so in a code comment. Needs a native-speaker check before going live.
5. Try it (#try): existing `TryItDemo` on midnight, restyled (light card, indigo play button,
   lime/peach answers). NEW one-line steps under the subtitle: শোনো → প্রতিটি শব্দ বোঝো → যাচাই করো →
   ফ্ল্যাশকার্ডে মনে রাখো (replaces the 5 "method" bento cards; their `landing.method.*` keys can go
   once unused, also from `dynamicKeys` in check-i18n if listed).
6. Job packs on indigo-tint: title NEW "তুমি কী কাজ করো?", text `landing.jobs.text`, a 4-column grid of
   real job-pack links (from content, `jobName()`), last tile indigo "আরও Nটি" -> /courses?filter=jobs,
   plus "সব চাকরির প্যাক" button. Counts from content (live count is 20 incl. job-hunting).
7. NEW learning path preview: title "প্রথম সালাম থেকে নিজের বাক্য পর্যন্ত।", stats line from
   `landing.courses.stats` (real numbers), 6 step cards from the real path (`meta/path` via the same
   loader the Courses page uses, else `src/lib/path.js`), first card indigo; "সব কোর্স দেখো" -> /courses.
   Replaces the 5-course list.
8. FAQ: only free, phone, time (drop letters and dialect from `faqs`), then one line with the guide
   link (`guideUrl(contentLocale)`, `landing.guide.*` text shortened). The separate guide box is removed.
9. Final indigo section: يلا نبدأ, `landing.final.quote`, lime `landing.ctaStart`, NEW small line
   "কার্ড লাগবে না · ইমেইল বা Google দিয়ে".

**Footer (owner, 2026-12-15):** keep the current site footer exactly as it is ("same same"). Don't build
the canvas's midnight footer; Landing renders no footer of its own (the shared `Footer` from the layout
stays). The canvas hero also drew its own top bar; the site already has the shared Navbar, so keep the
Navbar and only restyle the hero below it unless the owner says otherwise (ask if unsure).

**Build rules:** every new text gets keys in bn, en, hi and ur (`npm run check:i18n`), no hard-coded
learner text; pronunciation big, Arabic small; Urdu is RTL (`rtl:` variants); touch targets >= 44 px;
mobile first (the canvas is desktop only, design the phone layout sensibly); readable commented code
(owner is learning React). Then `npx eslint src`, `npm run build`, check in the preview (`npm run dev`
is fine logged out, the landing only reads published content). Ask before commit, push or deploy.
