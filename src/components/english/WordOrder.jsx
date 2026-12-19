import { useState } from "react";
import { CloseButton } from "../DarkStage";
import Icon from "../Icon";
import { useLocale } from "../../hooks/useLocale";
import { playWord } from "../../lib/speak";

// "Build the sentence": the learner sees the Bangla meaning and taps the
// English words in the right order. Tap a placed word to take it back.
// items: phrases to build; onFinish(correctCount) at the end.
// tiles: each item's words, already shuffled by the parent (in an event
// handler, because shuffling uses Math.random()).
export default function WordOrder({ items, tiles, closeTo, onFinish }) {
  const { t, num } = useLocale();
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState([]); // indexes into this item's tiles
  const [checked, setChecked] = useState(null); // null, true or false
  const [correct, setCorrect] = useState(0);

  const item = items[index];
  const words = tiles[index];
  const answer = placed.map((i) => words[i]).join(" ");

  function place(i) {
    if (checked !== null || placed.includes(i)) return;
    setPlaced([...placed, i]);
  }

  function unplace(position) {
    if (checked !== null) return;
    setPlaced(placed.filter((_, p) => p !== position));
  }

  function check() {
    const right = answer === item.english;
    setChecked(right);
    if (right) setCorrect(correct + 1);
    playWord(item);
  }

  function next() {
    if (index + 1 >= items.length) {
      onFinish(correct);
      return;
    }
    setIndex(index + 1);
    setPlaced([]);
    setChecked(null);
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <CloseButton to={closeTo} label={t("lesson.backToCourse")} />
        <p className="flex-1 text-sm font-bold text-lime">{t("exam.section.build")}</p>
        <span className="shrink-0 font-display font-extrabold">
          {num(index + 1)}/{num(items.length)}
        </span>
      </div>

      <div className="mt-5 rounded-[28px] bg-midnight-card px-5 py-6 text-center">
        <p className="text-sm text-on-midnight">{t("exam.buildPrompt")}</p>
        <p className="mt-2 text-2xl font-bold">{item.bangla}</p>
      </div>

      {/* The sentence being built */}
      <div
        className={`mt-4 flex min-h-20 flex-wrap content-start gap-2 rounded-[22px] border-2 border-dashed p-3 ${
          checked === null ? "border-midnight-line" : checked ? "border-lime" : "border-coral"
        }`}
      >
        {placed.map((tileIndex, position) => (
          <button
            key={`${tileIndex}-${position}`}
            type="button"
            onClick={() => unplace(position)}
            className="min-h-11 rounded-xl bg-paper px-3.5 font-bold text-ink"
          >
            {words[tileIndex]}
          </button>
        ))}
      </div>

      {/* The words to choose from */}
      <div className="mt-4 flex flex-wrap gap-2">
        {words.map((word, i) => (
          <button
            key={`${word}-${i}`}
            type="button"
            onClick={() => place(i)}
            disabled={placed.includes(i) || checked !== null}
            className="min-h-11 rounded-xl border border-midnight-line bg-midnight-card px-3.5 font-bold text-white disabled:opacity-30"
          >
            {word}
          </button>
        ))}
      </div>

      {checked === null ? (
        <button
          type="button"
          onClick={check}
          disabled={placed.length !== words.length}
          className="mt-auto flex min-h-14 w-full items-center justify-center rounded-[18px] bg-lime font-bold text-ink disabled:opacity-40"
        >
          {t("exam.check")}
        </button>
      ) : (
        <div className={`mt-auto flex items-center justify-between gap-3 rounded-[22px] px-4.5 py-3.5 text-ink ${checked ? "bg-lime" : "bg-coral"}`}>
          <span className="min-w-0">
            <span className="block font-bold">{checked ? t("quiz.right") : t("englishQuiz.answerWas")}</span>
            {!checked && <span className="block text-sm">{item.english}</span>}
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
