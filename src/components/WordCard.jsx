import AudioButton from "./AudioButton";
import { useLocale } from "../hooks/useLocale";

// One word or phrase in the Words library (v3 design). listView shows a
// compact row. The pronunciation is big (learners can't read Arabic yet),
// then the Arabic, then the meaning.
//
// status: "new", "known" or "hard" for a logged-in learner (null for guests).
// Hard words (last answer wrong) get a midnight card, like in the design.
const statusLooks = {
  new: "bg-slate-50 text-slate-500",
  known: "bg-lime-soft text-zest-ink",
  hard: "bg-coral text-ink",
};

export default function WordCard({ item, categoryLabel, status, listView }) {
  const { t, meaningOf, pronunciationOf, noteOf } = useLocale();
  const dark = status === "hard" && !listView;
  const statusLabel = status && t(status === "known" ? "words.known" : `words.status.${status}`);

  // The small status pill: new / known / hard
  const pill = status && (
    <span className={`rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${statusLooks[status]}`}>{statusLabel}</span>
  );

  if (listView) {
    return (
      <article className="flex items-center gap-4 rounded-[20px] border border-slate-200 bg-white p-4">
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-extrabold text-ink">{pronunciationOf(item)}</p>
          <p className="text-slate-500">{meaningOf(item)}</p>
        </div>
        <p lang="ar" dir="rtl" className="hidden font-arabic text-lg text-slate-600 sm:block">
          {item.arabic}
        </p>
        {pill}
        <AudioButton item={item} tone="soft" />
      </article>
    );
  }

  return (
    <article
      className={`flex flex-col gap-2 rounded-3xl p-5 ${dark ? "bg-ink text-white" : "border border-slate-200 bg-white"}`}
    >
      <div className="flex min-h-11 items-center justify-between gap-3">
        {pill ?? <span />}
        <AudioButton item={item} tone={dark ? "lime" : "soft"} />
      </div>
      <p className={`font-display text-2xl leading-tight font-extrabold ${dark ? "" : "text-ink"}`}>{pronunciationOf(item)}</p>
      <p lang="ar" dir="rtl" className={`w-fit font-arabic text-xl ${dark ? "text-on-brand" : "text-slate-600"}`}>
        {item.arabic}
      </p>
      <p className={dark ? "text-on-midnight" : "text-slate-500"}>{meaningOf(item)}</p>

      {/* Optional "Good to know" tip */}
      {noteOf(item) && (
        <p className={`mt-1 rounded-2xl px-3 py-2 text-sm ${dark ? "bg-midnight-card text-on-midnight" : "bg-slate-50 text-slate-600"}`}>
          {noteOf(item)}
        </p>
      )}
      {/* The word's topic, and "phrase" for phrases */}
      <p className={`mt-auto pt-1 text-xs font-semibold ${dark ? "text-on-midnight-faint" : "text-slate-500"}`}>
        {[categoryLabel, item.type === "phrase" ? t("type.phrase") : null].filter(Boolean).join(" · ")}
      </p>
    </article>
  );
}
