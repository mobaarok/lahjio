import { useLocale } from "../hooks/useLocale";
import { cardClass } from "../lib/styles";

// End-of-session summary for quizzes, practice and lessons (Bold design:
// a big display title, a lime score card and a dark XP card)
export default function ResultScreen({ title, score, total, xp, children }) {
  const { t, num } = useLocale();
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  const message = percent === 100 ? t("result.perfect") : percent >= 70 ? t("result.great") : t("result.keepGoing");
  const emoji = percent === 100 ? "🏆" : percent >= 70 ? "🎉" : "💪";

  return (
    <div className={`${cardClass} mx-auto max-w-md p-8 text-center`}>
      <p className="animate-bounce text-6xl" aria-hidden="true">{emoji}</p>
      <h2 className="mt-4 text-3xl font-extrabold text-ink">{title}</h2>
      <p className="mt-1 text-slate-700">{message}</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-lime p-4 text-ink">
          <p className="font-display text-4xl font-extrabold">
            {num(score)}/{num(total)}
          </p>
          <p className="text-sm font-semibold">{t("result.correct")}</p>
        </div>
        <div className="rounded-3xl bg-ink p-4 text-white">
          <p className="font-display text-4xl font-extrabold text-lime">+{num(xp)}</p>
          <p className="text-sm font-semibold">{t("result.xp")}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2">{children}</div>
    </div>
  );
}
