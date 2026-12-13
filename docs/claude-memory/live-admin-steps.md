---
name: live-admin-steps
description: "How Claude does live admin work: the owner signs in (browser pane, Firebase CLI), then Claude imports, publishes or deploys rules on their OK"
metadata:
  type: feedback
  modified: 2026-12-13
---

On 2026-12-13 the owner asked Claude to publish the Firestore rules, deploy, and import and publish the 10 conversations in the live admin. It worked like this:

- **Firestore rules:** the Firebase CLI in `tools/` had lost its sign-in ("Failed to authenticate"). The owner ran `firebase login` in their own terminal (it asks about Gemini first; that answer is theirs), then Claude ran `deploy --only firestore:rules --project lahjio`.
- **Live admin:** the owner signs in at lahjio.com in the browser pane themselves; Claude never signs in with their account.
- **Import on the live site:** the pane can't pick files from disk, so Claude loads the pushed file from `raw.githubusercontent.com/mobaarok/lahjio/<commit>/content-packs/...` (CORS allowed) into the file input, reads the summary (new, replaced, skipped, warnings) and only then clicks Import.

**Why:** real data changes need the owner's sign-in and OK (CLAUDE.md); a summary check before writing catches wrong item matches.

**How to apply:** ask before each live step (deploy, rules, import, publish); push first so the file is on GitHub; pin the commit in the raw URL. Related: [[conversations-section]].
