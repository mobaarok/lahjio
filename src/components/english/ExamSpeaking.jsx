import { useState } from "react";
import AudioButton from "../AudioButton";
import { CloseButton } from "../DarkStage";
import Icon from "../Icon";
import SpeechCheck from "./SpeechCheck";
import { useLocale } from "../../hooks/useLocale";
import { speechCheckSupported } from "../../lib/english/speech";
import { buttonClass } from "../../lib/styles";

// The speaking section of a final exam: say each sentence aloud.
// With the speech check, the score is the share of words it heard (the best
// of the learner's tries). Without it (browser can't, or the learner skips),
// the learner listens to the model and rates themself; the result then says
// "speaking: self-rated".
// onFinish(score 0..1, selfRated)
export default function ExamSpeaking({ items, closeTo, onFinish }) {
  const { t, num } = useLocale();
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState([]); // one per sentence
  const [current, setCurrent] = useState(null); // best score for this sentence
  const [selfRated, setSelfRated] = useState(!speechCheckSupported());

  const item = items[index];

  function next(score) {
    const all = [...scores, score];
    if (index + 1 >= items.length) {
      onFinish(all.reduce((a, b) => a + b, 0) / all.length, selfRated);
      return;
    }
    setScores(all);
    setIndex(index + 1);
    setCurrent(null);
  }

  return (
    <>
      <div className="flex items-center gap-3">
        <CloseButton to={closeTo} label={t("lesson.backToCourse")} />
        <p className="flex-1 text-sm font-bold text-lime">{t("exam.section.speaking")}</p>
        <span className="shrink-0 font-display font-extrabold">
          {num(index + 1)}/{num(items.length)}
        </span>
      </div>

      <div key={item.id} className="mt-5 flex flex-1 flex-col items-center justify-center gap-3 rounded-[32px] bg-paper px-5 py-6 text-center text-ink">
        <p className="text-sm text-slate-600">{t("exam.sayPrompt")}</p>
        <p className="font-display text-3xl leading-tight font-extrabold">{item.english}</p>
        <p className="text-slate-500">{item.bangla}</p>

        {selfRated ? (
          <>
            <AudioButton item={item} size="lg" tone="brand" />
            <p className="max-w-xs text-sm text-slate-600">{t("exam.selfRate")}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => next(1)} className={buttonClass("primary", "md")}>
                {t("exam.selfGood")}
              </button>
              <button type="button" onClick={() => next(0.5)} className={buttonClass("secondary", "md")}>
                {t("exam.selfOkay")}
              </button>
              <button type="button" onClick={() => next(0)} className={buttonClass("ghost", "md")}>
                {t("exam.selfNotYet")}
              </button>
            </div>
          </>
        ) : (
          <>
            <SpeechCheck text={item.english} onResult={(score) => setCurrent(Math.max(current ?? 0, score))} />
            <button type="button" onClick={() => setSelfRated(true)} className="min-h-11 text-sm font-semibold text-slate-500 underline">
              {t("exam.cantSpeak")}
            </button>
          </>
        )}
      </div>

      {!selfRated && (
        <button
          type="button"
          onClick={() => next(current ?? 0)}
          className={buttonClass("go", "lg", "mt-5 w-full")}
        >
          {current === null ? t("exam.skipSentence") : t("lesson.next")}
          <Icon name="right" className="size-5 rtl:rotate-180" />
        </button>
      )}
    </>
  );
}
