import { useEffect, useRef, useState } from "react";
import Icon from "../Icon";
import { useLocale } from "../../hooks/useLocale";
import { compareSpeech, giveSpeechConsent, hasSpeechConsent, listenOnce, speechCheckSupported } from "../../lib/english/speech";
import { buttonClass } from "../../lib/styles";

// "Check my speaking": the learner says the sentence, the browser's speech
// recognition writes down what it heard, and each word turns lime (heard) or
// peach (missed). Before the first use a notice says the voice goes to Google
// (lib/english/speech.js). Shows nothing in browsers without speech recognition.
// onResult(score 0..1) after each check (optional, used by the final exam).
export default function SpeechCheck({ text, onResult }) {
  const { t, num } = useLocale();
  const [state, setState] = useState("idle"); // "idle" | "notice" | "listening" | "done" | "error"
  const [result, setResult] = useState(null);
  const listening = useRef(null);

  // Stop listening if the learner leaves the card
  useEffect(() => () => listening.current?.stop(), []);

  if (!speechCheckSupported()) return null;

  async function start() {
    if (!hasSpeechConsent()) {
      setState("notice");
      return;
    }
    setState("listening");
    setResult(null);
    try {
      listening.current = listenOnce();
      const guesses = await listening.current.promise;
      const compared = compareSpeech(text, guesses);
      setResult({ ...compared, heard: guesses[0] ?? "" });
      setState("done");
      onResult?.(compared.score);
    } catch {
      setState("error");
    } finally {
      listening.current = null;
    }
  }

  function agree() {
    giveSpeechConsent();
    setState("idle");
    start();
  }

  if (state === "notice") {
    return (
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-start">
        <p className="font-bold text-ink">{t("speech.noticeTitle")}</p>
        <p className="mt-1 text-sm text-slate-600">{t("speech.noticeText")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={agree} className={buttonClass("primary", "sm")}>
            {t("speech.agree")}
          </button>
          <button type="button" onClick={() => setState("idle")} className={buttonClass("ghost", "sm")}>
            {t("speech.skip")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-2">
      {state === "listening" ? (
        <button type="button" onClick={() => listening.current?.stop()} className={buttonClass("danger", "md")}>
          <span className="size-3 animate-pulse rounded-full bg-ink" />
          {t("speech.listening")}
        </button>
      ) : (
        <button type="button" onClick={start} className={buttonClass("secondary", "md")}>
          <Icon name="check" className="size-4" />
          {state === "done" ? t("speech.again") : t("speech.check")}
        </button>
      )}

      {state === "error" && <p className="text-sm text-coral-ink">{t("speech.error")}</p>}

      {state === "done" && result && (
        <div className="w-full rounded-2xl bg-white p-3 text-center">
          {result.heard ? (
            <>
              <p className="flex flex-wrap justify-center gap-1.5">
                {result.words.map((w, i) => (
                  <span
                    key={`${w.word}-${i}`}
                    className={`rounded-lg px-2 py-0.5 font-bold ${w.heard ? "bg-lime-soft text-zest-ink" : "bg-coral-soft text-coral-ink"}`}
                  >
                    {w.word}
                  </span>
                ))}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {result.score === 1
                  ? t("speech.perfect")
                  : t("speech.score", { percent: num(Math.round(result.score * 100)) })}
              </p>
              <p className="mt-1 text-xs text-slate-500">{t("speech.heard", { text: result.heard })}</p>
            </>
          ) : (
            <p className="text-sm text-slate-600">{t("speech.nothing")}</p>
          )}
        </div>
      )}
    </div>
  );
}
