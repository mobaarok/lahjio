import { useLocale } from "../../hooks/useLocale";
import { FAST_TRACK } from "../../lib/english/levels";
import { BackLink, FinalExamCard } from "./EnglishLevel";

// The Fast track, "Speak in 30 days" (#/english/fast-track): three blocks of
// ten daily lessons, then a final exam. Phase 1: the days say "coming soon".
export default function EnglishFastTrack() {
  const { t, num, localized } = useLocale();

  return (
    <div className="space-y-6">
      <BackLink />

      <section className="rounded-[32px] bg-emerald-600 p-6 text-white sm:p-10">
        <p className="text-sm font-bold text-lime">{t("nav.fastTrack")}</p>
        <h1 className="mt-1 text-3xl leading-tight font-extrabold sm:text-5xl">{t("english.fastTitle")}</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-emerald-100 sm:text-lg">
          {t("english.fastIntro", { days: num(FAST_TRACK.days) })}
        </p>
      </section>

      <ol className="space-y-3">
        {FAST_TRACK.blocks.map((block) => (
          <li key={block.from} className="rounded-[22px] border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-lg bg-lilac px-2.5 py-1 text-sm font-extrabold text-emerald-700">
                {t("english.fastDays", { from: num(block.from), to: num(block.to) })}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                {t("english.soonBadge")}
              </span>
            </div>
            <h2 className="mt-3 font-display text-xl font-extrabold text-ink">{localized(block, "title")}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{localized(block, "about")}</p>
          </li>
        ))}
      </ol>

      <FinalExamCard questions={FAST_TRACK.exam} />
    </div>
  );
}
