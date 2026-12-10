import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { completedCount, coursesForLocale } from "../lib/courses";
import { chipClass } from "../lib/styles";

// Filter groups of the Bold design. A course belongs to a group by its id:
// job packs start with "job-"; the others are listed here. A new course that
// isn't listed shows under "All" only.
const GROUP_OF = {
  "survival-7-days": "start",
  "read-arabic": "start",
  "daily-life-arabic": "life",
  "understanding-saudis": "life",
  "work-arabic": "work",
};
const FILTERS = ["all", "start", "life", "work", "jobs"];

function groupOf(course) {
  return course.id.startsWith("job-") ? "jobs" : (GROUP_OF[course.id] ?? "other");
}

// Card colours: each group has its own Bold colours
const CARD_LOOKS = {
  start: ["bg-emerald-600 text-white", "bg-lime text-ink"],
  life: ["bg-coral text-ink", "bg-ink text-white"],
  work: ["bg-lilac text-ink"],
  jobs: ["border-2 border-ink bg-white text-ink"],
  other: ["border-2 border-ink bg-white text-ink"],
};

// Published courses for the current language, as big colourful cards with filters
export default function Courses() {
  const { content, loading, error } = useContent();
  const { lessonProgress } = useProgress();
  const { t, num, locale, localized } = useLocale();
  // A link can open a filter straight away, e.g. /courses?filter=jobs from the home page
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState(() => {
    const wanted = searchParams.get("filter");
    return FILTERS.includes(wanted) ? wanted : "all";
  });

  if (loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const courses = coursesForLocale(content.courses, locale);
  const shown = courses.filter((c) => filter === "all" || groupOf(c) === filter);
  const allFree = courses.length > 0 && courses.every((c) => c.is_free);

  // Give each card its colour: cards of the same group take turns through
  // that group's colours (e.g. indigo, then lime)
  const countInGroup = {};
  const cards = shown.map((course) => {
    const group = groupOf(course);
    const looks = CARD_LOOKS[group];
    const n = countInGroup[group] ?? 0;
    countInGroup[group] = n + 1;
    return { course, group, look: looks[n % looks.length] };
  });

  return (
    <div>
      <h1 className="text-5xl leading-none font-extrabold text-ink sm:text-7xl">
        {t("courses.title")}
        <span className="text-emerald-600">.</span>
      </h1>
      <p className="mt-3 text-lg text-slate-700 sm:text-xl">
        {t("courses.count", { count: num(courses.length) })} {allFree && t("courses.allFree")}
      </p>

      {courses.length === 0 ? (
        <div className="mt-8">
          <EmptyState title={t("courses.soonTitle")}>
            {t("courses.soonText")}{" "}
            <Link to="/words" className="font-semibold text-emerald-700">{t("nav.words")}</Link> ·{" "}
            <Link to="/practice" className="font-semibold text-emerald-700">{t("nav.practice")}</Link>
          </EmptyState>
        </div>
      ) : (
        <>
          {/* Filter chips (scroll sideways on small phones) */}
          <div className="-mx-4 mt-6 mb-8 flex gap-2 overflow-x-auto px-4 pb-1">
            {FILTERS.map((id) => (
              <button key={id} type="button" onClick={() => setFilter(id)} className={`${chipClass(filter === id)} min-h-11 text-base`}>
                {t(`courses.filter.${id}`, { count: num(courses.length) })}
              </button>
            ))}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map(({ course, group, look }) => {
              const done = completedCount(course, lessonProgress);
              const total = course.lessons.length;
              return (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className={`flex min-h-64 flex-col gap-3 rounded-3xl p-6 transition hover:-translate-y-1 ${look}`}
                >
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold tracking-wide uppercase">
                      {group === "other" ? t(`level.${course.level}`) : t(`courses.filter.${group}`)}
                    </span>
                    <span className="font-semibold">{t("courses.lessonCount", { count: num(total) })}</span>
                  </div>
                  <h2 className="font-display text-3xl leading-tight font-extrabold">{localized(course, "title")}</h2>
                  <p className="line-clamp-3 opacity-85">{localized(course, "description")}</p>

                  {/* The learner's progress in this course */}
                  <div className="mt-auto flex items-center gap-3 pt-2">
                    <span className="h-3 flex-1 overflow-hidden rounded-full bg-current/15">
                      <span
                        className="block h-full rounded-full bg-current"
                        style={{ width: total > 0 ? `${(done / total) * 100}%` : 0 }}
                      />
                    </span>
                    <span className="shrink-0 text-sm font-bold">
                      {t("courses.lessonsDone", { done: num(done), total: num(total) })}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
