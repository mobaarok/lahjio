import { useLocale } from "../../hooks/useLocale";
import { sectionTitle } from "./landingStyles";

// "Not textbook Arabic. Street Arabic.": a table comparing formal (book)
// Arabic with what Saudis really say.
//
// The "saudi" side of each row is a real item from the content packs, copied
// exactly (the id says which). The "book" side is plain text written for this
// table only, not an item. Both sides still need a native speaker's check.
const rows = [
  {
    book: { arabic: "ما هذا؟", bn_transliteration: "মা হাযা?", en_transliteration: "mā hādhā?" },
    saudi: {
      id: "s7-d3-14",
      arabic: "وش هذا؟",
      bangla: "এটা কী?",
      english: "What is this?",
      bn_transliteration: "ওশ হাদা?",
      en_transliteration: "wesh hādha?",
    },
  },
  {
    book: { arabic: "أريد", bn_transliteration: "উরীদ", en_transliteration: "urīd" },
    saudi: {
      id: "sp-l1-01",
      arabic: "أبغى",
      bangla: "আমি চাই",
      english: "I want",
      bn_transliteration: "আবগা",
      en_transliteration: "abgha",
    },
  },
  {
    book: { arabic: "الآن", bn_transliteration: "আল-আন", en_transliteration: "al-ān" },
    saudi: {
      id: "nt-l6-06",
      arabic: "الحين",
      bangla: "এখন",
      english: "Now",
      bn_transliteration: "আল-হীন",
      en_transliteration: "al-ḥīn",
    },
  },
  {
    book: { arabic: "أين؟", bn_transliteration: "আইনা?", en_transliteration: "ayna?" },
    saudi: {
      id: "s7-d7-01",
      arabic: "وين؟",
      bangla: "কোথায়?",
      english: "Where?",
      bn_transliteration: "ওয়েন?",
      en_transliteration: "wēn?",
    },
  },
  {
    book: { arabic: "جيد", bn_transliteration: "জাইয়িদ", en_transliteration: "jayyid" },
    saudi: {
      id: "us-l1-05",
      arabic: "زين",
      bangla: "ভালো / ঠিক আছে",
      english: "Good, OK",
      bn_transliteration: "যেইন",
      en_transliteration: "zēn",
    },
  },
];

// The three columns share one grid, so the header and rows line up
const rowGrid = "grid grid-cols-3 items-center gap-3 px-4 py-3.5 sm:px-5";

export default function StreetArabic() {
  const { t, meaningOf, pronunciationOf } = useLocale();

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:pb-24">
      <div className="flex flex-col gap-8 rounded-[36px] bg-midnight p-6 text-white sm:p-12 lg:flex-row lg:items-center lg:gap-12">
        <div className="lg:flex-1">
          <h2 className={sectionTitle}>
            {t("landing.street.title1")} <span className="text-zest">{t("landing.street.title2")}</span>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-on-midnight">{t("landing.street.text")}</p>
        </div>

        <div className="overflow-hidden rounded-[26px] bg-midnight-card lg:flex-[1.4]">
          <div className={`${rowGrid} border-b border-midnight-line text-[13px] font-bold text-on-midnight`}>
            <span>{t("landing.street.meaning")}</span>
            <span>{t("landing.street.book")}</span>
            <span className="text-zest">{t("landing.street.saudi")}</span>
          </div>
          <ul>
            {rows.map((row) => (
              <li key={row.saudi.id} className={`${rowGrid} border-b border-midnight-line last:border-b-0`}>
                <span className="font-bold">{meaningOf(row.saudi)}</span>
                {/* Each side: pronunciation first, Arabic small under it */}
                <span className="text-on-midnight-faint">
                  <span className="block">{pronunciationOf(row.book)}</span>
                  <span lang="ar" dir="rtl" className="block w-fit font-arabic text-lg">
                    {row.book.arabic}
                  </span>
                </span>
                <span>
                  <span className="block font-bold text-zest">{pronunciationOf(row.saudi)}</span>
                  <span lang="ar" dir="rtl" className="block w-fit font-arabic text-lg text-on-brand">
                    {row.saudi.arabic}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
