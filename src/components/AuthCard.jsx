import { Link } from "react-router-dom";
import Icon from "./Icon";
import { useLocale } from "../hooks/useLocale";

// Frame for login, signup and password reset (v3 "Log in / sign up" artboard):
// a midnight brand panel on the left (wide screens only) and the form on the right.
// `tab` ("login" or "signup") shows the switch between the two pages.
export default function AuthCard({ title, subtitle, tab, children }) {
  const { t } = useLocale();

  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-[28px] border border-slate-200 bg-white lg:grid-cols-2">
      <BrandPanel />

      {/* min-w-0 and grid-cols-1 let this column shrink to the phone width (the
          phone number row made it wider than the card on Signup) */}
      <div className="flex min-w-0 items-center justify-center px-5 py-8 sm:px-10 sm:py-10">
        <div className="w-full max-w-md space-y-6">
          {tab && (
            <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-50 p-1">
              <TabLink to="/login" active={tab === "login"}>
                {t("nav.login")}
              </TabLink>
              <TabLink to="/signup" active={tab === "signup"}>
                {t("signup.button")}
              </TabLink>
            </div>
          )}
          <div>
            <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-1.5 text-slate-500">{subtitle}</p>}
          </div>
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}

// One half of the login / signup switch
function TabLink({ to, active, children }) {
  return (
    <Link
      to={to}
      replace
      aria-current={active ? "page" : undefined}
      className={`flex min-h-12 items-center justify-center rounded-xl text-center text-[15px] font-bold transition ${
        active ? "bg-ink text-white" : "text-slate-600 hover:bg-white"
      }`}
    >
      {children}
    </Link>
  );
}

// Left panel: "let's start" in Arabic, the landing quote and two true promises
function BrandPanel() {
  const { t } = useLocale();
  return (
    <div className="relative hidden flex-col justify-center gap-8 overflow-hidden bg-midnight p-10 text-white lg:flex xl:p-14">
      {/* Decorative circles, like the landing page */}
      <span className="absolute -right-28 -bottom-28 size-96 rounded-full bg-brand" aria-hidden="true" />
      <span className="absolute -right-10 bottom-32 size-[30rem] rounded-full border border-midnight-line" aria-hidden="true" />

      <div className="relative">
        {/* Arabic reads right to left, but the line sits at the start of the
            panel like the text below it (left in Bangla, right in Urdu) */}
        <p className="text-start">
          <span lang="ar" dir="rtl" className="inline-block text-5xl text-lime xl:text-6xl">
            يلا نبدأ
          </span>
        </p>
        <p className="mt-4 max-w-sm font-display text-2xl leading-snug font-extrabold xl:text-3xl">
          {t("landing.final.quote")}
        </p>
      </div>

      <ul className="relative max-w-xs space-y-2.5">
        {["letters", "free"].map((key) => (
          <li key={key} className="flex items-center gap-3 rounded-2xl bg-midnight-card px-4 py-3.5">
            <span className="flex size-8 flex-none items-center justify-center rounded-xl bg-lime text-ink">
              <Icon name="check" className="size-4" />
            </span>
            {t(`landing.check.${key}`)}
          </li>
        ))}
      </ul>
    </div>
  );
}
