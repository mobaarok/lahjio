// Shared Tailwind class strings, so every page looks the same.
//
// "Bold" design: pill-shaped buttons with a solid ink edge (press-shadow,
// defined in index.css) that sinks when tapped, cards with an ink outline,
// and tall inputs that are easy to tap on a phone.
// Note: "emerald" is the indigo brand colour and "slate" the warm ink greys
// (both remapped in index.css), and "ink" is the near-black text colour.

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50";

const buttonVariants = {
  // Indigo button with the pressable ink edge
  primary: "border-2 border-ink bg-emerald-600 text-white press-shadow hover:bg-emerald-700",
  // White button with an ink outline and the same pressable edge
  secondary: "border-2 border-ink bg-white text-ink press-shadow hover:bg-slate-100",
  // Coral, the Bold design's warning colour ("I don't know", delete)
  danger: "border-2 border-ink bg-coral text-ink press-shadow hover:bg-[#ff8466]",
  // Plain text button, no outline
  ghost: "text-slate-700 hover:bg-slate-100",
};

// min-h keeps medium and large buttons at least 44px tall (easy to tap)
const buttonSizes = {
  sm: "min-h-9 px-4 py-1.5 text-sm",
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-13 px-7 py-3 text-base",
};

export function buttonClass(variant = "primary", size = "md", extra = "") {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]} ${extra}`;
}

export const inputClass =
  "min-h-12 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-ink placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15";

// White card with an ink outline and big round corners
export const cardClass = "rounded-3xl border-2 border-ink bg-white";

// Small pill buttons for filters and tabs: ink when chosen, outlined otherwise
export function chipClass(isActive) {
  return `shrink-0 whitespace-nowrap rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition ${
    isActive
      ? "border-ink bg-ink text-white"
      : "border-slate-200 bg-white text-slate-700 hover:border-ink"
  }`;
}
