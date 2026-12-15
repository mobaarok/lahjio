// Shared Tailwind class strings for the v3 landing page (midnight, indigo, lime).
// The rest of the app uses buttonClass() from lib/styles.js; the landing page
// has its own rounder buttons from the v3 design.

// The main "next step" button: bright lime with dark text
export const zestButton =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-[18px] bg-zest px-7 text-lg font-bold text-midnight transition hover:bg-zest-tint";

// A dark button on light sections ("See all courses", "All job packs")
export const darkButton =
  "inline-flex min-h-13 shrink-0 items-center justify-center gap-2 rounded-2xl bg-midnight px-5 font-bold text-white transition hover:bg-brand-dark";

// An outlined button on midnight sections
export const outlineOnDarkButton =
  "inline-flex min-h-14 items-center justify-center rounded-[18px] border-[1.5px] border-midnight-edge px-6 text-lg font-semibold text-white transition hover:border-zest";

// Big section headings
export const sectionTitle = "font-display text-4xl leading-tight font-extrabold sm:text-5xl";
