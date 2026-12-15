import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AudioButton from "../components/AudioButton";
import { CloseButton, DarkStage } from "../components/DarkStage";
import Icon from "../components/Icon";
import QuizRunner from "../components/QuizRunner";
import SlowAudioButton from "../components/SlowAudioButton";
import ReplyBuilder from "../components/ReplyBuilder";
import ResultScreen from "../components/ResultScreen";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { lessonStates } from "../lib/courses";
import { XP_CORRECT, XP_LESSON, XP_WRONG } from "../lib/progress";
import { makeQuestions } from "../lib/quiz";
import { prepareReplies } from "../lib/reply";
import { buttonClass } from "../lib/styles";

// A lesson has three stages: learn each item, take a short quiz, see results.
// Lessons with "Build your reply" exercises (lib/reply.js) add one more stage
// between the quiz and the results.
// App.jsx gives this page a new key per lesson, so its state starts fresh.
export default function Lesson() {
  const { courseId, lessonId } = useParams();
  const { content, loading, error } = useContent();
  const progressState = useProgress();
  const { lessonProgress, recordAnswer, completeLesson } = progressState;
  const { t, num, contentLocale, meaningOf, pronunciationOf, noteOf, localized } = useLocale();

  const [stage, setStage] = useState("learn"); // "learn" | "quiz" | "reply" | "done"
  const [cardIndex, setCardIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [score, setScore] = useState(0);
  const [replies, setReplies] = useState([]);
  const [mistakes, setMistakes] = useState([]); // items answered wrong in the quiz

  // The lesson fills one screen (focus mode): start each card and stage at the
  // top, so the page never opens half scrolled
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage, cardIndex]);

  if (loading || progressState.loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const course = content.courses.find((c) => c.id === courseId);
  const lessonIndex = course?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  const lesson = course?.lessons[lessonIndex];

  if (!lesson) {
    return (
      <EmptyState title={t("lesson.notFound")}>
        <Link to="/courses" className="font-semibold text-emerald-700">{t("course.allCourses")}</Link>
      </EmptyState>
    );
  }

  const backLink = `/courses/${course.id}`;
  const state = lessonStates(course, lessonProgress)[lessonIndex];
  if (!state.unlocked) {
    return (
      <EmptyState title={t("lesson.lockedTitle")}>
        {t("lesson.lockedText")}{" "}
        <Link to={backLink} className="font-semibold text-emerald-700">{t("lesson.backToCourse")}</Link>
      </EmptyState>
    );
  }

  // Only published items reach learners; skip any that were archived
  const itemById = Object.fromEntries(content.items.map((i) => [i.id, i]));
  const items = (lesson.item_ids ?? []).map((id) => itemById[id]).filter(Boolean);
  const next = course.lessons[lessonIndex + 1];
  // Reading courses ("Read Arabic") show the Arabic big instead of the pronunciation
  const arabicFirst = course.type === "reading";

  if (items.length === 0) {
    return <EmptyState title={t("lesson.emptyTitle")}>{t("lesson.emptyText")}</EmptyState>;
  }

  function startQuiz() {
    setQuestions(makeQuestions(items, content.items, Math.min(items.length, 10)));
    setStage("quiz");
  }

  function finishQuiz(finalScore, wrongItems = []) {
    setScore(finalScore);
    setMistakes(wrongItems);
    // The lesson's best score comes from the quiz only, as before
    completeLesson(course.id, lesson.id, Math.round((finalScore / questions.length) * 100));
    const prepared = prepareReplies(lesson.reply_exercises, contentLocale);
    setReplies(prepared);
    setStage(prepared.length > 0 ? "reply" : "done");
  }

  function restart() {
    setCardIndex(0);
    setStage("learn");
  }

  if (stage === "done") {
    const wrong = questions.length - score;
    return (
      <ResultScreen
        title={t("lesson.done")}
        score={score}
        total={questions.length}
        xp={XP_LESSON + score * XP_CORRECT + wrong * XP_WRONG}
        subtitle={localized(lesson, "title")}
        mistakes={mistakes}
      >
        {next && (
          <Link to={`/courses/${course.id}/lessons/${next.id}`} className={buttonClass("go", "lg")}>
            {t("dashboard.nextLesson", { title: localized(next, "title") })}
          </Link>
        )}
        <button onClick={restart} className={buttonClass("secondary", "lg")}>
          {t("lesson.again")}
        </button>
        <Link to={backLink} className={buttonClass("ghost", "lg")}>
          {t("lesson.backToCourse")}
        </Link>
      </ResultScreen>
    );
  }

  if (stage === "reply") {
    return <ReplyBuilder replies={replies} itemById={itemById} onFinish={() => setStage("done")} />;
  }

  if (stage === "quiz") {
    return (
      <DarkStage>
        <QuizRunner
          questions={questions}
          onAnswer={recordAnswer}
          onFinish={finishQuiz}
          arabicFirst={arabicFirst}
          closeTo={backLink}
        />
      </DarkStage>
    );
  }

  // Learn stage: one item at a time
  const item = items[cardIndex];
  const isLast = cardIndex === items.length - 1;

  // v3 design: a midnight screen with a close button, a lime progress bar
  // and "5/8"; the item on a light card; the "Good to know" tip on a dark box
  // with a peach bulb; "previous" and a lime "next" button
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
          {t(`type.${item.type === "phrase" ? "phrase" : "word"}`)}
        </span>
      </div>

      {/* The item on a light card. Pronunciation first and big, so learners can
          say it straight away; Arabic below. Reading courses swap them, because
          reading the Arabic is the point. */}
      <div className="mt-4 flex min-h-64 flex-1 flex-col items-center justify-center gap-3 rounded-[32px] bg-paper px-5 py-6 text-center text-ink short:mt-2.5 short:min-h-0 short:gap-1.5 short:py-4">
        {arabicFirst ? (
          <>
            <p lang="ar" dir="rtl" className="font-arabic text-6xl leading-snug font-bold">
              {item.arabic}
            </p>
            <p className="text-2xl text-slate-600">{pronunciationOf(item)}</p>
          </>
        ) : (
          <>
            <p className="font-display text-4xl leading-tight font-extrabold sm:text-5xl short:text-3xl">{pronunciationOf(item)}</p>
            <p lang="ar" dir="rtl" className="font-arabic text-3xl text-slate-600 short:text-2xl">
              {item.arabic}
            </p>
          </>
        )}
        <p className="text-lg text-slate-500 short:text-base">{meaningOf(item)}</p>
        {/* Play, and play slowly */}
        <div className="mt-4 flex gap-3 short:mt-1">
          <AudioButton key={item.id} item={item} size="xl" tone="brand" autoPlay className="short:size-14" />
          <SlowAudioButton item={item} className="short:size-14" />
        </div>
      </div>

      {/* Optional tip from the item: when to say it, or why */}
      {noteOf(item) && (
        <div className="mt-4 flex gap-3 rounded-[22px] border border-midnight-line bg-midnight-card px-4.5 py-4 short:mt-2.5 short:py-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-coral text-ink">
            <Icon name="bulb" className="size-4.5" />
          </span>
          <div>
            <p className="text-[15px] font-bold text-[#ffb29e]">{t("lesson.note")}</p>
            <p className="mt-0.5 text-[15px] leading-relaxed text-on-brand short:text-sm short:leading-snug">{noteOf(item)}</p>
          </div>
        </div>
      )}

      <div className="mt-5 flex gap-3 short:mt-3">
        <button
          onClick={() => setCardIndex(cardIndex - 1)}
          disabled={cardIndex === 0}
          className="flex min-h-14 flex-1 items-center justify-center gap-1.5 rounded-[18px] border border-midnight-edge font-bold text-white transition hover:border-on-midnight disabled:opacity-40"
        >
          <Icon name="left" className="size-5 rtl:rotate-180" />
          {t("lesson.previous")}
        </button>
        <button
          onClick={isLast ? startQuiz : () => setCardIndex(cardIndex + 1)}
          className={buttonClass("go", "lg", "flex-[2]")}
        >
          {isLast ? t("lesson.startQuiz") : t("lesson.next")}
          <Icon name="right" className="size-5 rtl:rotate-180" />
        </button>
      </div>
    </DarkStage>
  );
}
