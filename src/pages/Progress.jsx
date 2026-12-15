import { Link } from "react-router-dom";
import { Alert, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { DEFAULT_DAILY_GOAL, isDue, liveStreak, todayCount } from "../lib/progress";
import { buttonClass, cardClass } from "../lib/styles";

const GOAL_OPTIONS = [10, 20, 30, 50];

// Stats, daily goal, mastery levels and the words that need more work
// (v3 "Progress" artboard: four stat tiles, then goal / words / hardest words, then topics)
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
    { key: "progress.strong", count: strong, color: "bg-lime" },
    { key: "progress.learning", count: learning, color: "bg-emerald-600" },
    { key: "progress.new", count: fresh, color: "bg-slate-200" },
  ];
  const goalDone = Math.min(doneToday, goal);
  const goalPercent = goal > 0 ? Math.round((goalDone / goal) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl leading-tight font-extrabold text-ink sm:text-5xl">{t("progress.title")}</h1>
        <p className="mt-2 text-base text-slate-600">{t("progress.subtitle")}</p>
      </div>

      {/* Four stat tiles: streak (midnight), XP (indigo), then two white ones */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          label={t("stats.streak")}
          value={num(liveStreak(profile, now))}
          note={t("progress.bestStreak", { count: num(profile?.longest_streak ?? 0) })}
          look="bg-midnight text-white"
          labelColor="text-on-midnight"
          valueColor="text-peach"
        />
        <StatTile label={t("stats.xp")} value={num(profile?.xp ?? 0)} look="bg-brand text-white" labelColor="text-on-brand" />
        <StatTile
          label={t("progress.knownWords")}
          value={num(known)}
          note={t("progress.ofTotal", { count: num(items.length) })}
          look={cardClass}
          labelColor="text-slate-500"
          valueColor="text-ink"
        />
        <StatTile
          label={t("progress.lessonsDone")}
          value={num(lessonsDone)}
          look={cardClass}
          labelColor="text-slate-500"
          valueColor="text-ink"
        />
      </div>

      <div className={`grid gap-5 ${hardWords.length > 0 ? "lg:grid-cols-3" : "md:grid-cols-2"}`}>
        {/* Daily goal: a lime ring and a switch to choose answers a day */}
        <section className={`${cardClass} flex flex-col gap-5 p-6`}>
          <h2 className="text-2xl font-extrabold text-ink">{t("goal.title")}</h2>
          <div className="flex items-center gap-5">
            <div
              className="flex size-28 flex-none items-center justify-center rounded-full"
              style={{ background: `conic-gradient(var(--color-lime) 0 ${goalPercent}%, var(--color-lime-soft) ${goalPercent}% 100%)` }}
              role="progressbar"
              aria-label={t("goal.title")}
              aria-valuenow={goalPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="flex size-20 flex-col items-center justify-center rounded-full bg-white">
                <span className="font-display text-2xl font-extrabold text-ink">{num(goalDone)}</span>
                <span className="text-xs text-slate-500">/{num(goal)}</span>
              </div>
            </div>
            <p className="text-base leading-relaxed text-slate-600">
              {t("progress.answersToday", { done: num(goalDone), goal: num(goal) })}
              {doneToday >= goal && ` · ${t("progress.goalMet")}`}
            </p>
          </div>
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-slate-50 p-1" role="group" aria-label={t("progress.chooseGoal")}>
            {GOAL_OPTIONS.map((option) => (
              <button
                key={option}
                onClick={() => setDailyGoal(option)}
                aria-pressed={goal === option}
                className={`min-h-11 rounded-xl font-display text-base font-bold transition ${
                  goal === option ? "bg-ink text-lime" : "text-slate-600 hover:bg-white"
                }`}
              >
                {num(option)}
              </button>
            ))}
          </div>
        </section>

        {/* Your words: one stacked bar (mastered, learning, new) with a legend */}
        <section className={`${cardClass} flex flex-col gap-4 p-6`}>
          <h2 className="text-2xl font-extrabold text-ink">{t("progress.wordStatus")}</h2>
          <div className="flex h-4.5 overflow-hidden rounded-full bg-slate-200">
            {levels.map((level) => (
              <span
                key={level.key}
                className={`block h-full ${level.color}`}
                style={{ width: items.length > 0 ? `${(level.count / items.length) * 100}%` : 0 }}
              />
            ))}
          </div>
          <ul className="space-y-2.5">
            {levels.map((level) => (
              <li key={level.key} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5">
                  <span className={`size-3.5 rounded-md ${level.color}`} />
                  {t(level.key)}
                </span>
                <strong className="text-ink">{num(level.count)}</strong>
              </li>
            ))}
          </ul>
          {due > 0 && (
            <Link to="/practice" className={buttonClass("primary", "md", "mt-auto w-full")}>
              {t("progress.reviewDue", { count: num(due) })}
            </Link>
          )}
        </section>

        {/* Hardest words on midnight: pronunciation big, meaning small, Arabic small */}
        {hardWords.length > 0 && (
          <section className="flex flex-col gap-3 rounded-3xl bg-midnight p-6 text-white">
            <div>
              <h2 className="text-2xl font-extrabold">{t("progress.hardWords")}</h2>
              <p className="mt-1 text-sm text-on-midnight">{t("progress.hardText")}</p>
            </div>
            <ul className="space-y-2">
              {hardWords.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 rounded-2xl bg-midnight-card px-3.5 py-3">
                  <span className="min-w-0">
                    <span className="block font-bold">{pronunciationOf(item)}</span>
                    <span className="block text-sm text-on-midnight">
                      {meaningOf(item)} · {t("progress.mistakes", { count: num(progress[item.id].times_wrong) })}
                    </span>
                  </span>
                  <span lang="ar" dir="rtl" className="shrink-0 text-lg text-on-brand">
                    {item.arabic}
                  </span>
                </li>
              ))}
            </ul>
            <Link to="/practice" className={buttonClass("go", "md", "mt-auto w-full")}>
              {t("progress.practiseHard")}
            </Link>
          </section>
        )}
      </div>

      {/* By topic: two columns of bars */}
      <section className={`${cardClass} p-6`}>
        <h2 className="mb-5 text-2xl font-extrabold text-ink">{t("progress.byTopic")}</h2>
        <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
          {content.categories.map((category) => {
            const inCategory = items.filter((i) => i.category_ids?.includes(category.id));
            const knownHere = inCategory.filter((i) => progress[i.id]?.known).length;
            return (
              <li key={category.id}>
                <div className="mb-2 flex justify-between gap-3">
                  <span className="min-w-0 font-bold text-ink">{localized(category, "name")}</span>
                  <span className="shrink-0 text-slate-500">
                    {num(knownHere)}/{num(inCategory.length)}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-lilac">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{ width: inCategory.length > 0 ? `${(knownHere / inCategory.length) * 100}%` : 0 }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

// One stat tile: small label, big number, optional note
function StatTile({ label, value, note, look, labelColor = "", valueColor = "" }) {
  return (
    <div className={`rounded-3xl p-5 sm:p-6 ${look}`}>
      <p className={`text-sm ${labelColor}`}>{label}</p>
      <p className={`mt-1.5 font-display text-4xl font-extrabold ${valueColor}`}>{value}</p>
      {note && <p className={`mt-0.5 text-sm ${labelColor}`}>{note}</p>}
    </div>
  );
}
