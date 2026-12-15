import { useLocale } from "../hooks/useLocale";
import { LOCALES } from "../i18n/locales";

// compact: a small dropdown for the top bar.
// Otherwise: buttons for every language, with planned ones shown as "soon".
// onDark: colours for a dark background (the footer).
export default function LanguageSwitcher({ compact = false, onDark = false }) {
  const { locale, setLocale, t } = useLocale();

  if (compact) {
    return (
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value)}
        aria-label={t("language.label")}
        className="min-h-11 rounded-xl border border-slate-200 bg-white py-1 ps-3 pe-7 text-sm font-bold text-ink"
      >
        {/* Short names keep the top bar small on phones. A select is as wide as
            its longest option, so planned languages show only their short name. */}
        {LOCALES.map((l) => (
          <option key={l.code} value={l.code} disabled={!l.enabled} title={l.enabled ? l.label : t("language.soon")}>
            {l.short}
          </option>
        ))}
      </select>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label={t("language.label")}>
      {LOCALES.map((l) => (
        <button
          key={l.code}
          type="button"
          onClick={() => setLocale(l.code)}
          disabled={!l.enabled}
          aria-pressed={locale === l.code}
          className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
            locale === l.code
              ? onDark
                ? "border-lime bg-lime text-ink"
                : "border-ink bg-ink text-lime"
              : onDark
                ? "border-white/25 bg-transparent text-white hover:border-white"
                : "border-slate-200 bg-white text-ink hover:border-ink"
          }`}
        >
          {l.label}
          {!l.enabled && <span className="ms-1 text-xs font-normal">· {t("language.soon")}</span>}
        </button>
      ))}
    </div>
  );
}
