import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { completedCount, coursesForLocale } from "../lib/courses";
import { pathSteps } from "../lib/path";
import { chipClass } from "../lib/styles";

// Card colours: each step takes the next pair, and the cards in a step take
// turns through that pair. Courses not on the path get plain outlined cards.
const STEP_LOOKS = [
  ["bg-emerald-600 text-white", "bg-lime text-ink"],
  ["bg-coral text-ink", "bg-coral-soft text-ink"],
  ["bg-lime-soft text-ink", "bg-lilac text-ink"],
  ["border-2 border-ink bg-white text-ink"],
  ["bg-ink text-white", "bg-lime text-ink"],
  ["bg-lilac text-ink", "bg-emerald-600 text-white"],
];
const PLAIN_LOOK = ["border-2 border-ink bg-white text-ink"];

// A course counts as finished when all its lessons are completed
function isFinished(course, lessonProgress) {
  const total = course.lessons.length;
  return total > 0 && completedCount(course, lessonProgress) === total;
}

// Turns the path's steps (lib/path.js, saved in Admin > Path) into sections
// with this learner's courses, in the step's course order. Steps without a
// published course for this language are left out, and the rest are numbered
// 1, 2, 3... Courses that are on no step go to "More courses" at the end.
// The current step is the first one with a course still to finish.
function buildPath(steps, courses, lessonProgress) {
  const byId = Object.fromEntries(courses.map((c) => [c.id, c]));
  const placed = new Set();
  const sections = [];
  steps.forEach((step, i) => {
    const list = step.course_ids.map((id) => byId[id]).filter((c) => c && !placed.has(c.id));
    list.forEach((c) => placed.add(c.id));
    if (list.length > 0) sections.push({ ...step, list, looks: STEP_LOOKS[i % STEP_LOOKS.length] });
  });
  const others = courses.filter((c) => !placed.has(c.id));
  if (others.length > 0) sections.push({ id: "other", level: null, list: others, looks: PLAIN_LOOK });

  let number = 0;
  let currentFound = false;
  return sections.map((section) => {
    const done = section.list.filter((c) => isFinished(c, lessonProgress)).length;
    const isStep = section.id !== "other";
    const current = isStep && !currentFound && done < section.list.length;
    if (current) currentFound = true;
    return { ...section, done, step: isStep ? ++number : null, current };
  });
}

// Published courses for the current language, as a step-by-step path
export default function Courses() {
  const { content, loading, error } = useContent();
  const { lessonProgress } = useProgress();
  const { t, num, locale } = useLocale();
  // A link can open one step straight away, e.g. /courses?filter=jobs from the home page
  const [searchParams] = useSearchParams();
  const [filter, setFilter] = useState(() => searchParams.get("filter") ?? "all");

  if (loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const courses = coursesForLocale(content.courses, locale);
  const sections = buildPath(pathSteps(content.path, content.courses), courses, lessonProgress);
  // An unknown filter (e.g. a step that was removed) shows the whole path
  const picked = sections.some((s) => s.id === filter) ? filter : "all";
  const shown = sections.filter((s) => picked === "all" || s.id === picked);
  const allFree = courses.length > 0 && courses.every((c) => c.is_free);
  return (
    <div>
      <h1 className="text-5xl leading-none font-extrabold text-ink sm:text-7xl">
        {t("courses.title")}
        <span className="text-emerald-600">.</span>
      </h1>
      <p className="mt-3 text-lg text-slate-700 sm:text-xl">
        {t("courses.count", { count: num(courses.length) })} {allFree && t("courses.allFree")}
      </p>
      {courses.length > 0 && <p className="mt-1 text-slate-700">{t("courses.pathIntro")}</p>}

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
          {/* Section chips (scroll sideways on small phones) */}
          <div className="-mx-4 mt-6 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
            <button type="button" onClick={() => setFilter("all")} className={`${chipClass(picked === "all")} min-h-11 shrink-0 text-base`}>
              {t("courses.filter.all", { count: num(courses.length) })}
            </button>
            {sections.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilter(s.id)}
                className={`${chipClass(picked === s.id)} min-h-11 shrink-0 text-base`}
              >
                {s.step && `${num(s.step)}. `}
                <SectionTitle section={s} /> · {num(s.list.length)}
              </button>
            ))}
          </div>

          {/* The path: each step has a numbered circle on a line down the left */}
          <ol className="mt-6">
            {shown.map((section, i) => (
              <CourseSection key={section.id} section={section} last={i === shown.length - 1} />
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

// A step's title from the path, or "More courses" for courses on no step
function SectionTitle({ section }) {
  const { t, localized } = useLocale();
  return section.id === "other" ? t("courses.filter.other") : localized(section, "title");
}

// One step of the path: its number on the track line, a heading, a short
// line about it, how many courses are finished, and its course cards
function CourseSection({ section, last }) {
  const { t, num, localized } = useLocale();
  const finished = section.done === section.list.length;
  return (
    <li className="relative flex gap-3 pb-12 sm:gap-6">
      {/* The track: a circle with the step number (a tick when finished) and
          a line down to the next step */}
      <div className="flex w-10 shrink-0 flex-col items-center sm:w-14">
        <span
          className={`flex size-10 items-center justify-center rounded-full border-2 border-ink text-lg font-extrabold sm:size-14 sm:text-2xl ${
            finished ? "bg-emerald-600 text-white" : section.current ? "bg-lime text-ink" : "bg-white text-ink"
          }`}
        >
          {finished ? "✓" : section.step ? num(section.step) : "+"}
        </span>
        {!last && <span className="mt-2 w-1 flex-1 rounded-full bg-ink/15" />}
      </div>

      <section className="min-w-0 flex-1">
        <div className="mb-5">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold tracking-wide uppercase">
            <span className="text-emerald-700">
              {section.step ? t("courses.step", { n: num(section.step) }) : t("courses.extra")}
            </span>
            {section.level && <span className="text-slate-500">· {t(`level.${section.level}`)}</span>}
            {section.current && (
              <span className="rounded-full bg-lime px-3 py-0.5 text-ink normal-case">{t("courses.here")}</span>
            )}
          </div>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            <SectionTitle section={section} />
          </h2>
          <p className="mt-1 text-slate-700">
            {section.id === "other" ? t("courses.about.other") : localized(section, "about")}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            {t("courses.stepDone", { done: num(section.done), total: num(section.list.length) })}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {section.list.map((course, n) => (
            // Cards in a step take turns through its colours
            <CourseCard
              key={course.id}
              course={course}
              level={section.level ?? course.level}
              look={section.looks[n % section.looks.length]}
            />
          ))}
        </div>
      </section>
    </li>
  );
}

// A big colourful course card with the learner's progress
function CourseCard({ course, level, look }) {
  const { lessonProgress } = useProgress();
  const { t, num, localized } = useLocale();
  const done = completedCount(course, lessonProgress);
  const total = course.lessons.length;
  return (
    <Link
      to={`/courses/${course.id}`}
      className={`flex min-h-64 flex-col gap-3 rounded-3xl p-6 transition hover:-translate-y-1 ${look}`}
    >
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-bold tracking-wide uppercase">{t(`level.${level}`)}</span>
        <span className="font-semibold">{t("courses.lessonCount", { count: num(total) })}</span>
      </div>
      <h3 className="font-display text-3xl leading-tight font-extrabold">{localized(course, "title")}</h3>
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
}
