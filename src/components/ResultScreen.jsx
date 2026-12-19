import { useLocale } from "../hooks/useLocale";
import { useFocusMode } from "../hooks/useFocusMode";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { liveStreak } from "../lib/progress";

// End-of-session summary for quizzes, practice and lessons, built like the
// "Lesson results" artboard of the v3 design: an indigo top with the score
// as a lime ring and a word of praise, then a paper sheet with XP, streak and
// the number right, the answers to look at again, and the buttons (children).
//
// The praise is a real Saudi phrase from the content packs (the id says which),
// pronunciation big and Arabic small, picked by the score.
const PRAISE = {
  perfect: { id: "fs-l5-06", arabic: "ما شاء الله عليك", bn_transliteration: "মাশাআল্লাহ আলেইক", en_transliteration: "māshāʾallāh ʿalēk" },
  great: { id: "ts-l7-04", arabic: "زين سويت", bn_transliteration: "যেইন সাওয়েইত", en_transliteration: "zēn sawwēt" },
  keepGoing: { id: "wk-l1-03", arabic: "يلا", bn_transliteration: "ইয়াল্লা", en_transliteration: "yalla" },
};

// mistakes: items answered wrong (optional), shown under "Look again"
// subtitle: e.g. the lesson's title (optional)
// Spoken English passes its own words (the Arabic course uses the defaults):
//   praise: { big, small } instead of the Saudi phrase
//   streak: its own streak instead of the Arabic one
//   mistakeRow(item): { big, small, side } for each "Look again" row
export default function ResultScreen({ title, subtitle, score, total, xp, mistakes = [], praise: ownPraise, streak, mistakeRow, children }) {
  const { t, num, meaningOf, pronunciationOf } = useLocale();
  const { profile } = useProgress();
  const now = useNow();
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  const level = percent === 100 ? "perfect" : percent >= 70 ? "great" : "keepGoing";
  const praise = PRAISE[level];
  const praiseBig = ownPraise ? ownPraise.big : pronunciationOf(praise);
  // In a lesson (no top bar or tab bar) the screen fills the whole height
  const focus = useFocusMode();

  return (
    <div
      className={`full-bleed -mt-6 -mb-12 flex flex-col overflow-hidden bg-emerald-600 text-white ${
        focus ? "min-h-dvh" : "min-h-[calc(100dvh-5rem)]"
      }`}
    >
      {/* ---------- Indigo top ---------- */}
      <div className="relative px-4 pt-12 pb-8 text-center">
        {/* Decorative shapes */}
        <div aria-hidden="true" className="absolute -top-24 -right-24 size-64 rounded-full border-[44px] border-brand-ring" />
        <div aria-hidden="true" className="absolute top-40 -left-16 size-36 rotate-[18deg] rounded-[40px] bg-emerald-700" />

        <div className="relative flex flex-col items-center gap-3">
          {/* The score as a ring: a lime slice of a circle with an indigo circle on top */}
          <div
            className="flex size-38 items-center justify-center rounded-full"
            style={{ background: `conic-gradient(var(--color-lime) 0 ${percent}%, var(--color-emerald-700) ${percent}% 100%)` }}
          >
            <div className="flex size-30 flex-col items-center justify-center rounded-full bg-emerald-600">
              <span className="font-display text-4xl leading-none font-extrabold">{num(percent)}%</span>
              <span className="mt-1 text-xs text-emerald-100">
                {num(score)}/{num(total)} {t("result.correct")}
              </span>
            </div>
          </div>
          <p className="mt-2 font-display text-3xl font-extrabold text-lime">{praiseBig}</p>
          {ownPraise ? (
            ownPraise.small && <p className="-mt-1 text-xl text-emerald-100">{ownPraise.small}</p>
          ) : (
            <p lang="ar" dir="rtl" className="-mt-1 font-arabic text-xl text-emerald-100">
              {praise.arabic}
            </p>
          )}
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="text-[15px] text-emerald-100">{subtitle ?? t(`result.${level}`)}</p>
        </div>
      </div>

      {/* ---------- Paper sheet ---------- */}
      <div
        className={`relative flex-1 rounded-t-[32px] bg-paper px-4 pt-6 text-slate-800 ${
          focus ? "pb-[calc(1.5rem+env(safe-area-inset-bottom))]" : "pb-28 lg:pb-14"
        }`}
      >
        <div className="mx-auto flex max-w-md flex-col gap-3.5">
          <div className="grid grid-cols-3 gap-2.5">
            <Stat value={`+${num(xp)}`} label={t("result.xp")} className="text-emerald-600" />
            <Stat value={num(streak ?? liveStreak(profile, now))} label={t("stats.streak")} className="text-coral-ink" />
            <Stat value={`${num(score)}/${num(total)}`} label={t("result.correct")} className="text-ink" />
          </div>

          {/* Answers to look at again */}
          {mistakes.length > 0 && (
            <div className="rounded-[20px] border border-slate-200 bg-white px-4 py-3.5">
              <p className="mb-2 text-[13px] font-bold text-coral-ink">
                {t("result.lookAgain", { count: num(mistakes.length) })}
              </p>
              <ul className="divide-y divide-slate-100">
                {mistakes.map((item) =>
                  mistakeRow ? (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-2">
                      <span className="min-w-0">
                        <span className="block font-display text-lg font-extrabold text-ink">{mistakeRow(item).big}</span>
                        <span className="block text-[13px] text-slate-500">{mistakeRow(item).small}</span>
                      </span>
                    </li>
                  ) : (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-2">
                      <span className="min-w-0">
                        <span className="block font-display text-lg font-extrabold text-ink">{pronunciationOf(item)}</span>
                        <span className="block text-[13px] text-slate-500">{meaningOf(item)}</span>
                      </span>
                      <span lang="ar" dir="rtl" className="shrink-0 font-arabic text-lg text-slate-600">
                        {item.arabic}
                      </span>
                    </li>
                  )
                )}
              </ul>
            </div>
          )}

          <div className="mt-2 flex flex-col gap-2.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

// One number with a label on a small white tile
function Stat({ value, label, className }) {
  return (
    <div className="rounded-[18px] border border-slate-200 bg-white px-2 py-3.5 text-center">
      <p className={`font-display text-2xl font-extrabold ${className}`}>{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
