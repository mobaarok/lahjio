import AudioButton from "./AudioButton";
import Icon from "./Icon";
import { Badge } from "./ui";
import { useLocale } from "../hooks/useLocale";
import { cardClass } from "../lib/styles";

// One word or phrase in the word list. listView shows a compact row.
// look: the card's colours (the word list gives cards different soft colours).
// Bold design: the pronunciation is big (learners can't read Arabic yet),
// then the meaning, and the Arabic is small underneath.
export default function WordCard({ item, categoryLabel, known, listView, look = "border-2 border-ink bg-white" }) {
  const { t, meaningOf, pronunciationOf, noteOf } = useLocale();

  return (
    <article
      className={listView ? `${cardClass} flex items-center gap-4 p-4` : `flex flex-col rounded-3xl p-5 ${look}`}
    >
      <div className={listView ? "min-w-0 flex-1" : ""}>
        <div className="flex items-start justify-between gap-3">
          <p className={`font-display font-extrabold text-ink ${listView ? "text-lg" : "text-2xl"}`}>
            {pronunciationOf(item)}
          </p>
          {/* In the card view the play button sits top right */}
          {!listView && <AudioButton item={item} />}
        </div>
        <p className={`font-semibold text-slate-800 ${listView ? "" : "mt-1 text-lg"}`}>{meaningOf(item)}</p>
        <p lang="ar" dir="rtl" className={`text-right font-arabic text-slate-600 ${listView ? "text-base" : "mt-2 text-lg"}`}>
          {item.arabic}
        </p>

        {/* Optional tip: hidden in the compact list view */}
        {!listView && noteOf(item) && <p className="mt-2 text-sm text-slate-600">💡 {noteOf(item)}</p>}
        <div className="mt-2 flex flex-wrap gap-1">
          {categoryLabel && <Badge tone="emerald">{categoryLabel}</Badge>}
          {item.type === "phrase" && <Badge tone="sky">{t("type.phrase")}</Badge>}
          {known && (
            <Badge tone="amber">
              <Icon name="check" className="size-3" />
              {t("words.known")}
            </Badge>
          )}
        </div>
      </div>

      {/* In the list view the play button sits at the end of the row */}
      {listView && <AudioButton item={item} />}
    </article>
  );
}
