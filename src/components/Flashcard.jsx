import AudioButton from "./AudioButton";
import { useLocale } from "../hooks/useLocale";

const faceClass =
  "absolute inset-0 flex flex-col items-center justify-center rounded-[2.25rem] border-2 border-ink p-6 backface-hidden";

// A card that flips in 3D: the pronunciation (big) and Arabic (small) on the
// front, the meaning on the back. Bold design: a white card lying on a tilted
// coral card.
// The parent decides whether it is flipped.
export default function Flashcard({ word, flipped, onFlip }) {
  const { t, meaningOf, pronunciationOf, noteOf } = useLocale();

  return (
    <div className="relative mx-auto h-96 w-full max-w-xl perspective-distant">
      {/* The tilted coral card underneath (only a decoration) */}
      <div aria-hidden="true" className="absolute inset-0 translate-x-2 translate-y-3 rotate-2 rounded-[2.25rem] bg-coral" />
      <button
        type="button"
        onClick={onFlip}
        aria-label={t("flashcard.flip")}
        className={`relative h-full w-full transition-transform duration-500 transform-3d ${
          flipped ? "rotate-y-180" : ""
        }`}
      >
        {/* Front: pronunciation big, Arabic small */}
        <div className={`${faceClass} bg-white text-ink`} aria-hidden={flipped}>
          <p className="font-display text-4xl font-extrabold sm:text-5xl">{pronunciationOf(word)}</p>
          <p lang="ar" dir="rtl" className="mt-3 font-arabic text-2xl text-slate-600">
            {word.arabic}
          </p>
          <p className="mt-8 rounded-full bg-lime px-4 py-1.5 text-sm font-bold text-ink">{t("flashcard.tapHint")}</p>
        </div>

        {/* Back: meaning and pronunciation */}
        <div className={`${faceClass} rotate-y-180 bg-white`} aria-hidden={!flipped}>
          <p className="font-display text-3xl font-extrabold text-ink">{meaningOf(word)}</p>
          <p className="mt-3 text-lg font-semibold text-slate-700">{pronunciationOf(word)}</p>
          {/* "Good to know" note in a lime box */}
          {noteOf(word) && (
            <p className="mt-5 rounded-2xl bg-lime px-4 py-3 text-left text-sm text-ink">
              <strong>{t("lesson.note")}:</strong> {noteOf(word)}
            </p>
          )}
        </div>
      </button>

      {/* Outside the flip button, so it stays on top on both sides */}
      <AudioButton item={word} className="absolute top-4 right-4" />
    </div>
  );
}
