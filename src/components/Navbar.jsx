import { Link, NavLink } from "react-router-dom";
import Icon from "./Icon";
import LanguageSwitcher from "./LanguageSwitcher";
import Wordmark from "./Wordmark";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../hooks/useLocale";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { liveStreak } from "../lib/progress";
import { learnUrl } from "../lib/staticPages";
import { buttonClass } from "../lib/styles";

// Desktop links (message keys). Phones use <BottomNav> instead.
const links = [
  { to: "/", key: "nav.home", end: true },
  { to: "/courses", key: "nav.courses" },
  { to: "/words", key: "nav.words" },
  { to: "/practice", key: "nav.practice" },
  { to: "/quiz", key: "nav.quiz" },
  { to: "/progress", key: "nav.progress" },
];

// Bold design: the open page is a black pill, the others plain text
const linkClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive ? "bg-ink text-white" : "text-slate-700 hover:bg-slate-200"
  }`;

export default function Navbar() {
  const { user, isAdmin } = useAuth();
  const { profile } = useProgress();
  const { t, num, contentLocale } = useLocale();
  const now = useNow();
  const streak = liveStreak(profile, now);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/90 backdrop-blur-lg">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        {/* The Bold logo: just the word "lahjio." (see Wordmark.jsx) */}
        <Link to="/" className="shrink-0 py-1">
          <Wordmark className="text-2xl sm:text-[28px]" />
        </Link>

        {user && (
          <div className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {t(l.key)}
              </NavLink>
            ))}
            {/* The Learn pages are static pages outside the app, so a plain link */}
            <a href={learnUrl(contentLocale)} className={linkClass({ isActive: false })}>
              {t("nav.learn")}
            </a>
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Visitors who aren't logged in see "Learn" here, on every screen size */}
          {!user && (
            <a href={learnUrl(contentLocale)} className={linkClass({ isActive: false })}>
              {t("nav.learn")}
            </a>
          )}
          <LanguageSwitcher compact />
          {user ? (
            <>
              <span
                className="inline-flex min-h-9 items-center gap-1 rounded-full border-2 border-ink bg-ink px-3 py-1 text-sm font-bold text-lime"
                title={t("stats.streak")}
              >
                <Icon name="flame" className="size-4" />
                {num(streak)}
              </span>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `rounded-full p-2 transition ${isActive ? "bg-ink text-white" : "text-slate-700 hover:bg-slate-200"}`
                  }
                  title="Admin dashboard"
                >
                  <Icon name="shield" />
                </NavLink>
              )}
              <Link
                to="/account"
                className="flex size-10 items-center justify-center rounded-full border-2 border-ink bg-coral font-bold text-ink"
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
