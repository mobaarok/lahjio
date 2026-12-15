import { useEffect, useState } from "react";
import AudioButton from "./AudioButton";
import { CloseButton } from "./DarkStage";
import Icon from "./Icon";
import { useLocale } from "../hooks/useLocale";
import { shuffled } from "../lib/format";
import { XP_CORRECT } from "../lib/progress";
import { playWord } from "../lib/speak";

// Shows one multiple-choice question at a time, in the v3 design (drawn on
// the midnight <DarkStage>): a bar per question (lime right, peach wrong,
// indigo now), the question on a dark card, the answers as big rows, and a
// lime or peach bar with the "next" button after each answer.
// questions come from lib/quiz.js makeQuestions().
// onAnswer(itemId, correct) runs after every answer (retries too).
// onFinish(score, wrongItems, stats) runs at the end. score and wrongItems
// count first tries only, out of questions.length; stats = { answers, correct }
// counts every answer, retries included (for XP).
// arabicFirst (reading courses) shows only the Arabic, so learners practise reading it.
// closeTo: where the close button goes (or onClose to run instead).
//
// A question answered wrong comes back once, RETRY_GAP questions later (or at
// the end), with its answers in a new order, so the learner gets it right
// before the quiz ends (learning-audit.md, B4).
const RETRY_GAP = 3;

export default function QuizRunner({ questions, onAnswer, onFinish, arabicFirst = false, closeTo, onClose }) {
  const { t, num, meaningOf, pronunciationOf } = useLocale();
  // The questions still to come, with retries added as the learner goes
  const [queue, setQueue] = useState(questions);
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [results, setResults] = useState([]); // true / false per answered question in the queue

  const question = queue[index];
  const answered = selectedId !== null;
  const isRight = selectedId === question.item.id;
  // "Listen" questions show no text until they're answered, so the learner
  // has to listen (learning-audit.md, B1)
  const hideText = question.type === "listen" && !answered;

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
    setResults([...results, correct]);
    onAnswer?.(question.item.id, correct);

    // Wrong the first time: put it back a few questions later
    if (!correct && !question.retry) {
      const retry = { ...question, retry: true, options: shuffled(question.options) };
      const at = Math.min(index + 1 + RETRY_GAP, queue.length);
      setQueue([...queue.slice(0, at), retry, ...queue.slice(at)]);
    }
  }

  function next() {
    if (index + 1 >= queue.length) {
      // Score and mistakes from first tries only
      const firstTries = queue.map((q, i) => ({ q, ok: results[i] })).filter(({ q }) => !q.retry);
      const score = firstTries.filter(({ ok }) => ok).length;
      const wrongItems = firstTries.filter(({ ok }) => ok === false).map(({ q }) => q.item);
      onFinish(score, wrongItems, { answers: results.length, correct: results.filter(Boolean).length });
      return;
    }
    setIndex(index + 1);
    setSelectedId(null);
  }

  // Colours each answer row: lime for right, peach for a wrong pick
  function optionClass(option) {
    const base = "flex min-h-15 short:min-h-12 w-full items-center justify-between gap-3 rounded-[18px] border px-4.5 py-3 text-start text-[17px] transition";
    if (!answered) return `${base} border-midnight-line bg-midnight-card font-semibold text-white hover:border-on-midnight`;
    if (option.id === question.item.id) return `${base} border-lime bg-lime font-bold text-ink`;
    if (option.id === selectedId) return `${base} border-coral bg-coral font-bold text-ink`;
    return `${base} border-midnight-line bg-midnight-card text-white opacity-40`;
  }

  // "bn-ar" questions show the meaning and ask for the Arabic
  const showArabicOptions = question.type === "bn-ar";
  const closeLabel = t("common.close");

  return (
    <div>
      {/* Close, a bar per question, and "4/10" */}
      <div className="flex items-center gap-3">
        <CloseButton to={closeTo} onClick={onClose} label={closeLabel} />
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {queue.map((q, i) => (
            <span
              key={i}
              className={`h-2 flex-1 rounded-full ${
                results[i] === true
                  ? "bg-lime"
                  : results[i] === false
                    ? "bg-coral"
                    : i === index
                      ? "bg-emerald-600"
                      : "bg-midnight-line"
              }`}
            />
          ))}
        </div>
        <span className="font-display font-extrabold whitespace-nowrap">
          {num(index + 1)}/{num(queue.length)}
        </span>
      </div>

      {/* The question ("Try this one again" on a retry) */}
      <p className="mt-6 text-[15px] text-on-midnight short:mt-3">
        {question.retry && <span className="font-bold text-coral">{t("quiz.retry")} · </span>}
        {t(`quiz.prompt.${question.type}`)}
      </p>
      <div className="mt-3 flex flex-col items-center gap-3.5 rounded-[30px] border border-midnight-line bg-midnight-card px-5 py-7 text-center short:mt-2 short:gap-1.5 short:py-4">
        {question.type === "bn-ar" ? (
          <p className="font-display text-3xl leading-tight font-extrabold">“{meaningOf(question.item)}”</p>
        ) : (
          <>
            <AudioButton item={question.item} size="xl" tone="brand" className="ring-[10px] ring-midnight-line short:size-14 short:ring-[6px]" />
            {/* Listen, before answering: only the play button.
                Reading courses: only the Arabic. Others: pronunciation big, Arabic small. */}
            {hideText ? null : arabicFirst && question.type === "ar-bn" ? (
              <p lang="ar" dir="rtl" className="mt-2 font-arabic text-5xl font-bold">
                {question.item.arabic}
              </p>
            ) : (
              <>
                <p className="mt-2 font-display text-[26px] leading-tight font-extrabold">{pronunciationOf(question.item)}</p>
                <p lang="ar" dir="rtl" className="font-arabic text-2xl text-on-brand">
                  {question.item.arabic}
                </p>
              </>
            )}
          </>
        )}
      </div>

      {/* The answers */}
      <div className="mt-4 flex flex-col gap-2.5 short:mt-3 short:gap-2">
        {question.options.map((option) => (
          <button key={option.id} type="button" onClick={() => choose(option)} className={optionClass(option)}>
            {showArabicOptions && arabicFirst ? (
              <span lang="ar" dir="rtl" className="font-arabic text-2xl">
                {option.arabic}
              </span>
            ) : showArabicOptions ? (
              // Pronunciation big, the Arabic small beside it
              <span className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-xl font-extrabold">{pronunciationOf(option)}</span>
                <span lang="ar" dir="rtl" className="font-arabic text-base font-normal opacity-75">
                  {option.arabic}
                </span>
              </span>
            ) : (
              <span>{meaningOf(option)}</span>
            )}
            {answered && option.id === question.item.id && <Icon name="check" className="size-5 shrink-0" />}
            {answered && option.id === selectedId && !isRight && <Icon name="x" className="size-5 shrink-0" />}
          </button>
        ))}
      </div>

      {/* Screen readers read this out when it changes ("Right" or "Wrong" and the
          answer). It is always on the page, because a live region added at the
          same time as its text is often not announced. */}
      <p role="status" className="sr-only">
        {answered && `${isRight ? t("quiz.right") : t("quiz.wrong")}. ${pronunciationOf(question.item)} = ${meaningOf(question.item)}`}
      </p>

      {/* After an answer: a lime bar when right, peach when wrong, with the next
          button. It sticks to the bottom of the screen, so it is always in view. */}
      {answered && (
        <div className={`sticky bottom-3 mt-5 flex items-center shadow-[0_12px_30px_-10px_rgba(0,0,0,0.6)] gap-3.5 rounded-[22px] p-4 text-ink ${isRight ? "bg-lime" : "bg-coral"}`}>
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink ${isRight ? "text-lime" : "text-coral"}`}>
            <Icon name={isRight ? "check" : "x"} className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-extrabold">
              {isRight ? `${t("quiz.right")} +${num(XP_CORRECT)} XP` : t("quiz.wrong")}
            </span>
            <span className="block truncate text-[13px]">
              {pronunciationOf(question.item)} = {meaningOf(question.item)}
            </span>
          </span>
          <button
            type="button"
            onClick={next}
            autoFocus
            className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-2xl bg-ink px-4.5 font-bold text-white hover:bg-slate-800"
          >
            {index + 1 >= queue.length ? t("quiz.seeResult") : t("quiz.next")}
            <Icon name="right" className="size-4 rtl:rotate-180" />
          </button>
        </div>
      )}
    </div>
  );
}
