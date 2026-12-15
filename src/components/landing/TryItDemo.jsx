import { useState } from "react";
import { Link } from "react-router-dom";
import AudioButton from "../AudioButton";
import { useLocale } from "../../hooks/useLocale";
import { zestButton } from "./landingStyles";

// One real question on the landing page, so visitors can try before signing up.
// The word is the real item s7-d2-09 (Survival Arabic, day 2) with its own
// audio file; the wrong answers are plain text, not items.
const word = {
  id: "s7-d2-09",
  arabic: "شكراً",
  bangla: "ধন্যবাদ",
  english: "Thank you",
  bn_transliteration: "শুকরান",
  en_transliteration: "shukran",
  audio: "audio/s7-d2-09.mp3",
};
const options = [
  { id: "a", bangla: "বিদায়", english: "Goodbye" },
  { id: word.id, bangla: word.bangla, english: word.english },
  { id: "b", bangla: "পানি", english: "Water" },
  { id: "c", bangla: "আগামীকাল", english: "Tomorrow" },
];

export default function TryItDemo() {
  const { t, meaningOf, pronunciationOf } = useLocale();
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;

  // Before answering all options are white; after, the right one turns lime
  // and a wrong pick turns peach
  function optionClass(option) {
    const base = "min-h-15 rounded-[18px] border px-4 py-3 text-lg font-semibold transition";
    if (!answered) return `${base} border-sand-line bg-white text-deep hover:border-brand`;
    if (option.id === word.id) return `${base} border-midnight bg-zest text-midnight`;
    if (option.id === picked) return `${base} border-peach bg-peach-tint text-peach-ink`;
    return `${base} border-sand-line bg-white text-deep opacity-50`;
  }

  return (
    <div className="mx-auto max-w-2xl rounded-[32px] bg-sand p-5 text-deep sm:p-8">
      {/* Indigo play button, then the pronunciation big and the Arabic small */}
      <div className="flex items-center justify-center gap-4 sm:gap-5">
        <AudioButton item={word} size="xl" tone="brand" />
        <div className="text-start">
          <p className="font-display text-4xl font-extrabold text-midnight">{pronunciationOf(word)}</p>
          <p lang="ar" dir="rtl" className="w-fit font-arabic text-2xl text-deep-soft">
            {word.arabic}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {options.map((option) => (
          <button key={option.id} type="button" onClick={() => !answered && setPicked(option.id)} className={optionClass(option)}>
            {meaningOf(option)}
          </button>
        ))}
      </div>

      {answered && (
        <div className="mt-6 text-center">
          <p className={`font-display text-2xl font-extrabold ${picked === word.id ? "text-brand" : "text-peach-ink"}`}>
            {picked === word.id ? t("landing.demo.right") : t("landing.demo.wrong")}
          </p>
          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
            <Link to="/signup" className={zestButton}>
              {t("landing.demo.cta")}
            </Link>
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="inline-flex min-h-14 items-center justify-center rounded-[18px] px-6 text-lg font-semibold text-brand hover:bg-brand-tint"
            >
              {t("landing.demo.again")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
