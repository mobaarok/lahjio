import { useEffect, useState } from "react";
import AudioButton from "../AudioButton";
import { CloseButton } from "../DarkStage";
import Icon from "../Icon";
import { useLocale } from "../../hooks/useLocale";
import { playWord } from "../../lib/speak";

// The Spoken English quiz, one question at a time on the midnight DarkStage
// (same look as the Arabic QuizRunner). questions come from
// lib/english/quiz.js. onAnswer(itemId, correct) after each answer;
// onFinish(score, wrongItems) at the end.
export default function EnglishQuiz({ questions, onAnswer, onFinish, closeTo }) {
  const { t, num } = useLocale();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // the chosen item's id
  const [results, setResults] = useState([]); // true / false per question

  const question = questions[index];
  const answered = picked !== null;
  const right = picked === question.item.id;

  // "meaning" and "listen" questions play the English as they appear;
  // "english" waits, so the sound doesn't give the answer away
  useEffect(() => {
    if (question.kind !== "english") playWord(question.item);
  }, [question]);

  function choose(choice) {
    if (answered) return;
    const correct = choice.id === question.item.id;
    setPicked(choice.id);
    setResults([...results, correct]);
    if (question.kind === "english") playWord(question.item); // hear the right answer
    onAnswer?.(question.item.id, correct);
  }

  function next() {
    if (index + 1 >= questions.length) {
      const wrong = questions.filter((_, i) => !results[i]).map((q) => q.item);
      onFinish(results.filter(Boolean).length, wrong);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  }

  function choiceClass(choice) {
    const base = "flex min-h-15 w-full items-center justify-between gap-3 rounded-[18px] border px-4.5 py-3 text-start text-[17px] transition short:min-h-12";
    if (!answered) return `${base} border-midnight-line bg-midnight-card font-semibold text-white hover:border-on-midnight`;
    if (choice.id === question.item.id) return `${base} border-lime bg-lime font-bold text-ink`;
    if (choice.id === picked) return `${base} border-coral bg-coral font-bold text-ink`;
    return `${base} border-midnight-line bg-midnight-card text-on-midnight-faint`;
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <CloseButton to={closeTo} label={t("lesson.backToCourse")} />
        <div className="flex flex-1 gap-1">
          {questions.map((q, i) => (
            <span
              key={`${q.item.id}-${i}`}
              className={`h-2.5 flex-1 rounded-full ${
                i < results.length ? (results[i] ? "bg-lime" : "bg-coral") : i === index ? "bg-emerald-600" : "bg-midnight-line"
              }`}
            />
          ))}
        </div>
        <span className="shrink-0 font-display font-extrabold">
          {num(index + 1)}/{num(questions.length)}
        </span>
      </div>

      {/* The question on a dark card */}
      <div className="mt-5 rounded-[28px] bg-midnight-card px-5 py-6 text-center short:mt-3 short:py-4">
        <p className="text-sm font-bold text-lime">{t(`englishQuiz.prompt.${question.kind}`)}</p>
        {question.kind === "listen" ? (
          <div className="mt-4 flex justify-center">
            <AudioButton key={`${question.item.id}-${index}`} item={question.item} size="xl" tone="lime" />
          </div>
        ) : question.kind === "meaning" ? (
          <div className="mt-3 flex items-center justify-center gap-3">
            <p className="font-display text-3xl font-extrabold">{question.item.english}</p>
            <AudioButton key={`${question.item.id}-${index}`} item={question.item} size="md" tone="lime" />
          </div>
        ) : (
          <p className="mt-3 text-2xl font-bold">{question.item.bangla}</p>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2.5 short:mt-2.5">
        {question.choices.map((choice) => (
          <button key={choice.id} type="button" onClick={() => choose(choice)} disabled={answered} className={choiceClass(choice)}>
            <span>{choice[question.field]}</span>
            {answered && choice.id === question.item.id && <Icon name="check" className="size-5 shrink-0" />}
          </button>
        ))}
      </div>

      {answered && (
        <div className={`mt-auto flex items-center justify-between gap-3 rounded-[22px] px-4.5 py-3.5 ${right ? "bg-lime text-ink" : "bg-coral text-ink"} mt-5`}>
          <span className="min-w-0">
            <span className="block font-bold">{right ? t("quiz.right") : t("englishQuiz.answerWas")}</span>
            {!right && (
              <span className="block text-sm">
                {question.item.english} · {question.item.bangla}
              </span>
            )}
          </span>
          <button type="button" onClick={next} className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-2xl bg-ink px-5 font-bold text-white">
            {t("lesson.next")}
            <Icon name="right" className="size-5 rtl:rotate-180" />
          </button>
        </div>
      )}
    </>
  );
}
