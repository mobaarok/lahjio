import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { completedCount, coursesForLocale } from "../lib/courses";
import { pathSteps } from "../lib/path";
import { SHOW_WORDS_PAGE } from "../lib/features";
import { buttonClass, chipClass } from "../lib/styles";

// The Courses page, built like the "Courses (learning path)" artboard of the
// v3 design: a midnight header with the learner's place on the path, a search
// box and three views (the path, all courses, job packs), then the path:
// - finished steps are open, with a lime tick
// - the current step is a big indigo panel with a "continue" button
// - later steps are folded into one row; tapping one shows only that step
// Any course can still be opened at any time.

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
  steps.forEach((step) => {
    const list = step.course_ids.map((id) => byId[id]).filter((c) => c && !placed.has(c.id));
    list.forEach((c) => placed.add(c.id));
    if (list.length > 0) sections.push({ ...step, list });
  });
  const others = courses.filter((c) => !placed.has(c.id));
  if (others.length > 0) sections.push({ id: "other", level: null, list: others });

  let number = 0;
  let currentFound = false;
  return sections.map((section) => {
    const done = section.list.filter((c) => isFinished(c, lessonProgress)).length;
    const isStep = section.id !== "other";
    const finished = done === section.list.length;
    const current = isStep && !currentFound && !finished;
    if (current) currentFound = true;
    return { ...section, done, finished, step: isStep ? ++number : null, current };
  });
}

export default function Courses() {
  const { content, loading, error } = useContent();
  const { lessonProgress } = useProgress();
  const { t, num, locale, localized } = useLocale();
  // A link can open one step straight away, e.g. /courses?filter=jobs from the home page.
  // "all" is the whole path, "list" every course in one grid, or a step's id.
  const [searchParams] = useSearchParams();
  const [view, setView] = useState(() => searchParams.get("filter") ?? "all");
  const [query, setQuery] = useState("");

  if (loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const courses = coursesForLocale(content.courses, locale);
  const sections = buildPath(pathSteps(content.path, content.courses), courses, lessonProgress);
  const steps = sections.filter((s) => s.step);
  const currentStep = steps.find((s) => s.current);
  const jobs = sections.find((s) => s.id === "jobs");
  const lessonsDone = courses.reduce((sum, c) => sum + completedCount(c, lessonProgress), 0);

  // An unknown view (e.g. a step that was removed) shows the whole path
  const picked = view === "list" || sections.some((s) => s.id === view) ? view : "all";

  // Search: courses whose title or description contains the words typed
  const search = query.trim().toLowerCase();
  const found = search
    ? courses.filter((c) =>
        `${localized(c, "title")} ${localized(c, "description")}`.toLowerCase().includes(search),
      )
    : [];

  if (courses.length === 0) {
    return (
      <EmptyState title={t("courses.soonTitle")}>
        {t("courses.soonText")}{" "}
        {SHOW_WORDS_PAGE && (
          <>
            <Link to="/words" className="font-semibold text-emerald-700">{t("nav.words")}</Link> ·{" "}
          </>
        )}
        <Link to="/practice" className="font-semibold text-emerald-700">{t("nav.practice")}</Link>
      </EmptyState>
    );
  }

  // Opens one step on its own and goes back to the top of the page
  function showStep(id) {
    setView(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-7">
      {/* ---------- Midnight header: the path, and where the learner is ---------- */}
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-[32px] bg-ink p-6 text-white sm:p-10">
        <div className="min-w-0 flex-[1_1_26rem]">
          <p className="text-sm font-bold text-lime">{t("courses.pathLabel")}</p>
          <h1 className="mt-2 text-3xl leading-tight font-extrabold sm:text-5xl">{t("courses.heroTitle")}</h1>
          <p className="mt-3 max-w-xl leading-relaxed text-on-midnight sm:text-lg">{t("courses.pathIntro")}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {currentStep && (
            <HeaderStat
              value={`${num(currentStep.step)}/${num(steps.length)}`}
              label={t("courses.stepNow")}
              lime
            />
          )}
          <HeaderStat value={num(lessonsDone)} label={t("courses.lessonsFinished")} />
        </div>
      </section>

      {/* ---------- Search and views ---------- */}
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="flex min-h-13 flex-[1_1_18rem] items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-600/30">
          <Icon name="search" className="size-5 shrink-0 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("courses.search")}
            aria-label={t("courses.search")}
            className="min-w-0 flex-1 bg-transparent py-3 outline-none placeholder:text-slate-500"
          />
        </label>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ViewButton active={!search && picked === "all"} onClick={() => setView("all")}>
            {t("courses.view.path")}
          </ViewButton>
          <ViewButton active={!search && picked === "list"} onClick={() => setView("list")}>
            {t("courses.view.all", { count: num(courses.length) })}
          </ViewButton>
          {jobs && (
            <ViewButton active={!search && picked === "jobs"} onClick={() => setView("jobs")}>
              {t("courses.view.jobs", { count: num(jobs.list.length) })}
            </ViewButton>
          )}
        </div>
      </div>

      {/* ---------- What the view shows ---------- */}
      {search ? (
        found.length > 0 ? (
          <CourseGrid courses={found} />
        ) : (
          <p className="py-10 text-center text-slate-500">{t("courses.noResults", { query: query.trim() })}</p>
        )
      ) : picked === "list" ? (
        <CourseGrid courses={courses} />
      ) : (
        <ol>
          {sections
            .filter((s) => picked === "all" || s.id === picked)
            .map((section, i, shown) => (
              <PathStep
                key={section.id}
                section={section}
                // A step shown on its own is always open
                look={picked !== "all" ? "open" : section.current ? "current" : section.finished ? "done" : "folded"}
                last={i === shown.length - 1}
                onOpen={() => showStep(section.id)}
              />
            ))}
        </ol>
      )}
    </div>
  );
}

// A number with a label on a dark tile in the header
function HeaderStat({ value, label, lime = false }) {
  return (
    <div className="min-w-36 rounded-[22px] bg-midnight-card px-6 py-5">
      <p className={`font-display text-3xl font-extrabold ${lime ? "text-lime" : ""}`}>{value}</p>
      <p className="text-sm text-on-midnight">{label}</p>
    </div>
  );
}

function ViewButton({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={`${chipClass(active)} min-h-13 rounded-2xl text-[15px]`}>
      {children}
    </button>
  );
}

// A step's title from the path, or "More courses" for courses on no step
function stepTitle(section, t, num, localized) {
  if (section.id === "other") return t("courses.filter.other");
  return `${t("courses.step", { n: num(section.step) })} · ${localized(section, "title")}`;
}

// One step of the path: a marker on the track line on the left, and the step
// on the right. look: "done", "current", "folded" (one row) or "open".
function PathStep({ section, look, last, onOpen }) {
  const { t, num, localized } = useLocale();
  const { lessonProgress } = useProgress();
  const title = stepTitle(section, t, num, localized);
  const about = section.id === "other" ? t("courses.about.other") : localized(section, "about");

  // The marker: lime tick when finished, indigo with a ring when current, white otherwise
  const marker = section.finished
    ? "bg-lime text-ink"
    : section.current
      ? "bg-emerald-600 text-white ring-6 ring-emerald-100"
      : "border-2 border-slate-200 bg-white text-slate-500";
  const line = section.finished ? "bg-lime" : section.current ? "bg-emerald-100" : "bg-slate-200";

  // The course to continue in the current step: one already started, else the first unfinished
  const toContinue =
    section.list.find((c) => !isFinished(c, lessonProgress) && completedCount(c, lessonProgress) > 0) ??
    section.list.find((c) => !isFinished(c, lessonProgress));

  return (
    <li className="flex gap-3 sm:gap-6">
      <div className="flex shrink-0 flex-col items-center">
        <span className={`flex size-11 items-center justify-center rounded-2xl font-display text-xl font-extrabold sm:size-13 sm:rounded-[18px] ${marker}`}>
          {section.finished ? <Icon name="check" className="size-5" /> : section.step ? num(section.step) : "+"}
        </span>
        {!last && <span className={`min-h-5 w-[3px] flex-1 ${line}`} />}
      </div>

      <div className="min-w-0 flex-1 pb-7">
        {look === "folded" && (
          // One row for a later step: tapping it shows that step on its own
          <button
            type="button"
            onClick={onOpen}
            className="flex w-full items-center justify-between gap-4 rounded-[22px] border border-slate-200 bg-white px-5 py-4 text-start transition hover:border-ink sm:px-6 sm:py-5"
          >
            <span className="min-w-0">
              <span className="block font-display text-xl font-extrabold text-ink sm:text-[22px]">{title}</span>
              <span className="mt-0.5 line-clamp-2 block text-sm text-slate-500">{about}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1 text-sm text-slate-500">
              {section.level === "intermediate" && (
                <span className="rounded-full bg-coral-soft px-2.5 py-1 text-[13px] font-bold text-coral-ink">
                  {t("level.intermediate")}
                </span>
              )}
              <span className="flex items-center gap-1 whitespace-nowrap">
                {t("courses.courseCount", { count: num(section.list.length) })}
                <Icon name="right" className="size-4 rtl:rotate-180" />
              </span>
            </span>
          </button>
        )}

        {look === "current" && (
          // The big indigo panel of the step the learner is on
          <div className="rounded-[28px] bg-emerald-600 p-5 text-white sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-extrabold sm:text-[28px]">{title}</h2>
              <span className="rounded-full bg-lime px-3 py-1.5 text-[13px] font-bold text-ink">{t("courses.here")}</span>
            </div>
            <p className="mt-2 text-emerald-100">{about}</p>
            <div className="mt-5">
              <CourseGrid courses={section.list} onIndigo />
            </div>
            {toContinue && (
              <Link to={`/courses/${toContinue.id}`} className={buttonClass("go", "lg", "mt-5 w-full sm:w-auto")}>
                {t("course.continue", { title: localized(toContinue, "title") })}
                <Icon name="right" className="size-5 rtl:rotate-180" />
              </Link>
            )}
          </div>
        )}

        {(look === "done" || look === "open") && (
          <>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="text-2xl font-extrabold text-ink sm:text-[26px]">{title}</h2>
              {section.finished && (
                <span className="rounded-full bg-lime-soft px-2.5 py-1 text-sm font-bold text-zest-ink">{t("courses.finished")}</span>
              )}
              {look === "open" && section.current && (
                <span className="rounded-full bg-lime px-2.5 py-1 text-sm font-bold text-ink">{t("courses.here")}</span>
              )}
            </div>
            {look === "open" && <p className="mt-1 text-slate-500">{about}</p>}
            <div className="mt-3.5">
              <CourseGrid courses={section.list} />
            </div>
          </>
        )}
      </div>
    </li>
  );
}

// Course cards in a grid. onIndigo: on the current step's indigo panel,
// courses not started yet are darker indigo cards.
function CourseGrid({ courses, onIndigo = false }) {
  return (
    <ul className={`grid gap-3 sm:grid-cols-2 ${onIndigo ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {courses.map((course) => (
        <li key={course.id}>
          <CourseCard course={course} onIndigo={onIndigo} />
        </li>
      ))}
    </ul>
  );
}

// One course: its title, a progress bar and how many lessons are done
function CourseCard({ course, onIndigo }) {
  const { lessonProgress } = useProgress();
  const { t, num, localized } = useLocale();
  const done = completedCount(course, lessonProgress);
  const total = course.lessons.length;
  const finished = total > 0 && done === total;
  const dark = onIndigo && done === 0;

  return (
    <Link
      to={`/courses/${course.id}`}
      className={`flex h-full min-h-28 flex-col gap-2.5 rounded-[20px] p-4 transition sm:p-[18px] ${
        dark
          ? "bg-emerald-700 text-white hover:bg-emerald-800"
          : `bg-white text-slate-800 hover:ring-2 hover:ring-emerald-600 ${onIndigo ? "" : "border border-slate-200"}`
      }`}
    >
      <span className="font-bold">{localized(course, "title")}</span>
      <span className={`mt-auto block h-1.5 overflow-hidden rounded-full ${dark ? "bg-emerald-600" : "bg-lilac"}`}>
        <span
          className={`block h-full rounded-full ${finished ? "bg-lime" : "bg-emerald-600"}`}
          style={{ width: total > 0 ? `${(done / total) * 100}%` : 0 }}
        />
      </span>
      <span className={`text-[13px] ${dark ? "text-emerald-100" : "text-slate-500"}`}>
        {done === 0 ? t("courses.notStarted") : t("courses.lessonsDone", { done: num(done), total: num(total) })}
      </span>
    </Link>
  );
}
