import { Link } from "react-router-dom";
import { Alert, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { DEFAULT_DAILY_GOAL, isDue, liveStreak, todayCount } from "../lib/progress";
import { cardClass } from "../lib/styles";

const GOAL_OPTIONS = [10, 20, 30, 50];

// Stats, daily goal, mastery levels and the words that need more work
export default function Progress() {
  const { content, loading, error } = useContent();
  const progressState = useProgress();
  const { progress, lessonProgress, profile, setDailyGoal } = progressState;
  const { t, num, meaningOf, pronunciationOf, localized } = useLocale();
  const now = useNow();

  if (loading || progressState.loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const items = content.items;
  const goal = profile?.daily_goal ?? DEFAULT_DAILY_GOAL;
  const doneToday = todayCount(profile, now);

  // Box numbers come from spaced repetition: higher means remembered longer
  const seen = items.filter((i) => progress[i.id]);
  const strong = seen.filter((i) => progress[i.id].box >= 3).length;
  const learning = seen.length - strong;
  const fresh = items.length - seen.length;
  const known = items.filter((i) => progress[i.id]?.known).length;
  const due = items.filter((i) => isDue(progress[i.id], now)).length;
  // Only lessons that still exist (old results stay saved after a content reset)
  const lessonsDone = content.courses
    .flatMap((c) => c.lessons)
    .filter((l) => lessonProgress[l.id]?.status === "completed").length;

  const hardWords = seen
    .filter((i) => progress[i.id].times_wrong > 0)
    .sort((a, b) => progress[b.id].times_wrong - progress[a.id].times_wrong)
    .slice(0, 6);

  // Word levels for the stacked "your words" bar: share of all items
  const levels = [
    { key: "progress.new", count: fresh, color: "bg-slate-200" },
    { key: "progress.learning", count: learning, color: "bg-coral" },
    { key: "progress.strong", count: strong, color: "bg-emerald-600" },
  ];
  const goalDone = Math.min(doneToday, goal);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-5xl leading-none font-extrabold text-ink sm:text-7xl">
          {t("progress.title")}
          <span className="text-emerald-600">.</span>
        </h1>
        <p className="mt-3 text-lg text-slate-700">{t("progress.subtitle")}</p>
      </div>

      {/* Four coloured stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile label={t("progress.knownWords")} value={num(known)} note={t("progress.ofTotal", { count: num(items.length) })} look="bg-emerald-600 text-white" labelColor="text-lime" />
        <StatTile
          label={t("stats.streak")}
          value={num(liveStreak(profile, now))}
          note={t("progress.bestStreak", { count: num(profile?.longest_streak ?? 0) })}
          look="bg-ink text-white"
          labelColor="text-lime"
        />
        <StatTile label={t("stats.xp")} value={num(profile?.xp ?? 0)} look="bg-lime text-ink" />
        <StatTile label={t("progress.lessonsDone")} value={num(lessonsDone)} look="bg-coral text-ink" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
        {/* Daily goal: choose how many answers a day */}
        <section className={`${cardClass} p-6`}>
          <h2 className="text-2xl font-extrabold text-ink">{t("goal.title")}</h2>
          <p className="mt-1 text-slate-600">
            {t("progress.answersToday", { done: num(goalDone), goal: num(goal) })}
            {doneToday >= goal && ` · ${t("progress.goalMet")}`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t("progress.chooseGoal")}>
            {GOAL_OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => setDailyGoal(option)}
                aria-pressed={goal === option}
                className={`min-h-12 rounded-full border-2 border-ink px-5 font-bold ${
                  goal === option ? "bg-ink text-lime" : "bg-white text-ink hover:bg-slate-100"
                }`}
              >
                {num(option)}
              </button>
            ))}
          </div>
          <div className="mt-5 h-4 overflow-hidden rounded-full border-2 border-ink bg-slate-100">
            <div className="h-full rounded-full bg-ink" style={{ width: `${(goalDone / goal) * 100}%` }} />
          </div>
        </section>

        {/* Your words: one stacked bar (new, learning, mastered) with a legend */}
        <section className={`${cardClass} p-6`}>
          <h2 className="text-2xl font-extrabold text-ink">{t("progress.wordStatus")}</h2>
          <div className="mt-4 flex h-11 overflow-hidden rounded-2xl border-2 border-ink">
            {levels.map((level) => (
              <span
                key={level.key}
                className={`block h-full ${level.color}`}
                style={{ width: items.length > 0 ? `${(level.count / items.length) * 100}%` : 0 }}
              />
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {levels.map((level) => (
              <li key={level.key} className="flex items-center gap-2">
                <span className={`size-4 rounded border border-ink ${level.color}`} />
                {t(level.key)} <strong className="text-ink">{num(level.count)}</strong>
              </li>
            ))}
          </ul>
          {due > 0 && (
            <Link
              to="/practice"
              className="mt-5 block rounded-full bg-emerald-600 px-5 py-3 text-center font-bold text-white hover:bg-emerald-700"
            >
              {t("progress.reviewDue", { count: num(due) })}
            </Link>
          )}
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        {/* By topic: one bar per topic */}
        <section className={`${cardClass} p-6`}>
          <h2 className="mb-5 text-2xl font-extrabold text-ink">{t("progress.byTopic")}</h2>
          <ul className="space-y-4">
            {content.categories.map((category) => {
              const inCategory = items.filter((i) => i.category_ids?.includes(category.id));
              const knownHere = inCategory.filter((i) => progress[i.id]?.known).length;
              return (
                <li key={category.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="min-w-0 flex-[1_1_10rem] font-semibold text-ink">{localized(category, "name")}</span>
                  <span className="h-3.5 flex-[2_1_10rem] overflow-hidden rounded-full bg-slate-100">
                    <span
                      className="block h-full rounded-full bg-emerald-600"
                      style={{ width: inCategory.length > 0 ? `${(knownHere / inCategory.length) * 100}%` : 0 }}
                    />
                  </span>
                  <span className="w-16 text-right font-bold text-ink">
                    {num(knownHere)}/{num(inCategory.length)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Hardest words on a dark card: pronunciation big, meaning, Arabic small */}
        {hardWords.length > 0 && (
          <section className="rounded-3xl bg-ink p-6 text-white">
            <h2 className="text-2xl font-extrabold">{t("progress.hardWords")}</h2>
            <p className="mt-1 mb-3 text-sm text-slate-300">{t("progress.hardText")}</p>
            <ul>
              {hardWords.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 border-t border-white/15 py-3">
                  <span className="min-w-0">
                    <span className="block font-display text-lg font-extrabold">{pronunciationOf(item)}</span>
                    <span className="block text-sm text-slate-300">
                      {meaningOf(item)} ·{" "}
                      <span lang="ar" dir="rtl" className="font-arabic">
                        {item.arabic}
                      </span>
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-coral">
                    {t("progress.mistakes", { count: num(progress[item.id].times_wrong) })}
                  </span>
                </li>
              ))}
            </ul>
            <Link
              to="/practice"
              className="mt-4 block rounded-full bg-lime px-5 py-3.5 text-center font-bold text-ink hover:bg-lime-soft"
            >
              {t("progress.practiseHard")}
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}

// One coloured stat card: small label, big number, optional note
function StatTile({ label, value, note, look, labelColor = "" }) {
  return (
    <div className={`rounded-3xl p-5 sm:p-6 ${look}`}>
      <p className={`text-sm font-bold tracking-wide uppercase ${labelColor}`}>{label}</p>
      <p className="mt-1 font-display text-5xl font-extrabold sm:text-6xl">{value}</p>
      {note && <p className="mt-1 text-sm opacity-85">{note}</p>}
    </div>
  );
}
