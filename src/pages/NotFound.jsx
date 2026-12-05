import { Link } from "react-router-dom";
import { useLocale } from "../hooks/useLocale";
import { buttonClass } from "../lib/styles";

export default function NotFound() {
  const { t } = useLocale();

  return (
    <div className="py-20 text-center">
      {/* Bold design: a big "404" with a lime highlight, the Arabic small */}
      <p className="font-display text-8xl font-extrabold text-ink" aria-hidden="true">
        4<span className="rounded-3xl bg-lime px-2">0</span>4
      </p>
      <p lang="ar" dir="rtl" className="mt-3 font-arabic text-2xl text-emerald-600">
        عفواً
      </p>
      <h1 className="mt-4 text-3xl font-extrabold text-ink">{t("notFound.title")}</h1>
      <p className="mt-2 text-slate-700">{t("notFound.text")}</p>
      <Link to="/" className={buttonClass("primary", "lg", "mt-6")}>
        {t("common.goHome")}
      </Link>
    </div>
  );
}
