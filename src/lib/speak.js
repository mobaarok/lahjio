// Audio helpers: play a word's own file, or read it with Web Speech

let currentAudio = null; // the audio file playing now, if any

// Plays a word. Returns true if it played, false if no sound was possible.
// rate: playing speed, 1 = normal; the "slow" button uses 0.7. Audio files
// keep their pitch when slowed down (browsers do that by default).
export async function playWord(word, { rate = 1 } = {}) {
  if (currentAudio) currentAudio.pause(); // stop the previous word
  currentAudio = null;
  stopWaiting?.(); // and end a "Play all" in Conversations

  // 1. Own audio file: used when the item has an "audio" path or link
  if (word.audio) {
    const audio = new Audio(word.audio);
    audio.playbackRate = rate;
    currentAudio = audio;
    window.speechSynthesis?.cancel();

    try {
      await audio.play();
      return true;
    } catch {
      // The file couldn't play, for example a wrong path or missing file.
      // If another word was clicked while it loaded, don't fall back
      if (currentAudio !== audio) return true;
      currentAudio = null;
    }
  }

  // 2. Fallback: no audio file, or it failed, so use Web Speech.
  // Spoken English items have no Arabic: they use an American English voice.
  if (!word.arabic && word.english) return speakEnglish(word.english, undefined, rate);
  return speakArabic(word.arabic, undefined, rate);
}

// The phone's American English voice, for Spoken English items without an
// audio file. Same idea as speakArabic below.
export function speakEnglish(text, onEnd, rate = 1) {
  if (!("speechSynthesis" in window)) return false;

  const voices = window.speechSynthesis.getVoices();
  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const voice = englishVoices.find((v) => v.lang.toLowerCase() === "en-us") ?? englishVoices[0];
  if (voices.length > 0 && !voice) return false;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.9 * rate; // a little slower for learners
  if (voice) utterance.voice = voice;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return true;
}

// onEnd (optional) runs when the phone's voice has finished, or failed.
// rate: 1 = the usual (already a little slow) speed, 0.7 = slower still.
export function speakArabic(text, onEnd, rate = 1) {
  if (!("speechSynthesis" in window)) return false;

  const voices = window.speechSynthesis.getVoices();
  const arabicVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("ar"));
  const arabicVoice =
    arabicVoices.find((v) => v.lang.toLowerCase().endsWith("sa")) ?? arabicVoices[0];

  // Some browsers load voices late, so an empty list doesn't mean there are none
  if (voices.length > 0 && !arabicVoice) return false;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-SA";
  utterance.rate = 0.8 * rate; // a little slower for learners
  if (arabicVoice) utterance.voice = arabicVoice;
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.cancel(); // stop the previous word
  window.speechSynthesis.speak(utterance);
  return true;
}

// ----- Playing lines one after another (Conversations) -----

let stopWaiting = null; // ends the playToEnd() promise that is waiting now

// Stops whatever is playing, including a playToEnd() that is waiting
export function stopPlaying() {
  if (currentAudio) currentAudio.pause();
  currentAudio = null;
  window.speechSynthesis?.cancel();
  stopWaiting?.();
}

// Plays a line or word and returns a promise that ends when the sound has
// finished (or failed, or was stopped), so the next line can follow.
export function playToEnd(word) {
  stopPlaying();
  return new Promise((resolve) => {
    let done = false;
    let timer = null;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (stopWaiting === finish) stopWaiting = null;
      resolve();
    };
    stopWaiting = finish;
    // Some phones never say the phone's voice has ended, so don't wait forever
    timer = setTimeout(finish, 15000);

    const speak = () => {
      if (done) return;
      const ok = !word.arabic && word.english ? speakEnglish(word.english, finish) : speakArabic(word.arabic, finish);
      if (!ok) finish();
    };

    if (word.audio) {
      const audio = new Audio(word.audio);
      currentAudio = audio;
      audio.onended = finish;
      audio.play().catch(() => {
        // Missing or broken file: use the phone's voice, unless it was stopped
        if (currentAudio !== audio) return;
        currentAudio = null;
        speak();
      });
    } else {
      speak();
    }
  });
}
