import { useEffect, useRef, useState } from "react";
import AudioButton from "../AudioButton";
import { CloseButton } from "../DarkStage";
import Icon from "../Icon";
import SlowAudioButton from "../SlowAudioButton";
import SpeechCheck from "./SpeechCheck";
import { useLocale } from "../../hooks/useLocale";
import { buttonClass } from "../../lib/styles";

// "Say it": the speaking step of a Spoken English lesson (speak early and
// often; shadowing). For each item the learner
//   1. hears the native audio,
//   2. records themself saying it (the phone's microphone),
//   3. plays their own voice next to the native one and compares.
// The recording stays on the phone (a blob in memory) and is never uploaded.
// 4. optionally, checks it with the speech check (SpeechCheck.jsx).
// Without a microphone (or if the learner says no), it's listen and repeat:
// they say it aloud themself.
// onFinish() when every item is done. finishLabel: the last button's text
// (in a lesson the quiz comes next, so by default "Start the quiz").
export default function SpeakPractice({ items, closeTo, onFinish, finishLabel }) {
  const { t, num } = useLocale();
  const [index, setIndex] = useState(0);
  const item = items[index];
  const isLast = index === items.length - 1;

  return (
    <>
      <div className="flex items-center gap-3">
        <CloseButton to={closeTo} label={t("lesson.backToCourse")} />
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-midnight-line">
          <div className="h-full rounded-full bg-lime transition-all" style={{ width: `${((index + 1) / items.length) * 100}%` }} />
        </div>
        <span className="shrink-0 font-display font-extrabold">
          {num(index + 1)}/{num(items.length)}
        </span>
      </div>
      <p className="mt-4 text-sm font-bold text-lime short:mt-2.5">{t("speak.title")}</p>
      <p className="text-sm text-on-midnight">{t("speak.intro")}</p>

      {/* key: a fresh recorder for every item */}
      <SpeakCard key={item.id} item={item} />

      <button
        type="button"
        onClick={isLast ? onFinish : () => setIndex(index + 1)}
        className={buttonClass("go", "lg", "mt-5 w-full short:mt-3")}
      >
        {isLast ? (finishLabel ?? t("lesson.startQuiz")) : t("speak.next")}
        <Icon name="right" className="size-5 rtl:rotate-180" />
      </button>
    </>
  );
}

// One item: the native audio, a record button and "my voice"
function SpeakCard({ item }) {
  const { t } = useLocale();
  // "idle" | "recording" | "recorded" | "denied" (no microphone, or not allowed)
  const [state, setState] = useState(() =>
    typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia ? "denied" : "idle"
  );
  const [myVoice, setMyVoice] = useState(null); // a blob: URL of the recording
  const recorder = useRef(null);

  // Free the recording's memory when it's replaced or the card goes away
  useEffect(() => {
    return () => {
      if (myVoice) URL.revokeObjectURL(myVoice);
    };
  }, [myVoice]);

  // Stop the microphone if the learner leaves while recording
  useEffect(() => {
    return () => recorder.current?.stream.getTracks().forEach((track) => track.stop());
  }, []);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (event) => chunks.push(event.data);
      rec.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setMyVoice(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
        setState("recorded");
      };
      recorder.current = rec;
      rec.start();
      setState("recording");
    } catch {
      setState("denied"); // no microphone, or the learner said no
    }
  }

  function stopRecording() {
    recorder.current?.stop();
  }

  function playMine() {
    if (myVoice) new Audio(myVoice).play().catch(() => {});
  }

  return (
    <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-3 rounded-[32px] bg-paper px-5 py-6 text-center text-ink short:mt-2.5 short:gap-2 short:py-4">
      <p className="font-display text-4xl leading-tight font-extrabold short:text-3xl">{item.english}</p>
      <p className="text-lg text-slate-600">{item.bn_helper}</p>
      <p className="text-slate-500">{item.bangla}</p>

      <div className="mt-2 flex items-center gap-3">
        <AudioButton item={item} size="xl" tone="brand" autoPlay className="short:size-14" />
        <SlowAudioButton item={item} className="short:size-14" />
      </div>

      {state === "denied" ? (
        // Listen and repeat only
        <p className="mt-2 max-w-xs text-sm text-slate-600">{t("speak.noMic")}</p>
      ) : (
        <div className="mt-2 flex flex-wrap justify-center gap-2.5">
          {state === "recording" ? (
            <button type="button" onClick={stopRecording} className={buttonClass("danger", "lg")}>
              <span className="size-3 animate-pulse rounded-full bg-ink" />
              {t("speak.stop")}
            </button>
          ) : (
            <button type="button" onClick={startRecording} className={buttonClass("primary", "lg")}>
              <span className="size-3 rounded-full bg-coral" />
              {state === "recorded" ? t("speak.again") : t("speak.record")}
            </button>
          )}
          {state === "recorded" && (
            <button type="button" onClick={playMine} className={buttonClass("secondary", "lg")}>
              <Icon name="volume" className="size-5" />
              {t("speak.playMine")}
            </button>
          )}
        </div>
      )}
      {state === "recorded" && <p className="text-sm text-slate-500">{t("speak.compare")}</p>}
      <SpeechCheck text={item.english} />
    </div>
  );
}
