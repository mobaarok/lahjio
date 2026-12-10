import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import PhoneMockup from "../components/landing/PhoneMockup";
import TryItDemo from "../components/landing/TryItDemo";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { LOCALES } from "../i18n/locales";
import { coursesForLocale } from "../lib/courses";
import { guideUrl } from "../lib/staticPages";
import { buttonClass, cardClass } from "../lib/styles";

// The public home page for visitors who are not logged in, built like the
// "Bold" landing page of the design canvas. The phone picture, the try-it
// question, the learning guide box and the FAQ come from the earlier design.
//
// Every Arabic phrase on this page is a real item from the course content
// packs, with the same pronunciation and meaning.

// The dark band of everyday phrases
const bandPhrases = [
  { arabic: "السلام عليكم", bn_transliteration: "আসসালামু আলাইকুম", en_transliteration: "as-salāmu ʿalaykum" },
  { arabic: "ما فهمت", bn_transliteration: "মা ফিহিমত", en_transliteration: "mā fhimt" },
  { arabic: "خلاص", bn_transliteration: "খালাস", en_transliteration: "khalāṣ" },
  { arabic: "يلا", bn_transliteration: "ইয়াল্লা", en_transliteration: "yalla" },
  { arabic: "إن شاء الله", bn_transliteration: "ইনশাআল্লাহ", en_transliteration: "in shā allāh" },
];

// Real situations card: topics the courses really teach, in the design's soft colours
const topics = [
  { key: "shop", color: "bg-coral-soft" },
  { key: "taxi", color: "bg-lilac" },
  { key: "boss", color: "bg-lime-soft" },
  { key: "pharmacy", color: "bg-coral-soft" },
  { key: "bank", color: "bg-lilac" },
  { key: "iqama", color: "bg-lime-soft" },
];

// "Every word explained": a phrase and its words (from Daily Life Arabic)
const explained = {
  phrase: {
    arabic: "عطني ثنتين",
    bn_transliteration: "আতিনি সিনতেইন",
    en_transliteration: "ʿaṭni thintēn",
    bangla: "দুইটা দিন",
    english: "Give me two",
  },
  words: [
    { arabic: "عطني", bn_transliteration: "আতিনি", en_transliteration: "ʿaṭni", bangla: "আমাকে দাও", english: "give me" },
    { arabic: "ثنتين", bn_transliteration: "সিনতেইন", en_transliteration: "thintēn", bangla: "দুইটা", english: "two" },
  ],
};

// "Quiz yourself" example (from Survival Arabic, day 3)
const quizExample = { arabic: "ما فهمت", bn_transliteration: "মা ফিহিমত", en_transliteration: "mā fhimt", bangla: "বুঝিনি", english: "I didn't understand" };

const faqs = ["free", "letters", "dialect", "phone", "time"];

// How many courses the "Start anywhere" list shows; "See all courses" opens the rest
const SHOWN_COURSES = 5;

// How many job chips the job packs band shows; a "N more" chip opens the rest
const SHOWN_JOBS = 8;

// Small numbered label used on the method cards, e.g. "01 · Real situations"
function CardLabel({ number, children, className = "" }) {
  const { num } = useLocale();
  return (
    <p className={`text-sm font-bold tracking-wide uppercase ${className}`}>
      {num(0)}
      {num(number)} · {children}
    </p>
  );
}

// "Job pack: Drivers" -> "Drivers" (the chips only need the job's name)
function jobName(title) {
  const parts = title.split(":");
  return parts[parts.length - 1].trim();
}

export default function Landing() {
  const { t, num, locale, contentLocale, setLocale, localized, meaningOf, pronunciationOf } = useLocale();
  const { content } = useContent();

  // Real courses and numbers, once the content has loaded
  const courses = content ? coursesForLocale(content.courses, locale) : [];
  const jobPacks = courses.filter((c) => c.id.startsWith("job-"));
  // The first few non-job courses, in course order (Survival first)
  const mainCourses = courses.filter((c) => !c.id.startsWith("job-")).slice(0, SHOWN_COURSES);
  const lessonCount = courses.reduce((sum, c) => sum + c.lessons.length, 0);

  // -mt-6 and -mb-12 cancel the page frame's padding, so the hero starts at the
  // top bar and the last indigo band touches the footer
  return (
    <div className="-mt-6 -mb-12">
      {/* ---------- Hero: the design's words on the left, the phone picture on the right ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <span className="inline-block rounded-full bg-ink px-4 py-2 text-sm font-semibold text-lime">
            {t("landing.badge")}
          </span>
          <h1 className="mt-6 text-5xl leading-[1.02] font-extrabold text-ink sm:text-7xl">
            {t("landing.title1")}{" "}
            <span className="rounded-2xl bg-lime px-2 [box-decoration-break:clone]">{t("landing.titleHighlight")}</span>{" "}
            {t("landing.title2")}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-700 sm:text-xl">{t("landing.subtitle")}</p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/signup" className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
              {t("landing.ctaHero")}
            </Link>
            {/* A plain href="#method" would be read by HashRouter as a page called
                "method" (not found), so this scrolls to the section instead */}
            <button
              type="button"
              onClick={() => document.getElementById("method")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="inline-flex min-h-11 items-center border-b-2 border-ink font-semibold text-ink"
            >
              {t("landing.ctaHow")}
            </button>
          </div>

          {/* Language chips: Bangla and English work, Hindi and Urdu are "soon" */}
          <div className="mt-8 flex flex-wrap items-center gap-2 text-sm text-slate-700">
            <span className="mr-1 font-semibold">{t("landing.learnIn")}</span>
            {LOCALES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLocale(l.code)}
                disabled={!l.enabled}
                aria-pressed={locale === l.code}
                title={l.enabled ? l.label : t("language.soon")}
                className={`min-h-9 rounded-full border-2 px-3.5 py-1 disabled:cursor-not-allowed disabled:opacity-50 ${
                  locale === l.code ? "border-ink font-bold text-ink" : "border-slate-300 hover:border-ink"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* The phone picture from the earlier design */}
        <PhoneMockup />
      </section>

      {/* ---------- Dark band: phrases you'll hear every day (pronunciation big, Arabic small) ---------- */}
      <section aria-label={t("landing.band")} className="full-bleed bg-ink px-4 py-8 text-paper">
        <ul className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-5">
          {bandPhrases.map((phrase, i) => (
            <li key={phrase.arabic} className="flex items-center gap-8">
              <span className="text-center">
                <span className="block font-display text-2xl font-extrabold sm:text-3xl">{pronunciationOf(phrase)}</span>
                <span lang="ar" dir="rtl" className="block font-arabic text-base text-slate-400">
                  {phrase.arabic}
                </span>
              </span>
              {i < bandPhrases.length - 1 && (
                <span aria-hidden="true" className={`text-2xl ${i % 2 === 0 ? "text-lime" : "text-coral"}`}>
                  ✦
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Method: Bold "bento" cards ---------- */}
      <section id="method" className="scroll-mt-20 py-16 sm:py-24">
        <h2 className="max-w-4xl text-4xl leading-tight font-extrabold text-ink sm:text-6xl">
          {t("landing.method.title1")} <span className="text-emerald-600">{t("landing.method.title2")}</span>
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-slate-700 sm:text-xl">{t("landing.method.subtitle")}</p>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {/* 01 Real situations (wide card) */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl border-2 border-ink bg-white p-6 sm:p-8 lg:col-span-2">
            <div>
              <CardLabel number={1} className="text-emerald-600">
                {t("landing.method.situations")}
              </CardLabel>
              <h3 className="mt-3 font-display text-3xl font-extrabold text-ink sm:text-4xl">
                {t("landing.method.situationsTitle")}
              </h3>
            </div>
            <ul className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <li key={topic.key} className={`rounded-full px-4 py-2.5 font-semibold text-ink ${topic.color}`}>
                  {t(`landing.method.topics.${topic.key}`)}
                </li>
              ))}
            </ul>
          </div>

          {/* 02 Every word explained (dark card) */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-ink p-6 text-white sm:p-8">
            <CardLabel number={2} className="text-lime">
              {t("landing.method.explained")}
            </CardLabel>
            <div>
              <p className="font-display text-3xl font-extrabold">{pronunciationOf(explained.phrase)}</p>
              <p className="text-slate-300">{meaningOf(explained.phrase)}</p>
              <ul className="mt-4 space-y-2">
                {explained.words.map((word) => (
                  <li key={word.arabic} className="flex justify-between gap-3 border-t border-white/15 pt-2">
                    <span className="font-bold">{pronunciationOf(word)}</span>
                    <span className="text-slate-300">{meaningOf(word)}</span>
                  </li>
                ))}
              </ul>
              <p lang="ar" dir="rtl" className="mt-3 text-right font-arabic text-slate-400">
                {explained.phrase.arabic}
              </p>
            </div>
          </div>

          {/* 03 Quiz yourself (lime card) */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-lime p-6 text-ink sm:p-8">
            <CardLabel number={3}>{t("landing.method.quiz")}</CardLabel>
            <h3 className="font-display text-2xl font-extrabold sm:text-3xl">{t("landing.method.quizTitle")}</h3>
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 font-bold text-lime">
              <span>
                {pronunciationOf(quizExample)} = {meaningOf(quizExample)}
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <Icon name="check" className="size-4" /> {t("landing.method.quizRight")}
              </span>
            </div>
          </div>

          {/* 04 Never forget (coral card) */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-coral p-6 text-ink sm:p-8">
            <CardLabel number={4}>{t("landing.method.remember")}</CardLabel>
            <h3 className="font-display text-2xl font-extrabold sm:text-3xl">{t("landing.method.rememberTitle")}</h3>
          </div>

          {/* 05 A habit (white card with a week of streak boxes) */}
          <div className="flex flex-col justify-between gap-6 rounded-3xl border-2 border-ink bg-white p-6 text-ink sm:p-8">
            <CardLabel number={5} className="text-emerald-600">
              {t("landing.method.habit")}
            </CardLabel>
            <h3 className="font-display text-2xl font-extrabold sm:text-3xl">{t("landing.method.habitTitle")}</h3>
            {/* A picture of a week: six days done, today still open */}
            <div className="flex gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                <span
                  key={day}
                  className={`flex h-10 flex-1 items-center justify-center rounded-xl ${
                    day < 6 ? "bg-ink text-lime" : "border-2 border-dashed border-ink"
                  }`}
                >
                  <Icon name="flame" className="size-4" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Try it: one real question (from the earlier design) ---------- */}
      <section id="try" className="full-bleed scroll-mt-20 bg-ink px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl font-extrabold text-white sm:text-5xl">{t("landing.try.title")}</h2>
          <p className="mt-3 text-lg text-slate-300">{t("landing.try.subtitle")}</p>
        </div>
        <div className="mt-10">
          <TryItDemo />
        </div>
      </section>

      {/* ---------- Courses: real courses from the content, as a big list ---------- */}
      {mainCourses.length > 0 && (
        <section id="courses" className="scroll-mt-20 py-16 sm:py-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-4xl font-extrabold text-ink sm:text-6xl">{t("landing.courses.title")}</h2>
            <p className="text-slate-700">
              {t("landing.courses.stats", {
                courses: num(courses.length),
                lessons: num(lessonCount),
                items: num(content.items.length),
              })}
            </p>
          </div>
          <ul className="border-t-2 border-ink">
            {mainCourses.map((course, i) => (
              <li key={course.id} className="border-b-2 border-ink">
                <Link
                  to={`/courses/${course.id}`}
                  className="group flex items-center gap-4 py-5 sm:gap-6 sm:py-7"
                >
                  <span className="w-8 shrink-0 font-display text-lg font-bold text-emerald-600 sm:w-12 sm:text-xl">
                    {num(0)}
                    {num(i + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-2xl leading-tight font-extrabold text-ink sm:text-4xl">
                      {localized(course, "title")}
                    </span>
                    <span className="mt-1 line-clamp-2 text-slate-600">{localized(course, "description")}</span>
                  </span>
                  <span
                    className={`flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-ink transition sm:size-14 ${
                      i === 0 ? "bg-ink text-white" : "group-hover:bg-ink group-hover:text-white"
                    }`}
                  >
                    <Icon name="right" className="size-5 rtl:rotate-180" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/courses" className={buttonClass("secondary", "md", "mt-8")}>
            {t("landing.courses.all")}
          </Link>
        </section>
      )}

      {/* ---------- Job packs: lilac band with a chip per real job course ---------- */}
      {jobPacks.length > 0 && (
        <section className="full-bleed bg-lilac px-4 py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-4xl leading-tight font-extrabold text-ink sm:text-5xl">{t("landing.jobs.title")}</h2>
              <p className="mt-4 text-lg text-slate-700">{t("landing.jobs.text", { count: num(jobPacks.length) })}</p>
            </div>
            <ul className="flex flex-wrap gap-3">
              {jobPacks.slice(0, SHOWN_JOBS).map((course, i) => (
                <li key={course.id}>
                  <Link
                    to={`/courses/${course.id}`}
                    className={`inline-flex min-h-12 items-center rounded-full px-5 py-3 font-semibold transition ${
                      i === 0 ? "bg-ink text-white" : "bg-white text-ink hover:bg-ink hover:text-white"
                    }`}
                  >
                    {jobName(localized(course, "title"))}
                  </Link>
                </li>
              ))}
              {/* The rest of the job packs are on the Courses page, already filtered to jobs */}
              {jobPacks.length > SHOWN_JOBS && (
                <li>
                  <Link
                    to="/courses?filter=jobs"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-ink px-5 py-3 font-bold text-ink transition hover:bg-ink hover:text-white"
                  >
                    {t("landing.jobs.more", { count: num(jobPacks.length - SHOWN_JOBS) })}
                    <Icon name="right" className="size-4 rtl:rotate-180" />
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </section>
      )}

      {/* ---------- Learning guide (from the earlier design) ---------- */}
      <section className="py-16 sm:py-24">
        <div className="flex flex-col items-center gap-5 rounded-3xl border-2 border-ink bg-white p-6 text-center sm:flex-row sm:p-8 sm:text-start">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-lime text-ink">
            <Icon name="bulb" className="size-7" />
          </span>
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">{t("landing.guide.title")}</h2>
            <p className="mt-1 text-slate-700">{t("landing.guide.text")}</p>
          </div>
          <a href={guideUrl(contentLocale)} className={buttonClass("primary", "lg", "shrink-0")}>
            {t("landing.guide.button")}
          </a>
        </div>
      </section>

      {/* ---------- FAQ (from the earlier design) ---------- */}
      <section className="mx-auto max-w-3xl pb-16 sm:pb-24">
        <h2 className="text-center text-4xl font-extrabold text-ink">{t("landing.faq.title")}</h2>
        <div className="mt-8 space-y-3">
          {faqs.map((key) => (
            <details key={key} className={`${cardClass} group p-5`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-ink">
                {t(`landing.faq.${key}Q`)}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-white transition group-open:rotate-180">
                  <Icon name="down" className="size-4" />
                </span>
              </summary>
              <p className="mt-3 text-slate-700">{t(`landing.faq.${key}A`)}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- Final call to action: full-width indigo with a lime button ---------- */}
      <section className="full-bleed bg-emerald-600 px-4 py-20 text-center text-white sm:py-28">
        <p lang="ar" dir="rtl" className="font-arabic text-6xl leading-snug font-bold sm:text-8xl">
          يلا نبدأ
        </p>
        <p className="mx-auto mt-4 max-w-2xl font-display text-2xl font-bold sm:text-3xl">{t("landing.final.quote")}</p>
        {/* A lime pill with the pressable ink edge (like buttonClass, in lime) */}
        <Link
          to="/signup"
          className="mt-10 inline-flex min-h-13 items-center justify-center rounded-full border-2 border-ink bg-lime px-9 py-3 text-lg font-bold text-ink press-shadow hover:bg-lime-soft"
        >
          {t("landing.ctaStart")}
        </Link>
      </section>
    </div>
  );
}
