// Checks that every text key used in the code exists in every language file,
// and that the language files have the same keys. Run: npm run check:i18n
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import bn from "../src/i18n/messages/bn.js";
import en from "../src/i18n/messages/en.js";
import hi from "../src/i18n/messages/hi.js";
import ur from "../src/i18n/messages/ur.js";

const languages = { bn, en, hi, ur };

// Keys built from variables in the code, e.g. t(`level.${course.level}`)
const dynamicKeys = [
  "meta.title",
  // Course switch (components/CourseSwitch.jsx)
  ...["arabic", "english"].flatMap((k) => [`track.${k}`, `track.${k}Short`]),
  // Spoken English quiz and results (components/english/EnglishQuiz.jsx, pages/english/EnglishLesson.jsx)
  ...["meaning", "english", "listen"].map((k) => `englishQuiz.prompt.${k}`),
  ...["perfect", "great", "keepGoing"].map((k) => `english.praise.${k}`),
  ...["listening", "reply", "build", "speaking"].map((k) => `exam.section.${k}`),
  ...["reply", "gap", "meaning"].map((k) => `placement.prompt.${k}`),
  ...["everyone", "student"].flatMap((k) => [`fast.version.${k}`, `fast.versionAbout.${k}`]),
  ...["ar-bn", "bn-ar", "listen"].flatMap((k) => [`quiz.prompt.${k}`, `quiz.type.${k}`]),
  ...["all", "word", "phrase"].map((k) => `type.${k}`),
  ...["beginner", "intermediate", "advanced"].map((k) => `level.${k}`),
  ...["word", "phrase", "topic", "mixed", "reading"].map((k) => `courseType.${k}`),
  ...["due", "new", "hard", "all"].flatMap((k) => [`practice.mode.${k}`, `practice.mode.${k}Text`]),
  // Landing page (components/landing/)
  ...["letters", "audio", "free"].map((k) => `landing.check.${k}`),
  ...["work", "shop", "taxi", "lost"].map((k) => `landing.moments.${k}`),
  ...["listen", "understand", "check", "remember"].map((k) => `landing.try.${k}`),
  ...["new", "hard"].map((k) => `words.status.${k}`),
  ...["perfect", "great", "keepGoing"].map((k) => `result.${k}`),
  ...["to_pronunciation", "to_meaning"].map((k) => `reply.prompt.${k}`),
  ...["listen", "read", "play"].flatMap((k) => [`conversation.step.${k}`, `conversation.hint.${k}`]),
  ...["free", "phone", "time"].flatMap((k) => [`landing.faq.${k}Q`, `landing.faq.${k}A`]),
  ...["collect", "why", "where", "speech", "never", "delete", "contact"].flatMap((k) => [`privacy.${k}`, `privacy.${k}Text`]),
  ...["use", "content", "account", "free", "changes", "contact"].flatMap((k) => [`terms.${k}`, `terms.${k}Text`]),
  // Learning guide (static page made by scripts/make-guide-page.mjs; the survey keys are no longer shown)
  ...["general", "arabic", "app", "survey"].flatMap((k) => [`guide.${k}.short`, `guide.${k}.title`, `guide.${k}.intro`]),
  ...["little", "spaced", "aloud", "use", "mistakes"].flatMap((k) => [`guide.general.${k}`, `guide.general.${k}Text`]),
  ...["dialect", "phrases", "listen", "known", "script"].flatMap((k) => [`guide.arabic.${k}`, `guide.arabic.${k}Text`]),
  ...["courses", "practice", "quiz", "words", "goal", "progress"].flatMap((k) => [`guide.app.${k}`, `guide.app.${k}Text`]),
  ...["lesson", "review", "quiz", "real"].flatMap((k) => [`guide.routine.${k}`, `guide.routine.${k}Text`]),
  ...["topics", "types", "level"].map((k) => `guide.survey.${k}`),
  ...["work", "shopping", "transport", "health", "offices", "bank", "home", "friends"].map((k) => `guide.survey.topics.${k}`),
  ...["phrases", "dialogues", "listening", "reading", "writing", "grammar"].map((k) => `guide.survey.types.${k}`),
  ...["new", "some", "good"].map((k) => `guide.survey.level.${k}`),
];

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "admin" || name === "i18n" ? [] : sourceFiles(path);
    return /\.jsx?$/.test(name) ? [path] : [];
  });
}

// Static keys: t("x.y"), key: "nav.home", and "auth.*" / "error.*" strings
const usedKeys = new Set(dynamicKeys);
for (const file of sourceFiles("src")) {
  const text = readFileSync(file, "utf8");
  for (const pattern of [/\bt\(\s*"([\w.-]+)"/g, /key:\s*"((?:nav|footer)\.[\w.]+)"/g, /"((?:auth|error)\.\w+)"/g]) {
    for (const match of text.matchAll(pattern)) usedKeys.add(match[1]);
  }
}

let problems = 0;
for (const [code, messages] of Object.entries(languages)) {
  const missing = [...usedKeys].filter((key) => !(key in messages));
  if (missing.length) {
    problems += missing.length;
    console.log(`${code}: missing ${missing.length} keys:\n  ${missing.join("\n  ")}`);
  }
}
// Every language must have exactly the same keys as English
const onlyIn = (a, b) => Object.keys(a).filter((key) => !(key in b));
for (const [code, messages] of Object.entries(languages)) {
  if (code === "en") continue;
  for (const [name, keys] of [[`${code} only`, onlyIn(messages, en)], [`missing in ${code}`, onlyIn(en, messages)]]) {
    if (keys.length) {
      problems += keys.length;
      console.log(`${name}: ${keys.join(", ")}`);
    }
  }
}

console.log(problems ? `${problems} problems found.` : `All ${usedKeys.size} keys are translated in ${Object.keys(languages).join(", ")}.`);
process.exit(problems ? 1 : 0);
