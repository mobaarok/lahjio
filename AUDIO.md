# Making audio with the ElevenLabs connector

A short recipe for Claude, so an audio session needs no exploring of the project.
**Read only this file and CLAUDE.md. Don't read the app code, the content packs or `scripts/make-audio.mjs`;
everything needed is below.**

## Status (update at the end of every session)

- Last updated 2026-12-13. **217 items still have no audio, all in the seven skipped job packs below.**
- Done: Numbers, Sentence patterns, Hospital, Housing, Ramadan, Phone calls, Family and small talk,
  Iqama, Absher and offices, Getting around, Barber, laundry and tailor, Clothes and the mall,
  Cooking and food at home, Weather and seasons, Police, lost items and problems, Sending money and post,
  Office boy and tea boy, Storekeeper and warehouse, Mechanic, Farm and shepherd
  (all pushed and deployed by 2026-12-10; click **Link audio files** in Admin > Items if not done yet),
  Everyday verbs, Talking about the past, Plans and the future, Telling a story, Talking to a man, a woman or a group, Describing people and things, Feelings, Broken Arabic fixed, Airport and travel home, Life events, Hospitality and the majlis, Respect and taboo, Finding or changing a job, Umrah and Hajj (2026-12-12; committed, not yet pushed or deployed).
- **Every published course now has audio.** Next: the seven skipped job packs below, only when the owner says so (order in `scripts/audio-takes/next.mjs`). `tools/audio-takes/flow3.txt` lists every session id on the current flow; use old ones to pad a short batch to 20.
- **Skip for now (owner, 2026-12-10):** seven job packs were set to Draft in Admin > Courses because they have no audio: `je`, `jk`, `jp`, `jh`, `jac`, `jcp`, `jpt` (electrician and plumber, supermarket, petrol station, hotel, AC technician, carpenter, painter). The owner will make their audio later; `next.mjs` still lists them, so skip those prefixes. Publish each course again once it has audio.
- **New lessons for path step 5 (2026-12-13), done locally:** the 8 courses are imported and published in lahjio. All 288 new items have audio files in `public/audio/` (257 made with ElevenLabs from `tools/audio-takes/step5-more/`, checked with 0 problems; 31 copies for shared items). Still to do: commit, push, deploy, then **Link audio files** in Admin > Items.
- **Conversations (2026-12-13):** all 83 lines of `content-packs/conversations-beginner-1.json` have audio in
  `public/audio/conv/` (80 takes, 681 credits). Recipe in "Conversations" below.
- Credits: Starter plan, 40,000 a month; about 15,000 left on 2026-12-13. Check with `account_get_usage`.
- ElevenLabs flow for the takes: `3E4wMORxoUOKwFXu1D2Y` (since 2026-12-12; reuse it, pass it as `flow_id`). The earlier flows `qg4AHkUCP3nB01YeLwmr` and `V2KnDchgVYX63NH8gigy` are full: a flow holds at most 1,000 takes, so make a new one with `creative_create_flow` when a call says "maximum is 1000", and download each batch with the flow its takes are on.

## Conversations

Conversation lines get **one take per line, in the speaker's voice** (not the male + female join of items):
the other person (speaker `a`) is Sultan `UF91E28OCq9e1PjZKjWd`, the learner's side (`b`) is Abdulrahman.
Files are `public/audio/conv/<conversationId>-<lineId>.mp3`; the line's `audio` field holds that path
(the generator adds it when the file exists). Helper: `scripts/audio-takes/conv.mjs`.

1. `node scripts/audio-takes/conv.mjs prompts content-packs/<file>.json tools/audio-takes/<file>` writes
   `prompts.tsv` (`key<TAB>voice<TAB>text<TAB>line ids`). Same text and voice share one take. Vowel marks
   come from the `SAY` table in `conv.mjs`; add to it for new words before generating.
2. One `creative_generate_speech` per row with that row's voice and exact text (10 per message); append the
   session ids to `sessions.txt` and to `tools/audio-takes/flow3.txt`.
3. Download in batches of exactly 20 ids, then
   `node scripts/audio-takes/conv.mjs grab tools/audio-takes/<file> "<saved file>"...` → `have N/N`.
4. `node scripts/audio-takes/conv.mjs place tools/audio-takes/<file>` (removes the Info frame, checks length)
   → `problems 0`.
5. `node scripts/content-packs/conversations.mjs` so every line gets its `audio` path, then commit.
   In the live app, a published conversation only gets the paths after **Back to draft**, a re-import of the
   file in Admin > Import, and **Publish** again (deploy first, so the files exist).

## Fixed settings

- Tool: `creative_generate_speech`, `model_id: eleven_v4`, `generations_count: 1`, `flow_id` as above.
- Male voice `KfYUTAF49N2CPU3iKuMi` (Abdulrahman) → file `<id>-m.mp3`.
- Female voice `v7UCHHCrHj1KBa4E41gb` (Heba Mansuri) → file `<id>-f.mp3`.
- One male and one female take per item. Never call a generation twice to retry (it charges twice).
- Takes are about 1 credit per Arabic character, so one item costs about 10 to 40 credits.

## Steps for one course

All commands run from the project folder. `<course>` is the content-pack name, e.g. `iqama-offices`.

1. **Copies first (free):** `node scripts/audio-takes/next.mjs 2000 --copy` copies files for items whose Arabic
   and transliteration match an item that has audio, then prints what still needs making.
2. **List the course:** `node scripts/audio-takes/next.mjs 2000 | grep '^io-'` (use the course prefix).
   Each line is `id<TAB>arabic<TAB>transliteration`.
3. **Write the prompts:** `tools/audio-takes/<course>/prompts.tsv`, one line `id<TAB>text to speak`.
   Use the Arabic, but add vowel marks where TTS may misread it (the app text stays unchanged):
   - `أنت` → `إنْتَ`; doubled letters get shadda (`تحب` → `تْحِبّ`, `حار` → `حارّ`, `الجو` → `الجوّ`);
   - verbs in Gulf form: `اتصل` → `اِتَّصِل`, `يدرس` → `يِدْرِس`, `خلص` → `خِلِص`, `صوّرها` with shadda;
   - kinship with long u: `أبوي` → `أبُوي`, `أخوي` → `أخُوي`;
   - short single words that could be read two ways (عقد → `العَقْد`, عزاب → `عُزّاب`).
   Make an empty `sessions.txt` in the same folder.
4. **Make the takes:** 5 items per message = 10 `creative_generate_speech` calls in parallel.
   After each message, append the 10 `session_id`s to `sessions.txt` (one Bash `printf`).
5. **Download every 20 sessions:** call `creative_get_flow_run_status` with **exactly 20** session ids.
   With 20 the result is too big and is saved to a file (fewer would print it inline and waste tokens).
   Then: `node scripts/audio-takes/grab2.mjs tools/audio-takes/<course> "<saved file path>"`.
   It prints `have N/M`. If a take was still being made, add its session id to the next batch of 20
   (pad any short last batch with older, already downloaded ids; they are skipped).
6. **Join and check:**
   `npm run audio -- --join tools/audio-takes/<course>` then
   `node scripts/audio-takes/check.mjs $(cut -f1 tools/audio-takes/<course>/prompts.tsv)` → must say `problems 0`.
7. **Copies again:** `node scripts/audio-takes/next.mjs 2000 --copy` (new files may have twins elsewhere).
8. **Commit:** `git add public/audio && git commit -m "Audio for the <Course> course"`.

## Going live (only when the owner says so)

1. `git push origin version2`, then `git branch -f main version2 && git push origin main`.
2. `npm run deploy`. Wait until `https://lahjio.com/audio/<a new id>.mp3` returns 200 (a background curl loop;
   GitHub Pages takes about a minute).
3. In the browser pane (the owner is signed in), open `https://lahjio.com/#/admin`, reload,
   click the button labelled "Links public/audio/<item id>.mp3 to items that have no audio yet"
   (**Link audio files**), wait about a minute, then read the status line: "Checked N items without audio. Linked M."

## Saving tokens

- Don't explore the code or open content-pack JSON; `next.mjs` gives every id and text needed.
- Keep status messages to the user short; report per course, not per batch.
- Each item costs two generate calls whatever you do; the big saving is in step 5 (always 20 ids)
  and in not reading files.

## Known script gap (only matters for `npm run audio` with an API key)

`scripts/make-audio.mjs` groups items by Arabic text, so same-Arabic, different-meaning items get no audio there:
`ev-l2-08` أصلي (aṣalli) needs `أُصَلِّي`, `pt-l2-09` اتصل علي (ittaṣal) needs `اتَّصَلَ عَلَيَّ`,
`at-l2-02` الصالة can copy `jn-l3-02`. With the connector recipe above, just give these their vowelled prompt.
