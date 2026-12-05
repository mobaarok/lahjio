import { useState } from "react";
import { Link } from "react-router-dom";
import AudioButton from "../AudioButton";
import { useLocale } from "../../hooks/useLocale";
import { buttonClass, cardClass } from "../../lib/styles";

// One real question on the landing page, so visitors can try before signing up.
// The pronunciation is the same as in the course content packs.
const word = {
  id: "demo",
  arabic: "شكراً",
  bangla: "ধন্যবাদ",
  english: "Thank you",
  bn_transliteration: "শুকরান",
  en_transliteration: "shukran",
  audio: null,
};
const options = [
  { id: "a", bangla: "বিদায়", english: "Goodbye" },
  { id: "demo", bangla: "ধন্যবাদ", english: "Thank you" },
  { id: "b", bangla: "পানি", english: "Water" },
  { id: "c", bangla: "আগামীকাল", english: "Tomorrow" },
];

export default function TryItDemo() {
  const { t, meaningOf, pronunciationOf } = useLocale();
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;

  function optionClass(option) {
    const base = "min-h-12 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition";
    if (!answered) return `${base} border-slate-200 bg-white hover:border-ink`;
    if (option.id === word.id) return `${base} border-ink bg-lime text-ink`;
    if (option.id === picked) return `${base} border-ink bg-coral text-ink`;
    return `${base} border-slate-200 bg-white opacity-50`;
  }

  return (
    <div className={`${cardClass} mx-auto max-w-lg p-6 sm:p-8`}>
      <p className="text-center text-sm font-medium text-slate-500">{t("quiz.prompt.ar-bn")}</p>
      {/* Pronunciation big, Arabic small */}
      <div className="mt-3 flex items-center justify-center gap-4">
        <div className="text-center">
          <p className="font-display text-5xl font-extrabold text-ink">{pronunciationOf(word)}</p>
          <p lang="ar" dir="rtl" className="mt-1 font-arabic text-xl text-slate-600">
            {word.arabic}
          </p>
        </div>
        <AudioButton item={word} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2">
        {options.map((option) => (
          <button key={option.id} type="button" onClick={() => !answered && setPicked(option.id)} className={optionClass(option)}>
            {meaningOf(option)}
          </button>
        ))}
      </div>

      {answered && (
        <div className="mt-5 text-center">
          <p className={`font-display text-2xl font-extrabold ${picked === word.id ? "text-emerald-600" : "text-red-700"}`}>
            {picked === word.id ? t("landing.demo.right") : t("landing.demo.wrong")}
          </p>
          <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
            <Link to="/signup" className={buttonClass("primary", "lg")}>
              {t("landing.demo.cta")}
            </Link>
            <button type="button" onClick={() => setPicked(null)} className={buttonClass("ghost", "lg")}>
              {t("landing.demo.again")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
