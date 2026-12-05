// "Build your reply": hand-written exercises where the learner taps word tiles
// in the right order. They live on the lesson in an optional field:
//
// courses/{courseId}/lessons/{lessonId}.reply_exercises = [
//   {
//     id: "r1",                          // stable key inside the lesson
//     direction: "to_pronunciation",     // or "to_meaning"
//     item_id: "s7-d1-05",               // optional: its audio plays after answering
//     scene_bn, scene_en,                // the situation, e.g. "The cashier asks how you'll pay"
//     prompt_bn, prompt_en,              // what to build from (the meaning, or the pronunciation)
//     answer_bn, answer_en,              // the right reply; its tiles are its words
//     wrong_bn: ["..."], wrong_en: [...] // extra tiles that don't belong
//   },
// ]
//
// "to_pronunciation": see the meaning, build the pronunciation.
// "to_meaning":       see the pronunciation, build the meaning.
// Tiles never show Arabic letters; the admin form refuses them.
// Lessons without the field work exactly as before (and the Android app ignores it).
import { shuffled } from "./format";

export const REPLY_DIRECTIONS = [
  { value: "to_pronunciation", label: "Meaning → pronunciation tiles" },
  { value: "to_meaning", label: "Pronunciation → meaning tiles" },
];

// True when the text contains Arabic letters
export function hasArabic(text) {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text ?? "");
}

// "ana abi mooya" -> ["ana", "abi", "mooya"]
export function tilesOf(text) {
  return (text ?? "").trim().split(/\s+/).filter(Boolean);
}

// Turns a lesson's exercises into what the learner screen needs, in one
// content language ("bn" or "en"). Exercises without that language are
// skipped, so English learners never get Bangla tiles. Shuffles the tiles,
// so call it from an event handler, not while rendering.
export function prepareReplies(exercises, language) {
  return (exercises ?? [])
    .filter((exercise) => tilesOf(exercise[`answer_${language}`]).length > 0)
    .map((exercise) => {
      const answer = tilesOf(exercise[`answer_${language}`]);
      const wrong = (exercise[`wrong_${language}`] ?? []).filter(Boolean);
      return {
        id: exercise.id,
        direction: exercise.direction === "to_meaning" ? "to_meaning" : "to_pronunciation",
        itemId: exercise.item_id || null,
        scene: exercise[`scene_${language}`] || "",
        prompt: exercise[`prompt_${language}`] || "",
        answer,
        // Every tile gets its own key, because the same word can appear twice
        tiles: shuffled([...answer, ...wrong].map((text, i) => ({ key: i, text }))),
      };
    });
}

// ----- Admin form helpers -----
// In the form, wrong tiles are typed as one line, comma separated ("bas, mafi, shukran").

export function emptyReply() {
  return {
    id: `r${Date.now()}`, // runs in a click handler, so Date.now() is fine
    direction: "to_pronunciation",
    item_id: "",
    scene_bn: "",
    scene_en: "",
    prompt_bn: "",
    prompt_en: "",
    answer_bn: "",
    answer_en: "",
    wrong_bn: "",
    wrong_en: "",
  };
}

const splitWrong = (text) => text.split(",").map((t) => t.trim()).filter(Boolean);

// Saved exercise -> form fields
export function replyToForm(exercise) {
  return {
    ...emptyReply(),
    ...exercise,
    item_id: exercise.item_id ?? "",
    wrong_bn: (exercise.wrong_bn ?? []).join(", "),
    wrong_en: (exercise.wrong_en ?? []).join(", "),
  };
}

// Form fields -> what is saved in Firestore
export function replyFromForm(form) {
  const text = (field) => (form[field] ?? "").trim().replace(/\s+/g, " ");
  return {
    id: form.id,
    direction: form.direction,
    item_id: form.item_id || null,
    scene_bn: text("scene_bn"),
    scene_en: text("scene_en"),
    prompt_bn: text("prompt_bn"),
    prompt_en: text("prompt_en"),
    answer_bn: text("answer_bn"),
    answer_en: text("answer_en"),
    wrong_bn: splitWrong(form.wrong_bn ?? ""),
    wrong_en: splitWrong(form.wrong_en ?? ""),
  };
}

// Returns what is wrong with a form exercise, or "" when it can be saved
export function replyProblem(form) {
  const fields = ["scene_bn", "scene_en", "prompt_bn", "prompt_en", "answer_bn", "answer_en", "wrong_bn", "wrong_en"];
  if (fields.some((f) => hasArabic(form[f]))) return "no Arabic letters allowed; write the pronunciation instead";
  if (!form.prompt_bn.trim() || !form.answer_bn.trim()) return "the Bangla prompt and Bangla answer are required";
  if (form.answer_en.trim() && !form.prompt_en.trim()) return "an English answer needs an English prompt too";
  for (const lang of ["bn", "en"]) {
    const answer = tilesOf(form[`answer_${lang}`]).map((t) => t.toLowerCase());
    const clash = splitWrong(form[`wrong_${lang}`]).find((w) => answer.includes(w.toLowerCase()));
    if (clash) return `the wrong tile "${clash}" is also a word of the answer`;
  }
  return "";
}

// Compares the tapped tiles with the answer. Case, commas, question marks and
// full stops don't count, so "shway, shway" matches "shway shway,".
export function isRightReply(chosenTexts, answer) {
  const clean = (words) => words.join(" ").toLowerCase().replace(/[,?.!।]/g, "").replace(/\s+/g, " ").trim();
  return clean(chosenTexts) === clean(answer);
}
