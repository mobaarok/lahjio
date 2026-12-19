import { useEffect, useState } from "react";
import { Alert, Badge, PageHeader, Spinner } from "../../components/ui";
import { checkEnglishPack, importEnglishPack, listEnglishCourses, setEnglishCourseStatus } from "../../lib/english/admin";
import { buttonClass, cardClass, inputClass } from "../../lib/styles";

// Admin > English: Lahjio Spoken English content (English only, like the
// rest of the admin).
// 1. Import a pack from content-packs/english/ (adds new items, the course and
//    its lessons as drafts; never touches what is already published).
// 2. Publish each course with "Publish everything" (course, lessons and their
//    items), or take it back to draft.
// The owner reviews docs/spoken-english/review/pilot-review.md before publishing.
export default function AdminEnglish() {
  const [courses, setCourses] = useState(null);
  const [message, setMessage] = useState(null); // { tone, text }
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    listEnglishCourses()
      .then((list) => {
        if (!ignore) setCourses(list);
      })
      .catch(() => {
        if (!ignore) setMessage({ tone: "error", text: "Couldn't load the English courses. Are the security rules published?" });
      });
    return () => {
      ignore = true;
    };
  }, [reload]);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = ""; // the same file can be picked again
    if (!file) return;
    setMessage(null);
    let pack;
    try {
      pack = JSON.parse(await file.text());
    } catch {
      setMessage({ tone: "error", text: "That file isn't valid JSON." });
      return;
    }
    const { problems } = checkEnglishPack(pack);
    if (problems.length > 0) {
      setMessage({ tone: "error", text: problems.join(" ") });
      return;
    }
    setBusy(true);
    try {
      const result = await importEnglishPack(pack, courses ?? []);
      setMessage({
        tone: "success",
        text: `Imported "${pack.course.title_en}": ${result.items} new items, ${result.lessons} lessons as drafts (${result.skippedItems} items already existed).`,
      });
      setReload((n) => n + 1);
    } catch {
      setMessage({ tone: "error", text: "The import failed. Check your connection and that you are an admin." });
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(course, status) {
    setBusy(true);
    setMessage(null);
    try {
      await setEnglishCourseStatus(course, status);
      setMessage({ tone: "success", text: `"${course.title_en}" is now ${status}.` });
      setReload((n) => n + 1);
    } catch {
      setMessage({ tone: "error", text: "Couldn't change the status." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Spoken English" subtitle="Import content packs and publish courses (en_courses, en_items)." />

      {message && <Alert tone={message.tone}>{message.text}</Alert>}

      <section className={`${cardClass} space-y-3 p-5`}>
        <h2 className="text-lg font-bold text-ink">Import a pack</h2>
        <p className="text-sm text-slate-600">
          Pick a file from <code>content-packs/english/</code>. Everything new is added as a draft.
        </p>
        <input type="file" accept=".json,application/json" onChange={handleFile} disabled={busy} className={inputClass} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-ink">Courses</h2>
        {courses === null ? (
          !message && <Spinner />
        ) : courses.length === 0 ? (
          <p className="text-slate-500">No English courses yet. Import a pack above.</p>
        ) : (
          courses.map((course) => {
            const items = new Set(course.lessons.flatMap((l) => l.item_ids ?? [])).size;
            const published = course.status === "published";
            return (
              <div key={course.id} className={`${cardClass} flex flex-wrap items-center justify-between gap-3 p-4`}>
                <div className="min-w-0">
                  <p className="font-bold text-ink">
                    {course.title_en} <span className="font-normal text-slate-500">· {course.title_bn}</span>
                  </p>
                  <p className="text-sm text-slate-500">
                    {course.id} · {String(course.level).toUpperCase()} unit {course.unit} · {course.lessons.length} lessons · {items} items
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={published ? "emerald" : "amber"}>{course.status}</Badge>
                  {published ? (
                    <button type="button" disabled={busy} onClick={() => changeStatus(course, "draft")} className={buttonClass("secondary", "sm")}>
                      Back to draft
                    </button>
                  ) : (
                    <button type="button" disabled={busy} onClick={() => changeStatus(course, "published")} className={buttonClass("primary", "sm")}>
                      Publish everything
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
