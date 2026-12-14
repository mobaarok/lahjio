// Country picker + mobile number box, used on the signup and account pages.
// The parent keeps the values; check the number with normalizePhone() from lib/phone.
import { useLocale } from "../hooks/useLocale";
import { countryName, PHONE_COUNTRIES } from "../lib/phone";
import { inputClass } from "../lib/styles";

// The input look without "w-full", so the two boxes share one row
const boxClass = inputClass.replace("w-full", "");

export default function PhoneInput({ country, onCountryChange, value, onChange, error, inputRef }) {
  const { t, locale } = useLocale();
  const example = PHONE_COUNTRIES.find((c) => c.code === country)?.example;

  return (
    <>
      {/* Numbers always read left to right, also on the Urdu page */}
      <div className="flex gap-2" dir="ltr">
        {/* The list shows "+880 Bangladesh" in the learner's language */}
        <select
          value={country}
          onChange={(e) => onCountryChange(e.target.value)}
          aria-label={t("signup.phoneCountry")}
          className={`${boxClass} w-32 shrink-0 px-2`}
        >
          {PHONE_COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              +{c.dial} {countryName(c.code, locale)}
            </option>
          ))}
        </select>
        <input
          ref={inputRef}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={example}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={20}
          aria-label={t("signup.phone")}
          aria-invalid={error ? true : undefined}
          className={`${boxClass} min-w-0 flex-1 ${error ? "border-red-400" : ""}`}
        />
      </div>
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </>
  );
}
