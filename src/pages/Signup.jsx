import { useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase";
import AuthCard from "../components/AuthCard";
import GoogleButton from "../components/GoogleButton";
import PhoneInput from "../components/PhoneInput";
import { Alert, Field } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../hooks/useLocale";
import { savePhone } from "../lib/activity";
import { authErrorKey } from "../lib/authErrors";
import { sendVerificationEmail } from "../lib/emailVerification";
import { countryName, DEFAULT_PHONE_COUNTRY, normalizePhone } from "../lib/phone";
import { buttonClass, inputClass } from "../lib/styles";

export default function Signup() {
  const { t, locale } = useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); // optional
  const [phoneCountry, setPhoneCountry] = useState(DEFAULT_PHONE_COUNTRY);
  const [phoneError, setPhoneError] = useState("");
  const phoneInput = useRef(null); // to jump back to the box when the number is wrong
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Logged in: go home, but only after the name and phone number are saved
  // (loading is true while the new account is being set up)
  if (user && !loading) return <Navigate to="/" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setPhoneError("");

    // The phone number is optional, but if one is typed it must look right
    const fullPhone = phone.trim() ? normalizePhone(phone, phoneCountry) : null;
    if (phone.trim() && !fullPhone) {
      setPhoneError(t("signup.phoneInvalid", { country: countryName(phoneCountry, locale) }));
      phoneInput.current?.focus({ preventScroll: true });
      phoneInput.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    if (password !== confirm) {
      setError(t("signup.mismatch"));
      return;
    }

    try {
      setLoading(true);
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      // The name shows on the home page greeting
      if (name.trim()) await updateProfile(user, { displayName: name.trim() });
      // The link that proves the email is theirs. If sending fails, the
      // banner on every page lets them send it again (VerifyEmailBanner).
      try {
        await sendVerificationEmail(user);
      } catch (err) {
        console.warn("Could not send the verification email", err);
      }
      // If saving the phone number fails, the account still works
      if (fullPhone) {
        try {
          await savePhone(user.uid, fullPhone, phoneCountry);
        } catch (err) {
          console.warn("Could not save phone number", err);
        }
      }
    } catch (err) {
      setError(t(authErrorKey(err.code)));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title={t("signup.title")} subtitle={t("signup.subtitle")} tab="signup">
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}

      <GoogleButton onError={setError} />

      <div className="my-5 flex items-center gap-3 text-sm text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        {t("auth.orEmail")}
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label={t("account.name")}>
          <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </Field>
        <Field label={t("auth.email")}>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
        </Field>
        <Field label={t("signup.phone")} hint={phoneError ? null : t("signup.phoneHint")}>
          <PhoneInput
            country={phoneCountry}
            onCountryChange={(code) => {
              setPhoneCountry(code);
              setPhoneError("");
            }}
            value={phone}
            onChange={(text) => {
              setPhone(text);
              setPhoneError("");
            }}
            error={phoneError}
            inputRef={phoneInput}
          />
        </Field>
        <Field label={t("auth.password")} hint={t("signup.passwordHint")}>
          <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className={inputClass} />
        </Field>
        <Field label={t("signup.confirm")}>
          <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className={inputClass} />
        </Field>
        <button type="submit" disabled={loading} className={buttonClass("go", "lg", "w-full")}>
          {loading ? t("signup.loading") : t("signup.button")}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500">
        {t("signup.agree")}{" "}
        <Link to="/privacy" className="font-semibold text-emerald-600 hover:underline">{t("footer.privacy")}</Link>
      </p>
    </AuthCard>
  );
}
