import { useEffect, useState } from "react";
import AudioButton from "./AudioButton";
import Icon from "./Icon";
import { useLocale } from "../hooks/useLocale";
import { playWord } from "../lib/speak";

// The three question types, in the order of the type chips
const TYPES = ["ar-bn", "bn-ar", "listen"];

// Shows one multiple-choice question at a time, in the Bold design:
// a row of progress dots, a big question, and big "pressable" answer cards.
// questions come from lib/quiz.js makeQuestions().
// onAnswer(itemId, correct) runs after every answer; onFinish(score) at the end.
// arabicFirst (reading courses) shows only the Arabic, so learners practise reading it.
export default function QuizRunner({ questions, onAnswer, onFinish, arabicFirst = false }) {
  const { t, num, meaningOf, pronunciationOf } = useLocale();
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [score, setScore] = useState(0);

  const question = questions[index];
  const answered = selectedId !== null;
  const isRight = selectedId === question.item.id;

  // Listen and read questions play the word as soon as they appear.
  // "Pick the Arabic" waits until it's answered, so the sound doesn't give it away.
  useEffect(() => {
    if (question.type !== "bn-ar") playWord(question.item);
  }, [question]);

  function choose(option) {
    if (answered) return;
    const correct = option.id === question.item.id;
    setSelectedId(option.id);
    if (question.type === "bn-ar") playWord(question.item); // hear the right answer
    if (correct) setScore((s) => s + 1);
    onAnswer?.(question.item.id, correct);
  }

  function next() {
    if (index + 1 >= questions.length) {
      onFinish(score);
      return;
    }
    setIndex(index + 1);
    setSelectedId(null);
  }

  // Colours each answer card: lime for right, coral for a wrong pick
  function optionClass(option) {
    const base = "w-full rounded-3xl border-2 px-5 py-4 text-left text-lg font-semibold text-ink transition";
    if (!answered) return `${base} border-ink bg-white press-shadow hover:bg-slate-100`;
    if (option.id === question.item.id) return `${base} border-ink bg-lime shadow-[0_4px_0_var(--color-ink)]`;
    if (option.id === selectedId) return `${base} border-red-700 bg-coral-soft shadow-[0_4px_0_var(--color-red-700)]`;
    return `${base} border-slate-200 bg-white opacity-50`;
  }

  // "bn-ar" questions show the meaning and ask for the Arabic
  const showArabicOptions = question.type === "bn-ar";

  return (
    <div className="mx-auto max-w-3xl">
      {/* "4 / 10", a dot for each question, and the number right so far */}
      <div className="mb-7 flex items-center gap-3">
        <span className="font-display text-xl font-extrabold whitespace-nowrap text-ink">
          {num(index + 1)} / {num(questions.length)}
        </span>
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {questions.map((q, i) => (
            <span
              key={i}
              className={`h-3 flex-1 rounded-full ${
                i < index || (i === index && answered) ? "bg-emerald-600" : i === index ? "bg-ink" : "bg-slate-200"
              }`}
            />
          ))}
        </div>
        <span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-sm font-bold whitespace-nowrap text-ink">
          {t("quiz.correctCount", { count: num(score) })}
        </span>
      </div>

      {/* Which kind of question this is */}
      <div className="mb-4 flex flex-wrap gap-2">
        {TYPES.map((type) => (
          <span
            key={type}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${
              type === question.type ? "bg-ink text-white" : "border-2 border-dashed border-slate-300 text-slate-500"
            }`}
          >
            {t(`quiz.type.${type}`)}
          </span>
        ))}
      </div>

      {/* The question */}
      <p className="text-lg font-semibold text-slate-700">{t(`quiz.prompt.${question.type}`)}</p>

      {question.type === "ar-bn" && (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          {/* Most learners can't read Arabic yet: pronunciation big, Arabic small below */}
          {arabicFirst ? (
            <p lang="ar" dir="rtl" className="font-arabic text-5xl font-bold text-ink">
              {question.item.arabic}
            </p>
          ) : (
            <div>
              <p className="font-display text-4xl leading-tight font-extrabold text-ink sm:text-5xl">
                <span className="rounded-xl bg-lime px-2 [box-decoration-break:clone]">{pronunciationOf(question.item)}</span>
              </p>
              <p lang="ar" dir="rtl" className="mt-2 font-arabic text-xl text-slate-600">
                {question.item.arabic}
              </p>
            </div>
          )}
          <AudioButton item={question.item} />
        </div>
      )}
      {question.type === "bn-ar" && (
        <p className="mt-3 font-display text-4xl leading-tight font-extrabold text-ink sm:text-5xl">
          <span className="rounded-xl bg-lime px-2 [box-decoration-break:clone]">“{meaningOf(question.item)}”</span>
        </p>
      )}
      {question.type === "listen" && (
        <div className="mt-3 flex items-center gap-4">
          <AudioButton item={question.item} size="lg" />
          {/* The pronunciation helps when the device voice is unclear */}
          <p className="font-display text-3xl font-extrabold text-ink">{pronunciationOf(question.item)}</p>
        </div>
      )}

      {/* The answers: big cards, two per row on wider screens */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {question.options.map((option) => (
          <button key={option.id} type="button" onClick={() => choose(option)} className={optionClass(option)}>
            {showArabicOptions && arabicFirst ? (
              <span lang="ar" dir="rtl" className="block text-center font-arabic text-3xl">
                {option.arabic}
              </span>
            ) : showArabicOptions ? (
              // Pronunciation big, the Arabic small under it
              <span className="block text-center">
                <span className="block font-display text-2xl font-extrabold">{pronunciationOf(option)}</span>
                <span lang="ar" dir="rtl" className="mt-1 block font-arabic text-base font-normal text-slate-600">
                  {option.arabic}
                </span>
              </span>
            ) : (
              <span className="block text-center">{meaningOf(option)}</span>
            )}
          </button>
        ))}
      </div>

      {/* After an answer: lime box when right, coral box when wrong, with the next button */}
      {answered && (
        <div
          className={`mt-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-ink p-5 ${
            isRight ? "bg-lime" : "bg-coral-soft"
          }`}
        >
          <div className="min-w-0">
            <p className="font-display text-2xl font-extrabold text-ink">{isRight ? t("quiz.right") : t("quiz.wrong")}</p>
            <p className="mt-1 text-sm text-ink">
              {pronunciationOf(question.item)} = {meaningOf(question.item)} ·{" "}
              <span lang="ar" dir="rtl">
                {question.item.arabic}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={next}
            autoFocus
            className="inline-flex min-h-13 items-center gap-2 rounded-full bg-ink px-7 font-bold text-lime hover:bg-slate-800"
          >
            {index + 1 >= questions.length ? t("quiz.seeResult") : t("quiz.next")}
            <Icon name="right" className="size-5 rtl:rotate-180" />
          </button>
        </div>
      )}
    </div>
  );
}
