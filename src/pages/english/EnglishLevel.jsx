import { Link, Navigate, useParams } from "react-router-dom";
import Icon from "../../components/Icon";
import { useLocale } from "../../hooks/useLocale";
import { findLevel } from "../../lib/english/levels";

// One level of Spoken English (#/english/levels/a1): its units in order and
// the final exam at the end. Phase 1: units show "lessons coming soon".
export default function EnglishLevel() {
  const { levelId } = useParams();
  const { t, num, localized } = useLocale();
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
        {level.units.map((unit, i) => (
          <li
            key={unit.id}
            className="flex items-center gap-4 rounded-[22px] border border-slate-200 bg-white px-5 py-4"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lilac font-display text-lg font-extrabold text-emerald-700">
              {num(i + 1)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-slate-500">{t("english.unit", { n: num(i + 1) })}</span>
              <span className="block font-display text-lg font-extrabold text-ink">{localized(unit, "title")}</span>
            </span>
            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
              {t("english.soonBadge")}
            </span>
          </li>
        ))}
      </ol>

      <FinalExamCard questions={level.exam} />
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

// The final exam at the end of a level or of the Fast track
export function FinalExamCard({ questions }) {
  const { t, num } = useLocale();
  return (
    <div className="flex items-start gap-4 rounded-[22px] border-2 border-dashed border-slate-300 bg-white px-5 py-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lime text-ink">
        <Icon name="quiz" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-extrabold text-ink">{t("english.finalExam")}</span>
        <span className="mt-0.5 block text-sm leading-relaxed text-slate-600">
          {t("english.finalExamText", { count: num(questions), pass: num(70) })}
        </span>
      </span>
    </div>
  );
}
