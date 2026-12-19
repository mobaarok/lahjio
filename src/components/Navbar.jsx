import { Link, NavLink } from "react-router-dom";
import CourseSwitch from "./CourseSwitch";
import Icon from "./Icon";
import LanguageSwitcher from "./LanguageSwitcher";
import Wordmark from "./Wordmark";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../hooks/useLocale";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { useTrack } from "../hooks/useTrack";
import { SHOW_WORDS_PAGE } from "../lib/features";
import { liveStreak } from "../lib/progress";
import { learnUrl } from "../lib/staticPages";
import { trackHome } from "../lib/track";
import { buttonClass } from "../lib/styles";

// Desktop links (message keys). Phones use <BottomNav> instead.
// The quiz opens from the Practice page and the dashboard.
const arabicLinks = [
  { to: "/courses", key: "nav.courses" },
  { to: "/conversations", key: "nav.conversations" },
  ...(SHOW_WORDS_PAGE ? [{ to: "/words", key: "nav.words" }] : []),
  { to: "/practice", key: "nav.practice" },
  { to: "/progress", key: "nav.progress" },
];

// Lahjio Spoken English (pages under /english); more come with its lessons
const englishLinks = [
  { to: "/english", key: "nav.levels", end: true },
  { to: "/english/fast-track", key: "nav.fastTrack" },
];

// v3 design: the menu sits in a pale "segmented" box; the open page is midnight
const linkClass = ({ isActive }) =>
  `rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${
    isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-white hover:text-ink"
  }`;

export default function Navbar() {
  const { user, isAdmin } = useAuth();
  const { profile } = useProgress();
  const { t, num, contentLocale } = useLocale();
  const now = useNow();
  const streak = liveStreak(profile, now);
  // Saudi Arabic or Spoken English: the menu shows that course's pages
  const track = useTrack();
  const english = track === "english";
  const links = english ? englishLinks : arabicLinks;

  return (
    // v3 design: a floating white bar with round corners, on the page colour
    <header className="sticky top-0 z-30 bg-paper/90 px-3 pt-3 pb-1 backdrop-blur-lg sm:px-4">
      <nav aria-label={t("nav.mainLabel")} className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-[22px] border border-slate-200 bg-white py-2 ps-4 pe-2 sm:ps-5">
        {/* The Bold logo: just the word "lahjio." (see Wordmark.jsx) */}
        <Link to={trackHome(track)} className="shrink-0 py-1">
          <Wordmark className="text-2xl sm:text-[28px]" />
        </Link>

        {user && (
          <div className="hidden items-center gap-1 rounded-2xl bg-slate-50 p-1 lg:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {t(l.key)}
              </NavLink>
            ))}
            {/* The Learn pages (Arabic guides) are static pages outside the app, so a plain link */}
            {!english && (
              <a href={learnUrl(contentLocale)} className={linkClass({ isActive: false })}>
                {t("nav.learn")}
              </a>
            )}
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Course switch; on phones it sits on the home pages instead */}
          <CourseSwitch short className="hidden lg:flex" />
          <LanguageSwitcher compact />
          {user ? (
            <>
              {/* Streak (peach) and XP (pale indigo); XP is hidden on small phones.
                  Arabic numbers only: Spoken English gets its own XP and streak later. */}
              {!english && (
                <>
                  <span
                    className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-coral-soft px-3 text-sm font-bold text-coral-ink"
                    title={t("stats.streak")}
                  >
                    <Icon name="flame" className="size-4 text-coral" />
                    {num(streak)}
                  </span>
                  <span
                    className="hidden min-h-10 items-center rounded-xl bg-lilac px-3 text-sm font-bold whitespace-nowrap text-emerald-700 sm:inline-flex"
                    title={t("stats.xp")}
                  >
                    {num(profile?.xp ?? 0)} XP
                  </span>
                </>
              )}
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `rounded-xl p-2 transition ${isActive ? "bg-ink text-white" : "text-slate-700 hover:bg-slate-100"}`
                  }
                  title="Admin dashboard"
                >
                  <Icon name="shield" />
                </NavLink>
              )}
              <Link
                to="/account"
                className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white"
                aria-label={t("nav.account")}
              >
                {(user.displayName || user.email || "?").charAt(0).toUpperCase()}
              </Link>
            </>
          ) : (
            <>
              {/* Hidden on phones to save space; the Profile tab leads to login there */}
              <span className="hidden sm:block">
                <Link to="/login" className={buttonClass("ghost", "sm")}>
                  {t("nav.login")}
                </Link>
              </span>
              <Link to="/signup" className={buttonClass("primary", "sm", "whitespace-nowrap")}>
                {t("nav.start")}
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
