import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DarkStage } from "../../components/DarkStage";
import EnglishQuiz from "../../components/english/EnglishQuiz";
import SpeakPractice from "../../components/english/SpeakPractice";
import ResultScreen from "../../components/ResultScreen";
import { Alert, EmptyState, Spinner } from "../../components/ui";
import { useEnglish } from "../../hooks/useEnglish";
import { useLocale } from "../../hooks/useLocale";
import { useNow } from "../../hooks/useNow";
import { liveStreak, XP_CORRECT } from "../../lib/english/progress";
import { makeEnglishQuestions } from "../../lib/english/quiz";
import { dueItems, markToday, REVIEW_SIZE, SPEAK_SIZE, speakItems } from "../../lib/english/today";
import { shuffled } from "../../lib/format";
import { buttonClass } from "../../lib/styles";

// Two short Spoken English sessions for the Today plan:
//   #/english/practice/review  a quiz on up to 10 items that are due for review
//                              (spaced repetition: each answer moves the item's box)
//   #/english/practice/speak   say 5 phrases you've met aloud (record and compare,
//                              speech check), the hardest first
// Finishing one ticks it on the Today card (lib/english/today.js).
export default function EnglishPractice() {
  const { mode } = useParams();
  const { content, loading, error, progressLoading, progress, stats, recordAnswer } = useEnglish();
  const { t, num } = useLocale();
  const now = useNow();
  const [questions, setQuestions] = useState(null);
  const [speakList, setSpeakList] = useState(null);
  const [result, setResult] = useState(null); // { score, total, wrong }

  if (loading || progressLoading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const back = (
    <Link to="/english" className="font-semibold text-emerald-700">
      {t("english.backToLevels")}
    </Link>
  );

  // ---------- Speaking ----------
  if (mode === "speak") {
    const pool = speakItems(content, progress);
    if (pool.length === 0) return <EmptyState title={t("today.nothingToSpeak")}>{back}</EmptyState>;
    if (result) {
      return (
        <EmptyState title={t("today.speakDone")}>
          <Link to="/english" className={buttonClass("go", "lg", "mt-3")}>
            {t("today.backToToday")}
          </Link>
        </EmptyState>
      );
    }
    if (!speakList) {
      return (
        <StartScreen
          title={t("today.speak")}
          text={t("today.speakText", { count: num(Math.min(SPEAK_SIZE, pool.length)) })}
          // The first few hardest, mixed a little so it isn't always the same
          onStart={() => setSpeakList(shuffled(pool.slice(0, SPEAK_SIZE * 2)).slice(0, SPEAK_SIZE))}
        />
      );
    }
    return (
      <DarkStage>
        <SpeakPractice
          items={speakList}
          closeTo="/english"
          finishLabel={t("today.finish")}
          onFinish={() => {
            markToday("speak");
            setResult({ done: true });
          }}
        />
      </DarkStage>
    );
  }

  // ---------- Review ----------
  const due = dueItems(content, progress, now);
  if (result) {
    return (
      <ResultScreen
        title={t("today.reviewDone")}
        score={result.score}
        total={result.total}
        xp={result.score * XP_CORRECT}
        streak={liveStreak(stats, now)}
        praise={{ big: result.score === result.total ? "Excellent!" : "Well done!", small: t("today.reviewPraise") }}
        mistakes={result.wrong}
        mistakeRow={(item) => ({ big: item.english, small: item.bangla })}
      >
        <Link to="/english" className={buttonClass("go", "lg")}>
          {t("today.backToToday")}
        </Link>
      </ResultScreen>
    );
  }
  if (due.length === 0 && !questions) return <EmptyState title={t("today.nothingDue")}>{back}</EmptyState>;
  if (!questions) {
    return (
      <StartScreen
        title={t("today.review")}
        text={t("today.reviewText", { count: num(Math.min(REVIEW_SIZE, due.length)) })}
        onStart={() => setQuestions(makeEnglishQuestions(due.slice(0, REVIEW_SIZE), content.items))}
      />
    );
  }
  return (
    <DarkStage>
      <EnglishQuiz
        questions={questions}
        onAnswer={recordAnswer}
        closeTo="/english"
        onFinish={(score, wrong) => {
          markToday("review");
          setResult({ score, total: questions.length, wrong });
        }}
      />
    </DarkStage>
  );
}

function StartScreen({ title, text, onStart }) {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <section className="rounded-[32px] bg-ink p-6 text-white sm:p-8">
        <p className="text-sm font-bold text-lime">{t("today.title")}</p>
        <h1 className="mt-1 text-3xl font-extrabold">{title}</h1>
        <p className="mt-3 text-on-midnight">{text}</p>
      </section>
      <button type="button" onClick={onStart} className={buttonClass("go", "lg", "w-full")}>
        {t("today.begin")}
      </button>
      <Link to="/english" className={buttonClass("ghost", "lg", "w-full")}>
        {t("today.backToToday")}
      </Link>
    </div>
  );
}
