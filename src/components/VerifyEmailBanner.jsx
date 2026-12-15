import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../hooks/useLocale";
import { authErrorKey } from "../lib/authErrors";
import { needsEmailVerification, sendVerificationEmail } from "../lib/emailVerification";
import { buttonClass } from "../lib/styles";

// "Verify your email" box at the top of every page, for email/password
// accounts whose email isn't verified yet. Learning still works without it;
// it goes away by itself once the learner has clicked the link in the email.
export default function VerifyEmailBanner() {
  const { t } = useLocale();
  const { user, emailVerified, checkEmailVerified } = useAuth();
  // "", "sending", "sent", "checking", or an error message key
  const [status, setStatus] = useState("");
  const show = needsEmailVerification(user) && !emailVerified;

  // When the learner comes back from their email app, check again quietly
  useEffect(() => {
    if (!show) return;
    function onVisible() {
      if (document.visibilityState === "visible") checkEmailVerified().catch(() => {});
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [show, checkEmailVerified]);

  if (!show) return null;

  async function handleResend() {
    setStatus("sending");
    try {
      await sendVerificationEmail(user);
      setStatus("sent");
    } catch (err) {
      setStatus(authErrorKey(err.code));
    }
  }

  async function handleCheck() {
    setStatus("checking");
    try {
      const verified = await checkEmailVerified();
      // When verified, the banner disappears; otherwise say why it's still here
      if (!verified) setStatus("verify.notYet");
    } catch (err) {
      setStatus(authErrorKey(err.code));
    }
  }

  const busy = status === "sending" || status === "checking";
  // Anything that isn't a step name is a message key
  const message = status === "sent" ? "verify.sent" : busy || !status ? "" : status;

  return (
    <section
      aria-label={t("verify.title")}
      className="mb-4 rounded-2xl border border-lime bg-lime-soft p-4 text-ink"
    >
      <p className="font-bold">{t("verify.title")}</p>
      <p className="mt-1 text-sm">
        {t("verify.text", { email: user.email })}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={handleCheck} disabled={busy} className={buttonClass("primary", "sm")}>
          {t("verify.done")}
        </button>
        <button type="button" onClick={handleResend} disabled={busy} className={buttonClass("secondary", "sm")}>
          {t("verify.resend")}
        </button>
      </div>
      {message && (
        <p role="status" className="mt-2 text-sm font-medium">
          {t(message)}
        </p>
      )}
    </section>
  );
}
