import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import AuthCard from "../components/AuthCard";
import GoogleButton from "../components/GoogleButton";
import { Alert, Field } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useLocale } from "../hooks/useLocale";
import { authErrorKey } from "../lib/authErrors";
import { buttonClass, inputClass } from "../lib/styles";

export default function Login() {
  const { t } = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  // ProtectedRoute passes the page the user wanted; go back there after login
  const redirectTo = location.state?.from ?? "/";

  // Logged in (just now, or already): leave this page. This waits for
  // AuthProvider to know the user; jumping away straight after signing in
  // was too early, so pages that need a login sent the learner back here.
  if (user) return <Navigate to={redirectTo} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(t(authErrorKey(err.code)));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title={t("login.title")} subtitle={t("login.subtitle")} tab="login">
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
        <Field label={t("auth.email")}>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
        </Field>
        {/* Password label with the "forgot" link on the same line */}
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="login-password" className="text-sm font-semibold text-ink">
              {t("auth.password")}
            </label>
            <Link to="/forgot-password" className="inline-flex min-h-11 items-center text-sm font-semibold text-emerald-600 hover:underline">
              {t("login.forgot")}
            </Link>
          </div>
          <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className={inputClass} />
        </div>
        <button type="submit" disabled={loading} className={buttonClass("go", "lg", "w-full")}>
          {loading ? t("login.loading") : t("nav.login")}
          {!loading && <span aria-hidden="true" className="rtl:rotate-180">→</span>}
        </button>
      </form>
    </AuthCard>
  );
}
