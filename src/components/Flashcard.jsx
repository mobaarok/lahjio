import AudioButton from "./AudioButton";
import { useLocale } from "../hooks/useLocale";

const faceClass =
  "absolute inset-0 flex flex-col items-center justify-center gap-2.5 rounded-[32px] bg-emerald-600 px-6 py-8 text-center text-white backface-hidden";

// A card that flips in 3D, built like the "Flashcards" artboard of the v3
// design: an indigo card on a stack of two lighter cards. The front shows the
// pronunciation (big) and Arabic (small); the back shows the meaning, the
// pronunciation and the "Good to know" note.
// box: the card's spaced-repetition box (0-5), shown as a small label.
// The parent decides whether it is flipped.
export default function Flashcard({ word, flipped, onFlip, box }) {
  const { t, num, meaningOf, pronunciationOf, noteOf } = useLocale();

  // The small "Box 2" label (only for cards the learner has seen before)
  const boxLabel = box != null && (
    <span className="absolute top-5 left-5 rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-bold rtl:right-5 rtl:left-auto">
      {t("flashcard.box", { n: num(box) })}
    </span>
  );

  return (
    <div className="relative mx-auto h-[26rem] w-full max-w-xl perspective-distant short:h-80">
      {/* The stack behind the card (only a decoration) */}
      <div aria-hidden="true" className="absolute inset-x-6 top-6 -bottom-2.5 rounded-[32px] bg-emerald-100" />
      <div aria-hidden="true" className="absolute inset-x-3 top-3 bottom-0 rounded-[32px] bg-emerald-400" />

      <button
        type="button"
        onClick={onFlip}
        aria-label={t("flashcard.flip")}
        className={`relative h-[calc(100%-0.75rem)] w-full transition-transform duration-500 transform-3d ${
          flipped ? "rotate-y-180" : ""
        }`}
      >
        {/* Front: pronunciation big, Arabic small */}
        <div className={faceClass} aria-hidden={flipped}>
          {boxLabel}
          <p className="font-display text-4xl leading-tight font-extrabold sm:text-5xl">{pronunciationOf(word)}</p>
          <p lang="ar" dir="rtl" className="font-arabic text-3xl text-emerald-100">
            {word.arabic}
          </p>
          <p className="mt-6 rounded-full bg-emerald-700 px-4 py-1.5 text-sm font-bold">{t("flashcard.tapHint")}</p>
        </div>

        {/* Back: meaning, pronunciation and the note */}
        <div className={`${faceClass} rotate-y-180`} aria-hidden={!flipped}>
          {boxLabel}
          <p className="font-display text-3xl leading-tight font-extrabold">{meaningOf(word)}</p>
          <div className="my-1.5 h-0.5 w-15 bg-emerald-400" />
          <p className="text-lg font-semibold text-emerald-100">{pronunciationOf(word)}</p>
          {noteOf(word) && <p className="mt-2 max-w-sm text-sm leading-relaxed text-emerald-100">{noteOf(word)}</p>}
        </div>
      </button>

      {/* Outside the flip button, so it stays on top on both sides */}
      <AudioButton item={word} tone="lime" className="absolute top-3.5 right-3.5 rtl:right-auto rtl:left-3.5" />
    </div>
  );
}
