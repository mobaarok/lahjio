import { Link } from "react-router-dom";
import Icon from "../Icon";
import { darkButton, sectionTitle } from "./landingStyles";
import { useLocale } from "../../hooks/useLocale";
import { pathSteps } from "../../lib/path";

// A preview of the learning path from the Courses page: one card per step
// (the path saved in Admin > Path, or the suggested one in lib/path.js).
// Each card opens the Courses page on that step.
// summary comes from useSiteSummary(); courses are its courses for this language.
export default function PathPreview({ summary, courses }) {
  const { t, num, localized } = useLocale();

  const steps = pathSteps(summary.path, summary.courses);
  const lessonCount = courses.reduce((sum, c) => sum + c.published_lessons, 0);

  return (
    <section id="path" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16 sm:pt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className={`text-midnight ${sectionTitle}`}>{t("landing.path.title")}</h2>
          <p className="mt-3 text-deep-muted">
            {t("landing.courses.stats", {
              courses: num(courses.length),
              lessons: num(lessonCount),
              items: num(summary.items),
            })}
          </p>
        </div>
        <Link to="/courses" className={darkButton}>
          {t("landing.courses.all")}
          <Icon name="right" className="size-4 rtl:rotate-180" />
        </Link>
      </div>

      <ol className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {steps.map((step, i) => {
          const first = i === 0; // the first step is the indigo one
          return (
            <li key={step.id}>
              <Link
                to={`/courses?filter=${step.id}`}
                className={`flex h-full min-h-48 flex-col gap-2 rounded-3xl p-5 transition ${
                  first
                    ? "bg-brand text-white hover:bg-brand-dark"
                    : "border border-sand-line bg-white text-midnight hover:border-brand"
                }`}
              >
                <span className={`font-display text-3xl font-extrabold ${first ? "text-zest" : "text-brand"}`}>
                  {num(i + 1)}
                </span>
                <span className="text-[17px] leading-snug font-bold">{localized(step, "title")}</span>
                <span className={`mt-auto line-clamp-4 text-[13px] leading-normal ${first ? "text-on-brand" : "text-deep-muted"}`}>
                  {localized(step, "about")}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
