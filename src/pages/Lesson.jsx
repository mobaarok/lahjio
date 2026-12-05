import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import AudioButton from "../components/AudioButton";
import Icon from "../components/Icon";
import QuizRunner from "../components/QuizRunner";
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

  function finishQuiz(finalScore) {
    setScore(finalScore);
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
      >
        {next && (
          <Link to={`/courses/${course.id}/lessons/${next.id}`} className={buttonClass("primary", "lg")}>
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
      <QuizRunner questions={questions} onAnswer={recordAnswer} onFinish={finishQuiz} arabicFirst={arabicFirst} />
    );
  }

  // Learn stage: one item at a time
  const item = items[cardIndex];
  const isLast = cardIndex === items.length - 1;

  return (
    <div className="mx-auto max-w-xl">
      {/* Round close button, a thick lime progress bar and "5/8" (Bold design) */}
      <div className="mb-5 flex items-center gap-3">
        <Link
          to={backLink}
          aria-label={t("lesson.backToCourse")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink text-ink hover:bg-slate-100"
        >
          <Icon name="x" className="size-5" />
        </Link>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full border-2 border-ink bg-lime transition-all"
            style={{ width: `${((cardIndex + 1) / items.length) * 100}%` }}
          />
        </div>
        <span className="shrink-0 font-display text-lg font-extrabold text-ink">
          {num(cardIndex + 1)}/{num(items.length)}
        </span>
      </div>

      {/* The item on a solid indigo card */}
      <div className="rounded-[2rem] bg-emerald-600 p-6 text-white sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-bold tracking-wide text-emerald-100 uppercase">
            {localized(lesson, "title")} · {t("lesson.learn")}
          </p>
          <AudioButton key={item.id} item={item} size="lg" autoPlay />
        </div>
        {/* Pronunciation first and big, so learners can say it straight away; Arabic below.
            Reading courses swap them, because reading the Arabic is the point. */}
        {arabicFirst ? (
          <>
            <p lang="ar" dir="rtl" className="mt-4 font-arabic text-6xl leading-snug font-bold">
              {item.arabic}
            </p>
            <p className="mt-2 text-2xl text-emerald-100">{pronunciationOf(item)}</p>
          </>
        ) : (
          <>
            <p className="mt-4 font-display text-4xl leading-tight font-extrabold sm:text-5xl">{pronunciationOf(item)}</p>
            <p lang="ar" dir="rtl" className="mt-2 font-arabic text-2xl text-emerald-100">
              {item.arabic}
            </p>
          </>
        )}
        <p className="mt-6 border-t-2 border-dashed border-white/40 pt-4 font-display text-2xl font-extrabold">
          {meaningOf(item)}
        </p>
      </div>

      {/* Optional tip from the item: when to say it, or why (lime box) */}
      {noteOf(item) && (
        <div className="mt-4 rounded-3xl border-2 border-ink bg-lime p-4 text-start text-ink">
          <p className="text-sm font-bold">{t("lesson.note")}</p>
          <p className="mt-1">{noteOf(item)}</p>
        </div>
      )}

      {/* Round "previous" button and a big ink "next" button */}
      <div className="mt-6 flex gap-3">
        <button
          onClick={() => setCardIndex(cardIndex - 1)}
          disabled={cardIndex === 0}
          aria-label={t("lesson.previous")}
          title={t("lesson.previous")}
          className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white text-ink hover:bg-slate-100 disabled:opacity-40"
        >
          <Icon name="left" className="size-6 rtl:rotate-180" />
        </button>
        <button
          onClick={isLast ? startQuiz : () => setCardIndex(cardIndex + 1)}
          className="flex min-h-16 flex-1 items-center justify-center gap-2 rounded-full bg-ink text-lg font-bold text-lime hover:bg-slate-800"
        >
          {isLast ? t("lesson.startQuiz") : t("lesson.next")}
          <Icon name="right" className="size-5 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
}
