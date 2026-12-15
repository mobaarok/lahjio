import Hero from "../components/landing/Hero";
import MomentCards from "../components/landing/MomentCards";
import StreetArabic from "../components/landing/StreetArabic";
import TryItDemo from "../components/landing/TryItDemo";
import JobPacks from "../components/landing/JobPacks";
import PathPreview from "../components/landing/PathPreview";
import Faq from "../components/landing/Faq";
import FinalCta from "../components/landing/FinalCta";
import { sectionTitle } from "../components/landing/landingStyles";
import { useSiteSummary } from "../hooks/useSiteSummary";
import { useLocale } from "../hooks/useLocale";
import { coursesForLocale } from "../lib/courses";

// The public home page for visitors who are not logged in, built like the
// approved "Landing page v3, shorter" artboard of the design canvas
// (midnight, indigo and lime). Each section is its own component in
// components/landing/. The site's top bar and footer stay as they are.
//
// Every Arabic phrase on this page is a real item from the course content
// packs, with the same pronunciation and meaning.

// The indigo band of everyday phrases (real items: s7-d1-01, s7-d3-01,
// wk-l3-03, wk-l1-03, s7-d2-08)
const bandPhrases = [
  { arabic: "السلام عليكم", bn_transliteration: "আসসালামু আলাইকুম", en_transliteration: "as-salāmu ʿalaykum" },
  { arabic: "ما فهمت", bn_transliteration: "মা ফিহিমত", en_transliteration: "mā fhimt" },
  { arabic: "خلاص", bn_transliteration: "খালাস", en_transliteration: "khalāṣ" },
  { arabic: "يلا", bn_transliteration: "ইয়াল্লা", en_transliteration: "yalla" },
  { arabic: "إن شاء الله", bn_transliteration: "ইনশাআল্লাহ", en_transliteration: "in shā allāh" },
];

// The four steps of a lesson, shown above the try-it question
const trySteps = ["listen", "understand", "check", "remember"];

export default function Landing() {
  const { t, locale, pronunciationOf } = useLocale();
  // A small summary, not the whole library: visitors who only look at the
  // home page cost two Firestore reads instead of about 2,700
  const summary = useSiteSummary();

  // Real courses, once the summary has loaded
  const courses = summary ? coursesForLocale(summary.courses, locale) : [];
  const jobPacks = courses.filter((c) => c.id.startsWith("job-"));

  // full-bleed lets every section reach the screen edges; -mt-6 and -mb-12
  // cancel the page frame's padding, so the hero starts at the top bar and
  // the last indigo band touches the footer
  return (
    <div className="full-bleed -mt-6 -mb-12 bg-sand text-deep">
      <Hero />

      {/* ---------- Indigo band: phrases you'll hear every day (pronunciation big, Arabic small) ---------- */}
      <section aria-label={t("landing.band")} className="bg-brand px-4 py-7 text-white">
        <ul className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-5 lg:justify-between">
          {bandPhrases.map((phrase, i) => (
            <li key={phrase.arabic} className="flex items-center gap-8">
              <span className="text-center">
                <span className="block font-display text-2xl font-extrabold">{pronunciationOf(phrase)}</span>
                <span lang="ar" dir="rtl" className="block font-arabic text-lg text-on-brand">
                  {phrase.arabic}
                </span>
              </span>
              {i < bandPhrases.length - 1 && <span aria-hidden="true" className="size-2.5 rounded-full bg-zest" />}
            </li>
          ))}
        </ul>
      </section>

      <MomentCards />
      <StreetArabic />

      {/* ---------- Try it: one real question, no sign-up ---------- */}
      <section id="try" className="scroll-mt-20 bg-midnight px-4 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className={sectionTitle}>{t("landing.try.title")}</h2>
          <p className="mt-3 text-lg text-on-midnight">{t("landing.try.subtitle")}</p>

          {/* Listen -> understand every word -> check -> remember with flashcards */}
          <ol className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[15px] font-semibold">
            {trySteps.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                {i > 0 && (
                  <span aria-hidden="true" className="text-on-midnight-faint rtl:rotate-180">
                    →
                  </span>
                )}
                <span
                  className={`rounded-full px-3.5 py-2 ${
                    i === 0
                      ? "bg-brand"
                      : i === trySteps.length - 1
                        ? "bg-zest text-midnight"
                        : "border border-midnight-line bg-midnight-card"
                  }`}
                >
                  {t(`landing.try.${step}`)}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-8">
          <TryItDemo />
        </div>
      </section>

      {jobPacks.length > 0 && <JobPacks jobPacks={jobPacks} />}
      {courses.length > 0 && <PathPreview summary={summary} courses={courses} />}
      <Faq />
      <FinalCta />
    </div>
  );
}
