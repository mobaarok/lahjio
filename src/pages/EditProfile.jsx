import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { updateProfile } from "firebase/auth";
import Icon from "../components/Icon";
import PhoneInput from "../components/PhoneInput";
import { Alert } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../hooks/useLocale";
import { loadPhone, removePhone, savePhone } from "../lib/activity";
import { authErrorKey } from "../lib/authErrors";
import { countryName, DEFAULT_PHONE_COUNTRY, localPart, normalizePhone } from "../lib/phone";
import { buttonClass, cardClass, inputClass } from "../lib/styles";

// Edit profile: the learner's name and phone number (optional).
// Opened with the pencil button on the Account page's profile card.
export default function EditProfile() {
  const { user } = useAuth();
  const { t, locale } = useLocale();

  const [name, setName] = useState(user.displayName ?? "");
  const [message, setMessage] = useState({ tone: "", text: "" });
  const [busy, setBusy] = useState("");
  // The saved phone number, read straight from the profile:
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

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* Back to the Account page, and the title */}
      <div className="flex items-center gap-3">
        <Link
          to="/account"
          aria-label={t("account.back")}
          title={t("account.back")}
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-ink transition hover:border-ink"
        >
          <Icon name="left" className="size-5 rtl:rotate-180" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold text-ink">{t("account.editProfile")}</h1>
          <p className="text-sm text-slate-500">{t("account.editProfileText")}</p>
        </div>
      </div>

      {message.text && <Alert tone={message.tone}>{message.text}</Alert>}

      {/* Your name */}
      <form onSubmit={handleName} className={`${cardClass} p-5`}>
        <label htmlFor="profile-name" className="mb-3 block text-sm font-bold text-slate-500">
          {t("account.name")}
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="profile-name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${inputClass} flex-[1_1_12rem]`}
          />
          <button type="submit" disabled={busy === "name"} className={buttonClass("primary", "md", "min-h-12")}>
            {t("account.saveName")}
          </button>
        </div>
      </form>

      {/* Phone number: add, change or remove */}
      <form onSubmit={handlePhone} className={`${cardClass} p-5`}>
        <h2 className="text-sm font-bold text-slate-500">{t("account.phone")}</h2>
        <p className="mt-1 mb-3 text-sm text-slate-600">{t("signup.phoneHint")}</p>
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
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="submit" disabled={busy === "phone"} className={buttonClass("primary", "md", "min-h-12")}>
            {t("account.savePhone")}
          </button>
          {phone && (
            <button type="button" onClick={handleRemovePhone} disabled={busy === "phone"} className={buttonClass("secondary", "md", "min-h-12")}>
              {t("account.removePhone")}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
