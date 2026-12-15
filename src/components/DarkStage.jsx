import Icon from "./Icon";
import { Link } from "react-router-dom";
import { useFocusMode } from "../hooks/useFocusMode";

// The midnight background of the v3 lesson and quiz screens. It reaches the
// screen edges and cancels the page frame's padding (-mt-6, -mb-12), so the
// screen feels like a focused "app" view.
// In focus mode (a lesson: no top bar or tab bar) it fills exactly the whole
// screen and its content is a column, so a lesson card can stretch to fit.
// Elsewhere (the Quiz page) pb-28 keeps the content above the phone tab bar.
export function DarkStage({ children }) {
  const focus = useFocusMode();
  return (
    <div
      className={`full-bleed -mt-6 -mb-12 flex flex-col bg-ink px-4 text-white ${
        focus ? "min-h-dvh pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]" : "min-h-[calc(100dvh-5rem)] pt-6 pb-28 lg:pb-14"
      }`}
    >
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">{children}</div>
    </div>
  );
}

// The close button at the top left of a lesson or quiz: a Link when it goes
// to another page (to), or a button when it runs onClick
export function CloseButton({ to, onClick, label }) {
  const className =
    "flex size-11 shrink-0 items-center justify-center rounded-2xl border border-midnight-line bg-midnight-card text-white transition hover:bg-midnight-line";
  if (to) {
    return (
      <Link to={to} aria-label={label} title={label} className={className}>
        <Icon name="x" className="size-5" />
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={className}>
      <Icon name="x" className="size-5" />
    </button>
  );
}
