import AudioButton from "./AudioButton";
import { useLocale } from "../hooks/useLocale";

// One line of a conversation as a chat bubble. The learner's side sits on the
// right (on the left in Urdu, because the page is right to left).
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

  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`w-full max-w-[85%] rounded-3xl border p-4 sm:max-w-[75%] ${
          mine ? "rounded-ee-md border-emerald-100 bg-lilac" : "rounded-es-md border-slate-200 bg-white"
        } ${playing ? "ring-4 ring-lime" : ""}`}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-bold text-slate-600">
            {name}
            {mine && <span className="ms-2 rounded-lg bg-ink px-2 py-0.5 text-xs text-lime">{t("conversation.you")}</span>}
          </p>
          <AudioButton item={line} size="sm" autoPlay={autoPlay} />
        </div>

        {hidden ? (
          // Listen step: grey bars in place of the words
          <div className="mt-3 space-y-2" aria-hidden="true">
            <div className="h-3 w-4/5 rounded-full bg-slate-200" />
            <div className="h-3 w-1/2 rounded-full bg-slate-200" />
          </div>
        ) : (
          <>
            {/* Pronunciation big, Arabic small, meaning underneath (like lessons) */}
            <p className="mt-2 font-display text-2xl leading-tight font-extrabold text-ink">{pronunciationOf(line)}</p>
            <p lang="ar" dir="rtl" className="mt-1 font-arabic text-xl text-slate-600">
              {line.arabic}
            </p>
            <p className="mt-2 border-t border-dashed border-ink/15 pt-2 font-semibold text-ink">{meaningOf(line)}</p>

            {noteOf(line) && (
              <p className="mt-3 rounded-2xl bg-white/70 p-3 text-sm text-ink">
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
                    className={`min-h-9 rounded-xl border px-3 text-sm font-bold transition ${
                      openItemId === item.id ? "border-ink bg-ink text-lime" : "border-slate-200 bg-white text-ink hover:border-ink"
                    }`}
                  >
                    {pronunciationOf(item)}
                  </button>
                ))}
              </div>
            )}

            {openItem && (
              <div className="mt-3 flex items-start gap-3 rounded-2xl bg-emerald-600 p-3 text-white">
                <AudioButton item={openItem} size="sm" />
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold">{pronunciationOf(openItem)}</p>
                  <p lang="ar" dir="rtl" className="font-arabic text-lg text-emerald-100">
                    {openItem.arabic}
                  </p>
                  <p className="font-semibold">{meaningOf(openItem)}</p>
                  {noteOf(openItem) && <p className="mt-1 text-sm text-emerald-100">{noteOf(openItem)}</p>}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
