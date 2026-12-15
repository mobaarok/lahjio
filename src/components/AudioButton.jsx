import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useLocale } from "../hooks/useLocale";
import { playWord } from "../lib/speak";

const sizes = {
  sm: "size-9",
  md: "size-11",
  lg: "size-16",
  xl: "size-18",
};

// Colours: "dark" is the Bold look used in the app; "brand" is the indigo
// rounded square of the v3 landing page
const tones = {
  dark: "rounded-full bg-ink text-lime hover:bg-slate-800",
  brand: "rounded-3xl bg-brand text-white hover:bg-brand-dark",
  peach: "rounded-full bg-coral text-ink hover:bg-[#ff9f86]", // word of the day
  soft: "rounded-2xl bg-lilac text-emerald-600 hover:bg-emerald-100", // word cards
  lime: "rounded-2xl bg-lime text-ink hover:bg-lime-soft", // word cards on midnight
};

// Plays an item's own audio file, or Web Speech when it has none.
// Bold design: a black circle with a lime speaker (tone="brand": indigo square).
// Turns red if this device has no Arabic voice.
// autoPlay plays the word once as soon as the button appears.
export default function AudioButton({ item, size = "md", tone = "dark", className = "", autoPlay = false }) {
  const { t } = useLocale();
  const [noVoice, setNoVoice] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    let ignore = false;
    playWord(item).then((played) => {
      if (!ignore) setNoVoice(!played);
    });
    return () => {
      ignore = true;
    };
  }, [autoPlay, item]);

  async function handleClick(event) {
    event.stopPropagation(); // don't flip a flashcard underneath
    const played = await playWord(item);
    setNoVoice(!played);
  }

  const label = noVoice ? t("audio.noVoice") : t("audio.listen");

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center transition active:scale-95 ${sizes[size]} ${
        noVoice ? "rounded-full bg-coral-soft text-red-700" : tones[tone]
      } ${className}`}
    >
      <Icon name="volume" className={size === "lg" || size === "xl" ? "size-8" : "size-5"} />
    </button>
  );
}
