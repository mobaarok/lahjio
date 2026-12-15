import { useLocale } from "../../hooks/useLocale";
import { sectionTitle } from "./landingStyles";

// "Moments you know": four everyday scenes in Saudi Arabia, each with the
// phrase you need there. Every phrase is a real item from the content packs,
// copied exactly (same pronunciation and meaning); the id says which one.
const moments = [
  {
    key: "work",
    chip: "bg-brand-tint text-brand-dark",
    item: {
      id: "wk-l3-04",
      arabic: "خلصت",
      bangla: "আমি শেষ করেছি",
      english: "I've finished",
      bn_transliteration: "খাল্লাসত",
      en_transliteration: "khallaṣt",
    },
  },
  {
    key: "shop",
    chip: "bg-peach-tint text-peach-ink",
    item: {
      id: "s7-d6-03",
      arabic: "كم السعر؟",
      bangla: "দাম কত?",
      english: "What's the price?",
      bn_transliteration: "কাম আস-সির?",
      en_transliteration: "kam as-siʿr?",
    },
  },
  {
    key: "taxi",
    chip: "bg-zest-tint text-zest-ink",
    item: {
      id: "s7-d7-16",
      arabic: "وقف هنا",
      bangla: "এখানে থামুন",
      english: "Stop here",
      bn_transliteration: "ওয়াগগিফ হিনা",
      en_transliteration: "wagguf hina",
    },
  },
  {
    key: "lost",
    dark: true, // the last card is midnight
    item: {
      id: "s7-d3-01",
      arabic: "ما فهمت",
      bangla: "বুঝিনি",
      english: "I didn't understand",
      bn_transliteration: "মা ফিহিমত",
      en_transliteration: "mā fhimt",
    },
  },
];

export default function MomentCards() {
  const { t } = useLocale();

  return (
    <section id="moments" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16 pb-12 sm:pt-24 sm:pb-16">
      <div className="max-w-3xl">
        <p className="text-sm font-bold text-brand">{t("landing.moments.label")}</p>
        <h2 className={`mt-2 text-midnight ${sectionTitle}`}>{t("landing.moments.title")}</h2>
        <p className="mt-3 text-lg leading-relaxed text-deep-soft">{t("landing.moments.text")}</p>
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {moments.map((moment) => (
          <MomentCard key={moment.key} moment={moment} />
        ))}
      </ul>
    </section>
  );
}

// One scene: a coloured label, the pronunciation big, the meaning, and the Arabic small
function MomentCard({ moment }) {
  const { t, meaningOf, pronunciationOf } = useLocale();
  const { item, dark } = moment;

  return (
    <li
      className={`flex flex-col gap-3 rounded-[26px] p-5 sm:p-6 ${
        dark ? "bg-midnight text-white" : "border border-sand-line bg-white text-midnight"
      }`}
    >
      <span
        className={`self-start rounded-full px-3 py-1.5 text-[13px] font-bold ${
          dark ? "bg-midnight-card text-zest" : moment.chip
        }`}
      >
        {t(`landing.moments.${moment.key}`)}
      </span>
      <div className="mt-auto">
        <p className={`font-display text-2xl font-extrabold ${dark ? "text-zest" : "text-brand"}`}>
          {pronunciationOf(item)}
        </p>
        <p className={dark ? "text-on-midnight" : "text-deep-muted"}>{meaningOf(item)}</p>
      </div>
      <p lang="ar" dir="rtl" className={`font-arabic text-xl ${dark ? "text-on-brand" : "text-deep-soft"}`}>
        {item.arabic}
      </p>
    </li>
  );
}
