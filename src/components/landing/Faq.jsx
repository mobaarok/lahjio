import Icon from "../Icon";
import { useLocale } from "../../hooks/useLocale";
import { guideUrl } from "../../lib/staticPages";

// Three short questions and answers, then a line with a link to the
// learning guide (a static page, so a plain <a>, not a router Link).
const faqs = ["free", "phone", "time"];

export default function Faq() {
  const { t, contentLocale } = useLocale();

  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-16 sm:py-24">
      <h2 className="text-center font-display text-4xl font-extrabold text-midnight sm:text-5xl">
        {t("landing.faq.title")}
      </h2>
      <div className="mt-8 space-y-3">
        {faqs.map((key) => (
          <details key={key} className="group rounded-[22px] border border-sand-line bg-white px-6 py-5">
            <summary className="flex min-h-11 cursor-pointer py-1.5 list-none items-center justify-between gap-4 text-lg font-bold text-deep">
              {t(`landing.faq.${key}Q`)}
              {/* A plus that turns into a cross when the answer is open */}
              <Icon name="plus" className="size-5 shrink-0 text-brand transition group-open:rotate-45" />
            </summary>
            <p className="mt-2.5 leading-relaxed text-deep-soft">{t(`landing.faq.${key}A`)}</p>
          </details>
        ))}
      </div>
      <p className="mt-6 text-center text-deep-soft">
        {t("landing.guide.title")}{" "}
        <a href={guideUrl(contentLocale)} className="inline-flex min-h-11 items-center gap-1 font-bold text-brand hover:text-brand-dark">
          {t("landing.guide.link")}
          <Icon name="right" className="size-4 rtl:rotate-180" />
        </a>
      </p>
    </section>
  );
}
