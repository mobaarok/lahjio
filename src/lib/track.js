// Which course the learner is using: "arabic" (Saudi Arabic, the main app)
// or "english" (Lahjio Spoken English, pages under #/english).
//
// The page address decides when it can: /english... is English, the Arabic
// learning pages are Arabic. Shared pages (home "/", account, login, privacy,
// admin...) keep the last choice, saved on the phone, so the menu doesn't
// jump when the learner opens their account.

const STORAGE_KEY = "lahjio-track";

export const TRACKS = ["arabic", "english"];

// Pages that belong to the Saudi Arabic course
const ARABIC_PATHS = ["/courses", "/conversations", "/practice", "/progress", "/quiz", "/words", "/flashcards"];

const startsWith = (pathname, base) => pathname === base || pathname.startsWith(`${base}/`);

// The course a page belongs to, or null for shared pages
export function trackFromPath(pathname) {
  if (startsWith(pathname, "/english")) return "english";
  if (ARABIC_PATHS.some((base) => startsWith(pathname, base))) return "arabic";
  return null;
}

// The last course used on this phone. Storage can be blocked: then Arabic.
export function savedTrack() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return TRACKS.includes(value) ? value : "arabic";
  } catch {
    return "arabic";
  }
}

export function saveTrack(track) {
  try {
    localStorage.setItem(STORAGE_KEY, track);
  } catch {
    // Not saved: the switch still works for this visit
  }
}

// Each course's home page
export function trackHome(track) {
  return track === "english" ? "/english" : "/";
}
