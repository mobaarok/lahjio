import Icon from "../../components/Icon";
import { Field } from "../../components/ui";
import { emptyReply, REPLY_DIRECTIONS, replyProblem } from "../../lib/reply";
import { buttonClass, cardClass, inputClass } from "../../lib/styles";

// The "Build your reply" exercises of one lesson (see lib/reply.js).
// exercises: form-shaped exercises (wrong tiles as one comma-separated line).
// onChange(newList) runs on every edit; the lesson's Save button saves them.
// lessonItems: the lesson's items, to link an item's audio or fill the fields from it.
export default function AdminReplyExercises({ exercises, onChange, lessonItems }) {
  function updateOne(index, field, value) {
    onChange(exercises.map((ex, i) => (i === index ? { ...ex, [field]: value } : ex)));
  }

  function move(index, direction) {
    const list = [...exercises];
    [list[index], list[index + direction]] = [list[index + direction], list[index]];
    onChange(list);
  }

  // Copies the item's meaning and pronunciation into the prompt and answer,
  // the right way round for the exercise's direction. Scene and wrong tiles stay.
  function fillFromItem(index) {
    const ex = exercises[index];
    const item = lessonItems.find((i) => i.id === ex.item_id);
    if (!item) return;
    const meaning = { bn: item.bangla ?? "", en: item.english ?? "" };
    const sound = { bn: item.bn_transliteration ?? "", en: item.en_transliteration ?? "" };
    const [prompt, answer] = ex.direction === "to_meaning" ? [sound, meaning] : [meaning, sound];
    onChange(
      exercises.map((e, i) =>
        i === index
          ? { ...e, prompt_bn: prompt.bn, prompt_en: prompt.en, answer_bn: answer.bn, answer_en: answer.en }
          : e
      )
    );
  }

  return (
    <section className={`${cardClass} space-y-4 p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-900">Build your reply ({exercises.length})</h3>
          <p className="text-xs text-slate-500">
            Optional. Shown after the lesson quiz on the website. The answer is split into tiles at
            every space; wrong tiles are comma separated. No Arabic letters.
          </p>
        </div>
        <button type="button" onClick={() => onChange([...exercises, emptyReply()])} className={buttonClass("secondary", "sm")}>
          <Icon name="plus" className="size-4" /> Add exercise
        </button>
      </div>

      {exercises.map((ex, index) => {
        const problem = replyProblem(ex);
        const input = (field, placeholder) => (
          <input
            value={ex[field]}
            onChange={(e) => updateOne(index, field, e.target.value)}
            placeholder={placeholder}
            className={inputClass}
          />
        );
        return (
          <div key={ex.id} className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-6 text-sm text-slate-400">{index + 1}</span>
              <select
                value={ex.direction}
                onChange={(e) => updateOne(index, "direction", e.target.value)}
                aria-label="Direction"
                className={`${inputClass} flex-1`}
              >
                {REPLY_DIRECTIONS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
              <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up" className="text-slate-400 hover:text-slate-800 disabled:opacity-30">
                <Icon name="up" className="size-4" />
              </button>
              <button type="button" onClick={() => move(index, 1)} disabled={index === exercises.length - 1} aria-label="Move down" className="text-slate-400 hover:text-slate-800 disabled:opacity-30">
                <Icon name="down" className="size-4" />
              </button>
              <button type="button" onClick={() => onChange(exercises.filter((_, i) => i !== index))} aria-label="Remove exercise" className="text-slate-400 hover:text-red-600">
                <Icon name="x" className="size-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <Field label="Item (optional: plays its audio after answering)">
                <select value={ex.item_id} onChange={(e) => updateOne(index, "item_id", e.target.value)} className={inputClass}>
                  <option value="">No item</option>
                  {lessonItems.map((item) => (
                    <option key={item.id} value={item.id}>{item.bangla} · {item.bn_transliteration}</option>
                  ))}
                </select>
              </Field>
              {ex.item_id && (
                <button type="button" onClick={() => fillFromItem(index)} className={buttonClass("ghost", "sm")}>
                  Fill prompt and answer from item
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Scene (Bangla)">{input("scene_bn", "দোকানদার জিজ্ঞেস করছে কী লাগবে")}</Field>
              <Field label="Scene (English)">{input("scene_en", "The shopkeeper asks what you need")}</Field>
              <Field label={ex.direction === "to_meaning" ? "Prompt: pronunciation (Bangla) *" : "Prompt: meaning (Bangla) *"}>
                {input("prompt_bn")}
              </Field>
              <Field label={ex.direction === "to_meaning" ? "Prompt: pronunciation (English)" : "Prompt: meaning (English)"}>
                {input("prompt_en")}
              </Field>
              <Field label="Answer (Bangla) *">{input("answer_bn")}</Field>
              <Field label="Answer (English)">{input("answer_en")}</Field>
              <Field label="Wrong tiles (Bangla)">{input("wrong_bn", "word, word, word")}</Field>
              <Field label="Wrong tiles (English)">{input("wrong_en", "word, word, word")}</Field>
            </div>

            {problem && <p className="text-sm text-red-600">Can't save: {problem}.</p>}
            {!ex.answer_en.trim() && (
              <p className="text-xs text-slate-500">No English answer: English learners won't see this exercise.</p>
            )}
          </div>
        );
      })}
    </section>
  );
}
