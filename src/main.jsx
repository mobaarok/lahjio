import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import ScrollToTop from "./components/ScrollToTop";
import { AuthProvider } from "./context/AuthContext";
import { LocaleProvider } from "./context/LocaleContext";
import { ProgressProvider } from "./context/ProgressContext";
// Fonts, served from our own site (not Google Fonts): faster on weak data,
// available offline, and no request to Google. Each one only downloads the
// letters a page uses (Latin, Bangla, Arabic or Devanagari). Names in index.css.
import "@fontsource-variable/inter"; // English text
import "@fontsource-variable/bricolage-grotesque/opsz.css"; // big English headings
import "@fontsource/hind-siliguri/400.css"; // Bangla
import "@fontsource/hind-siliguri/500.css";
import "@fontsource/hind-siliguri/600.css";
import "@fontsource/hind-siliguri/700.css";
import "@fontsource/hind/400.css"; // Hindi (Devanagari), Hind Siliguri's partner font
import "@fontsource/hind/500.css";
import "@fontsource/hind/600.css";
import "@fontsource/hind/700.css";
import "@fontsource-variable/noto-naskh-arabic"; // Arabic and Urdu
import "./index.css";

// Offline support: the service worker (src/service-worker.js, built into
// dist/sw.js) keeps the app's files, audio and fonts on the phone. Builds only:
// with npm run dev the files change all the time.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // No offline support (e.g. a private window): the app works as before
    });
  });
}

// HashRouter (#/words) because GitHub Pages can't serve other paths on refresh
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LocaleProvider>
      <AuthProvider>
        <ProgressProvider>
          <HashRouter>
            <ScrollToTop />
            <App />
          </HashRouter>
        </ProgressProvider>
      </AuthProvider>
    </LocaleProvider>
  </StrictMode>
);
