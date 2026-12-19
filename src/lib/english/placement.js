// The Spoken English placement test (GUIDELINE.md section 8): 18 questions,
// 6 each at A1, A2 and B1, for learners who already know some English. It
// suggests a starting level; the learner can always choose another one.
// kind: "reply" (choose the best reply), "gap" (choose the word that fits),
// "meaning" (what does it mean). The right answer is always first here; the
// page shuffles the choices.

export const PLACEMENT = [
  // ---------- A1 ----------
  { level: "a1", kind: "reply", text: "What's your name?", choices: ["My name is Rina.", "I'm fine.", "I'm from Dhaka.", "Yes, please."] },
  { level: "a1", kind: "gap", text: "She ___ a teacher.", choices: ["is", "am", "are", "be"] },
  { level: "a1", kind: "gap", text: "Where ___ you live?", choices: ["do", "does", "are", "is"] },
  { level: "a1", kind: "reply", text: "How much is it?", choices: ["It's 50 taka.", "It's 5 o'clock.", "It's Monday.", "It's hot."] },
  { level: "a1", kind: "gap", text: "I have two ___.", choices: ["brothers", "brother", "a brother", "brotheres"] },
  { level: "a1", kind: "gap", text: "___ is my sister. Her name is Nadia.", choices: ["She", "He", "It", "They"] },
  // ---------- A2 ----------
  { level: "a2", kind: "gap", text: "Yesterday I ___ to the market.", choices: ["went", "go", "going", "goes"] },
  { level: "a2", kind: "reply", text: "What are you going to do tomorrow?", choices: ["I'm going to visit my uncle.", "I visited my uncle.", "I visit my uncle yesterday.", "I have visited."] },
  { level: "a2", kind: "reply", text: "Could you help me, please?", choices: ["Sure, what do you need?", "Yes, I could.", "No, thank you.", "I'm helping."] },
  { level: "a2", kind: "gap", text: "I usually ___ up at six.", choices: ["get", "gets", "getting", "got"] },
  { level: "a2", kind: "reply", text: "Did you call him?", choices: ["No, I didn't.", "No, I don't.", "No, I wasn't.", "No, I haven't call."] },
  { level: "a2", kind: "reply", text: "My head hurts.", choices: ["You should see a doctor.", "Nice to meet you.", "It's on the left.", "Me too, I'm hungry."] },
  // ---------- B1 ----------
  { level: "b1", kind: "gap", text: "I have lived here ___ 2019.", choices: ["since", "for", "from", "at"] },
  { level: "b1", kind: "reply", text: "Have you ever been to India?", choices: ["Yes, I went there last year.", "Yes, I go there.", "Yes, I have went.", "Yes, I'm going yesterday."] },
  { level: "b1", kind: "meaning", text: "I'm not sure about that.", choices: ["I don't fully agree.", "I agree completely.", "I'm angry.", "I don't know you."] },
  { level: "b1", kind: "gap", text: "If it rains, we ___ at home.", choices: ["will stay", "stayed", "would stayed", "stay will"] },
  { level: "b1", kind: "gap", text: "While I ___ dinner, the phone rang.", choices: ["was cooking", "cooked", "am cooking", "cook"] },
  { level: "b1", kind: "reply", text: "Can you tell me about yourself?", choices: ["I studied computer science, and I love building apps.", "Yes, I can.", "Myself is Rahim.", "Tell me first."] },
];

// Right answers per level -> the suggested level id. A level counts as known
// with at least 4 of its 6 right.
export function suggestLevel(rightByLevel) {
  const knows = (level) => (rightByLevel[level] ?? 0) >= 4;
  if (!knows("a1")) return rightByLevel.a1 >= 2 ? "a1" : "starter";
  if (!knows("a2")) return "a2";
  if (!knows("b1")) return "b1";
  return "b2";
}

const STORAGE_KEY = "lahjio-en-placement";

export function savePlacement(levelId) {
  try {
    localStorage.setItem(STORAGE_KEY, levelId);
  } catch {
    // not saved: the result still shows now
  }
}

export function savedPlacement() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
