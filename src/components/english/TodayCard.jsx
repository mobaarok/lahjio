import { Link } from "react-router-dom";
import Icon from "../Icon";
import { useEnglish } from "../../hooks/useEnglish";
import { useLocale } from "../../hooks/useLocale";
import { useNow } from "../../hooks/useNow";
import { liveStreak } from "../../lib/english/progress";
import { dueItems, nextLessonToday, readToday, speakItems } from "../../lib/english/today";

// "Today": the learner's plan for the day on the Spoken English home page
// (lib/english/today.js): 1. the next lesson (or Fast track day), 2. a review
// of the items that are due, 3. a few minutes of speaking. Each step ticks
// when done today. Shown to logged-in learners only.
export default function TodayCard() {
  const { content, progress, lessonProgress, stats } = useEnglish();
  const { t, num, localized } = useLocale();
  const now = useNow();
  if (!content) return null;

  const done = readToday(now);
  const next = nextLessonToday(content, lessonProgress);
  const due = dueItems(content, progress, now).length;
  const canSpeak = speakItems(content, progress).length > 0;
  const finished = Object.values(done).filter(Boolean).length;

  const steps = [
    {
      key: "lesson",
      title: next ? localized(next.lesson, "title") : t("today.allLessonsDone"),
      label: next?.fast ? t("today.fastDay") : t("today.lesson"),
      to: next ? `/english/courses/${next.course.id}/lessons/${next.lesson.id}${next.fast ? "?fast=1" : ""}` : null,
    },
    {
      key: "review",
      title: due > 0 ? t("today.dueCount", { count: num(due) }) : t("today.nothingDueShort"),
      label: t("today.review"),
      to: due > 0 ? "/english/practice/review" : null,
    },
    {
      key: "speak",
      title: canSpeak ? t("today.speakShort") : t("today.speakLater"),
      label: t("today.speak"),
      to: canSpeak ? "/english/practice/speak" : null,
    },
  ];

  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-emerald-700">{t("today.title")}</p>
          <h2 className="text-2xl font-extrabold text-ink">{t("today.heading", { done: num(finished), total: num(steps.length) })}</h2>
        </div>
        <span className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-coral-soft px-3 text-sm font-bold text-coral-ink" title={t("stats.streak")}>
          <Icon name="flame" className="size-4 text-coral" />
          {num(liveStreak(stats, now))}
        </span>
      </div>

      <ol className="mt-4 space-y-2.5">
        {steps.map((step, i) => {
          const isDone = done[step.key];
          const inner = (
            <>
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl font-display font-extrabold ${
                  isDone ? "bg-lime text-ink" : step.to ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {isDone ? <Icon name="check" className="size-5" /> : num(i + 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-slate-500">{step.label}</span>
                <span className="block truncate font-bold text-ink">{step.title}</span>
              </span>
              {step.to && <Icon name="right" className="size-5 shrink-0 text-slate-500 rtl:rotate-180" />}
            </>
          );
          const rowClass = "flex items-center gap-3 rounded-[18px] border border-slate-200 px-4 py-3";
          return (
            <li key={step.key}>
              {step.to ? (
                <Link to={step.to} className={`${rowClass} transition hover:border-ink`}>
                  {inner}
                </Link>
              ) : (
                <div className={rowClass}>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-slate-500">{t("today.hint")}</p>
    </section>
  );
}
