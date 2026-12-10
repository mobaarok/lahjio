// The learning path on the Courses page: numbered steps from beginner to
// intermediate, each with its own courses. It is saved in Firestore at
// meta/path and edited in Admin > Path:
//
//   meta/path  { steps: [ { id, title_bn, title_en, about_bn, about_en,
//                           level, course_ids } ], updated_at }
//
// Until the admin saves a path, learners see SUGGESTED_STEPS below. Courses
// documents are not changed, so the Android app is not affected by the path.

// The suggested path (2026-12-10), built from the 53 courses we have now.
// The job packs step takes every course whose id starts with "job-".
const SUGGESTED_STEPS = [
  {
    id: "start",
    title_en: "Start here",
    title_bn: "এখান থেকে শুরু",
    about_en: "New to Arabic? Begin with these: survival phrases, reading, numbers and simple sentences.",
    about_bn: "আরবি একদম নতুন? এগুলো দিয়ে শুরু করো: জরুরি কথা, পড়া, সংখ্যা আর সহজ বাক্য।",
    level: "beginner",
    course_ids: ["survival-7-days", "read-arabic", "numbers-time-dates", "sentence-patterns"],
  },
  {
    id: "life",
    title_en: "Everyday life",
    title_bn: "দৈনন্দিন জীবন",
    about_en: "Shopping, doctor, housing, transport, offices and everything else in daily life.",
    about_bn: "কেনাকাটা, ডাক্তার, বাসা, যাতায়াত, অফিসের কাজ আর রোজকার জীবনের সবকিছু।",
    level: "beginner",
    course_ids: [
      "daily-life-arabic", "housing", "hospital-doctor", "getting-around",
      "barber-laundry", "clothes-mall", "cooking-home", "weather-seasons",
      "phone-calls", "sending-money", "police-lost", "iqama-offices", "airport-travel",
    ],
  },
  {
    id: "work",
    title_en: "Work",
    title_bn: "কাজ",
    about_en: "Talking with your boss and coworkers, and finding a new job.",
    about_bn: "বস আর সহকর্মীদের সাথে কথা, আর নতুন চাকরি খোঁজা।",
    level: "beginner",
    course_ids: ["work-arabic", "job-hunting"],
  },
  {
    id: "jobs",
    title_en: "Job packs",
    title_bn: "চাকরির প্যাক",
    about_en: "The words for your own job, one pack per trade.",
    about_bn: "তোমার নিজের কাজের শব্দ, প্রতিটি পেশার জন্য আলাদা প্যাক।",
    level: "beginner",
    course_ids: [], // filled with the "job-" courses by suggestedPath()
  },
  {
    id: "speaking",
    title_en: "Speak your own sentences",
    title_bn: "নিজের বাক্য বলো",
    about_en: "Verbs, past and future, stories and feelings, so you can say what you want.",
    about_bn: "ক্রিয়া, অতীত ও ভবিষ্যৎ, গল্প আর অনুভূতি, যাতে যা বলতে চাও তা বলতে পারো।",
    level: "intermediate",
    course_ids: [
      "everyday-verbs", "talking-past", "plans-future", "telling-story",
      "man-woman-group", "describing", "feelings", "broken-arabic",
    ],
  },
  {
    id: "culture",
    title_en: "People and culture",
    title_bn: "মানুষ ও সংস্কৃতি",
    about_en: "Saudi manners, small talk, visits, Ramadan, Eid, Umrah and Hajj.",
    about_bn: "সৌদি আদব-কায়দা, গল্পগুজব, দাওয়াত, রমজান, ঈদ, উমরাহ ও হজ।",
    level: "intermediate",
    course_ids: [
      "understanding-saudis", "family-small-talk", "hospitality-majlis", "respect-taboo",
      "life-events", "ramadan-eid-mosque", "umrah-hajj",
    ],
  },
];

// The suggested path for these courses (all courses, drafts too, in Admin)
export function suggestedPath(courses) {
  const listed = new Set(SUGGESTED_STEPS.flatMap((s) => s.course_ids));
  const jobPacks = courses.filter((c) => c.id.startsWith("job-") && !listed.has(c.id)).map((c) => c.id);
  return SUGGESTED_STEPS.map((step) => ({
    ...step,
    course_ids: step.id === "jobs" ? jobPacks : [...step.course_ids],
  }));
}

// The steps learners see: the saved path, or the suggested one
export function pathSteps(savedPath, courses) {
  return savedPath?.steps?.length ? savedPath.steps : suggestedPath(courses);
}

// A new empty step for Admin > Path. Call it from an event handler (it uses the time).
export function newStep() {
  return {
    id: `step-${Date.now()}`,
    title_en: "",
    title_bn: "",
    about_en: "",
    about_bn: "",
    level: "beginner",
    course_ids: [],
  };
}
