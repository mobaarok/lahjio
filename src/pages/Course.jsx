import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { completedCount, lessonStates, nextLesson } from "../lib/courses";
import { buttonClass } from "../lib/styles";

// Small outlined fact pill under the header, e.g. "7 lessons"
function FactPill({ children, className = "border-2 border-ink" }) {
  return <span className={`rounded-full px-4 py-2 text-sm font-semibold text-ink ${className}`}>{children}</span>;
}

// One course in the Bold design: a full-width indigo header with a dark
// progress card, then the lessons as big rows (done, current or locked)
export default function Course() {
  const { courseId } = useParams();
  const { content, loading, error } = useContent();
  const { user } = useAuth();
  const { lessonProgress } = useProgress();
  const { t, num, localized } = useLocale();

  if (loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const course = content.courses.find((c) => c.id === courseId);
  if (!course) {
    return (
      <EmptyState title={t("course.notFound")}>
        <Link to="/courses" className="font-semibold text-emerald-700">{t("course.allCourses")}</Link>
      </EmptyState>
    );
  }

  const states = lessonStates(course, lessonProgress);
  const done = completedCount(course, lessonProgress);
  const total = course.lessons.length;
  const next = nextLesson(course, lessonProgress);
  const itemCount = new Set(course.lessons.flatMap((l) => l.item_ids ?? [])).size;
  const topicName = Object.fromEntries(content.categories.map((c) => [c.id, localized(c, "name")]));

  return (
    <div>
      {/* Full-width indigo header. -mt-6 removes the page frame's top gap. */}
      <section className="full-bleed -mt-6 bg-emerald-600 px-4 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 py-10 sm:py-12">
          <div className="min-w-0 flex-[1_1_28rem]">
            <Link to="/courses" className="inline-flex min-h-11 items-center gap-1 font-semibold text-lime hover:underline">
              <Icon name="left" className="size-4 rtl:rotate-180" /> {t("course.allCourses")}
            </Link>
            <h1 className="mt-3 text-4xl leading-[1.02] font-extrabold sm:text-6xl">{localized(course, "title")}</h1>
            <p className="mt-4 max-w-2xl text-lg text-emerald-50">{localized(course, "description")}</p>
          </div>

          {/* Dark progress card with the "continue" button */}
          {total > 0 && (
            <div className="w-full rounded-3xl bg-ink p-6 sm:w-80">
              <div className="flex justify-between font-bold">
                <span>{t("course.yourProgress")}</span>
                <span className="text-lime">
                  {num(done)}/{num(total)}
                </span>
              </div>
              <div className="mt-3 mb-4 h-4 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-lime" style={{ width: `${(done / total) * 100}%` }} />
              </div>
              {user && next ? (
                <Link
                  to={`/courses/${course.id}/lessons/${next.id}`}
                  className="block rounded-full bg-lime px-5 py-3.5 text-center font-bold text-ink hover:bg-lime-soft"
                >
                  {t("course.continue", { title: localized(next, "title") })}
                </Link>
              ) : !user ? (
                <Link to="/signup" className="block rounded-full bg-lime px-5 py-3.5 text-center font-bold text-ink hover:bg-lime-soft">
                  {t("course.signupLink")}
                </Link>
              ) : (
                <p className="text-center font-bold text-lime">{t("course.allDone")}</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Facts about the course */}
      <div className="mt-8 flex flex-wrap gap-2">
        <FactPill>{t("courses.lessonCount", { count: num(total) })}</FactPill>
        <FactPill>{t("course.itemCount", { count: num(itemCount) })}</FactPill>
        <FactPill>{t(`level.${course.level}`)}</FactPill>
        {course.is_free && <FactPill className="border-2 border-ink bg-lime">{t("course.free")}</FactPill>}
      </div>

      {!user && (
        <div className="mt-6">
          <Alert tone="info">
            {t("course.signupHint")}{" "}
            <Link to="/signup" className="font-semibold underline">{t("course.signupLink")}</Link>
          </Alert>
        </div>
      )}

      {/* The lessons: the next one is dark, done ones are white with a lime tick, locked ones are grey */}
      <ol className="mt-6 space-y-3">
        {states.map(({ lesson, completed, unlocked }, index) => {
          const current = unlocked && !completed;
          const topic = topicName[lesson.category_id];
          const row = current
            ? "bg-ink text-white"
            : completed
              ? "border-2 border-ink bg-white text-ink"
              : "bg-slate-100 text-slate-500";
          const badge = completed
            ? "border-2 border-ink bg-lime text-ink"
            : current
              ? "bg-emerald-600 text-white"
              : "bg-slate-200 text-slate-500";
          const pill = current
            ? "bg-lime text-ink"
            : completed
              ? "border-2 border-ink"
              : "border-2 border-dashed border-slate-400";

          const body = (
            <>
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-full font-display text-lg font-extrabold ${badge}`}>
                {completed ? <Icon name="check" /> : unlocked ? num(index + 1) : <Icon name="lock" className="size-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl leading-tight font-extrabold sm:text-2xl">
                  {localized(lesson, "title")}
                </span>
                <span className="mt-1 block text-sm opacity-80">
                  {t("course.itemCount", { count: num(lesson.item_ids?.length ?? 0) })}
                  {topic ? ` · ${topic}` : ""}
                </span>
              </span>
              <span className={`hidden shrink-0 rounded-full px-5 py-2.5 text-sm font-bold sm:inline-block ${pill}`}>
                {completed
                  ? t("course.best", { score: num(lessonProgress[lesson.id]?.best_score ?? 0) })
                  : current
                    ? t("course.start")
                    : t("course.lockedShort")}
              </span>
            </>
          );

          return (
            <li key={lesson.id}>
              {unlocked ? (
                <Link
                  to={`/courses/${course.id}/lessons/${lesson.id}`}
                  className={`flex items-center gap-4 rounded-3xl p-4 transition hover:-translate-y-0.5 sm:p-5 ${row}`}
                >
                  {body}
                </Link>
              ) : (
                <div className={`flex items-center gap-4 rounded-3xl p-4 sm:p-5 ${row}`} aria-label={t("course.locked")}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {total === 0 && <p className="mt-6 text-center text-slate-500">{t("course.noLessons")}</p>}

      {!user && total > 0 && (
        <Link to="/signup" className={buttonClass("primary", "lg", "mt-6 w-full")}>
          {t("landing.ctaStart")}
        </Link>
      )}
    </div>
  );
}
