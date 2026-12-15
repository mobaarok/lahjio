import { Link } from "react-router-dom";
import { zestButton } from "./landingStyles";
import { useLocale } from "../../hooks/useLocale";

// The last section of the landing page: a full-width indigo band with
// "يلا نبدأ" ("let's start"), a lime sign-up button and a small note.
export default function FinalCta() {
  const { t } = useLocale();

  return (
    <section className="relative overflow-hidden bg-brand px-4 py-20 text-center text-white sm:py-24">
      {/* Two decorative circles in the corners */}
      <div aria-hidden="true" className="absolute -top-20 -left-20 size-72 rounded-full border-[48px] border-brand-ring" />
      <div aria-hidden="true" className="absolute -right-16 -bottom-24 size-80 rounded-full bg-brand-dark" />

      <div className="relative flex flex-col items-center gap-4">
        <p lang="ar" dir="rtl" className="font-arabic text-6xl leading-snug font-bold sm:text-8xl">
          يلا نبدأ
        </p>
        <p className="max-w-2xl font-display text-2xl leading-snug font-bold sm:text-3xl">{t("landing.final.quote")}</p>
        <Link to="/signup" className={`mt-3 ${zestButton}`}>
          {t("landing.ctaStart")}
        </Link>
        <p className="text-sm text-on-brand">{t("landing.final.note")}</p>
      </div>
    </section>
  );
}
