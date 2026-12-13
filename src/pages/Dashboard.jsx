import { Link } from "react-router-dom";
import AudioButton from "../components/AudioButton";
import Icon from "../components/Icon";
import { Alert, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { completedCount, courseToContinue, coursesForLocale, nextLesson } from "../lib/courses";
import { DEFAULT_DAILY_GOAL, isDue, liveStreak, todayCount } from "../lib/progress";
import { guideUrl } from "../lib/staticPages";
import { buttonClass } from "../lib/styles";

const DAY = 24 * 60 * 60 * 1000;

// Colours for the course progress bars, in turn
const BAR_COLORS = ["bg-emerald-600", "bg-coral", "bg-ink"];

// Small uppercase label at the top of the Bold cards
function CardLabel({ children, className = "" }) {
  return <p className={`text-sm font-bold tracking-wide uppercase ${className}`}>{children}</p>;
}

// One of the three practice links: white card with a pressable ink edge and a count pill
function PracticeLink({ to, title, text, count, pill }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between gap-3 rounded-3xl border-2 border-ink bg-white p-5 press-shadow hover:bg-slate-100"
    >
      <span className="min-w-0">
        <span className="block font-display text-xl font-extrabold text-ink">{title}</span>
        <span className="block text-sm text-slate-600">{text}</span>
      </span>
      <span className={`shrink-0 rounded-full px-4 py-1.5 font-display text-xl font-extrabold text-ink ${pill}`}>{count}</span>
    </Link>
  );
}

// The logged-in home page, in the Bold design: big greeting, three stat cards,
// the next lesson, word of the day, practice links and course progress
export default function Dashboard({ user }) {
  const { content, loading, error } = useContent();
  const progressState = useProgress();
  const { progress, lessonProgress, profile } = progressState;
  const { t, num, locale, contentLocale, meaningOf, pronunciationOf, localized } = useLocale();
  const now = useNow();

  if (loading || progressState.loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const name = user.displayName || t("dashboard.friend");
  const goal = profile?.daily_goal ?? DEFAULT_DAILY_GOAL;
  const doneToday = todayCount(profile, now);
  const goalDone = Math.min(doneToday, goal);
  const streak = liveStreak(profile, now);
  const due = content.items.filter((i) => isDue(progress[i.id], now)).length;
  const hard = content.items.filter((i) => progress[i.id] && !progress[i.id].known).length;
  const known = content.items.filter((i) => progress[i.id]?.known).length;

  const courses = coursesForLocale(content.courses, locale);
  const lessonsDone = courses.reduce((sum, c) => sum + completedCount(c, lessonProgress), 0);
  const course = courseToContinue(courses, lessonProgress);
  const lesson = course && nextLesson(course, lessonProgress);
  const lessonLink = course && lesson ? `/courses/${course.id}/lessons/${lesson.id}` : "/courses";

  // "Your courses": the ones already started, or the first three if none yet
  const started = courses.filter((c) => completedCount(c, lessonProgress) > 0);
  const myCourses = (started.length > 0 ? started : courses).slice(0, 3);

  // Word of the day: the same for everyone on a given day
  const items = [...content.items].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const wordOfDay = items.length > 0 ? items[Math.floor(now / DAY) % items.length] : null;

  return (
    <div className="space-y-5">
      {/* Greeting and the main button */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl leading-tight font-extrabold text-ink sm:text-6xl">{t("dashboard.greeting", { name })}</h1>
          <p className="mt-2 text-lg text-slate-700">
            {doneToday >= goal ? t("goal.done") : t("dashboard.goalLeft", { count: num(goal - doneToday) })}
          </p>
        </div>
        <Link to={lessonLink} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
          {t("dashboard.continueLearning")} <Icon name="right" className="size-5 rtl:rotate-180" />
        </Link>
      </div>

      {/* Three stat cards: streak (ink), today's goal (lime), XP (white).
          On phones streak and XP sit side by side and the goal goes below them. */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5">
        <div className="flex flex-col gap-2 rounded-3xl bg-ink p-5 text-white sm:p-7">
          <CardLabel className="text-lime">{t("stats.streak")}</CardLabel>
          <p className="font-display text-5xl font-extrabold sm:text-7xl">
            {num(streak)} <span className="text-xl sm:text-2xl">{t("dashboard.days")}</span>
          </p>
          <p className="text-sm text-slate-300">{t("progress.bestStreak", { count: num(profile?.longest_streak ?? 0) })}</p>
        </div>

        <div className="order-last col-span-2 flex flex-col gap-2 rounded-3xl bg-lime p-5 text-ink sm:order-none sm:col-span-1 sm:p-7">
          <CardLabel>{t("goal.title")}</CardLabel>
          <p className="font-display text-5xl font-extrabold sm:text-7xl">
            {num(goalDone)}
            <span className="text-2xl sm:text-3xl">/{num(goal)}</span>
          </p>
          <div
            className="h-4 overflow-hidden rounded-full border-2 border-ink bg-white"
            role="progressbar"
            aria-label={t("goal.title")}
            aria-valuenow={goalDone}
            aria-valuemin={0}
            aria-valuemax={goal}
          >
            <div className="h-full rounded-full bg-ink transition-all" style={{ width: `${(goalDone / goal) * 100}%` }} />
          </div>
          <p className="text-sm">{t("dashboard.answersToday")}</p>
        </div>

        <div className="flex flex-col gap-2 rounded-3xl border-2 border-ink bg-white p-5 sm:p-7">
          <CardLabel className="text-emerald-600">{t("stats.xp")}</CardLabel>
          <p className="font-display text-5xl font-extrabold text-ink sm:text-7xl">{num(profile?.xp ?? 0)}</p>
          <p className="text-sm text-slate-600">
            {t("dashboard.xpNote", { known: num(known), lessons: num(lessonsDone) })}
          </p>
        </div>
      </div>

      {/* Next lesson (wide indigo card) and word of the day (coral card) */}
      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        {course && lesson && (
          <Link
            to={lessonLink}
            className="flex min-h-64 flex-col gap-3 rounded-3xl bg-emerald-600 p-6 text-white transition hover:bg-emerald-700 sm:p-8"
          >
            <div className="flex flex-wrap justify-between gap-2">
              <CardLabel className="text-lime">
                {t("dashboard.nextLessonLabel", { course: localized(course, "title") })}
              </CardLabel>
              <span className="text-sm text-emerald-100">
                {t("dashboard.lessonOf", {
                  n: num(course.lessons.indexOf(lesson) + 1),
                  total: num(course.lessons.length),
                })}
              </span>
            </div>
            <p className="font-display text-3xl leading-tight font-extrabold sm:text-5xl">{localized(lesson, "title")}</p>
            <p className="text-emerald-100">{t("course.itemCount", { count: num(lesson.item_ids?.length ?? 0) })}</p>
            <span className="mt-auto inline-flex min-h-11 items-center gap-1 self-start rounded-full bg-lime px-6 py-3 font-bold text-ink">
              {t("dashboard.startLesson")} <Icon name="right" className="size-4 rtl:rotate-180" />
            </span>
          </Link>
        )}

        {/* Word of the day: pronunciation and meaning big, Arabic small */}
        {wordOfDay && (
          <div className="flex flex-col gap-2 rounded-3xl bg-coral p-6 text-ink sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <CardLabel>{t("dashboard.wordOfDay")}</CardLabel>
              <AudioButton item={wordOfDay} />
            </div>
            <p className="mt-2 font-display text-4xl font-extrabold">{pronunciationOf(wordOfDay)}</p>
            <p className="text-lg font-semibold">{meaningOf(wordOfDay)}</p>
            <p lang="ar" dir="rtl" className="mt-auto text-right font-arabic text-xl">
              {wordOfDay.arabic}
            </p>
            {/* The Words library has no tab on phones, so it is linked here too */}
            <Link to="/words" className="inline-flex min-h-11 items-center gap-1 self-start font-bold text-ink underline">
              {t("dashboard.allWords")}
              <Icon name="right" className="size-4 rtl:rotate-180" />
            </Link>
          </div>
        )}
      </div>

      {/* Practice links with a count each */}
      <div className="grid gap-4 sm:grid-cols-3">
        <PracticeLink
          to="/practice"
          title={t("dashboard.review")}
          text={due > 0 ? t("dashboard.reviewWaiting", { count: num(due) }) : t("dashboard.reviewNone")}
          count={num(due)}
          pill="bg-coral"
        />
        <PracticeLink
          to="/practice"
          title={t("practice.mode.hard")}
          text={t("practice.mode.hardText")}
          count={num(hard)}
          pill="bg-lilac"
        />
        <PracticeLink
          to="/quiz"
          title={t("nav.quiz")}
          text={t("dashboard.quizText", { count: num(10) })}
          count={num(10)}
          pill="bg-lime"
        />
      </div>

      {/* Your courses, with a progress bar each */}
      {myCourses.length > 0 && (
        <div className="rounded-3xl border-2 border-ink bg-white p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">{t("dashboard.yourCourses")}</h2>
            <Link to="/courses" className="inline-flex min-h-11 items-center gap-1 font-semibold text-ink hover:underline">
              {t("dashboard.allCourses", { count: num(courses.length) })}
              <Icon name="right" className="size-4 rtl:rotate-180" />
            </Link>
          </div>
          <ul className="space-y-4">
            {myCourses.map((c, i) => {
              const done = completedCount(c, lessonProgress);
              const total = c.lessons.length;
              return (
                <li key={c.id}>
                  <Link to={`/courses/${c.id}`} className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <span className="min-w-0 flex-1 basis-60 font-display text-lg font-bold text-ink sm:text-xl">
                      {localized(c, "title")}
                    </span>
                    <span className="h-4 flex-[2_1_12rem] overflow-hidden rounded-full border-2 border-ink bg-slate-100">
                      <span
                        className={`block h-full rounded-full ${BAR_COLORS[i % BAR_COLORS.length]}`}
                        style={{ width: total > 0 ? `${(done / total) * 100}%` : 0 }}
                      />
                    </span>
                    <span className="w-16 text-right font-bold text-ink">
                      {num(done)}/{num(total)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Link to the Learning guide, a static page (kept from the earlier design) */}
      <a
        href={guideUrl(contentLocale)}
        className="flex items-center gap-4 rounded-3xl bg-lilac p-5 transition hover:bg-emerald-100"
      >
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-lime">
          <Icon name="bulb" className="size-6" />
        </span>
        <span className="flex-1">
          <span className="block font-display text-lg font-extrabold text-ink">{t("nav.guide")}</span>
          <span className="block text-sm text-slate-700">{t("dashboard.guideText")}</span>
        </span>
        <Icon name="right" className="size-5 text-ink rtl:rotate-180" />
      </a>
    </div>
  );
}
