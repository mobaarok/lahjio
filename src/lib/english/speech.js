// The speech check (owner's decision, 2026-12-19): the browser's own speech
// recognition listens to the learner and we show which words it heard.
// In Chrome the audio goes to Google to be turned into text, so the learner
// sees a notice before the first use (speechConsent), can always skip, and the
// Privacy page says so. Lahjio itself never saves or uploads the audio.
// Browsers without speech recognition (Firefox, some iPhones) just don't show
// the check: record-and-compare still works.

const CONSENT_KEY = "lahjio-speech-ok";

function Recognition() {
  return typeof window === "undefined" ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function speechCheckSupported() {
  return Boolean(Recognition());
}

export function hasSpeechConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY) === "yes";
  } catch {
    return false;
  }
}

export function giveSpeechConsent() {
  try {
    localStorage.setItem(CONSENT_KEY, "yes");
  } catch {
    // not saved: the notice shows again next time
  }
}

// Listens once and resolves with what was heard (the best guesses, up to 3),
// or [] if nothing was heard. Rejects if the microphone isn't allowed.
// Returns { promise, stop } so the learner can stop early.
export function listenOnce() {
  const SR = Recognition();
  const recognition = new SR();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;

  const promise = new Promise((resolve, reject) => {
    let heard = [];
    recognition.onresult = (event) => {
      heard = [...event.results[0]].map((alt) => alt.transcript);
    };
    recognition.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") resolve([]);
      else reject(new Error(event.error));
    };
    recognition.onend = () => resolve(heard);
    recognition.start();
  });
  return { promise, stop: () => recognition.stop() };
}

// Words without punctuation or case: "I'm fine, thank you." -> ["i'm", "fine", "thank", "you"]
export function wordsOf(text) {
  return text
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

// Digits the recogniser may write instead of words, and short forms
const SAME = { "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", ok: "okay" };
const norm = (word) => SAME[word] ?? word;

// Which expected words were heard, using the best of the recogniser's guesses.
// Returns { words: [{ word, heard: true|false }], score: 0..1 }
export function compareSpeech(expected, guesses) {
  const target = wordsOf(expected);
  let best = { words: target.map((word) => ({ word, heard: false })), score: 0 };
  for (const guess of guesses) {
    const heardSet = new Set(wordsOf(guess).map(norm));
    const words = target.map((word) => ({ word, heard: heardSet.has(norm(word)) }));
    const score = target.length > 0 ? words.filter((w) => w.heard).length / target.length : 0;
    if (score > best.score) best = { words, score };
  }
  return best;
}
