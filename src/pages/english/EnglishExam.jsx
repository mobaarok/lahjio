import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DarkStage } from "../../components/DarkStage";
import EnglishQuiz from "../../components/english/EnglishQuiz";
import ExamSpeaking from "../../components/english/ExamSpeaking";
import WordOrder from "../../components/english/WordOrder";
import Icon from "../../components/Icon";
import { Alert, EmptyState, Spinner } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useEnglish } from "../../hooks/useEnglish";
import { useLocale } from "../../hooks/useLocale";
import { useNow } from "../../hooks/useNow";
import { downloadCertificate } from "../../lib/english/certificate";
import {
  EXAM_PASS,
  examComplete,
  examInfo,
  examLessons,
  makeExam,
  retakeWait,
  SECTION_WEIGHTS,
  totalScore,
} from "../../lib/english/exam";
import { shuffled } from "../../lib/format";
import { buttonClass, cardClass } from "../../lib/styles";

const SECTIONS = ["listening", "reply", "build", "speaking"];

// A Spoken English final exam (#/english/exams/a1, or /fast_track).
// It opens when every lesson it covers is finished. The four sections run one
// after another; the result shows each section's score, and passing (70%)
// gives a badge and a certificate image (lib/english/certificate.js).
export default function EnglishExam() {
  const { examId } = useParams();
  const { user } = useAuth();
  const { content, loading, error, progressLoading, lessonProgress, examResults, completeExam } = useEnglish();
  const { t, num, localized } = useLocale();
  const now = useNow();

  const [stage, setStage] = useState("intro"); // "intro" | one of SECTIONS | "result"
  const [exam, setExam] = useState(null);
  const [tiles, setTiles] = useState([]);
  const [scores, setScores] = useState({});
  const [selfRated, setSelfRated] = useState(false);

  if (loading || progressLoading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const info = examInfo(examId);
  if (!info) return <EmptyState title={t("lesson.notFound")} />;

  const title = info.fastTrack ? t("exam.fastTrackTitle") : t("exam.levelTitle", { level: info.level.cefr });
  const backTo = info.fastTrack ? "/english/fast-track" : `/english/levels/${examId}`;
  const lessons = examLessons(examId, content);
  const done = lessons.filter((l) => lessonProgress[l.id]?.status === "completed").length;
  const ready = examComplete(examId, content);
  const result = examResults[examId];
  const wait = retakeWait(result, now);

  function start() {
    const ids = new Set(lessons.flatMap((l) => l.item_ids ?? []));
    const items = content.items.filter((i) => ids.has(i.id));
    const made = makeExam(items, info.questions);
    setExam(made);
    setTiles(made.build.map((item) => shuffled(item.english.split(/\s+/))));
    setScores({});
    setSelfRated(false);
    setStage("listening");
  }

  // Saves a section's share right (0..1) and goes to the next section
  function finishSection(key, share) {
    const next = { ...scores, [key]: share };
    setScores(next);
    let nextStage = SECTIONS[SECTIONS.indexOf(key) + 1];
    // An exam with no sentences to build (too few long phrases) skips that
    // section and counts it as full marks
    if (nextStage === "build" && exam.build.length === 0) {
      next.build = 1;
      nextStage = "speaking";
    }
    if (nextStage) {
      setScores(next);
      setStage(nextStage);
      return;
    }
    const score = totalScore(next);
    completeExam(examId, score, next, selfRated, score >= EXAM_PASS);
    setStage("result");
  }

  // ---------- The sections ----------
  if (stage === "listening" || stage === "reply") {
    const questions = exam[stage];
    return (
      <DarkStage>
        <p className="mb-3 text-center text-sm font-bold text-lime">{t(`exam.section.${stage}`)}</p>
        <EnglishQuiz
          key={stage}
          questions={questions}
          closeTo={backTo}
          onFinish={(right) => finishSection(stage, questions.length > 0 ? right / questions.length : 0)}
        />
      </DarkStage>
    );
  }
  if (stage === "build") {
    return (
      <DarkStage>
        <WordOrder items={exam.build} tiles={tiles} closeTo={backTo} onFinish={(right) => finishSection("build", right / exam.build.length)} />
      </DarkStage>
    );
  }
  if (stage === "speaking") {
    return (
      <DarkStage>
        <ExamSpeaking
          items={exam.speaking}
          closeTo={backTo}
          onFinish={(share, rated) => {
            setSelfRated(rated);
            finishSection("speaking", share);
          }}
        />
      </DarkStage>
    );
  }

  // ---------- Result ----------
  if (stage === "result") {
    const score = totalScore(scores);
    const passed = score >= EXAM_PASS;
    const name = user?.displayName || user?.email?.split("@")[0] || "";
    const certTitle = info.fastTrack ? "Fast track complete" : `Level ${info.level.cefr} complete`;
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <section className={`rounded-[32px] p-6 text-center sm:p-8 ${passed ? "bg-emerald-600 text-white" : "bg-ink text-white"}`}>
          <p className="text-sm font-bold text-lime">{title}</p>
          <p className="mt-2 font-display text-6xl font-extrabold">{num(score)}%</p>
          <h1 className="mt-2 text-2xl font-extrabold">{passed ? t("exam.passed") : t("exam.notPassed")}</h1>
          <p className="mt-1 text-emerald-100">{t("exam.passMark", { percent: num(EXAM_PASS) })}</p>
        </section>

        <ul className={`${cardClass} divide-y divide-slate-100 px-5`}>
          {SECTIONS.map((key) => (
            <li key={key} className="flex items-center justify-between gap-3 py-3">
              <span className="font-semibold text-ink">
                {t(`exam.section.${key}`)}
                {key === "speaking" && selfRated && <span className="ms-1 text-sm font-normal text-slate-500">({t("exam.selfRatedLabel")})</span>}
              </span>
              <span className="text-slate-600">
                {num(Math.round((scores[key] ?? 0) * 100))}% · {t("exam.weight", { percent: num(SECTION_WEIGHTS[key]) })}
              </span>
            </li>
          ))}
        </ul>

        {passed ? (
          <button
            type="button"
            onClick={() =>
              downloadCertificate(
                { name, title: certTitle, score, date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) },
                `lahjio-${examId}-certificate.png`
              )
            }
            className={buttonClass("go", "lg", "w-full")}
          >
            <Icon name="check" className="size-5" />
            {t("exam.certificate")}
          </button>
        ) : (
          <p className="text-center text-slate-600">{t("exam.retakeLater", { hours: num(24) })}</p>
        )}
        <Link to={backTo} className={buttonClass("secondary", "lg", "w-full")}>
          {t("exam.back")}
        </Link>
      </div>
    );
  }

  // ---------- Intro ----------
  const hoursLeft = Math.ceil(wait / 3600000);
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Link to={backTo} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-emerald-700">
        <Icon name="left" className="size-4 rtl:rotate-180" />
        {info.fastTrack ? t("nav.fastTrack") : `${info.level.cefr} · ${localized(info.level, "name")}`}
      </Link>
      <section className="rounded-[32px] bg-ink p-6 text-white sm:p-8">
        <p className="text-sm font-bold text-lime">{t("english.finalExam")}</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{title}</h1>
        <p className="mt-3 text-on-midnight">{t("exam.intro", { count: num(info.questions), pass: num(EXAM_PASS) })}</p>
        {result?.passed && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-lime px-3 py-2 text-sm font-bold text-ink">
            <Icon name="check" className="size-4" />
            {t("exam.alreadyPassed", { percent: num(result.best_score) })}
          </p>
        )}
      </section>

      <ul className={`${cardClass} divide-y divide-slate-100 px-5`}>
        {SECTIONS.map((key) => (
          <li key={key} className="flex items-center justify-between gap-3 py-3">
            <span className="font-semibold text-ink">{t(`exam.section.${key}`)}</span>
            <span className="text-sm text-slate-500">{t("exam.weight", { percent: num(SECTION_WEIGHTS[key]) })}</span>
          </li>
        ))}
      </ul>

      {!ready ? (
        <Alert tone="info">{t("exam.notReady")}</Alert>
      ) : done < lessons.length ? (
        <Alert tone="info">{t("exam.finishLessons", { done: num(done), total: num(lessons.length) })}</Alert>
      ) : wait > 0 ? (
        <Alert tone="info">{t("exam.waitRetake", { hours: num(hoursLeft) })}</Alert>
      ) : (
        <button type="button" onClick={start} className={buttonClass("go", "lg", "w-full")}>
          {result ? t("exam.retake") : t("exam.start")}
          <Icon name="right" className="size-5 rtl:rotate-180" />
        </button>
      )}
    </div>
  );
}
