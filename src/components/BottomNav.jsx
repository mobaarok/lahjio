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

export default function BottomNav() {
  const { t } = useLocale();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <div className="grid grid-cols-5">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `flex min-h-14 flex-col items-center gap-0.5 py-1.5 text-xs ${
                isActive ? "font-bold text-ink" : "font-medium text-slate-600"
              }`
            }
          >
            {/* NavLink tells its children if this tab's page is open.
                Bold design: a lime pill behind the open tab's icon. */}
            {({ isActive }) => (
              <>
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full transition ${
                    isActive ? "bg-lime" : ""
                  }`}
                >
                  <Icon name={tab.icon} className="size-6" />
                </span>
                {t(tab.key)}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
