import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut, updateProfile } from "firebase/auth";
import { auth } from "../firebase";
import Icon from "../components/Icon";
import LanguageSwitcher from "../components/LanguageSwitcher";
import PhoneInput from "../components/PhoneInput";
import { Alert, Field } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../hooks/useLocale";
import { markAccountDeleted, sendFeedback } from "../lib/account";
import { loadPhone, removePhone, savePhone } from "../lib/activity";
import { authErrorKey } from "../lib/authErrors";
import { countryName, DEFAULT_PHONE_COUNTRY, formatPhone, localPart, normalizePhone } from "../lib/phone";
import { buttonClass, cardClass, inputClass } from "../lib/styles";

// Profile, language, feedback, logout and account deletion
export default function Account() {
  const { user, isAdmin } = useAuth();
  const { t, locale } = useLocale();
  const navigate = useNavigate();

  const [name, setName] = useState(user.displayName ?? "");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState({ tone: "", text: "" });
  const [busy, setBusy] = useState("");
  // The delete button first shows a confirm box; this says if it's open
  const [confirmDelete, setConfirmDelete] = useState(false);
  // The saved phone number (optional), read straight from the profile:
  // { phone: "+966501234567", country: "SA" } or null
  const [phone, setPhone] = useState(null);
  // What is typed in the phone card
  const [phoneCountry, setPhoneCountry] = useState(DEFAULT_PHONE_COUNTRY);
  const [phoneText, setPhoneText] = useState("");
  const [phoneError, setPhoneError] = useState("");

  // Fills the phone card with a saved number (or empties it)
  function showPhone(saved) {
    setPhone(saved);
    setPhoneCountry(saved?.country ?? DEFAULT_PHONE_COUNTRY);
    setPhoneText(saved ? localPart(saved.phone, saved.country) : "");
  }

  useEffect(() => {
    let ignore = false;
    loadPhone(user.uid)
      .then((saved) => {
        if (!ignore) showPhone(saved);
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

  function handleName(e) {
    e.preventDefault();
    run("name", () => updateProfile(user, { displayName: name.trim() }), "account.nameSaved");
  }

  // Saves the typed number; an empty box removes the saved one
  function handlePhone(e) {
    e.preventDefault();
    setPhoneError("");
    if (!phoneText.trim()) {
      if (phone) handleRemovePhone();
      return;
    }
    const fullPhone = normalizePhone(phoneText, phoneCountry);
    if (!fullPhone) {
      setPhoneError(t("signup.phoneInvalid", { country: countryName(phoneCountry, locale) }));
      return;
    }
    run(
      "phone",
      async () => {
        await savePhone(user.uid, fullPhone, phoneCountry);
        showPhone({ phone: fullPhone, country: phoneCountry });
      },
      "account.phoneSaved"
    );
  }

  function handleRemovePhone() {
    setPhoneError("");
    run(
      "phone",
      async () => {
        await removePhone(user.uid);
        showPhone(null);
      },
      "account.phoneRemoved"
    );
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

  const links = [
    { to: "/progress", key: "nav.progress", icon: "chart" },
    { to: "/quiz", key: "nav.quiz", icon: "quiz" },
    { to: "/privacy", key: "footer.privacy", icon: "lock" },
  ];

  const displayName = user.displayName || user.email || "?";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Big coral avatar with the first letter, the name and the email */}
      <div className="flex flex-wrap items-center gap-5">
        <span className="flex size-24 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-coral font-display text-5xl font-extrabold text-ink">
          {displayName.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 className="text-4xl leading-none font-extrabold break-words text-ink sm:text-6xl">
            {user.displayName || t("nav.account")}
          </h1>
          <p className="mt-2 break-all text-slate-600">{user.email}</p>
          {phone && (
            <p className="mt-1 text-slate-600" dir="ltr">
              {formatPhone(phone.phone, phone.country)}
            </p>
          )}
        </div>
      </div>

      {message.text && <Alert tone={message.tone}>{message.text}</Alert>}

      {/* Your name */}
      <form onSubmit={handleName} className={`${cardClass} p-6`}>
        <h2 className="mb-4 text-2xl font-extrabold text-ink">{t("account.name")}</h2>
        <div className="flex flex-wrap gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label={t("account.name")}
            className={`${inputClass} flex-[1_1_16rem]`}
          />
          <button
            type="submit"
            disabled={busy === "name"}
            className="min-h-12 rounded-full bg-ink px-7 font-bold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {t("account.saveName")}
          </button>
        </div>
      </form>

      {/* Phone number: add, change or remove */}
      <form onSubmit={handlePhone} className={`${cardClass} p-6`}>
        <h2 className="mb-1 text-2xl font-extrabold text-ink">{t("account.phone")}</h2>
        <p className="mb-4 text-sm text-slate-600">{t("signup.phoneHint")}</p>
        <PhoneInput
          country={phoneCountry}
          onCountryChange={(code) => {
            setPhoneCountry(code);
            setPhoneError("");
          }}
          value={phoneText}
          onChange={(text) => {
            setPhoneText(text);
            setPhoneError("");
          }}
          error={phoneError}
        />
        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={busy === "phone"}
            className="min-h-12 rounded-full bg-ink px-7 font-bold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {t("account.savePhone")}
          </button>
          {phone && (
            <button
              type="button"
              onClick={handleRemovePhone}
              disabled={busy === "phone"}
              className="min-h-12 rounded-full border-2 border-slate-300 px-6 font-bold text-slate-700 hover:border-slate-400 disabled:opacity-50"
            >
              {t("account.removePhone")}
            </button>
          )}
        </div>
      </form>

      {/* App language */}
      <section className={`${cardClass} p-6`}>
        <h2 className="mb-4 text-2xl font-extrabold text-ink">{t("language.label")}</h2>
        <LanguageSwitcher />
      </section>

      {/* Send feedback, on a lilac card */}
      <form onSubmit={handleFeedback} className="space-y-3 rounded-3xl bg-lilac p-6">
        <h2 className="text-2xl font-extrabold text-ink">{t("account.feedback")}</h2>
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

      {/* Shortcuts (progress, quiz, privacy, and the admin area for admins) */}
      <nav className={`${cardClass} divide-y-2 divide-slate-100 overflow-hidden`}>
        {links.map((link) => (
          <Link key={link.to} to={link.to} className="flex min-h-14 items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
            <Icon name={link.icon} className="size-5 text-emerald-600" />
            <span className="flex-1 font-semibold text-ink">{t(link.key)}</span>
            <Icon name="right" className="size-4 text-ink rtl:rotate-180" />
          </Link>
        ))}
        {isAdmin && (
          <Link to="/admin" className="flex min-h-14 items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
            <Icon name="shield" className="size-5 text-emerald-600" />
            <span className="flex-1 font-semibold text-ink">Admin dashboard</span>
            <Icon name="right" className="size-4 text-ink rtl:rotate-180" />
          </Link>
        )}
      </nav>

      {/* Log out and delete account, side by side */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button onClick={handleLogout} className={buttonClass("secondary", "lg")}>
          <Icon name="logout" />
          {t("account.logout")}
        </button>
        {!confirmDelete && (
          <button
            onClick={() => setConfirmDelete(true)}
            className="min-h-12 rounded-full border-2 border-red-700 px-6 font-bold text-red-700 hover:bg-coral-soft"
          >
            {t("account.delete")}
          </button>
        )}
      </div>

      {/* Delete account: a confirm box before anything happens */}
      {confirmDelete && (
        <section className="space-y-3 rounded-3xl border-2 border-red-700 bg-coral-soft p-6">
          <p className="text-xl font-extrabold text-red-800">{t("account.delete")}</p>
          <p className="text-red-800">{t("account.deleteText")}</p>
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
