import { useState } from "react";
import { Link } from "react-router-dom";
import { DarkStage } from "../components/DarkStage";
import QuizRunner from "../components/QuizRunner";
import ResultScreen from "../components/ResultScreen";
import { Alert, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useFocusSession } from "../hooks/useFocusMode";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { XP_CORRECT, XP_WRONG } from "../lib/progress";
import { makeQuestions } from "../lib/quiz";
import { buttonClass, cardClass, chipClass } from "../lib/styles";

const QUESTION_COUNT = 10;

// A 10-question multiple-choice quiz, optionally on one topic.
// Anyone can play; answers are only saved for logged-in learners.
export default function Quiz() {
  const { content, loading, error } = useContent();
  const { recordAnswer } = useProgress();
  const { user } = useAuth();
  const { t, num, localized } = useLocale();

  const [categoryId, setCategoryId] = useState("all");
  const [questions, setQuestions] = useState(null); // null = start screen
  const [finalScore, setFinalScore] = useState(null);
  const [mistakes, setMistakes] = useState([]); // items answered wrong
  const [xp, setXp] = useState(0); // from every answer, retries included
  // While questions or the result show, hide the menus (focus mode)
  useFocusSession(Boolean(questions));

  if (loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const pool = content.items;
  const topicItems = pool.filter((item) => categoryId === "all" || item.category_ids?.includes(categoryId));

  function start() {
    setQuestions(makeQuestions(topicItems, pool, QUESTION_COUNT));
    setFinalScore(null);
  }

  if (questions && finalScore !== null) {
    return (
      <ResultScreen
        title={t("quiz.done")}
        score={finalScore}
        total={questions.length}
        xp={xp}
        mistakes={mistakes}
      >
        <button onClick={start} className={buttonClass("go", "lg")}>
          {t("quiz.playAgain")}
        </button>
        <button onClick={() => setQuestions(null)} className={buttonClass("secondary", "lg")}>
          {t("quiz.otherTopic")}
        </button>
        {!user && (
          <Link to="/signup" className={buttonClass("ghost", "lg")}>
            {t("quiz.signupToSave")}
          </Link>
        )}
      </ResultScreen>
    );
  }

  if (questions) {
    return (
      <DarkStage>
        <QuizRunner
          questions={questions}
          onAnswer={recordAnswer}
          onFinish={(score, wrongItems, stats) => {
            setMistakes(wrongItems);
            setXp(stats.correct * XP_CORRECT + (stats.answers - stats.correct) * XP_WRONG);
            setFinalScore(score);
          }}
          onClose={() => setQuestions(null)}
        />
      </DarkStage>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-4xl font-extrabold text-ink sm:text-5xl">{t("nav.quiz")}</h1>
      <p className="mt-3 mb-7 text-lg text-slate-700">{t("quiz.subtitle", { count: num(QUESTION_COUNT) })}</p>

      <div className={`${cardClass} p-6`}>
        <p className="mb-4 font-display text-xl font-extrabold text-ink">{t("quiz.whichTopic")}</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setCategoryId("all")} className={chipClass(categoryId === "all")}>
            {t("filter.allTopics")}
          </button>
          {content.categories.map((c) => (
            <button key={c.id} onClick={() => setCategoryId(c.id)} className={chipClass(categoryId === c.id)}>
              {localized(c, "name")}
            </button>
          ))}
        </div>

        <button onClick={start} disabled={topicItems.length < 2} className={buttonClass("go", "lg", "mt-6 w-full")}>
          {t("quiz.start")}
        </button>
        {topicItems.length < 2 && <p className="mt-2 text-center text-sm text-slate-500">{t("quiz.notEnough")}</p>}
      </div>

      <p className="mt-8 text-center text-slate-600">
        {t("quiz.learnFirst")}{" "}
        <Link to="/practice" className="font-bold text-emerald-600 hover:underline">
          {t("quiz.practiceLink")}
        </Link>
      </p>
    </div>
  );
}
