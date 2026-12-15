import AudioButton from "./AudioButton";
import { useLocale } from "../hooks/useLocale";

// One line of a conversation as a chat bubble on the midnight screen (v3).
// The other speaker: a light bubble on the left with a peach avatar.
// The learner's side: an indigo bubble on the right with a lime avatar.
// (Sides swap in Urdu, because the page is right to left.)
//
// line, speaker: from the conversation (lib/conversations.js)
// mine:      true for the side the learner plays
// hidden:    Listen step: only the speaker's name and a play button
// playing:   this line is playing now in "Play all" (a lime ring)
// itemById:  to show the words the line uses as chips
// openItemId, onOpenItem(itemId): which word chip is open (null = none)
// autoPlay:  play the line once when it appears (role-play)
export default function ConversationLine({
  line,
  speaker,
  mine,
  hidden = false,
  playing = false,
  itemById = {},
  openItemId = null,
  onOpenItem,
  autoPlay = false,
}) {
  const { t, localized, meaningOf, pronunciationOf, noteOf } = useLocale();
  const name = localized(speaker, "name") || speaker.id;
  const items = (line.item_ids ?? []).map((id) => itemById[id]).filter(Boolean);
  const openItem = openItemId ? itemById[openItemId] : null;

  // Colours for the two sides
  const look = mine
    ? {
        bubble: "rounded-ee-md bg-brand text-white",
        name: "text-on-brand",
        soft: "text-on-brand",
        bar: "bg-white/25",
        line: "border-white/20",
        note: "bg-white/10",
        chip: "border-white/25 bg-white/10 text-white hover:bg-white/20",
        audio: "lime",
        avatar: "bg-lime text-ink",
      }
    : {
        bubble: "rounded-es-md bg-paper text-ink",
        name: "text-slate-500",
        soft: "text-slate-600",
        bar: "bg-slate-200",
        line: "border-ink/15",
        note: "bg-white",
        chip: "border-slate-200 bg-white text-ink hover:border-ink",
        audio: "soft",
        avatar: "bg-coral text-ink",
      };

  return (
    <div className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
      {/* Small round avatar with the speaker's first letter */}
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold ${look.avatar}`}
        aria-hidden="true"
      >
        {name.charAt(0).toUpperCase()}
      </span>

      <div
        className={`w-full max-w-[85%] rounded-[24px] p-4 sm:max-w-[80%] ${look.bubble} ${
          playing ? "ring-4 ring-lime ring-offset-2 ring-offset-ink" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <p className={`text-sm font-bold ${look.name}`}>
            {name}
            {mine && <span className="ms-2 rounded-lg bg-lime px-2 py-0.5 text-xs text-ink">{t("conversation.you")}</span>}
          </p>
          <AudioButton item={line} size="sm" tone={look.audio} autoPlay={autoPlay} />
        </div>

        {hidden ? (
          // Listen step: soft bars in place of the words
          <div className="mt-3 space-y-2" aria-hidden="true">
            <div className={`h-3 w-4/5 rounded-full ${look.bar}`} />
            <div className={`h-3 w-1/2 rounded-full ${look.bar}`} />
          </div>
        ) : (
          <>
            {/* Pronunciation big, Arabic small, meaning underneath (like lessons) */}
            <p className="mt-2 font-display text-2xl leading-tight font-extrabold">{pronunciationOf(line)}</p>
            <p lang="ar" dir="rtl" className={`mt-1 font-arabic text-xl ${look.soft}`}>
              {line.arabic}
            </p>
            <p className={`mt-2 border-t border-dashed pt-2 font-semibold ${look.line}`}>{meaningOf(line)}</p>

            {noteOf(line) && (
              <p className={`mt-3 rounded-2xl p-3 text-sm ${look.note}`}>
                <span className="font-bold">{t("lesson.note")}: </span>
                {noteOf(line)}
              </p>
            )}

            {/* The words this line uses: tap one to see its card */}
            {onOpenItem && items.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenItem(openItemId === item.id ? null : item.id)}
                    aria-expanded={openItemId === item.id}
                    className={`min-h-9 rounded-xl border px-3 text-sm font-bold transition ${
                      openItemId === item.id ? "border-ink bg-ink text-lime" : look.chip
                    }`}
                  >
                    {pronunciationOf(item)}
                  </button>
                ))}
              </div>
            )}

            {/* The open word: a small midnight card with its audio */}
            {openItem && (
              <div className="mt-3 flex items-start gap-3 rounded-2xl bg-ink p-3 text-white">
                <AudioButton item={openItem} size="sm" tone="lime" />
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold">{pronunciationOf(openItem)}</p>
                  <p lang="ar" dir="rtl" className="font-arabic text-lg text-on-brand">
                    {openItem.arabic}
                  </p>
                  <p className="font-semibold">{meaningOf(openItem)}</p>
                  {noteOf(openItem) && <p className="mt-1 text-sm text-on-midnight">{noteOf(openItem)}</p>}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
