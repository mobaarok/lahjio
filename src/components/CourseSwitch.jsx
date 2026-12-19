import { useNavigate } from "react-router-dom";
import { useLocale } from "../hooks/useLocale";
import { useTrack } from "../hooks/useTrack";
import { saveTrack, trackHome, TRACKS } from "../lib/track";

// Two buttons to choose the course: Saudi Arabic or Spoken English.
// Choosing one saves it on the phone and opens that course's home page.
// short: "Arabic" / "English", for the top bar; otherwise the full names.
// onDark: colours for a midnight background (the phone dashboard top).
export default function CourseSwitch({ short = false, onDark = false, className = "" }) {
  const { t } = useLocale();
  const track = useTrack();
  const navigate = useNavigate();

  function choose(next) {
    saveTrack(next);
    navigate(trackHome(next));
  }

  return (
    <div role="group" aria-label={t("track.label")} className={`flex gap-1 rounded-2xl p-1 ${onDark ? "bg-midnight-card" : "bg-slate-100"} ${className}`}>
      {TRACKS.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => choose(id)}
          aria-pressed={track === id}
          className={`min-h-11 flex-1 rounded-xl px-3 text-sm font-bold whitespace-nowrap transition ${
            track === id
              ? onDark
                ? "bg-lime text-ink"
                : "bg-ink text-white"
              : onDark
                ? "text-on-midnight hover:text-white"
                : "text-slate-600 hover:bg-white hover:text-ink"
          }`}
        >
          {t(short ? `track.${id}Short` : `track.${id}`)}
        </button>
      ))}
    </div>
  );
}
