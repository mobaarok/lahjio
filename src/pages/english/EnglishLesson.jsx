import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import AudioButton from "../../components/AudioButton";
import { CloseButton, DarkStage } from "../../components/DarkStage";
import EnglishQuiz from "../../components/english/EnglishQuiz";
import SpeakPractice from "../../components/english/SpeakPractice";
import Icon from "../../components/Icon";
import ResultScreen from "../../components/ResultScreen";
import SlowAudioButton from "../../components/SlowAudioButton";
import { Alert, EmptyState, Spinner } from "../../components/ui";
import { useEnglish } from "../../hooks/useEnglish";
import { useLocale } from "../../hooks/useLocale";
import { useNow } from "../../hooks/useNow";
import { lessonStates } from "../../lib/courses";
import { liveStreak, XP_CORRECT, XP_LESSON } from "../../lib/english/progress";
import { makeEnglishQuestions } from "../../lib/english/quiz";
import { markToday } from "../../lib/english/today";
import { buttonClass } from "../../lib/styles";

// Below this quiz score the lesson isn't completed yet (same as Arabic)
const PASS_MARK = 70;

// Levels where the Bangla-letter helper shows on every card; from A2 it
// shows only on tap, and from B1 it's gone (GUIDELINE.md: help that fades)
const HELPER_ALWAYS = ["starter", "a1"];

// A Spoken English lesson, in four stages (GUIDELINE.md, "Lesson design"):
//   learn: one card per item (English big, audio, Bangla meaning, helper, note)
//   speak: say each item aloud, record yourself and compare (SpeakPractice)
//   quiz:  three kinds of questions (lib/english/quiz.js)
//   done:  results; 70% or more completes the lesson and opens the next one
export default function EnglishLesson() {
  const { courseId, lessonId } = useParams();
  // Opened from the Fast track (?fast=1): not locked behind the lessons it
  // skips, and "close" goes back to the Fast track
  const [searchParams] = useSearchParams();
  const fromFastTrack = searchParams.get("fast") === "1";
  const english = useEnglish();
  const { content, loading, error, progressLoading, lessonProgress, stats, recordAnswer, completeLesson } = english;
  const { t, num, localized } = useLocale();
  const now = useNow();

  const [stage, setStage] = useState("learn"); // "learn" | "speak" | "quiz" | "done"
  const [cardIndex, setCardIndex] = useState(0);
  const [showHelper, setShowHelper] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState([]);

  // Each card and stage starts at the top of the screen
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage, cardIndex]);

  if (loading || progressLoading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const course = content.courses.find((c) => c.id === courseId);
  const lessonIndex = course?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  const lesson = course?.lessons[lessonIndex];
  if (!lesson) {
    return (
      <EmptyState title={t("lesson.notFound")}>
        <Link to="/english" className="font-semibold text-emerald-700">{t("english.backToLevels")}</Link>
      </EmptyState>
    );
  }

  const backLink = fromFastTrack ? "/english/fast-track" : `/english/courses/${course.id}`;
  if (!fromFastTrack && !lessonStates(course, lessonProgress)[lessonIndex].unlocked) {
    return (
      <EmptyState title={t("lesson.lockedTitle")}>
        {t("lesson.lockedText")}{" "}
        <Link to={backLink} className="font-semibold text-emerald-700">{t("lesson.backToCourse")}</Link>
      </EmptyState>
    );
  }

  const itemById = Object.fromEntries(content.items.map((i) => [i.id, i]));
  const items = (lesson.item_ids ?? []).map((id) => itemById[id]).filter(Boolean);
  if (items.length === 0) return <EmptyState title={t("lesson.emptyTitle")}>{t("lesson.emptyText")}</EmptyState>;
  const next = course.lessons[lessonIndex + 1];
  const helperAlways = HELPER_ALWAYS.includes(course.level);
  const helperOnTap = course.level === "a2";

  function startQuiz() {
    // Wrong answers come from this unit's other items too
    const unitIds = new Set(course.lessons.flatMap((l) => l.item_ids ?? []));
    const pool = content.items.filter((i) => unitIds.has(i.id));
    setQuestions(makeEnglishQuestions(items, pool));
    setStage("quiz");
  }

  function finishQuiz(finalScore, wrong) {
    setScore(finalScore);
    setMistakes(wrong);
    const percent = Math.round((finalScore / items.length) * 100);
    if (percent >= PASS_MARK) {
      completeLesson(course.id, lesson.id, percent);
      markToday("lesson"); // ticks the lesson on the Today card
    }
    setStage("done");
  }

  function restart() {
    setCardIndex(0);
    setShowHelper(false);
    setStage("learn");
  }

  if (stage === "done") {
    const passed = Math.round((score / items.length) * 100) >= PASS_MARK;
    const percent = items.length > 0 ? score / items.length : 0;
    return (
      <ResultScreen
        title={passed ? t("lesson.done") : t("lesson.notPassed")}
        subtitle={passed ? localized(lesson, "title") : t("lesson.passMark", { percent: num(PASS_MARK) })}
        score={score}
        total={items.length}
        xp={score * XP_CORRECT + (passed ? XP_LESSON : 0)}
        streak={liveStreak(stats, now)}
        // The praise is English on purpose: a real phrase to learn, with its Bangla meaning
        praise={{ big: percent === 1 ? "Excellent!" : percent >= 0.7 ? "Great job!" : "Keep going!", small: t(`english.praise.${percent === 1 ? "perfect" : percent >= 0.7 ? "great" : "keepGoing"}`) }}
        mistakes={mistakes}
        mistakeRow={(item) => ({ big: item.english, small: item.bangla })}
      >
        {passed && next && !fromFastTrack && (
          <Link to={`/english/courses/${course.id}/lessons/${next.id}`} className={buttonClass("go", "lg")}>
            {t("dashboard.nextLesson", { title: localized(next, "title") })}
          </Link>
        )}
        {!passed && (
          <button type="button" onClick={startQuiz} className={buttonClass("go", "lg")}>
            {t("english.quizAgain")}
          </button>
        )}
        <button type="button" onClick={restart} className={buttonClass("secondary", "lg")}>
          {t("lesson.again")}
        </button>
        <Link to={backLink} className={buttonClass("ghost", "lg")}>
          {t("lesson.backToCourse")}
        </Link>
      </ResultScreen>
    );
  }

  if (stage === "quiz") {
    return (
      <DarkStage>
        <EnglishQuiz questions={questions} onAnswer={recordAnswer} onFinish={finishQuiz} closeTo={backLink} />
      </DarkStage>
    );
  }

  if (stage === "speak") {
    return (
      <DarkStage>
        <SpeakPractice items={items} closeTo={backLink} onFinish={startQuiz} />
      </DarkStage>
    );
  }

  // ---------- Learn stage: one card per item ----------
  const item = items[cardIndex];
  const isLast = cardIndex === items.length - 1;
  const note = localized(item, "note");

  function goTo(index) {
    setCardIndex(index);
    setShowHelper(false);
  }

  return (
    <DarkStage>
      <div className="flex items-center gap-3">
        <CloseButton to={backLink} label={t("lesson.backToCourse")} />
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-midnight-line">
          <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${((cardIndex + 1) / items.length) * 100}%` }} />
        </div>
        <span className="shrink-0 font-display font-extrabold">
          {num(cardIndex + 1)}/{num(items.length)}
        </span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 short:mt-2.5">
        <span className="min-w-0 truncate text-sm text-on-midnight">{localized(lesson, "title")}</span>
        <span className="shrink-0 rounded-full bg-midnight-card px-2.5 py-1 text-xs font-bold text-lime">
          {t(`type.${item.type === "word" ? "word" : "phrase"}`)}
        </span>
      </div>

      {/* The item: English big (that's what we learn), then how to say it
          in Bangla letters (fades by level), then the Bangla meaning */}
      <div className="mt-4 flex min-h-64 flex-1 flex-col items-center justify-center gap-3 rounded-[32px] bg-paper px-5 py-6 text-center text-ink short:mt-2.5 short:min-h-0 short:gap-1.5 short:py-4">
        <p lang="en" className="font-display text-4xl leading-tight font-extrabold sm:text-5xl short:text-3xl">{item.english}</p>
        {helperAlways || showHelper ? (
          <p className="text-2xl text-slate-600 short:text-xl">{item.bn_helper}</p>
        ) : (
          helperOnTap && (
            <button type="button" onClick={() => setShowHelper(true)} className="min-h-11 rounded-xl px-3 text-sm font-bold text-emerald-700">
              {t("english.showHelper")}
            </button>
          )
        )}
        <p className="text-lg text-slate-500 short:text-base">{item.bangla}</p>
        <div className="mt-4 flex gap-3 short:mt-1">
          <AudioButton key={item.id} item={item} size="xl" tone="brand" autoPlay className="short:size-14" />
          <SlowAudioButton item={item} className="short:size-14" />
        </div>
      </div>

      {note && (
        <div className="mt-4 flex gap-3 rounded-[22px] border border-midnight-line bg-midnight-card px-4.5 py-4 short:mt-2.5 short:py-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-coral text-ink">
            <Icon name="bulb" className="size-4.5" />
          </span>
          <div>
            <p className="text-[15px] font-bold text-[#ffb29e]">{t("lesson.note")}</p>
            <p className="mt-0.5 text-[15px] leading-relaxed text-on-brand short:text-sm short:leading-snug">{note}</p>
          </div>
        </div>
      )}

      <div className="mt-5 flex gap-3 short:mt-3">
        <button
          type="button"
          onClick={() => goTo(cardIndex - 1)}
          disabled={cardIndex === 0}
          className="flex min-h-14 flex-1 items-center justify-center gap-1.5 rounded-[18px] border border-midnight-edge font-bold text-white transition hover:border-on-midnight disabled:opacity-40"
        >
          <Icon name="left" className="size-5 rtl:rotate-180" />
          {t("lesson.previous")}
        </button>
        <button
          type="button"
          onClick={isLast ? () => setStage("speak") : () => goTo(cardIndex + 1)}
          className={buttonClass("go", "lg", "flex-[2]")}
        >
          {isLast ? t("speak.start") : t("lesson.next")}
          <Icon name="right" className="size-5 rtl:rotate-180" />
        </button>
      </div>
    </DarkStage>
  );
}
