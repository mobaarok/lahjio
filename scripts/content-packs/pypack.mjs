// Builds the course JSON files from a Python course script (speaking.py,
// social.py, ...) without Python, because Python isn't installed on the
// owner's computer. It reads the script's course(...) calls and writes the
// same JSON that make_pack() in build.py writes.
//
// Run from the project folder:
//   node scripts/content-packs/pypack.mjs speaking.py social.py
//   node scripts/content-packs/pypack.mjs speaking.py --check   (compare, write nothing)
//
// It understands only what the course scripts use: course("file.json", ...)
// calls with double-quoted strings, tuples, W and P, and level="...".
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "content-packs");

// Turns Python source into JavaScript source: drops # comments, turns ( ) into
// [ ] and leaves "strings" alone.
function toJs(source) {
  let js = "";
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === '"') {
      // copy the whole string, escapes included
      let j = i + 1;
      while (source[j] !== '"') j += source[j] === "\\" ? 2 : 1;
      js += source.slice(i, j + 1);
      i = j;
    } else if (ch === "#") {
      while (i < source.length && source[i] !== "\n") i++;
      js += "\n";
    } else if (ch === "(") js += "[";
    else if (ch === ")") js += "]";
    else js += ch;
  }
  return js;
}

// The topic list from build.py: id -> [id, name_en, name_bn, order]
function readCategories() {
  const build = readFileSync(join(HERE, "build.py"), "utf8");
  const block = build.slice(build.indexOf("CATEGORIES = {"), build.indexOf("]}", build.indexOf("CATEGORIES = {")));
  const rows = [...block.matchAll(/\(("[^"]*"), ("[^"]*"), ("[^"]*"), (\d+)\)/g)];
  return Object.fromEntries(rows.map((m) => [JSON.parse(m[1]), [JSON.parse(m[1]), JSON.parse(m[2]), JSON.parse(m[3]), Number(m[4])]]));
}

// Every top-level course(...) call of a script, as argument arrays
function readCourses(scriptName) {
  const source = readFileSync(join(HERE, scriptName), "utf8");
  const js = toJs(source);
  // Simple text constants such as  B = "ভাঙা আরবি: "
  const constants = { W: "word", P: "phrase" };
  for (const m of source.matchAll(/^([A-Z_]+) = ("(?:[^"\\]|\\.)*")$/gm)) constants[m[1]] = JSON.parse(m[2]);
  const calls = [];
  const re = /^course\[/gm;
  let match;
  while ((match = re.exec(js))) {
    // find the matching ] for this call, skipping strings
    let depth = 0;
    let i = match.index + "course".length;
    for (; i < js.length; i++) {
      const ch = js[i];
      if (ch === '"') {
        i++;
        while (js[i] !== '"') i += js[i] === "\\" ? 2 : 1;
      } else if (ch === "[") depth++;
      else if (ch === "]" && --depth === 0) break;
    }
    const args = js.slice(match.index + "course[".length, i).replace(/\blevel=/, "");
    calls.push(new Function(...Object.keys(constants), `return [${args}];`)(...Object.values(constants)));
  }
  return calls;
}

// Same output as make_pack() in build.py
function makePack(categories, [fileName, courseId, prefix, titleBn, titleEn, descBn, descEn, lessons, level]) {
  const items = [];
  const lessonDocs = [];
  const seen = new Set();
  const usedCats = [];
  lessons.forEach(([cat, lessonId, lessonTitleBn, lessonTitleEn, rows], index) => {
    const number = index + 1;
    if (!usedCats.includes(cat)) usedCats.push(cat);
    const ids = rows.map((row, n) => {
      if (row.length !== 6 && row.length !== 8) throw new Error(`bad row in ${fileName}: ${row}`);
      const [type, arabic, bangla, bnTr, english, enTr, noteBn = "", noteEn = ""] = row;
      if (seen.has(arabic)) throw new Error(`duplicate in ${fileName}: ${arabic}`);
      seen.add(arabic);
      const id = `${prefix}-l${number}-${String(n + 1).padStart(2, "0")}`;
      const item = { id, type, arabic, bangla, english, bn_transliteration: bnTr, en_transliteration: enTr, category_ids: [cat] };
      if (noteBn) item.note_bn = noteBn;
      if (noteEn) item.note_en = noteEn;
      items.push(item);
      return id;
    });
    lessonDocs.push({ id: lessonId, title_bn: lessonTitleBn, title_en: lessonTitleEn, category_id: cat, item_ids: ids, order: number * 10, is_free: true });
  });
  if (!categories[usedCats[0]]) throw new Error(`unknown category in ${fileName}`);
  return {
    name: titleEn,
    categories: usedCats.map((c) => ({ id: c, name_en: categories[c][1], name_bn: categories[c][2], order: categories[c][3] })),
    items,
    course: {
      id: courseId, title_bn: titleBn, title_en: titleEn, description_bn: descBn, description_en: descEn,
      type: "topic", is_free: true, level: level ?? "beginner", languages: ["bn", "en"], lessons: lessonDocs,
    },
  };
}

const args = process.argv.slice(2);
const check = args.includes("--check");
const categories = readCategories();
let changed = 0;
for (const script of args.filter((a) => a.endsWith(".py"))) {
  for (const call of readCourses(script)) {
    const pack = makePack(categories, call);
    const text = JSON.stringify(pack, null, 2) + "\n";
    const path = join(OUT, call[0]);
    const old = readFileSync(path, "utf8").replace(/\r\n/g, "\n");
    const same = old === text;
    if (!same) changed++;
    if (!check && !same) writeFileSync(path, text);
    const notes = pack.items.filter((i) => i.note_bn).length;
    console.log(`${call[0]}: ${pack.course.lessons.length} lessons, ${pack.items.length} items, ${notes} with notes${same ? "" : check ? "  (DIFFERENT)" : "  (written)"}`);
  }
}
if (check && changed) process.exitCode = 1;
