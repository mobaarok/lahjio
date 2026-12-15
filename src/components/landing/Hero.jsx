import { Link } from "react-router-dom";
import Icon from "../Icon";
import PhoneMockup from "./PhoneMockup";
import { outlineOnDarkButton, zestButton } from "./landingStyles";
import { useLocale } from "../../hooks/useLocale";
import { LOCALES } from "../../i18n/locales";

// The landing page hero (v3 design): a midnight section under the site's top
// bar, with the title on the left and the phone drawing on the right.

// The three short promises under the buttons
const promises = ["letters", "audio", "free"];

export default function Hero() {
  const { t, locale, setLocale } = useLocale();

  // A plain href="#try" would be read by HashRouter as a page called "try"
  // (not found), so the second button scrolls to the section instead
  function scrollToTry() {
    document.getElementById("try")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section className="overflow-hidden bg-midnight px-4 pt-10 text-white sm:pt-16">
      <div className="mx-auto grid max-w-6xl items-end gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
        <div className="flex flex-col gap-6 lg:pb-20">
          <span className="self-start rounded-full border border-midnight-line bg-midnight-card px-3.5 py-2 text-sm font-semibold text-zest">
            {t("landing.badge")}
          </span>

          <h1 className="text-4xl leading-[1.15] font-extrabold sm:text-6xl lg:text-7xl">
            {t("landing.title1")}{" "}
            <span className="rounded-[18px] bg-zest px-3 text-midnight [box-decoration-break:clone]">
              {t("landing.titleHighlight")}
            </span>{" "}
            {t("landing.title2")}
          </h1>

          <p className="max-w-xl text-lg leading-relaxed text-on-midnight sm:text-xl">{t("landing.subtitle")}</p>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link to="/signup" className={zestButton}>
              {t("landing.ctaHero")}
              <Icon name="right" className="size-5 rtl:rotate-180" />
            </Link>
            <button type="button" onClick={scrollToTry} className={outlineOnDarkButton}>
              {t("landing.ctaTry")}
            </button>
          </div>

          {/* Three ticks: no Arabic letters needed, audio, free */}
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] text-on-brand">
            {promises.map((key) => (
              <li key={key} className="flex items-center gap-2">
                <Icon name="check" className="size-4.5 text-zest" />
                {t(`landing.check.${key}`)}
              </li>
            ))}
          </ul>

          {/* Language chips: the languages that are switched off show as "soon" */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-on-midnight">
            <span className="me-1 font-semibold">{t("landing.learnIn")}</span>
            {LOCALES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLocale(l.code)}
                disabled={!l.enabled}
                aria-pressed={locale === l.code}
                title={l.enabled ? l.label : t("language.soon")}
                className={`min-h-9 rounded-full border px-3.5 py-1 disabled:cursor-not-allowed disabled:opacity-50 ${
                  locale === l.code
                    ? "border-zest font-bold text-white"
                    : "border-midnight-edge hover:border-on-midnight"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <PhoneMockup />
      </div>
    </section>
  );
}
