// Addresses of the plain HTML pages that live outside the React app
// (in public/, so Google can read them at real URLs):
// - the Learn home page (a list of guides): /bn/learn/ and /en/learn/
// - the Learning guide: /bn/learn/how-to-learn-arabic/ and /en/learn/how-to-learn-arabic/
// - the blog: /bn/blog/ and /en/blog/
// - the delete-account page: /bn/delete-account/ and /en/delete-account/
// Bangla learners get the Bangla page; everyone else (English, Hindi, Urdu)
// gets the English one, the same way they get English lessons.
// The paths start with "./" so they work from the app's page, wherever it is served.

// contentLocale comes from useLocale(): "bn" or "en"
const pageLanguage = (contentLocale) => (contentLocale === "bn" ? "bn" : "en");

export function learnUrl(contentLocale) {
  return `./${pageLanguage(contentLocale)}/learn/`;
}

export function guideUrl(contentLocale) {
  return `./${pageLanguage(contentLocale)}/learn/how-to-learn-arabic/`;
}

export function blogUrl(contentLocale) {
  return `./${pageLanguage(contentLocale)}/blog/`;
}

export function deleteAccountUrl(contentLocale) {
  return `./${pageLanguage(contentLocale)}/delete-account/`;
}
