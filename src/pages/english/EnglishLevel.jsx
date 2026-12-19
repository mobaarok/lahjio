import { Link, Navigate, useParams } from "react-router-dom";
import Icon from "../../components/Icon";
import { useEnglish } from "../../hooks/useEnglish";
import { useLocale } from "../../hooks/useLocale";
import { completedCount } from "../../lib/courses";
import { courseForUnit } from "../../lib/english/content";
import { findLevel } from "../../lib/english/levels";

// One level of Spoken English (#/english/levels/a1): its units in order and
// the final exam at the end. A unit with a published course opens it and
// shows the lessons done; the others say "coming soon".
export default function EnglishLevel() {
  const { levelId } = useParams();
  const { t, num, localized } = useLocale();
  const { content, lessonProgress } = useEnglish();
  const level = findLevel(levelId);

  // An unknown level (an old or mistyped link) goes back to the level list
  if (!level) return <Navigate to="/english" replace />;

  return (
    <div className="space-y-6">
      <BackLink />

      <section className="rounded-[32px] bg-ink p-6 text-white sm:p-10">
        <p className="font-display text-sm font-extrabold text-lime">{level.cefr}</p>
        <h1 className="mt-1 text-3xl leading-tight font-extrabold sm:text-5xl">{localized(level, "name")}</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-on-midnight sm:text-lg">{localized(level, "goal")}</p>
      </section>

      <ol className="space-y-3">
        {level.units.map((unit, i) => {
          // While content loads (or fails), every unit shows as coming soon
          const course = content ? courseForUnit(content.courses, level.id, i + 1) : null;
          const done = course ? completedCount(course, lessonProgress) : 0;
          const inner = (
            <>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lilac font-display text-lg font-extrabold text-emerald-700">
                {num(i + 1)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-slate-500">{t("english.unit", { n: num(i + 1) })}</span>
                <span className="block font-display text-lg font-extrabold text-ink">{course ? localized(course, "title") : localized(unit, "title")}</span>
              </span>
              {course ? (
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-slate-500">
                  {t("courses.lessonsDone", { done: num(done), total: num(course.lessons.length) })}
                  <Icon name="right" className="size-4 rtl:rotate-180" />
                </span>
              ) : (
                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                  {t("english.soonBadge")}
                </span>
              )}
            </>
          );
          const rowClass = "flex items-center gap-4 rounded-[22px] border border-slate-200 bg-white px-5 py-4";
          return (
            <li key={unit.id}>
              {course ? (
                <Link to={`/english/courses/${course.id}`} className={`${rowClass} transition hover:border-ink`}>
                  {inner}
                </Link>
              ) : (
                <div className={rowClass}>{inner}</div>
              )}
            </li>
          );
        })}
      </ol>

      <FinalExamCard questions={level.exam} to={`/english/exams/${level.id}`} />
    </div>
  );
}

// "All levels": back to the Spoken English home
export function BackLink() {
  const { t } = useLocale();
  return (
    <Link to="/english" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-emerald-700">
      <Icon name="left" className="size-4 rtl:rotate-180" />
      {t("english.backToLevels")}
    </Link>
  );
}

// The final exam at the end of a level or of the Fast track; to: its page
export function FinalExamCard({ questions, to }) {
  const { t, num } = useLocale();
  return (
    <Link to={to} className="flex items-start gap-4 rounded-[22px] border-2 border-dashed border-slate-300 bg-white px-5 py-4 transition hover:border-ink">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lime text-ink">
        <Icon name="quiz" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-extrabold text-ink">{t("english.finalExam")}</span>
        <span className="mt-0.5 block text-sm leading-relaxed text-slate-600">
          {t("english.finalExamText", { count: num(questions), pass: num(70) })}
        </span>
      </span>
      <Icon name="right" className="mt-3 size-5 shrink-0 text-slate-500 rtl:rotate-180" />
    </Link>
  );
}
