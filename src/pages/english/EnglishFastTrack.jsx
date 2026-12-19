import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { useAuth } from "../../hooks/useAuth";
import { useEnglish } from "../../hooks/useEnglish";
import { useLocale } from "../../hooks/useLocale";
import { FAST_VERSIONS, fastDayLessons, saveFastVersion, savedFastVersion } from "../../lib/english/fast";
import { FAST_TRACK } from "../../lib/english/levels";
import { chipClass } from "../../lib/styles";
import { BackLink, FinalExamCard } from "./EnglishLevel";

// The Fast track, "Speak in 30 days" (#/english/fast-track): one lesson a day,
// in three blocks of ten, then a final exam. The days open one after another.
// Each day is a normal lesson (lib/english/fast.js), opened with ?fast=1 so
// it isn't locked behind the lessons the Fast track skips. Two versions:
// everyone, or students (four days swapped for class and interview lessons).
// A lesson finished here also counts in its level, and the other way round.
export default function EnglishFastTrack() {
  const { user } = useAuth();
  const { content, lessonProgress } = useEnglish();
  const { t, num, localized } = useLocale();
  const [version, setVersion] = useState(savedFastVersion);
  const dayLessons = fastDayLessons(version);

  function chooseVersion(next) {
    setVersion(next);
    saveFastVersion(next);
  }

  // Every published lesson by id, with its course
  const lessonById = {};
  (content?.courses ?? []).forEach((course) =>
    course.lessons.forEach((lesson) => {
      lessonById[lesson.id] = { lesson, course };
    })
  );
  const isDone = (id) => lessonProgress[id]?.status === "completed";
  const daysDone = dayLessons.filter(isDone).length;

  return (
    <div className="space-y-6">
      <BackLink />

      <section className="rounded-[32px] bg-emerald-600 p-6 text-white sm:p-10">
        <p className="text-sm font-bold text-lime">{t("nav.fastTrack")}</p>
        <h1 className="mt-1 text-3xl leading-tight font-extrabold sm:text-5xl">{t("english.fastTitle")}</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-emerald-100 sm:text-lg">
          {t("english.fastIntro", { days: num(FAST_TRACK.days) })}
        </p>
        <p className="mt-4 font-semibold">{t("fast.progress", { done: num(daysDone), total: num(FAST_TRACK.days) })}</p>
      </section>

      {/* Everyone or students: students get class, presentation and interview days */}
      <div>
        <div role="group" aria-label={t("fast.versionLabel")} className="flex flex-wrap gap-2">
          {FAST_VERSIONS.map((id) => (
            <button key={id} type="button" onClick={() => chooseVersion(id)} aria-pressed={version === id} className={chipClass(version === id)}>
              {t(`fast.version.${id}`)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-600">{t(`fast.versionAbout.${version}`)}</p>
      </div>

      {FAST_TRACK.blocks.map((block) => (
        <section key={block.from}>
          <div className="flex flex-wrap items-baseline gap-3">
            <h2 className="text-2xl font-extrabold text-ink">{localized(block, "title")}</h2>
            <span className="text-sm font-bold text-emerald-700">
              {t("english.fastDays", { from: num(block.from), to: num(block.to) })}
            </span>
          </div>
          <p className="mt-1 text-slate-600">{localized(block, "about")}</p>
          <ol className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {dayLessons.slice(block.from - 1, block.to).map((lessonId, i) => {
              const day = block.from + i;
              const found = lessonById[lessonId];
              const done = isDone(lessonId);
              // A day opens when the day before is done
              const open = Boolean(user) && Boolean(found) && (day === 1 || isDone(dayLessons[day - 2]));
              const inner = (
                <>
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-2xl font-display font-extrabold ${
                      done ? "bg-lime text-ink" : open ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {done ? <Icon name="check" className="size-5" /> : num(day)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-slate-500">{t("fast.day", { n: num(day) })}</span>
                    <span className="block truncate font-bold text-ink">
                      {found ? localized(found.lesson, "title") : t("english.soonBadge")}
                    </span>
                  </span>
                  {!open && !done && found && <Icon name="lock" className="size-5 shrink-0 text-slate-400" />}
                </>
              );
              const rowClass = "flex items-center gap-3 rounded-[20px] border border-slate-200 bg-white px-4 py-3";
              return (
                <li key={lessonId}>
                  {open || done ? (
                    <Link
                      to={`/english/courses/${found.course.id}/lessons/${lessonId}?fast=1`}
                      className={`${rowClass} transition hover:border-ink`}
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className={rowClass}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <FinalExamCard questions={FAST_TRACK.exam} to="/english/exams/fast_track" />
    </div>
  );
}
