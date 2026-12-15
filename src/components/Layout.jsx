import { Suspense } from "react";
import { Outlet, useLocation, useMatch } from "react-router-dom";
import Navbar from "./Navbar";
import BottomNav from "./BottomNav";
import ContentLanguageNotice from "./ContentLanguageNotice";
import Footer from "./Footer";
import VisitTracker from "./VisitTracker";
import VerifyEmailBanner from "./VerifyEmailBanner";
import PageViewTracker from "./PageViewTracker";
import { Alert, Spinner } from "./ui";
import { useAuth } from "../hooks/useAuth";
import { useFocusMode } from "../hooks/useFocusMode";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";

// Login, signup and password reset: no phone tab bar there
const AUTH_PAGES = ["/login", "/signup", "/forgot-password"];

// Page frame: top bar, the current page, footer, and a tab bar on phones
export default function Layout() {
  const { t } = useLocale();
  const { error, clearError } = useProgress();
  const { user, deletedSignIn, clearDeletedSignIn } = useAuth();
  // In a lesson the top bar, footer and phone tab bar are hidden (hooks/useFocusMode.js)
  const focus = useFocusMode();
  // The phone tab bar is for the app: visitors on the landing page (home, not
  // logged in) don't see it
  const onLanding = Boolean(useMatch("/")) && !user;
  // ...nor on the login screens, which are only a form
  const onAuthPage = AUTH_PAGES.includes(useLocation().pathname);
  const showTabs = !focus && !onLanding && !onAuthPage;

  // overflow-x-clip lets full-bleed sections reach the screen edges without
  // adding a sideways scrollbar
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      {/* Usage tracking for Admin > Analytics and Google Analytics; shows nothing */}
      <VisitTracker />
      <PageViewTracker />
      {!focus && <Navbar />}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-12">
        {/* Saving progress failed (usually no internet) */}
        {error && (
          <div className="mb-4 flex items-start gap-2">
            <div className="flex-1">
              <Alert>{t(error)}</Alert>
            </div>
            <button onClick={clearError} className="p-2 text-sm text-slate-500" aria-label={t("common.close")}>
              ✕
            </button>
          </div>
        )}
        {/* A deleted account tried to log in and was signed out again */}
        {deletedSignIn && (
          <div className="mb-4 flex items-start gap-2">
            <div className="flex-1">
              <Alert>{t("account.deletedNotice")}</Alert>
            </div>
            <button onClick={clearDeletedSignIn} className="p-2 text-sm text-slate-500" aria-label={t("common.close")}>
              ✕
            </button>
          </div>
        )}
        {/* Email/password accounts: "verify your email" until they click the link */}
        {!focus && !onAuthPage && <VerifyEmailBanner />}
        {/* Hindi and Urdu: lessons are in English for now */}
        <ContentLanguageNotice />
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </main>

      {!focus && <Footer roomForTabs={showTabs} />}

      {showTabs && <BottomNav />}
    </div>
  );
}
