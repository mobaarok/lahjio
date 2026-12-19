import { useState } from "react";
import { Link } from "react-router-dom";
import { CloseButton, DarkStage } from "../../components/DarkStage";
import Icon from "../../components/Icon";
import { useLocale } from "../../hooks/useLocale";
import { findLevel } from "../../lib/english/levels";
import { PLACEMENT, savePlacement, suggestLevel } from "../../lib/english/placement";
import { shuffled } from "../../lib/format";
import { buttonClass } from "../../lib/styles";

// The placement test (#/english/placement): 18 questions from A1 to B1, then
// a suggested starting level. Open to everyone, no login needed; the result
// is kept on the phone only.
export default function EnglishPlacement() {
  const { t, num, localized } = useLocale();
  const [questions, setQuestions] = useState(null); // null = not started
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState({}); // right answers per level
  const [result, setResult] = useState(null);

  function start() {
    // Shuffle the choices once, in this click (Math.random isn't allowed while rendering)
    setQuestions(PLACEMENT.map((q) => ({ ...q, answer: q.choices[0], shown: shuffled(q.choices) })));
    setIndex(0);
    setRight({});
    setResult(null);
  }

  function choose(choice) {
    const question = questions[index];
    const next = { ...right };
    if (choice === question.answer) next[question.level] = (next[question.level] ?? 0) + 1;
    setRight(next);
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }
    const level = suggestLevel(next);
    savePlacement(level);
    setResult(level);
  }

  // ---------- Result ----------
  if (result) {
    const level = findLevel(result);
    const total = Object.values(right).reduce((a, b) => a + b, 0);
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <section className="rounded-[32px] bg-emerald-600 p-6 text-center text-white sm:p-8">
          <p className="text-sm font-bold text-lime">{t("placement.title")}</p>
          <p className="mt-2 text-emerald-100">{t("placement.score", { right: num(total), total: num(PLACEMENT.length) })}</p>
          <h1 className="mt-3 text-3xl font-extrabold">{t("placement.suggest")}</h1>
          <p className="mt-2 font-display text-5xl font-extrabold text-lime">{level.cefr}</p>
          <p className="mt-1 text-xl font-bold">{localized(level, "name")}</p>
        </section>
        <Link to={`/english/levels/${level.id}`} className={buttonClass("go", "lg", "w-full")}>
          {t("placement.openLevel", { level: level.cefr })}
          <Icon name="right" className="size-5 rtl:rotate-180" />
        </Link>
        {["starter", "a1"].includes(level.id) && (
          <Link to="/english/fast-track" className={buttonClass("secondary", "lg", "w-full")}>
            {t("placement.tryFast")}
          </Link>
        )}
        <p className="text-center text-sm text-slate-500">{t("placement.anyLevel")}</p>
      </div>
    );
  }

  // ---------- Start screen ----------
  if (!questions) {
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <section className="rounded-[32px] bg-ink p-6 text-white sm:p-8">
          <p className="text-sm font-bold text-lime">{t("english.title")}</p>
          <h1 className="mt-1 text-3xl font-extrabold">{t("placement.title")}</h1>
          <p className="mt-3 text-on-midnight">{t("placement.intro", { count: num(PLACEMENT.length) })}</p>
        </section>
        <button type="button" onClick={start} className={buttonClass("go", "lg", "w-full")}>
          {t("placement.start")}
          <Icon name="right" className="size-5 rtl:rotate-180" />
        </button>
        <Link to="/english" className={buttonClass("ghost", "lg", "w-full")}>
          {t("english.backToLevels")}
        </Link>
      </div>
    );
  }

  // ---------- One question ----------
  const question = questions[index];
  return (
    <DarkStage>
      <div className="flex items-center gap-3">
        <CloseButton onClick={() => setQuestions(null)} label={t("common.close")} />
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-midnight-line">
          <div className="h-full rounded-full bg-lime" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
        </div>
        <span className="shrink-0 font-display font-extrabold">
          {num(index + 1)}/{num(questions.length)}
        </span>
      </div>
      <div className="mt-5 rounded-[28px] bg-midnight-card px-5 py-6 text-center">
        <p className="text-sm font-bold text-lime">{t(`placement.prompt.${question.kind}`)}</p>
        <p lang="en" className="mt-3 font-display text-2xl font-extrabold">{question.text}</p>
      </div>
      <div className="mt-4 flex flex-col gap-2.5">
        {question.shown.map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => choose(choice)}
            lang="en"
            className="flex min-h-15 w-full items-center rounded-[18px] border border-midnight-line bg-midnight-card px-4.5 py-3 text-start text-[17px] font-semibold text-white transition hover:border-on-midnight"
          >
            {choice}
          </button>
        ))}
      </div>
      <p className="mt-4 text-center text-sm text-on-midnight-faint">{t("placement.noIdea")}</p>
    </DarkStage>
  );
}
