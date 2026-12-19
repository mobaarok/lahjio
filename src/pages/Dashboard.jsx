import { Link } from "react-router-dom";
import AudioButton from "../components/AudioButton";
import CourseSwitch from "../components/CourseSwitch";
import Icon from "../components/Icon";
import { Alert, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { completedCount, courseToContinue, coursesForLocale, lessonStates, nextLesson } from "../lib/courses";
import { dayKey } from "../lib/format";
import { DEFAULT_DAILY_GOAL, isDue, liveStreak, todayCount } from "../lib/progress";
import { guideUrl } from "../lib/staticPages";
import { SHOW_WORDS_PAGE } from "../lib/features";
import { buttonClass } from "../lib/styles";

// The logged-in home page, built like the "Dashboard v3" artboard (desktop)
// and "Home v3" (phone) of the design canvas:
// - main column: greeting, the next lesson (big dark card), three practice
//   cards and the learner's courses
// - right column (below on phones): today's goal with the last 7 days,
//   word of the day and the learning guide
// On phones the top of the page is a midnight block with the greeting and
// today's goal, and the next lesson card overlaps it.

const DAY = 24 * 60 * 60 * 1000;

export default function Dashboard({ user }) {
  const { content, loading, error } = useContent();
  const progressState = useProgress();
  const { progress, lessonProgress, profile } = progressState;
  const { t, num, locale } = useLocale();
  const now = useNow();

  if (loading || progressState.loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const name = user.displayName || t("dashboard.friend");
  const goal = profile?.daily_goal ?? DEFAULT_DAILY_GOAL;
  const doneToday = Math.min(todayCount(profile, now), goal);
  const streak = liveStreak(profile, now);
  const due = content.items.filter((i) => isDue(progress[i.id], now)).length;
  const hard = content.items.filter((i) => progress[i.id] && !progress[i.id].known).length;

  const courses = coursesForLocale(content.courses, locale);
  const course = courseToContinue(courses, lessonProgress);
  const lesson = course && nextLesson(course, lessonProgress);

  // "Your courses": the ones already started, or the first three if none yet
  const started = courses.filter((c) => completedCount(c, lessonProgress) > 0);
  const myCourses = (started.length > 0 ? started : courses).slice(0, 3);

  // Word of the day: the same for everyone on a given day
  const items = [...content.items].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const wordOfDay = items.length > 0 ? items[Math.floor(now / DAY) % items.length] : null;

  return (
    <div className="space-y-6 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-6 lg:space-y-0">
      {/* ---------- Main column ---------- */}
      <div className="space-y-6">
        {/* Phones: midnight block with greeting and today's goal */}
        <PhoneTop name={name} xp={profile?.xp ?? 0} done={doneToday} goal={goal} roomForCard={Boolean(lesson)} />
        {/* Wider screens: a quiet greeting line */}
        <p className="hidden text-slate-500 lg:block">{t("dashboard.greeting", { name })}</p>

        {course && lesson && <NextLessonCard course={course} lesson={lesson} items={content.items} />}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          <PracticeCard
            to="/practice"
            icon="repeat"
            iconTone="bg-lilac text-emerald-600"
            count={num(due)}
            title={t("dashboard.review")}
            text={due > 0 ? t("dashboard.reviewWaiting", { count: num(due) }) : t("dashboard.reviewNone")}
          />
          <PracticeCard
            to="/practice"
            icon="alert"
            iconTone="bg-coral-soft text-coral-ink"
            count={num(hard)}
            title={t("practice.mode.hard")}
            text={t("practice.mode.hardText")}
          />
          <PracticeCard
            to="/quiz"
            icon="quiz"
            iconTone="bg-lime text-ink"
            count={num(10)}
            title={t("nav.quiz")}
            text={t("dashboard.quizText", { count: num(10) })}
            dark
          />
        </div>

        {myCourses.length > 0 && <YourCourses courses={myCourses} total={courses.length} />}
      </div>

      {/* ---------- Right column ---------- */}
      <aside className="space-y-5">
        <GoalCard done={doneToday} goal={goal} streak={streak} />
        {wordOfDay && <WordOfDay item={wordOfDay} />}
        <GuideLink />
      </aside>
    </div>
  );
}

// Phones only: the midnight top with the greeting and a lime bar for
// today's goal (and XP, which the top bar hides on small phones). When a next-lesson card follows, extra space at the bottom
// lets the card overlap the dark block.
function PhoneTop({ name, xp, done, goal, roomForCard }) {
  const { t, num } = useLocale();
  return (
    <div className={`-mx-4 -mt-6 rounded-b-[32px] bg-ink px-5 pt-5 text-white lg:hidden ${roomForCard ? "pb-24" : "pb-7"}`}>
      {/* The course switch (Saudi Arabic or Spoken English); the top bar has no room on phones */}
      <CourseSwitch onDark className="mb-5" />
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-2xl leading-snug font-extrabold">{t("dashboard.greeting", { name })}</h1>
        <span className="mt-0.5 shrink-0 rounded-xl bg-midnight-card px-3 py-2 text-sm font-bold whitespace-nowrap text-on-brand">
          {num(xp)} XP
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-midnight-line"
          role="progressbar"
          aria-label={t("goal.title")}
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={goal}
        >
          <div className="h-full rounded-full bg-lime" style={{ width: `${(done / goal) * 100}%` }} />
        </div>
        <span className="text-[13px] font-bold">{t("dashboard.today", { done: num(done), goal: num(goal) })}</span>
      </div>
    </div>
  );
}

// The next lesson: indigo on phones (on top of the midnight block), midnight
// on wider screens, with a dot per lesson of the course and the lesson's
// first phrase on a tilted indigo card (pronunciation big, Arabic small)
function NextLessonCard({ course, lesson, items }) {
  const { t, num, localized, meaningOf, pronunciationOf } = useLocale();
  const { lessonProgress } = useProgress();
  const states = lessonStates(course, lessonProgress);
  const index = course.lessons.indexOf(lesson);
  const firstItem = items.find((i) => i.id === lesson.item_ids?.[0]);
  const link = `/courses/${course.id}/lessons/${lesson.id}`;

  return (
    <div className="relative -mt-20 overflow-hidden rounded-[28px] bg-emerald-600 p-5 text-white shadow-[0_24px_40px_-24px_rgba(19,16,43,0.7)] sm:p-8 lg:mt-0 lg:rounded-[32px] lg:bg-ink lg:p-9 lg:shadow-none">
      {/* Decorative ring in the corner (wider screens) */}
      <div aria-hidden="true" className="absolute -right-20 -bottom-28 hidden size-84 rounded-full border-[56px] border-midnight-card lg:block" />

      <div className="relative flex flex-wrap items-center gap-7">
        <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-lime px-3 py-1.5 text-[13px] font-bold text-ink">{t("dashboard.nextLessonChip")}</span>
            <span className="rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-semibold text-white lg:bg-midnight-card lg:text-on-midnight">
              {localized(course, "title")}
            </span>
          </div>
          <h2 className="text-2xl leading-tight font-extrabold sm:text-4xl lg:text-5xl">{localized(lesson, "title")}</h2>
          <p className="text-emerald-100 lg:text-on-midnight">
            {t("dashboard.lessonOf", { n: num(index + 1), total: num(course.lessons.length) })} ·{" "}
            {t("course.itemCount", { count: num(lesson.item_ids?.length ?? 0) })}
          </p>

          {/* A dot per lesson: lime tick = done, indigo = this one, outline = later */}
          <ol className="flex flex-wrap gap-2" aria-hidden="true">
            {states.map((state, i) => (
              <li
                key={state.lesson.id}
                className={`flex size-7.5 items-center justify-center rounded-full font-display text-[13px] font-extrabold ${
                  state.completed
                    ? "bg-lime text-ink"
                    : i === index
                      ? "bg-white text-emerald-600 lg:bg-emerald-600 lg:text-white lg:ring-4 lg:ring-midnight-line"
                      : "border-2 border-white/30 text-white/70 lg:border-midnight-line lg:text-on-midnight-faint"
                }`}
              >
                {state.completed ? <Icon name="check" className="size-3.5" /> : num(i + 1)}
              </li>
            ))}
          </ol>

          <Link to={link} className={buttonClass("go", "lg", "mt-2 w-full sm:w-auto sm:self-start")}>
            {t("dashboard.startLesson")}
            <Icon name="right" className="size-5 rtl:rotate-180" />
          </Link>
        </div>

        {/* The lesson's first phrase, on a tilted card (wider screens) */}
        {firstItem && (
          <div className="hidden size-56 shrink-0 rotate-3 flex-col items-center justify-center gap-1.5 rounded-[28px] bg-emerald-600 p-5 text-center sm:flex">
            <p className="font-display text-2xl leading-tight font-extrabold text-lime">{pronunciationOf(firstItem)}</p>
            <p className="text-sm text-emerald-100">{meaningOf(firstItem)}</p>
            <p lang="ar" dir="rtl" className="font-arabic text-2xl">
              {firstItem.arabic}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// One practice link: an icon tile and a big count, then a title and a line of text
function PracticeCard({ to, icon, iconTone, count, title, text, dark = false }) {
  return (
    <Link
      to={to}
      className={`flex flex-col gap-3.5 rounded-3xl p-4 transition sm:p-5 ${
        dark
          ? "col-span-2 bg-ink text-white hover:bg-slate-800 sm:col-span-1 lg:bg-emerald-600 lg:hover:bg-emerald-700"
          : "border border-slate-200 bg-white text-slate-800 hover:border-ink"
      }`}
    >
      <span className="flex items-center justify-between">
        <span className={`flex size-12 items-center justify-center rounded-2xl ${iconTone}`}>
          <Icon name={icon} className="size-5.5" />
        </span>
        <span className={`font-display text-3xl font-extrabold ${dark ? "text-lime lg:text-white" : ""}`}>{count}</span>
      </span>
      <span>
        <span className="block text-[17px] font-bold">{title}</span>
        <span className={`block text-sm ${dark ? "text-on-midnight lg:text-emerald-100" : "text-slate-500"}`}>{text}</span>
      </span>
    </Link>
  );
}

// The learner's courses: a numbered tile, the title, a progress bar and "done/total"
const TILE_TONES = ["bg-ink text-lime", "bg-lilac text-emerald-700", "bg-coral-soft text-coral-ink"];

function YourCourses({ courses, total }) {
  const { t, num, localized } = useLocale();
  const { lessonProgress } = useProgress();

  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3 px-1 pb-2">
        <h2 className="text-2xl font-extrabold text-ink">{t("dashboard.yourCourses")}</h2>
        <Link to="/courses" className="inline-flex min-h-11 items-center gap-1 font-semibold text-emerald-600 hover:text-emerald-700">
          {t("dashboard.allCourses", { count: num(total) })}
          <Icon name="right" className="size-4 rtl:rotate-180" />
        </Link>
      </div>
      <ul className="space-y-1">
        {courses.map((c, i) => {
          const done = completedCount(c, lessonProgress);
          const lessons = c.lessons.length;
          return (
            <li key={c.id}>
              <Link
                to={`/courses/${c.id}`}
                className={`flex items-center gap-4 rounded-[18px] p-3 transition hover:bg-slate-50 ${i === 0 ? "bg-slate-50" : ""}`}
              >
                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-2xl font-display font-extrabold ${TILE_TONES[i % TILE_TONES.length]}`}
                >
                  {num(i + 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-slate-800">
                    {localized(c, "title")}
                    {c.id.startsWith("job-") && (
                      <span className="ms-2 rounded-full bg-coral-soft px-2 py-0.5 text-xs font-bold text-coral-ink">
                        {t("dashboard.jobPack")}
                      </span>
                    )}
                  </span>
                  <span className="mt-2 block h-2 overflow-hidden rounded-full bg-slate-200">
                    <span
                      className="block h-full rounded-full bg-emerald-600"
                      style={{ width: lessons > 0 ? `${(done / lessons) * 100}%` : 0 }}
                    />
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold text-slate-500">
                  {num(done)}/{num(lessons)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// Today's goal as a ring, and the last seven days: a peach box for each day
// of the current streak, a dashed box for today while it isn't done yet.
// Only the current streak is known on the device, so older days show empty.
function GoalCard({ done, goal, streak }) {
  const { t, num, locale } = useLocale();
  const { profile } = useProgress();
  const now = useNow();
  const percent = Math.round((done / goal) * 100);

  // The days of the current streak, counted back from the last active day
  const streakDays = new Set();
  if (streak > 0 && profile?.last_active_date) {
    const [y, m, d] = profile.last_active_date.split("-").map(Number);
    const last = new Date(y, m - 1, d);
    for (let k = 0; k < streak; k++) streakDays.add(dayKey(new Date(last.getTime() - k * DAY)));
  }
  const weekdayName = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const days = [6, 5, 4, 3, 2, 1, 0].map((back) => {
    const date = new Date(now - back * DAY);
    return { key: dayKey(date), name: weekdayName.format(date), today: back === 0 };
  });

  return (
    <div className="hidden space-y-5 rounded-[28px] border border-slate-200 bg-white p-6 lg:block">
      <div className="flex items-center gap-4">
        {/* The ring: an indigo slice of a circle, with a white circle on top */}
        <div
          className="flex size-24 shrink-0 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(var(--color-emerald-600) 0 ${percent}%, var(--color-lilac) ${percent}% 100%)` }}
          role="progressbar"
          aria-label={t("goal.title")}
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={goal}
        >
          <div className="flex size-18 flex-col items-center justify-center rounded-full bg-white">
            <span className="font-display text-2xl leading-none font-extrabold text-ink">{num(done)}</span>
            <span className="text-[11px] text-slate-500">/{num(goal)}</span>
          </div>
        </div>
        <div>
          <p className="font-display text-xl font-extrabold text-ink">{t("goal.title")}</p>
          <p className="mt-1 text-sm text-slate-500">
            {done >= goal ? t("goal.done") : t("dashboard.goalLeft", { count: num(goal - done) })}
          </p>
        </div>
      </div>

      <div>
        <div className="mb-2.5 flex justify-between text-[13px] font-semibold text-slate-500">
          <span>{t("dashboard.lastDays", { count: num(7) })}</span>
          <span className="text-coral-ink">{t("dashboard.streakDays", { count: num(streak) })}</span>
        </div>
        <ol className="grid grid-cols-7 gap-1.5 text-center text-xs text-slate-500">
          {days.map((day) => {
            const active = streakDays.has(day.key);
            return (
              <li key={day.key}>
                <div
                  className={`mb-1.5 h-9 rounded-[10px] ${
                    active ? "bg-coral" : day.today ? "border-2 border-dashed border-coral bg-coral-soft" : "bg-slate-100"
                  }`}
                />
                <span className={day.today ? "font-bold text-slate-800" : ""}>{day.name}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

// Word of the day on a peach card: pronunciation big, Arabic small, the
// meaning, and the item's "Good to know" note if it has one
function WordOfDay({ item }) {
  const { t, meaningOf, pronunciationOf, noteOf } = useLocale();
  const note = noteOf(item);

  return (
    <div className="flex flex-col gap-1.5 rounded-[28px] bg-coral-soft p-6">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-bold text-coral-ink">{t("dashboard.wordOfDay")}</span>
        <AudioButton item={item} tone="peach" />
      </div>
      <p className="mt-1 font-display text-4xl font-extrabold text-ink">{pronunciationOf(item)}</p>
      <p lang="ar" dir="rtl" className="w-fit font-arabic text-2xl text-slate-600">
        {item.arabic}
      </p>
      <p className="font-medium text-slate-800">{meaningOf(item)}</p>
      {note && <p className="mt-2 rounded-2xl bg-white px-3.5 py-3 text-sm leading-relaxed text-slate-600">{note}</p>}
      {/* The Words library has no tab on phones, so it is linked here too */}
      {SHOW_WORDS_PAGE && (
        <Link to="/words" className="mt-1 inline-flex min-h-11 items-center gap-1 self-start font-bold text-coral-ink hover:underline">
          {t("dashboard.allWords")}
          <Icon name="right" className="size-4 rtl:rotate-180" />
        </Link>
      )}
    </div>
  );
}

// Link to the Learning guide, a static page outside the app (so a plain <a>)
function GuideLink() {
  const { t, contentLocale } = useLocale();
  return (
    <a href={guideUrl(contentLocale)} className="flex items-center gap-3.5 rounded-3xl bg-ink p-5 text-white transition hover:bg-slate-800">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lime text-ink">
        <Icon name="book" className="size-5.5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{t("nav.guide")}</span>
        <span className="block text-[13px] text-on-midnight">{t("dashboard.guideText")}</span>
      </span>
      <Icon name="right" className="size-5 text-lime rtl:rotate-180" />
    </a>
  );
}
