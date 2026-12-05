import Icon from "../Icon";
import { useLocale } from "../../hooks/useLocale";

// A drawing of the app on a phone, made with HTML, for the landing page hero.
// It's a picture only: nothing in it can be clicked.
export default function PhoneMockup() {
  const { t, num } = useLocale();

  return (
    <div className="relative mx-auto w-64 sm:w-72" aria-hidden="true">
      {/* Floating badges around the phone */}
      <div className="absolute top-16 -left-10 z-10 hidden -rotate-6 rounded-full bg-ink px-4 py-2 motion-safe:animate-float sm:block">
        <p className="flex items-center gap-1 text-sm font-bold text-lime">
          <Icon name="flame" className="size-4" /> {num(7)} {t("landing.mock.days")}
        </p>
      </div>
      <div className="absolute -right-8 bottom-28 z-10 hidden rotate-6 rounded-full border-2 border-ink bg-lime px-4 py-2 [animation-delay:1.5s] motion-safe:animate-float sm:block">
        <p className="text-sm font-bold text-ink">+{num(10)} XP</p>
      </div>

      {/* Phone frame */}
      <div className="rounded-[2.75rem] border-[10px] border-ink bg-ink shadow-[0_12px_0_var(--color-emerald-600)]">
        <div className="overflow-hidden rounded-[2rem] bg-paper">
          <div className="flex items-center justify-between px-5 pt-4 text-xs font-semibold text-slate-500">
            <span>9:41</span>
            <span className="flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-lime">
              <Icon name="flame" className="size-3.5" /> {num(7)}
            </span>
          </div>

          <div className="px-5 pt-3 pb-6">
            <div className="h-3 rounded-full bg-slate-200">
              <div className="h-3 w-3/5 rounded-full bg-emerald-600" />
            </div>
            <p className="mt-5 text-xs font-medium text-slate-500">{t("quiz.prompt.ar-bn")}</p>

            {/* Solid indigo card: pronunciation big, Arabic small */}
            <div className="mt-3 rounded-3xl bg-emerald-600 p-5 text-center text-white">
              <p className="font-display text-2xl font-extrabold whitespace-nowrap">{t("landing.mock.pronunciation")}</p>
              <p lang="ar" dir="rtl" className="mt-1 font-arabic text-lg text-emerald-100">
                كم السعر
              </p>
            </div>

            <div className="mt-4 space-y-2 text-sm font-medium">
              <div className="rounded-2xl border-2 border-ink bg-lime px-3 py-2.5 text-ink">
                ✓ {t("landing.mock.answer")}
              </div>
              <div className="rounded-2xl border-2 border-slate-200 bg-white px-3 py-2.5 text-slate-700">
                {t("landing.mock.option1")}
              </div>
              <div className="rounded-2xl border-2 border-slate-200 bg-white px-3 py-2.5 text-slate-700">
                {t("landing.mock.option2")}
              </div>
            </div>

            <div className="mt-4 rounded-full border-2 border-ink bg-emerald-600 py-2.5 text-center text-sm font-bold text-white shadow-[0_3px_0_var(--color-ink)]">
              {t("quiz.next")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
