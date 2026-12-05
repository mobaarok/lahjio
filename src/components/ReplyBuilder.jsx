import { useState } from "react";
import AudioButton from "./AudioButton";
import Icon from "./Icon";
import { useLocale } from "../hooks/useLocale";
import { isRightReply } from "../lib/reply";
import { playWord } from "../lib/speak";

// "Build your reply": the learner reads a scene and a prompt, then taps word
// tiles in the right order. Shown after a lesson quiz when the lesson has
// hand-written exercises (see lib/reply.js).
// replies: from prepareReplies(). itemById: to play an exercise's audio.
// onFinish() runs after the last one, or when the learner skips.
export default function ReplyBuilder({ replies, itemById, onFinish }) {
  const { t, num } = useLocale();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState([]); // tile keys, in tapped order
  const [result, setResult] = useState(null); // null until checked, then true or false
  const [score, setScore] = useState(0);

  const reply = replies[index];
  const item = reply.itemId ? itemById[reply.itemId] : null;
  const tileByKey = Object.fromEntries(reply.tiles.map((tile) => [tile.key, tile]));
  const checked = result !== null;
  // Pronunciation tiles use the bold display font, like pronunciation everywhere else
  const tileFont = reply.direction === "to_pronunciation" ? "font-display font-extrabold" : "font-semibold";

  function tap(key) {
    if (checked) return;
    setChosen(chosen.includes(key) ? chosen.filter((k) => k !== key) : [...chosen, key]);
  }

  function check() {
    const right = isRightReply(chosen.map((key) => tileByKey[key].text), reply.answer);
    setResult(right);
    if (right) setScore(score + 1);
    if (item) playWord(item); // hear the reply in Arabic
  }

  function next() {
    if (index + 1 >= replies.length) {
      onFinish();
      return;
    }
    setIndex(index + 1);
    setChosen([]);
    setResult(null);
  }

  const tileClass = `min-h-12 rounded-2xl border-2 border-ink bg-white px-4 py-2 text-lg text-ink ${tileFont}`;

  return (
    <div className="mx-auto max-w-3xl">
      {/* "Build your reply", "2 / 3", a dot per exercise, and a skip link */}
      <div className="mb-6 flex items-center gap-3">
        <span className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-sm font-bold whitespace-nowrap text-ink">
          {t("reply.title")}
        </span>
        <span className="font-display text-xl font-extrabold whitespace-nowrap text-ink">
          {num(index + 1)} / {num(replies.length)}
        </span>
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {replies.map((r, i) => (
            <span
              key={r.id ?? i}
              className={`h-3 flex-1 rounded-full ${
                i < index || (i === index && checked) ? "bg-emerald-600" : i === index ? "bg-ink" : "bg-slate-200"
              }`}
            />
          ))}
        </div>
        <button type="button" onClick={onFinish} className="text-sm font-semibold whitespace-nowrap text-slate-500 hover:text-ink">
          {t("reply.skip")}
        </button>
      </div>

      {/* The scene: where you are and who is talking */}
      {reply.scene && (
        <div className="mb-5 rounded-3xl bg-ink p-5 text-white">
          <p className="text-xs font-bold tracking-wide text-lime uppercase">{t("reply.scene")}</p>
          <p className="mt-1 text-lg">{reply.scene}</p>
        </div>
      )}

      {/* What to build */}
      <p className="text-lg font-semibold text-slate-700">{t(`reply.prompt.${reply.direction}`)}</p>
      <p className="mt-2 font-display text-3xl leading-tight font-extrabold text-ink sm:text-4xl">
        <span className="rounded-xl bg-lime px-2 [box-decoration-break:clone]">{reply.prompt}</span>
      </p>

      {/* The learner's reply so far: tap a tile to take it back */}
      <div className="mt-6 flex min-h-20 flex-wrap content-start gap-2 rounded-3xl border-2 border-dashed border-slate-300 p-3">
        {chosen.length === 0 && <p className="self-center px-2 text-slate-400">{t("reply.tapHint")}</p>}
        {chosen.map((key) => (
          <button key={key} type="button" onClick={() => tap(key)} disabled={checked} className={`${tileClass} press-shadow`}>
            {tileByKey[key].text}
          </button>
        ))}
      </div>

      {/* The tiles. A used tile leaves an empty space, so the others don't jump. */}
      <div className="mt-5 flex flex-wrap gap-2">
        {reply.tiles.map((tile) =>
          chosen.includes(tile.key) ? (
            <span key={tile.key} aria-hidden="true" className={`${tileClass} border-slate-200 bg-slate-100 text-transparent`}>
              {tile.text}
            </span>
          ) : (
            <button key={tile.key} type="button" onClick={() => tap(tile.key)} disabled={checked} className={`${tileClass} press-shadow hover:bg-slate-100`}>
              {tile.text}
            </button>
          )
        )}
      </div>

      {!checked && (
        <div className="mt-7 flex gap-3">
          <button
            type="button"
            onClick={() => setChosen([])}
            disabled={chosen.length === 0}
            className="min-h-13 rounded-full border-2 border-ink bg-white px-6 font-bold text-ink hover:bg-slate-100 disabled:opacity-40"
          >
            {t("reply.clear")}
          </button>
          <button
            type="button"
            onClick={check}
            disabled={chosen.length === 0}
            className="min-h-13 flex-1 rounded-full bg-ink px-7 font-bold text-lime hover:bg-slate-800 disabled:opacity-40"
          >
            {t("reply.check")}
          </button>
        </div>
      )}

      {/* After checking: lime when right, coral when wrong, with the right reply */}
      {checked && (
        <div
          className={`mt-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-ink p-5 ${
            result ? "bg-lime" : "bg-coral-soft"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            {item && <AudioButton item={item} />}
            <div className="min-w-0">
              <p className="font-display text-2xl font-extrabold text-ink">{result ? t("quiz.right") : t("quiz.wrong")}</p>
              <p className="mt-1 text-ink">{t("reply.answer", { answer: reply.answer.join(" ") })}</p>
              {item && (
                <p lang="ar" dir="rtl" className="mt-1 font-arabic text-lg text-slate-700">
                  {item.arabic}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={next}
            autoFocus
            className="inline-flex min-h-13 items-center gap-2 rounded-full bg-ink px-7 font-bold text-lime hover:bg-slate-800"
          >
            {index + 1 >= replies.length ? t("quiz.seeResult") : t("quiz.next")}
            <Icon name="right" className="size-5 rtl:rotate-180" />
          </button>
        </div>
      )}

      {/* How many replies were right so far */}
      <p className="mt-5 text-center text-sm text-slate-500">{t("reply.score", { count: num(score) })}</p>
    </div>
  );
}
