import { Link } from "react-router-dom";
import CourseSwitch from "../../components/CourseSwitch";
import Icon from "../../components/Icon";
import { useLocale } from "../../hooks/useLocale";
import { FAST_TRACK, LEVELS } from "../../lib/english/levels";
import { buttonClass } from "../../lib/styles";

// Home of Lahjio Spoken English (#/english): a midnight header, the Fast
// track, and the six levels from Starter to C1. Phase 1: the lessons aren't
// written yet, so every level says "coming soon" (docs/spoken-english/).
export default function EnglishHome() {
  const { t, num } = useLocale();

  return (
    <div className="space-y-7">
      {/* Phones: the course switch sits on the page (the top bar has no room) */}
      <CourseSwitch className="lg:hidden" />

      {/* ---------- Midnight header ---------- */}
      <section className="rounded-[32px] bg-ink p-6 text-white sm:p-10">
        <p className="text-sm font-bold text-lime">{t("english.title")}</p>
        <h1 className="mt-2 text-3xl leading-tight font-extrabold sm:text-5xl">{t("english.heroTitle")}</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-on-midnight sm:text-lg">{t("english.intro")}</p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-xl bg-midnight-card px-4 py-2.5 text-sm font-semibold text-on-midnight">
          <Icon name="bulb" className="size-4 shrink-0 text-lime" />
          {t("english.soonNote")}
        </p>
      </section>

      {/* ---------- Fast track ---------- */}
      <section className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-emerald-600 p-6 text-white sm:p-8">
        <div className="min-w-0 flex-[1_1_22rem]">
          <p className="text-sm font-bold text-lime">{t("nav.fastTrack")}</p>
          <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">{t("english.fastTitle")}</h2>
          <p className="mt-2 max-w-xl text-emerald-100">{t("english.fastText", { days: num(FAST_TRACK.days) })}</p>
        </div>
        <Link to="/english/fast-track" className={buttonClass("go", "lg", "w-full sm:w-auto")}>
          {t("english.fastOpen", { days: num(FAST_TRACK.days) })}
          <Icon name="right" className="size-5 rtl:rotate-180" />
        </Link>
      </section>

      {/* ---------- Levels ---------- */}
      <section>
        <h2 className="text-2xl font-extrabold text-ink sm:text-[28px]">{t("english.levelsTitle")}</h2>
        <p className="mt-1 text-slate-600">{t("english.levelsIntro")}</p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {LEVELS.map((level) => (
            <li key={level.id}>
              <LevelCard level={level} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

// One level: CEFR code, name, what the learner will be able to do, unit count
function LevelCard({ level }) {
  const { t, num, localized } = useLocale();

  return (
    <Link
      to={`/english/levels/${level.id}`}
      className="flex h-full flex-col gap-2 rounded-[22px] border border-slate-200 bg-white p-5 transition hover:border-ink"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="rounded-lg bg-lilac px-2.5 py-1 font-display text-sm font-extrabold text-emerald-700">
          {level.cefr}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
          {t("english.soonBadge")}
        </span>
      </span>
      <span className="font-display text-xl font-extrabold text-ink">{localized(level, "name")}</span>
      <span className="text-sm leading-relaxed text-slate-600">{localized(level, "goal")}</span>
      <span className="mt-auto flex items-center justify-between pt-2 text-sm font-semibold text-slate-500">
        {t("english.unitCount", { count: num(level.units.length) })}
        <Icon name="right" className="size-4 rtl:rotate-180" />
      </span>
    </Link>
  );
}
