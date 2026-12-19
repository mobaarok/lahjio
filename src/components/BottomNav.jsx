import { NavLink } from "react-router-dom";
import Icon from "./Icon";
import { useLocale } from "../hooks/useLocale";
import { useTrack } from "../hooks/useTrack";

// App-style tab bar, only shown on phones and tablets.
// The Words library opens from the Practice page and the dashboard.
// `label` is the short name shown under the icon (it must fit a fifth of a
// small phone); `key` is the full name read out by screen readers.
const arabicTabs = [
  { to: "/", key: "nav.home", icon: "home", end: true },
  { to: "/courses", key: "nav.courses", icon: "book" },
  { to: "/conversations", key: "nav.conversations", label: "nav.conversationsShort", icon: "chat" },
  { to: "/practice", key: "nav.practice", icon: "cards" },
  { to: "/account", key: "nav.profile", icon: "user" },
];

// Lahjio Spoken English; Practice and Talk tabs come with its lessons
const englishTabs = [
  { to: "/english", key: "nav.home", icon: "home", end: true },
  { to: "/english/fast-track", key: "nav.fastTrack", icon: "flame" },
  { to: "/account", key: "nav.profile", icon: "user" },
];

// v3 design: a floating midnight bar. Every tab shows its icon with its
// name underneath, so learners who read slowly can still find each page.
// The open tab is a lime pill.
export default function BottomNav() {
  const { t } = useLocale();
  const tabs = useTrack() === "english" ? englishTabs : arabicTabs;

  return (
    <nav
      aria-label={t("nav.tabsLabel")}
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-3xl bg-ink shadow-[0_16px_32px_-16px_rgba(19,16,43,0.6)] lg:hidden"
    >
      <div className="flex h-[72px] items-center gap-0.5 px-1.5">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            // The full name for screen readers when the visible one is short
            aria-label={tab.label ? t(tab.key) : undefined}
            className={({ isActive }) =>
              `flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-0.5 text-xs font-bold transition ${
                isActive ? "bg-lime text-ink" : "text-on-midnight-faint hover:text-white"
              }`
            }
          >
            <Icon name={tab.icon} className="size-5.5 shrink-0" />
            <span className="max-w-full truncate leading-tight">{t(tab.label || tab.key)}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
