// usage: node next.mjs <count> [--copy]  — next items without audio, in course/lesson order.
// Items whose Arabic AND transliteration match one that has a file are copied (with --copy).
import { readFileSync, existsSync, copyFileSync, readdirSync } from "node:fs";
const ORDER = ["numbers-time-dates","sentence-patterns","hospital-doctor","housing","ramadan-eid-mosque","phone-calls","family-small-talk",
 "iqama-offices","getting-around","barber-laundry","clothes-mall","cooking-home","weather-seasons","police-lost","sending-money",
 "job-office","job-warehouse","job-mechanic","job-farm","job-maintenance","job-supermarket","job-petrol","job-hotel",
 "everyday-verbs","talking-past","plans-future","telling-story","man-woman-group","describing","feelings","broken-arabic",
 "airport-travel","life-events","hospitality-majlis","respect-taboo","job-hunting","umrah-hajj","job-ac","job-carpenter","job-painter"];
const [count, flag] = [Number(process.argv[2]), process.argv[3]];
const all = new Map();
for (const f of readdirSync("content-packs").filter(f=>f.endsWith(".json"))) for (const i of JSON.parse(readFileSync("content-packs/"+f,"utf8")).items||[]) if(!all.has(i.id)) all.set(i.id,i);
const has = id => existsSync(`public/audio/${id}.mp3`);
const key = i => i.arabic.trim()+"|"+(i.en_transliteration||"").trim();
const seen = new Set(); let n = 0, copied = 0;
for (const pack of ORDER) {
  const p = JSON.parse(readFileSync(`content-packs/${pack}.json`,"utf8"));
  for (const l of (p.course.lessons||p.lessons)) for (const id of l.item_ids) {
    if (n >= count || has(id) || seen.has(id)) continue; seen.add(id);
    const i = all.get(id);
    const twin = [...all.values()].find(x => x.id!==id && key(x)===key(i) && has(x.id));
    if (twin) { if (flag==="--copy") copyFileSync(`public/audio/${twin.id}.mp3`, `public/audio/${id}.mp3`); console.log(`COPY ${id} <- ${twin.id}`); copied++; continue; }
    console.log(`${id}\t${i.arabic}\t${i.en_transliteration}`); n++;
  }
}
console.error(`${n} to make, ${copied} copies`);
