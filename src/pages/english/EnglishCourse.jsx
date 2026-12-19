import { Link, useParams } from "react-router-dom";
import Icon from "../../components/Icon";
import { Alert, EmptyState, Spinner } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useEnglish } from "../../hooks/useEnglish";
import { useLocale } from "../../hooks/useLocale";
import { completedCount, lessonStates } from "../../lib/courses";
import { findLevel } from "../../lib/english/levels";
import { buttonClass } from "../../lib/styles";

// One Spoken English unit (#/english/courses/se-a1-1): its lessons in order.
// Lessons open one after another, like the Arabic courses (lib/courses.js).
export default function EnglishCourse() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const { content, loading, error, lessonProgress } = useEnglish();
  const { t, num, localized } = useLocale();

  if (loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const course = content.courses.find((c) => c.id === courseId);
  if (!course) {
    return (
      <EmptyState title={t("lesson.notFound")}>
        <Link to="/english" className="font-semibold text-emerald-700">{t("english.backToLevels")}</Link>
      </EmptyState>
    );
  }

  const level = findLevel(course.level);
  const states = lessonStates(course, lessonProgress);
  const done = completedCount(course, lessonProgress);

  return (
    <div className="space-y-6">
      <Link
        to={level ? `/english/levels/${level.id}` : course.level === "fast" ? "/english/fast-track" : "/english"}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-emerald-700"
      >
        <Icon name="left" className="size-4 rtl:rotate-180" />
        {level ? `${level.cefr} · ${localized(level, "name")}` : course.level === "fast" ? t("nav.fastTrack") : t("english.backToLevels")}
      </Link>

      <section className="rounded-[32px] bg-ink p-6 text-white sm:p-10">
        <p className="text-sm font-bold text-lime">{t("english.unit", { n: num(course.unit) })}</p>
        <h1 className="mt-1 text-3xl leading-tight font-extrabold sm:text-5xl">{localized(course, "title")}</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-on-midnight sm:text-lg">{localized(course, "description")}</p>
        <p className="mt-4 text-sm font-semibold text-on-midnight">
          {t("courses.lessonsDone", { done: num(done), total: num(course.lessons.length) })}
        </p>
      </section>

      {!user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-slate-200 bg-white p-5">
          <p className="text-slate-700">{t("english.loginToLearn")}</p>
          <Link to="/signup" className={buttonClass("primary", "md")}>{t("nav.start")}</Link>
        </div>
      )}

      <ol className="space-y-3">
        {states.map(({ lesson, completed, unlocked }, i) => {
          const open = Boolean(user) && unlocked;
          const row = (
            <>
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold ${
                  completed ? "bg-lime text-ink" : open ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {completed ? <Icon name="check" className="size-5" /> : num(i + 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg font-extrabold text-ink">{localized(lesson, "title")}</span>
                <span className="block text-sm text-slate-500">
                  {t("english.itemCount", { count: num(lesson.item_ids?.length ?? 0) })}
                </span>
              </span>
              {open ? (
                <Icon name="right" className="size-5 shrink-0 text-slate-500 rtl:rotate-180" />
              ) : (
                <Icon name="lock" className="size-5 shrink-0 text-slate-400" />
              )}
            </>
          );
          const rowClass = "flex items-center gap-4 rounded-[22px] border border-slate-200 bg-white px-5 py-4";
          return (
            <li key={lesson.id}>
              {open ? (
                <Link to={`/english/courses/${course.id}/lessons/${lesson.id}`} className={`${rowClass} transition hover:border-ink`}>
                  {row}
                </Link>
              ) : (
                <div className={rowClass}>{row}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
