---
name: landing-v3-redesign
description: "The v3 landing page (midnight, indigo, lime) is live since 2026-12-15; where it lives, the real items it uses, and the owner's rules (keep the shared footer and Navbar)"
metadata:
  type: project
  modified: 2026-12-15
---

**Decision (owner, 2026-12-15):** the public landing page (`src/pages/Landing.jsx`) follows the artboard
**"Landing page v3, shorter"** (`V3LandingLean.dc.html`) on the design canvas
https://claude.ai/artifact/34iscKSmiwAQvJxP13gFY9 (page "Version 3 (richer)"). Built and deployed the same day.

**Where it lives:** one file per section in `src/components/landing/` (Hero, PhoneMockup, MomentCards,
StreetArabic, TryItDemo, JobPacks, PathPreview, Faq, FinalCta, `landingStyles.js`). Colours are the v3 tokens
in `src/index.css` (see [[v3-app-pages]]).

**Real items only:** every Arabic phrase on the page is a real content-pack item, copied exactly (never an
invented pronunciation): moment cards `wk-l3-04`, `s7-d6-03`, `s7-d7-16`, `s7-d3-01`; the "street Arabic"
table uses `s7-d3-14` وش هذا؟, `sp-l1-01`, `nt-l6-06`, `s7-d7-01`, `us-l1-05`. The "book Arabic" side
(ما هذا؟, أريد, الآن, أين, جيد) is plain text, not items. The table still needs a native-speaker check.

**Owner's rules:**
- Keep the shared site `Footer` and `Navbar` exactly as they are; the canvas drew its own footer and top bar,
  which were not built. Ask before changing either.
- The floating phone badges ("৭ দিন টানা", "+১০ XP") are hidden between 1024 and 1280 px; the owner may drop them.
- Numbers on the page (courses, job packs, items) come from content, never typed in.

**History:** v1 "Oasis" (green) and "Bold improved" were made and deleted by the owner. Of three v3 landing
variants (V3Landing, V3LandingPlus, V3LandingLean) the owner chose Lean.
