// usage: node grab2.mjs <takesDir> <statusFile...>
// Matches each finished take to an item by its text (prompts.tsv: id<TAB>prompt) and voice
// (Abdulrahman = -m, Heba = -f), then downloads it. Skips files already there.
import { readFileSync, existsSync, writeFileSync } from "node:fs";
const [dir, ...files] = process.argv.slice(2);
const byPrompt = new Map(readFileSync(`${dir}/prompts.tsv`,"utf8").split("\n").filter(Boolean).map(l => { const [id,p]=l.split("\t"); return [p.trim(), id]; }));
const VOICE = { KfYUTAF49N2CPU3iKuMi: "m", v7UCHHCrHj1KBa4E41gb: "f" };
let ok = 0, miss = 0;
for (const file of files) {
  const data = JSON.parse(readFileSync(file, "utf8"));
  for (const m of data.media || []) {
    const id = byPrompt.get((m.prompt||"").trim()), v = VOICE[m.voice?.voice_id];
    if (!id || !v) { miss++; continue; }
    const out = `${dir}/${id}-${v}.mp3`;
    if (existsSync(out)) continue;
    const r = await fetch(m.url);
    if (!r.ok) { console.log("FAIL", id, v, r.status); continue; }
    writeFileSync(out, Buffer.from(await r.arrayBuffer())); ok++;
  }
}
const want = byPrompt.size * 2, have = [...byPrompt.values()].flatMap(id => ["m","f"].map(v => existsSync(`${dir}/${id}-${v}.mp3`))).filter(Boolean).length;
console.log(`downloaded ${ok}, unmatched ${miss}, have ${have}/${want}`);
