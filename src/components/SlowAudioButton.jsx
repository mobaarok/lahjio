import { useLocale } from "../hooks/useLocale";
import { playWord } from "../lib/speak";

// Plays a word slowly (70% speed), next to the normal play button, so
// learners can hear every sound. A white rounded square with "0.7×" on it
// (v3 lesson card design). The size matches AudioButton's "xl".
export default function SlowAudioButton({ item, className = "" }) {
  const { t } = useLocale();

  function handleClick(event) {
    event.stopPropagation(); // don't flip a flashcard underneath
    playWord(item, { rate: 0.7 });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={t("audio.slow")}
      title={t("audio.slow")}
      className={`inline-flex size-18 shrink-0 items-center justify-center rounded-3xl border border-slate-200 bg-white font-display text-[15px] font-extrabold text-ink transition hover:border-ink active:scale-95 ${className}`}
    >
      0.7×
    </button>
  );
}
