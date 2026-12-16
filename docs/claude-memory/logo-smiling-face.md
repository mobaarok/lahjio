---
name: logo-smiling-face
description: "Owner chose the 'Arabic that smiles' classic face as the Lahjio logo and site icon (2026-12-15); what it is, where it lives, rejected options"
metadata:
  type: project
---

**Decision (owner, 2026-12-15):** the Lahjio logo and site icon is the **classic smiling face**:
a lime `#C8F26D` rounded square (rx 44 in a 200 box) with a midnight `#13102B` face. The eyes are the two
dots of the Arabic letter ت, the smile is the bowl of ن, and the indigo `#5145E5` nose is the dot of ن.
It replaced the old green "L with sound waves" icon.

**Where it lives:** `public/icon.svg` (the only icon file in use: `index.html`, every blog and Learn page,
`scripts/make-blog-index.mjs`, `scripts/make-guide-page.mjs` and `manifest.webmanifest` all point to it).
Vite's unused default logo (`public/favicon.svg`) was removed on 2026-12-16.

**Design source:** board "Smiling face variations" (`LogoFace.dc.html`, variation 1 "Classic") on the
canvas https://claude.ai/artifact/34iscKSmiwAQvJxP13gFY9, page "Logo & social". That board also has
mascot moods (correct, oops, wow, streak, sleepy) and lockups with the "lahjio." wordmark, for later use
in the app and on social media.

**Social profile pictures (2026-12-15):** `brand/social/` holds PNG (to upload) and SVG files for Facebook
and Instagram (1080), WhatsApp (640) and LinkedIn (400, a bit more space, shown square), all the classic
face on lime, moved up so it sits in the middle of a round crop. Rebuild them with
`node scripts/make-social-logos.mjs` (paints the PNGs itself, no packages needed).

**Rejected:** the "speaking ل" redraw, the speech bubble, the "l." wordmark, ল meets ل, the palm waveform,
the expat stamp, and the smiling ل (lam) variations ("no, the old smiling face is good").
Social media images (profile, cover, post) were drafted and then deleted by the owner; none are final.
The Android app's icon is separate (other project) and was not changed.
