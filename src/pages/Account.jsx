import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import Icon from "../components/Icon";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { Alert, Field } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../hooks/useLocale";
import { markAccountDeleted, sendFeedback } from "../lib/account";
import { loadPhone } from "../lib/activity";
import { authErrorKey } from "../lib/authErrors";
import { formatPhone } from "../lib/phone";
import { buttonClass, cardClass, inputClass } from "../lib/styles";

// Profile card, language, feedback, shortcuts, logout and account deletion.
// The name and phone number are changed on the Edit profile page (pencil button).
export default function Account() {
  const { user, isAdmin } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();

  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState({ tone: "", text: "" });
  const [busy, setBusy] = useState("");
  // The delete button first shows a confirm box; this says if it's open
  const [confirmDelete, setConfirmDelete] = useState(false);
  // The saved phone number (optional), shown on the profile card:
  // { phone: "+966501234567", country: "SA" } or null
  const [phone, setPhone] = useState(null);

  useEffect(() => {
    let ignore = false;
    loadPhone(user.uid)
      .then((saved) => {
        if (!ignore) setPhone(saved);
      })
      .catch(() => {}); // not important enough to show an error
    return () => {
      ignore = true;
    };
  }, [user.uid]);

  // Runs one action at a time and shows its result
  async function run(action, task, successKey) {
    setBusy(action);
    setMessage({ tone: "", text: "" });
    try {
      await task();
      if (successKey) setMessage({ tone: "success", text: t(successKey) });
    } catch (err) {
      setMessage({ tone: "error", text: t(authErrorKey(err.code)) });
    } finally {
      setBusy("");
    }
  }

  function handleFeedback(e) {
    e.preventDefault();
    if (!feedback.trim()) return;
    run(
      "feedback",
      async () => {
        await sendFeedback(user, feedback);
        setFeedback("");
      },
      "account.feedbackSent"
    );
  }

  // Leave this login-only page first; otherwise the logout sends us to /login
  async function handleLogout() {
    navigate("/", { replace: true });
    await signOut(auth);
  }

  // Marks the profile as deleted (nothing is removed), then logs out
  async function handleDelete() {
    setBusy("delete");
    setMessage({ tone: "", text: "" });
    try {
      await markAccountDeleted(user);
      await handleLogout();
    } catch (err) {
      setMessage({ tone: "error", text: t(authErrorKey(err.code)) });
      setBusy("");
    }
  }

  // Shortcut rows: icon tile colour, label, link (and the admin area for admins)
  const links = [
    { to: "/account/profile", key: "account.editProfile", icon: "edit", tile: "bg-coral-soft text-coral-ink" },
    { to: "/progress", key: "nav.progress", icon: "chart", tile: "bg-lilac text-emerald-600" },
    { to: "/quiz", key: "nav.quiz", icon: "quiz", tile: "bg-lime-soft text-zest-ink" },
    { to: "/privacy", key: "footer.privacy", icon: "shield", tile: "bg-slate-50 text-slate-600" },
  ];

  const displayName = user.displayName || user.email || "?";

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">{t("nav.account")}</h1>

      {/* Midnight profile card: indigo avatar with the first letter, name, email, phone */}
      <div className="flex items-center gap-4 rounded-3xl bg-midnight p-5 text-white sm:p-6">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-[20px] bg-brand font-display text-3xl font-extrabold">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-extrabold break-words sm:text-2xl">{user.displayName || t("nav.account")}</p>
          <p className="text-sm break-all text-on-midnight">{user.email}</p>
          {phone && (
            <p className="text-sm text-on-midnight" dir="ltr">
              {formatPhone(phone.phone, phone.country)}
            </p>
          )}
        </div>
        {/* Pencil: change the name and phone number */}
        <Link
          to="/account/profile"
          aria-label={t("account.editProfile")}
          title={t("account.editProfile")}
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-midnight-card text-lime transition hover:bg-midnight-line"
        >
          <Icon name="edit" className="size-5" />
        </Link>
      </div>

      {message.text && <Alert tone={message.tone}>{message.text}</Alert>}

      {/* App language */}
      <section className={`${cardClass} p-5`}>
        <h2 className="mb-3 text-sm font-bold text-slate-500">{t("language.label")}</h2>
        <LanguageSwitcher />
      </section>

      {/* Send feedback */}
      <form onSubmit={handleFeedback} className={`${cardClass} space-y-3 p-5`}>
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime-soft text-zest-ink">
            <Icon name="chat" className="size-5" />
          </span>
          <h2 className="text-xl font-extrabold text-ink">{t("account.feedback")}</h2>
        </div>
        <Field label={t("account.feedbackHint")}>
          <textarea
            rows={4}
            maxLength={2000}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className={inputClass}
          />
        </Field>
        <button type="submit" disabled={busy === "feedback" || !feedback.trim()} className={buttonClass("primary")}>
          {t("account.send")}
        </button>
      </form>

      {/* Shortcuts and log out, as one list of rows with icon tiles */}
      <nav aria-label={t("nav.accountLabel")} className={`${cardClass} divide-y divide-slate-100 overflow-hidden`}>
        {links.map((link) => (
          <Link key={link.to} to={link.to} className="flex min-h-16 items-center gap-3.5 px-4 py-3 hover:bg-slate-50">
            <IconTile name={link.icon} look={link.tile} />
            <span className="flex-1 font-semibold text-ink">{t(link.key)}</span>
            <Icon name="right" className="size-4 text-slate-500 rtl:rotate-180" />
          </Link>
        ))}
        {isAdmin && (
          <Link to="/admin" className="flex min-h-16 items-center gap-3.5 px-4 py-3 hover:bg-slate-50">
            <IconTile name="lock" look="bg-slate-50 text-slate-600" />
            <span className="flex-1 font-semibold text-ink">Admin dashboard</span>
            <Icon name="right" className="size-4 text-slate-500 rtl:rotate-180" />
          </Link>
        )}
        <button onClick={handleLogout} className="flex min-h-16 w-full items-center gap-3.5 px-4 py-3 text-start hover:bg-slate-50">
          <IconTile name="logout" look="bg-slate-50 text-slate-600" />
          <span className="flex-1 font-semibold text-ink">{t("account.logout")}</span>
        </button>
      </nav>

      {/* Delete account: a quiet peach outline, then a confirm box before anything happens */}
      {!confirmDelete ? (
        <button
          onClick={() => setConfirmDelete(true)}
          className="min-h-12 w-full rounded-2xl border border-[#f3c9bc] font-semibold text-coral-ink hover:bg-coral-soft"
        >
          {t("account.delete")}
        </button>
      ) : (
        <section className="space-y-3 rounded-3xl border border-[#f3c9bc] bg-coral-soft p-5">
          <p className="text-xl font-extrabold text-coral-ink">{t("account.delete")}</p>
          <p className="text-coral-ink">{t("account.deleteText")}</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={handleDelete} disabled={busy === "delete"} className={buttonClass("danger", "md", "disabled:opacity-60")}>
              {busy === "delete" ? t("account.deleting") : t("account.deleteConfirm")}
            </button>
            <button onClick={() => setConfirmDelete(false)} disabled={busy === "delete"} className={buttonClass("secondary")}>
              {t("account.deleteCancel")}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

// Small rounded square with an icon, at the start of a list row
function IconTile({ name, look }) {
  return (
    <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${look}`}>
      <Icon name={name} className="size-5" />
    </span>
  );
}
