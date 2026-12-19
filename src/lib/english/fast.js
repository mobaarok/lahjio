// The two versions of the Fast track: "everyone" and "student". The student
// version swaps four days (24, 25, 28, 29) for the "Speaking for students"
// unit (se-student-1): in class, classmates, presenting, interviews.
// The choice is kept on the phone. Days already finished stay finished when
// the learner switches, because every day is a normal lesson.
import { FAST_TRACK } from "./levels";

const STORAGE_KEY = "lahjio-fast-version";

export const FAST_VERSIONS = ["everyone", "student"];

// Day number -> the student lesson that replaces it
const STUDENT_SWAPS = { 24: "se-student-1-l1", 25: "se-student-1-l2", 28: "se-student-1-l3", 29: "se-student-1-l4" };

// The 30 lesson ids for a version
export function fastDayLessons(version) {
  if (version !== "student") return FAST_TRACK.dayLessons;
  return FAST_TRACK.dayLessons.map((id, i) => STUDENT_SWAPS[i + 1] ?? id);
}

export function savedFastVersion() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return FAST_VERSIONS.includes(value) ? value : "everyone";
  } catch {
    return "everyone";
  }
}

export function saveFastVersion(version) {
  try {
    localStorage.setItem(STORAGE_KEY, version);
  } catch {
    // not saved: the page still switches for now
  }
}
