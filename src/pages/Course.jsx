import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { completedCount, lessonStates, nextLesson } from "../lib/courses";
import { buttonClass } from "../lib/styles";

// A small fact chip in the header, e.g. "7 lessons"
function FactChip({ children, lime = false }) {
  return (
    <span className={`rounded-full px-3 py-1.5 text-[13px] font-bold ${lime ? "bg-lime text-ink" : "bg-midnight-card text-on-midnight"}`}>
      {children}
    </span>
  );
}

// One course, built like the "Course detail" artboard of the v3 design:
// a midnight header with the course, its facts and the learner's progress,
// then the lessons as rows: done (lime tick), the next one (indigo, with a
// lime button) and locked ones (dashed outline, with a lock)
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
  // Only the first locked lesson says how to open it
  const firstLocked = states.findIndex((s) => !s.unlocked);

  return (
    <div className="mx-auto max-w-3xl">
      {/* ---------- Midnight header. On phones it touches the top bar. ---------- */}
      <section className="-mx-4 -mt-6 flex flex-col gap-3 rounded-b-[30px] bg-ink px-5 pt-5 pb-6 text-white sm:mx-0 sm:mt-0 sm:rounded-[32px] sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/courses"
            aria-label={t("course.allCourses")}
            title={t("course.allCourses")}
            className="flex size-11 items-center justify-center rounded-2xl bg-midnight-card transition hover:bg-midnight-line"
          >
            <Icon name="left" className="size-5 rtl:rotate-180" />
          </Link>
          <div className="flex flex-wrap justify-end gap-1.5">
            {course.is_free && <FactChip lime>{t("course.free")}</FactChip>}
            <FactChip>{t(`level.${course.level}`)}</FactChip>
          </div>
        </div>

        <h1 className="mt-1 text-3xl leading-tight font-extrabold sm:text-5xl">{localized(course, "title")}</h1>
        <p className="leading-relaxed text-on-midnight">{localized(course, "description")}</p>
        <p className="text-sm text-on-midnight-faint">
          {t("courses.lessonCount", { count: num(total) })} · {t("course.itemCount", { count: num(itemCount) })}
        </p>

        {total > 0 && (
          <div className="flex items-center gap-2.5" aria-label={t("course.yourProgress")}>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-midnight-line">
              <div className="h-full rounded-full bg-lime" style={{ width: `${(done / total) * 100}%` }} />
            </div>
            <span className="text-[13px] font-bold">
              {num(done)}/{num(total)}
            </span>
          </div>
        )}
        {user && total > 0 && !next && <p className="font-bold text-lime">{t("course.allDone")}</p>}
      </section>

      {!user && (
        <div className="mt-5">
          <Alert tone="info">
            {t("course.signupHint")}{" "}
            <Link to="/signup" className="font-semibold underline">{t("course.signupLink")}</Link>
          </Alert>
        </div>
      )}

      {/* ---------- The lessons ---------- */}
      <ol className="mt-4 space-y-2.5">
        {states.map(({ lesson, completed, unlocked }, index) => {
          const link = `/courses/${course.id}/lessons/${lesson.id}`;
          const topic = topicName[lesson.category_id];
          const details = [
            t("course.itemCount", { count: num(lesson.item_ids?.length ?? 0) }),
            completed ? t("course.best", { score: num(lessonProgress[lesson.id]?.best_score ?? 0) }) : topic,
          ]
            .filter(Boolean)
            .join(" · ");

          // The next lesson: an indigo block with its own lime button
          if (unlocked && !completed) {
            return (
              <li key={lesson.id}>
                <Link to={link} className="flex flex-col gap-3 rounded-[22px] bg-emerald-600 p-4 text-white transition hover:bg-emerald-700">
                  <span className="flex items-center gap-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white font-display font-extrabold text-emerald-600">
                      {num(index + 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{localized(lesson, "title")}</span>
                      <span className="block text-xs text-emerald-100">{details}</span>
                    </span>
                  </span>
                  <span className="flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-lime font-bold text-ink">
                    {t("dashboard.startLesson")}
                    <Icon name="right" className="size-4 rtl:rotate-180" />
                  </span>
                </Link>
              </li>
            );
          }

          const row = (
            <>
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl font-display font-extrabold ${
                  completed ? "bg-lime text-ink" : "bg-slate-100 text-slate-500"
                }`}
              >
                {completed ? <Icon name="check" className="size-4.5" /> : num(index + 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block font-bold ${completed ? "text-slate-800" : "text-slate-600"}`}>
                  {localized(lesson, "title")}
                </span>
                <span className="block text-xs text-slate-500">
                  {completed ? details : index === firstLocked ? t("course.unlockHint") : details}
                </span>
              </span>
              {!completed && <Icon name="lock" className="size-4.5 shrink-0 text-slate-500" />}
            </>
          );

          return (
            <li key={lesson.id}>
              {completed ? (
                <Link to={link} className="flex items-center gap-3.5 rounded-[18px] border border-slate-200 bg-white px-3.5 py-3 transition hover:border-ink">
                  {row}
                </Link>
              ) : (
                <div
                  className="flex items-center gap-3.5 rounded-[18px] border border-dashed border-slate-300 px-3.5 py-3"
                  aria-label={t("course.locked")}
                >
                  {row}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {total === 0 && <p className="mt-6 text-center text-slate-500">{t("course.noLessons")}</p>}

      {!user && total > 0 && (
        <Link to="/signup" className={buttonClass("go", "lg", "mt-6 w-full")}>
          {t("landing.ctaStart")}
        </Link>
      )}
    </div>
  );
}
