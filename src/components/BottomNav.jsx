import { NavLink } from "react-router-dom";
import Icon from "./Icon";
import { useLocale } from "../hooks/useLocale";

// App-style tab bar, only shown on phones and tablets.
// The Words library opens from the Practice page and the dashboard.
const tabs = [
  { to: "/", key: "nav.home", icon: "home", end: true },
  { to: "/courses", key: "nav.courses", icon: "book" },
  { to: "/conversations", key: "nav.conversations", icon: "chat" },
  { to: "/practice", key: "nav.practice", icon: "cards" },
  { to: "/account", key: "nav.profile", icon: "user" },
];

// v3 design: a floating midnight bar. The open tab is a lime pill with its
// name; the other tabs show only their icon (the name is read out by screen
// readers and shown as a tooltip).
export default function BottomNav() {
  const { t } = useLocale();

  return (
    <nav className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-3xl bg-ink shadow-[0_16px_32px_-16px_rgba(19,16,43,0.6)] lg:hidden">
      <div className="flex h-16 items-center justify-around px-1.5">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            aria-label={t(tab.key)}
            title={t(tab.key)}
            className={({ isActive }) =>
              `flex min-h-12 min-w-12 items-center justify-center gap-1.5 rounded-2xl px-3 text-[13px] font-bold transition ${
                isActive ? "bg-lime text-ink" : "text-on-midnight-faint hover:text-white"
              }`
            }
          >
            {/* NavLink tells its children if this tab's page is open */}
            {({ isActive }) => (
              <>
                <Icon name={tab.icon} className="size-5.5 shrink-0" />
                {isActive && <span className="whitespace-nowrap">{t(tab.key)}</span>}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
