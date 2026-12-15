// Stand-in for the "re2js" package (a 260 KB regular-expression library).
// Firestore 13 imports it only for regex filters in its "pipelines" queries,
// which Lahjio never uses. vite.config.js points "re2js" here so it isn't
// downloaded by every phone. If we ever use Firestore pipelines with regex,
// remove the alias in vite.config.js.
export const RE2JS = {
  compile() {
    throw new Error("re2js is not bundled: see src/lib/stubs/re2js.js");
  },
};
