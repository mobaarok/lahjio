import Icon from "../Icon";
import { useLocale } from "../../hooks/useLocale";

// A drawing of the app on a phone, made with HTML, for the landing page hero
// (v3 design): an indigo circle behind it, and the phone rising from the
// bottom edge of the dark hero. It's a picture only: nothing in it can be clicked.

// The quiz word on the phone: a real item from Survival Arabic, day 6
const word = {
  arabic: "كم السعر؟",
  bangla: "দাম কত?",
  english: "What's the price?",
  bn_transliteration: "কাম আস-সির?",
  en_transliteration: "kam as-siʿr?",
};

export default function PhoneMockup() {
  const { t, num, meaningOf, pronunciationOf } = useLocale();

  return (
    <div className="relative flex h-[26rem] justify-center sm:h-[36rem] lg:h-[38rem]" aria-hidden="true">
      {/* Decorative circles behind the phone */}
      <div className="absolute bottom-0 size-80 rounded-full bg-brand sm:size-[28rem]" />
      <div className="absolute bottom-14 hidden size-[36rem] rounded-full border border-midnight-line sm:block" />

      {/* The phone: it starts near the top and runs past the bottom edge (the hero cuts it off) */}
      <div className="absolute top-4 -bottom-10 w-64 sm:w-72">
        <div className="h-full rounded-[2.75rem] border border-midnight-edge bg-[#0b0920] p-3">
          <div className="flex h-full flex-col gap-3 overflow-hidden rounded-[2.25rem] bg-sand px-4 py-5 text-deep">
            {/* Lesson name and streak */}
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-deep-muted">
              <span className="truncate">{t("landing.mock.lesson", { day: num(6), phrase: meaningOf(word) })}</span>
              <span className="shrink-0 rounded-full bg-midnight px-2 py-0.5 text-zest">
                {num(7)} {t("landing.mock.days")}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-sand-line">
              <div className="h-full w-3/5 rounded-full bg-brand" />
            </div>
            <p className="text-xs text-deep-muted">{t("quiz.prompt.ar-bn")}</p>

            {/* Dark card: pronunciation big, Arabic small */}
            <div className="rounded-3xl bg-midnight p-5 text-center text-white">
              <p className="font-display text-2xl font-extrabold">{pronunciationOf(word)}</p>
              <p lang="ar" dir="rtl" className="mt-1 font-arabic text-lg text-on-brand">
                {word.arabic}
              </p>
            </div>

            {/* Answers: the right one in lime */}
            <div className="space-y-2 text-sm font-semibold">
              <div className="flex h-12 items-center justify-between rounded-2xl border-2 border-midnight bg-zest px-3.5 font-bold text-midnight">
                {meaningOf(word)}
                <Icon name="check" className="size-4" />
              </div>
              <div className="flex h-12 items-center rounded-2xl border border-sand-line bg-white px-3.5">
                {t("landing.mock.option1")}
              </div>
              <div className="flex h-12 items-center rounded-2xl border border-sand-line bg-white px-3.5">
                {t("landing.mock.option2")}
              </div>
            </div>
          </div>
        </div>

        {/* Floating badges just outside the phone. Hidden on small phones, and
            between 1024 and 1280 px, where the phone's column is too narrow */}
        <div className="absolute -start-32 top-20 hidden items-center gap-2.5 rounded-[18px] bg-white px-4 py-3 font-bold whitespace-nowrap text-deep shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] motion-safe:animate-float sm:flex lg:hidden xl:flex">
          <span className="flex size-9 items-center justify-center rounded-xl bg-peach-tint text-peach">
            <Icon name="flame" className="size-5" />
          </span>
          {t("landing.mock.streak", { count: num(7) })}
        </div>
        <div className="absolute -end-20 top-64 hidden rounded-[18px] bg-zest px-4 py-3 font-bold whitespace-nowrap text-midnight [animation-delay:1.5s] motion-safe:animate-float sm:block lg:hidden xl:block">
          +{num(10)} XP
        </div>
      </div>
    </div>
  );
}
