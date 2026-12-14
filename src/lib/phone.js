// Phone numbers on the signup page: a short list of countries our learners
// come from, and a check that a mobile number looks right for the country.
// Numbers are saved in the international format, e.g. "+966512345678".

// Order = order in the picker. Saudi Arabia first (the default), then the
// learners' home countries, then the other Gulf countries, then a few more.
// mobile: the mobile number without the country code and without a leading 0.
// example: shown as the placeholder (written the way people type it at home).
export const PHONE_COUNTRIES = [
  { code: "SA", dial: "966", mobile: /^5\d{8}$/, example: "05X XXX XXXX" },
  { code: "BD", dial: "880", mobile: /^1[3-9]\d{8}$/, example: "01XXX XXXXXX" },
  { code: "IN", dial: "91", mobile: /^[6-9]\d{9}$/, example: "98XXX XXXXX" },
  { code: "PH", dial: "63", mobile: /^9\d{9}$/, example: "09XX XXX XXXX" },
  { code: "PK", dial: "92", mobile: /^3\d{9}$/, example: "03XX XXXXXXX" },
  { code: "AE", dial: "971", mobile: /^5\d{8}$/, example: "05X XXX XXXX" },
  { code: "QA", dial: "974", mobile: /^[3567]\d{7}$/, example: "5XXX XXXX" },
  { code: "BH", dial: "973", mobile: /^[36]\d{7}$/, example: "3XXX XXXX" },
  { code: "OM", dial: "968", mobile: /^[79]\d{7}$/, example: "9XXX XXXX" },
  { code: "KW", dial: "965", mobile: /^[569]\d{7}$/, example: "5XXX XXXX" },
  { code: "NP", dial: "977", mobile: /^9\d{9}$/, example: "98XX XXXXXX" },
  { code: "LK", dial: "94", mobile: /^7\d{8}$/, example: "07X XXX XXXX" },
  { code: "ID", dial: "62", mobile: /^8\d{8,11}$/, example: "08XX XXXX XXXX" },
  { code: "EG", dial: "20", mobile: /^1\d{9}$/, example: "01X XXXX XXXX" },
  { code: "YE", dial: "967", mobile: /^7\d{8}$/, example: "7XX XXX XXX" },
  { code: "SD", dial: "249", mobile: /^[19]\d{8}$/, example: "09X XXX XXXX" },
  { code: "JO", dial: "962", mobile: /^7\d{8}$/, example: "07X XXX XXXX" },
  { code: "AF", dial: "93", mobile: /^7\d{8}$/, example: "07X XXX XXXX" },
  { code: "ET", dial: "251", mobile: /^[79]\d{8}$/, example: "09X XXX XXXX" },
  { code: "KE", dial: "254", mobile: /^[17]\d{8}$/, example: "07XX XXX XXX" },
  { code: "GB", dial: "44", mobile: /^7\d{9}$/, example: "07XXX XXXXXX" },
  { code: "US", dial: "1", mobile: /^[2-9]\d{9}$/, example: "XXX XXX XXXX" },
];

export const DEFAULT_PHONE_COUNTRY = "SA";

// The country's name in the learner's language (the browser knows them),
// e.g. "সৌদি আরব" in Bangla. Falls back to English, then to the code.
export function countryName(code, locale) {
  for (const lang of [locale, "en"]) {
    try {
      const name = new Intl.DisplayNames([lang], { type: "region" }).of(code);
      if (name && name !== code) return name;
    } catch {
      // This browser doesn't know the language; try the next one
    }
  }
  return code;
}

// Turns Bangla, Arabic, Urdu/Persian and Hindi digits into 0-9,
// so "০১৭১২" and "٠٥٠" work too
function toAsciiDigits(text) {
  return text.replace(/[০-৯٠-٩۰-۹०-९]/g, (ch) => {
    const c = ch.charCodeAt(0);
    for (const zero of [0x09e6, 0x0660, 0x06f0, 0x0966]) {
      if (c >= zero && c <= zero + 9) return String(c - zero);
    }
    return ch;
  });
}

// Checks a typed number for the chosen country.
// Returns the international form ("+966512345678"), or null if it doesn't look right.
// Accepts "0512345678", "512 345 678", "+966 51 234 5678" and "00966512345678".
export function normalizePhone(typed, countryCode) {
  const country = PHONE_COUNTRIES.find((c) => c.code === countryCode);
  if (!country) return null;

  let digits = toAsciiDigits(typed).trim();
  const international = digits.startsWith("+") || digits.startsWith("00");
  digits = digits.replace(/[^\d]/g, ""); // drop spaces, dashes, brackets, the +

  if (international) {
    if (digits.startsWith("00")) digits = digits.slice(2);
    // A full number must carry this country's code
    if (!digits.startsWith(country.dial)) return null;
    digits = digits.slice(country.dial.length);
  }
  digits = digits.replace(/^0+/, ""); // the 0 people dial at home

  if (country.mobile.test(digits)) return `+${country.dial}${digits}`;

  // The country code typed without the +, e.g. "966512345678"
  if (!international && digits.startsWith(country.dial)) {
    const rest = digits.slice(country.dial.length);
    if (country.mobile.test(rest)) return `+${country.dial}${rest}`;
  }
  return null;
}

// "+8801712345678" + "BD" -> "+880 1712345678", easier to read
export function formatPhone(phone, countryCode) {
  const country = PHONE_COUNTRIES.find((c) => c.code === countryCode);
  if (!phone || !country || !phone.startsWith(`+${country.dial}`)) return phone ?? "";
  return `+${country.dial} ${phone.slice(country.dial.length + 1)}`;
}

// The number without its country code, to put back in the edit box:
// "+966501234567" + "SA" -> "501234567"
export function localPart(phone, countryCode) {
  const country = PHONE_COUNTRIES.find((c) => c.code === countryCode);
  if (!phone || !country || !phone.startsWith(`+${country.dial}`)) return phone ?? "";
  return phone.slice(country.dial.length + 1);
}
