// Audio for conversation lines (one take per line, in its speaker's voice).
// See AUDIO.md, "Conversations".
//
//   node scripts/audio-takes/conv.mjs prompts <pack> <dir>
//       writes <dir>/prompts.tsv: key<TAB>voice id<TAB>text to speak<TAB>line ids
//       Lines with the same text and voice share one take. The text gets the
//       vowel marks from SAY below; the app text stays unchanged.
//   node scripts/audio-takes/conv.mjs grab <dir> <status file...>
//       downloads finished takes (matched by text and voice) to <dir>/<key>.mp3
//   node scripts/audio-takes/conv.mjs place <dir>
//       copies each take to public/audio/conv/<line id>.mp3 without the
//       ElevenLabs "Info" frame (Android's player trusts it), and checks it
//
// <pack> is a content-packs file, e.g. content-packs/conversations-beginner-1.json.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Speaker voices: the learner's side (b) is Abdulrahman, the voice of every
// item; the other person (a) is Sultan, so the two sides sound different.
export const VOICES = { a: "UF91E28OCq9e1PjZKjWd", b: "KfYUTAF49N2CPU3iKuMi" };

// Arabic -> what the voice should read (vowel marks where TTS may misread)
const SAY = [
  ["وانت؟", "وإنْتَ؟"],
  ["تشرفنا", "تْشَرَّفْنا"],
  ["الله يسلمك", "الله يْسَلِّمَك"],
  ["ما فهمت", "ما فِهِمْت"],
  ["فهمت", "فِهِمْت"],
  ["ممكن تعيد؟", "مُمْكِن تْعِيد؟"],
  ["أتكلم عربي شوي", "أَتْكَلَّم عَرَبي شْوَي"],
  ["تكلم شوي شوي", "تْكَلَّم شْوَي شْوَي"],
  ["نزّل شوي", "نَزِّل شْوَي"],
  ["طيب", "طَيِّب"],
  ["خلاص اتفقنا", "خَلاص اِتَّفَقْنا"],
  ["وينك؟", "وِينَك؟"],
  ["وين تبي؟", "وِين تِبي؟"],
  ["قدام", "قِدّام"],
  ["وقف هنا", "وَقِّف هِنا"],
  ["هنا؟", "هِنا؟"],
  ["وش عندكم؟", "وِش عِنْدَكُم؟"],
  ["بروستد", "بْروسْتِد"],
  ["سفري ولا محلي؟", "سَفَري وَلّا مَحَلّي؟"],
  ["أبشر", "أَبْشِر"],
  ["يوجعني راسي", "يُوجَعْني راسي"],
  ["هذا مسكن", "هذا مُسَكِّن"],
  ["حبة الصبح وحبة بالليل", "حَبَّة الصُّبْح وحَبَّة باللَّيْل"],
  ["قبل الأكل ولا بعد الأكل؟", "قَبْل الأَكِل وَلّا بَعْد الأَكِل؟"],
  ["بعد الأكل", "بَعْد الأَكِل"],
  ["تبي باقة نت؟", "تِبي باقَة نِت؟"],
  ["أبغى أشحن بعشرين", "أبْغى أَشْحَن بْعِشْرِين"],
  ["أبغى أحول لبنغلاديش", "أبْغى أحَوِّل لِبَنْغلادِيش"],
  ["على بكاش", "عَلى بِكاش"],
  ["فيه رسوم؟", "فِيه رُسُوم؟"],
  ["تمام، تفضل", "تَمام، تْفَضَّل"],
  ["تفضل", "تْفَضَّل"],
  ["امش على طول", "اِمْشِ على طُول"],
  ["لف يمين", "لِفّ يَمين"],
  ["يعطيك العافية", "يِعْطِيك العافْيَة"],
  ["الله يعافيك", "الله يْعافِيك"],
  ["اسمع", "اِسْمَع"],
  ["الشغل كثير", "الشُّغُل كْثِير"],
  ["نظف المكان", "نَظِّف المَكان"],
  ["بعدين جيب لي الكرتون", "بَعْدِين جِيب لي الكَرْتُون"],
  ["خلصت", "خَلَّصْت"],
  [" ولا ", " وَلّا "], // "or" in a question, not "wa-lā" (and not)
];

function spoken(arabic) {
  let text = arabic;
  for (const [from, to] of SAY) text = text.split(from).join(to);
  return text;
}

const [command, ...args] = process.argv.slice(2);

if (command === "prompts") {
  const [packFile, dir] = args;
  const pack = JSON.parse(readFileSync(packFile, "utf8"));
  const takes = new Map(); // voice + text -> { voice, text, ids }
  for (const c of pack.conversations) {
    for (const line of c.lines) {
      const voice = VOICES[line.speaker];
      const text = spoken(line.arabic);
      const key = `${voice}|${text}`;
      if (!takes.has(key)) takes.set(key, { voice, text, ids: [] });
      takes.get(key).ids.push(`${c.id}-${line.id}`);
    }
  }
  mkdirSync(dir, { recursive: true });
  const rows = [...takes.values()].map((t, i) => `t${String(i + 1).padStart(3, "0")}\t${t.voice}\t${t.text}\t${t.ids.join(",")}`);
  writeFileSync(`${dir}/prompts.tsv`, rows.join("\n") + "\n");
  if (!existsSync(`${dir}/sessions.txt`)) writeFileSync(`${dir}/sessions.txt`, "");
  const chars = [...takes.values()].reduce((n, t) => n + t.text.length, 0);
  console.log(`${rows.length} takes for ${rows.reduce((n, r) => n + r.split("\t")[3].split(",").length, 0)} lines, about ${chars} characters`);
}

function readPrompts(dir) {
  return readFileSync(`${dir}/prompts.tsv`, "utf8").split("\n").filter(Boolean).map((row) => {
    const [key, voice, text, ids] = row.split("\t");
    return { key, voice, text: text.trim(), ids: ids.split(",") };
  });
}

if (command === "grab") {
  const [dir, ...files] = args;
  const prompts = readPrompts(dir);
  const byTake = new Map(prompts.map((p) => [`${p.voice}|${p.text}`, p]));
  let ok = 0;
  let miss = 0;
  for (const file of files) {
    const data = JSON.parse(readFileSync(file, "utf8"));
    for (const m of data.media || []) {
      const p = byTake.get(`${m.voice?.voice_id}|${(m.prompt || "").trim()}`);
      if (!p) { miss++; continue; }
      const out = `${dir}/${p.key}.mp3`;
      if (existsSync(out)) continue;
      const r = await fetch(m.url);
      if (!r.ok) { console.log("FAIL", p.key, r.status); continue; }
      writeFileSync(out, Buffer.from(await r.arrayBuffer()));
      ok++;
    }
  }
  const have = prompts.filter((p) => existsSync(`${dir}/${p.key}.mp3`)).length;
  console.log(`downloaded ${ok}, unmatched ${miss}, have ${have}/${prompts.length}`);
  const missing = prompts.filter((p) => !existsSync(`${dir}/${p.key}.mp3`)).map((p) => p.key);
  if (missing.length) console.log("missing:", missing.join(" "));
}

// ----- MP3 frames -----
const BR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320];
const SR = [44100, 48000, 32000];

// Returns the file without an Info/Xing frame, and its length in seconds
function withoutInfo(buffer) {
  let at = 0;
  if (buffer.toString("latin1", 0, 3) === "ID3") at = 10 + ((buffer[6] << 21) | (buffer[7] << 14) | (buffer[8] << 7) | buffer[9]);
  const parts = [buffer.subarray(0, at)];
  let frames = 0;
  let sampleRate = 44100;
  while (at < buffer.length) {
    if (buffer[at] !== 0xff || (buffer[at + 1] & 0xfe) !== 0xfa) throw new Error("not a clean MP3 frame");
    sampleRate = SR[(buffer[at + 2] >> 2) & 3];
    const length = Math.floor((144 * BR[buffer[at + 2] >> 4] * 1000) / sampleRate) + ((buffer[at + 2] >> 1) & 1);
    const frame = buffer.subarray(at, at + length);
    const mono = frame[3] >> 6 === 3;
    const marker = frame.toString("latin1", mono ? 21 : 36, mono ? 25 : 40);
    if (marker !== "Info" && marker !== "Xing") {
      parts.push(frame);
      frames++;
    }
    at += length;
  }
  return { data: Buffer.concat(parts), seconds: (frames * 1152) / sampleRate };
}

if (command === "place") {
  const [dir] = args;
  mkdirSync("public/audio/conv", { recursive: true });
  let placed = 0;
  let problems = 0;
  for (const p of readPrompts(dir)) {
    const source = `${dir}/${p.key}.mp3`;
    if (!existsSync(source)) { console.log("MISSING", p.key, p.ids.join(",")); problems++; continue; }
    try {
      const { data, seconds } = withoutInfo(readFileSync(source));
      if (seconds < 0.4 || seconds > 15) { console.log("PROBLEM", p.key, `${seconds.toFixed(2)}s`); problems++; }
      const clean = `${dir}/${p.key}.clean.mp3`;
      writeFileSync(clean, data);
      for (const id of p.ids) { copyFileSync(clean, `public/audio/conv/${id}.mp3`); placed++; }
    } catch (err) {
      console.log("PROBLEM", p.key, err.message);
      problems++;
    }
  }
  console.log(`placed ${placed} line files, problems ${problems}`);
}
