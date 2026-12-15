// Shared Tailwind class strings, so every page looks the same.
//
// v3 design (midnight, indigo, lime; 2026-12-15): flat rounded buttons
// (14-18 px corners), white cards with a thin soft border and big corners,
// and tall inputs that are easy to tap on a phone.
// Note: "emerald" is the indigo brand colour and "slate" the greys ending in
// midnight (both remapped in index.css), "ink" is midnight and "lime" the
// one "go" colour: use the "go" button once per screen, for the next step.

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50";

const buttonVariants = {
  // The main "next step" button: lime with midnight text
  go: "bg-lime text-ink hover:bg-lime-soft",
  // Indigo button
  primary: "bg-emerald-600 text-white hover:bg-emerald-700",
  // White button with a thin border
  secondary: "border border-slate-200 bg-white text-ink hover:border-ink",
  // Peach, the warning colour ("I don't know", delete)
  danger: "bg-coral text-ink hover:bg-[#ff9f86]",
  // Plain text button, no border
  ghost: "text-slate-700 hover:bg-slate-100",
};

// min-h keeps every button at least 44px tall (easy to tap with a thumb)
const buttonSizes = {
  sm: "min-h-11 rounded-xl px-4 py-2 text-sm",
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-14 rounded-[18px] px-7 py-3 text-base",
};

export function buttonClass(variant = "primary", size = "md", extra = "") {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]} ${extra}`;
}

export const inputClass =
  "min-h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-ink placeholder:text-slate-500 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15";

// White card with a thin soft border and big round corners
export const cardClass = "rounded-3xl border border-slate-200 bg-white";

// Small buttons for filters and tabs: midnight when chosen, white otherwise
export function chipClass(isActive) {
  return `inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-semibold transition ${
    isActive
      ? "border-ink bg-ink text-white"
      : "border-slate-200 bg-white text-slate-700 hover:border-ink"
  }`;
}
