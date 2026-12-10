import { useEffect, useState } from "react";
import Icon from "../../components/Icon";
import { Alert, Badge, Field, Spinner } from "../../components/ui";
import { getOne, listAll, savePath } from "../../lib/admin";
import { LEVELS } from "../../lib/constants";
import { byOrder } from "../../lib/format";
import { newStep, suggestedPath } from "../../lib/path";
import { buttonClass, cardClass, inputClass } from "../../lib/styles";

// Admin > Path: the step-by-step learning path on the learner Courses page.
// It is saved in meta/path (see lib/path.js). Nothing is saved until
// "Save path" is clicked; until the first save, learners see the suggested path.

// Moves the entry at index by delta (-1 up, +1 down) and returns a new list
function moved(list, index, delta) {
  const next = [...list];
  const [entry] = next.splice(index, 1);
  next.splice(index + delta, 0, entry);
  return next;
}

// Small up/down buttons
function MoveButtons({ onMove, isFirst, isLast }) {
  return (
    <div className="flex flex-col">
      <button type="button" onClick={() => onMove(-1)} disabled={isFirst} aria-label="Move up" className="text-slate-400 hover:text-slate-800 disabled:opacity-30">
        <Icon name="up" className="size-4" />
      </button>
      <button type="button" onClick={() => onMove(1)} disabled={isLast} aria-label="Move down" className="text-slate-400 hover:text-slate-800 disabled:opacity-30">
        <Icon name="down" className="size-4" />
      </button>
    </div>
  );
}

// One step: titles, descriptions, level and its courses in order
function StepEditor({ step, number, courseById, freeCourses, onChange, onMove, onRemove, isFirst, isLast }) {
  const set = (field) => (event) => onChange({ ...step, [field]: event.target.value });
  const setCourses = (course_ids) => onChange({ ...step, course_ids });

  return (
    <li className={`${cardClass} p-5`}>
      <div className="mb-4 flex items-center gap-3">
        <MoveButtons onMove={onMove} isFirst={isFirst} isLast={isLast} />
        <span className="flex size-10 items-center justify-center rounded-full border-2 border-ink font-extrabold">{number}</span>
        <h3 className="flex-1 text-lg font-bold">{step.title_en || "New step"}</h3>
        <button type="button" onClick={onRemove} className={buttonClass("ghost", "sm")}>
          Remove step
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title (English)">
          <input value={step.title_en} onChange={set("title_en")} className={inputClass} />
        </Field>
        <Field label="Title (Bangla)">
          <input value={step.title_bn} onChange={set("title_bn")} className={inputClass} />
        </Field>
        <Field label="About (English)">
          <textarea value={step.about_en} onChange={set("about_en")} rows={2} className={inputClass} />
        </Field>
        <Field label="About (Bangla)">
          <textarea value={step.about_bn} onChange={set("about_bn")} rows={2} className={inputClass} />
        </Field>
        <Field label="Level" hint="Shown on the step and its course cards.">
          <select value={step.level} onChange={set("level")} className={inputClass}>
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
        </Field>
      </div>

      <p className="mt-5 mb-2 text-sm font-semibold">Courses in this step ({step.course_ids.length}), in order</p>
      <ol className="divide-y divide-slate-200 rounded-2xl border-2 border-slate-200">
        {step.course_ids.map((id, i) => {
          const course = courseById[id];
          return (
            <li key={id} className="flex items-center gap-3 px-3 py-2">
              <MoveButtons
                onMove={(delta) => setCourses(moved(step.course_ids, i, delta))}
                isFirst={i === 0}
                isLast={i === step.course_ids.length - 1}
              />
              <span className="flex-1 text-sm">
                {course ? course.title_en : <span className="text-slate-400">{id} (course not found)</span>}
              </span>
              {course && course.status !== "published" && <Badge tone="amber">{course.status}</Badge>}
              <button
                type="button"
                onClick={() => setCourses(step.course_ids.filter((c) => c !== id))}
                aria-label="Remove from step"
                className="text-slate-400 hover:text-red-600"
              >
                <Icon name="x" className="size-4" />
              </button>
            </li>
          );
        })}
        {step.course_ids.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">No courses yet.</li>}
      </ol>

      {freeCourses.length > 0 && (
        <select
          value=""
          onChange={(e) => e.target.value && setCourses([...step.course_ids, e.target.value])}
          aria-label="Add a course to this step"
          className={`${inputClass} mt-3`}
        >
          <option value="">+ Add a course that isn't on the path…</option>
          {freeCourses.map((c) => (
            <option key={c.id} value={c.id}>{c.title_en}</option>
          ))}
        </select>
      )}
    </li>
  );
}

export default function AdminPath() {
  const [courses, setCourses] = useState(null);
  const [steps, setSteps] = useState(null);
  const [isSaved, setIsSaved] = useState(false); // meta/path exists
  const [changed, setChanged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ tone: "", text: "" });

  useEffect(() => {
    let ignore = false;
    Promise.all([listAll("courses"), getOne("meta", "path")])
      .then(([loadedCourses, path]) => {
        if (ignore) return;
        const list = loadedCourses.filter((c) => c.status !== "archived").sort(byOrder);
        setCourses(list);
        setIsSaved(Boolean(path?.steps?.length));
        setSteps(path?.steps?.length ? path.steps : suggestedPath(list));
      })
      .catch(() => {
        if (!ignore) setMessage({ tone: "error", text: "Couldn't load the path." });
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (!steps) return message.text ? <Alert>{message.text}</Alert> : <Spinner label="Loading the path..." />;

  const courseById = Object.fromEntries(courses.map((c) => [c.id, c]));
  const onPath = new Set(steps.flatMap((s) => s.course_ids));
  const freeCourses = courses.filter((c) => !onPath.has(c.id));

  function update(nextSteps) {
    setSteps(nextSteps);
    setChanged(true);
    setMessage({ tone: "", text: "" });
  }

  function handleReset() {
    if (window.confirm("Replace the steps below with the suggested path? Nothing is saved until you click Save path.")) {
      update(suggestedPath(courses));
    }
  }

  async function handleSave() {
    if (steps.some((s) => !s.title_en.trim() || !s.title_bn.trim())) {
      setMessage({ tone: "error", text: "Every step needs an English and a Bangla title." });
      return;
    }
    setSaving(true);
    try {
      await savePath(steps);
      setIsSaved(true);
      setChanged(false);
      setMessage({ tone: "success", text: "Path saved. Learners see it the next time they open the app." });
    } catch (err) {
      setMessage({ tone: "error", text: err.message || "Couldn't save the path." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Learning path</h2>
        <p className="text-sm text-slate-600">
          The steps learners follow on the Courses page, from beginner to intermediate. Learners can still open any
          course. Steps with no published course for the learner's language are hidden, and courses on no step show
          under "More courses" at the end.
        </p>
      </div>

      {!isSaved && (
        <Alert tone="info">
          No path is saved yet, so learners see the suggested path below. Click Save path to keep it, or change it
          first.
        </Alert>
      )}
      {message.text && <Alert tone={message.tone}>{message.text}</Alert>}

      <ol className="space-y-4">
        {steps.map((step, i) => (
          <StepEditor
            key={step.id}
            step={step}
            number={i + 1}
            courseById={courseById}
            freeCourses={freeCourses}
            onChange={(next) => update(steps.map((s) => (s.id === step.id ? next : s)))}
            onMove={(delta) => update(moved(steps, i, delta))}
            onRemove={() => {
              if (window.confirm(`Remove the step "${step.title_en || "New step"}"? Its courses move to "More courses".`)) {
                update(steps.filter((s) => s.id !== step.id));
              }
            }}
            isFirst={i === 0}
            isLast={i === steps.length - 1}
          />
        ))}
      </ol>

      <div className={`${cardClass} p-5`}>
        <p className="text-sm font-semibold">Not on the path ({freeCourses.length})</p>
        <p className="mt-1 text-sm text-slate-600">
          {freeCourses.length > 0
            ? freeCourses.map((c) => c.title_en).join(" · ")
            : "Every course is on a step."}
        </p>
      </div>

      <div className="sticky bottom-20 flex flex-wrap gap-3 rounded-3xl bg-paper/95 py-3 lg:bottom-4">
        <button type="button" onClick={handleSave} disabled={saving || (isSaved && !changed)} className={buttonClass("primary")}>
          {saving ? "Saving..." : "Save path"}
        </button>
        <button type="button" onClick={() => update([...steps, newStep()])} className={buttonClass("secondary")}>
          <Icon name="plus" className="size-4" /> Add step
        </button>
        <button type="button" onClick={handleReset} className={buttonClass("ghost")}>
          Use the suggested path
        </button>
      </div>
    </div>
  );
}
