import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { Alert, Badge, EmptyState, Spinner } from "../../components/ui";
import { audioPathFor, linkAudioFiles, listAll } from "../../lib/admin";
import { ITEM_TYPES, STATUSES, labelOf, statusTone } from "../../lib/constants";
import { byOrder } from "../../lib/format";
import { buttonClass, cardClass, inputClass } from "../../lib/styles";

// How many items one page of the list shows
const PAGE_SIZE = 50;

// The page numbers to show: always the first and last, and the pages around
// the current one. "…" stands for the pages that are skipped.
function pageNumbers(page, total) {
  const pages = [];
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - page) <= 1) pages.push(n);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  return pages;
}

// Previous / page numbers / Next buttons under the item list
function Pagination({ page, total, onChange }) {
  if (total <= 1) return null;

  const arrowClass = buttonClass("secondary", "md", "disabled:opacity-40");

  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center justify-center gap-2">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} className={arrowClass}>
        Previous
      </button>
      {pageNumbers(page, total).map((n, i) =>
        n === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-slate-500">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-current={n === page ? "page" : undefined}
            className={buttonClass(n === page ? "primary" : "secondary", "md", "min-w-11 justify-center")}
          >
            {n}
          </button>
        )
      )}
      <button type="button" onClick={() => onChange(page + 1)} disabled={page === total} className={arrowClass}>
        Next
      </button>
    </nav>
  );
}

// Newest first; the first 42 imported items share a date, so sort those by id
function newestFirst(a, b) {
  const dateA = a.created_at?.toMillis?.() ?? 0;
  const dateB = b.created_at?.toMillis?.() ?? 0;
  return dateB - dateA || Number(a.id) - Number(b.id);
}

export default function AdminItems() {
  const [items, setItems] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [categoryId, setCategoryId] = useState("all");
  const [page, setPage] = useState(1);

  // "Link audio files": linking is true while it runs, audioResult is the message after
  const [linking, setLinking] = useState(false);
  const [audioResult, setAudioResult] = useState(null);

  useEffect(() => {
    let ignore = false;
    Promise.all([listAll("items"), listAll("categories")])
      .then(([loadedItems, loadedCategories]) => {
        if (ignore) return;
        setItems(loadedItems.sort(newestFirst));
        setCategories(loadedCategories.sort(byOrder));
      })
      .catch(() => {
        if (!ignore) setError("Couldn't load items. Check your connection and that you're an admin.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Finds audio/<id>.mp3 files on the site for items without audio and links them
  async function handleLinkAudio() {
    setLinking(true);
    setAudioResult(null);
    try {
      const { checked, linked } = await linkAudioFiles(items);
      // Show the new audio in the list without loading everything again
      const linkedIds = new Set(linked);
      setItems((current) =>
        current.map((item) => (linkedIds.has(item.id) ? { ...item, audio: audioPathFor(item.id) } : item))
      );
      setAudioResult({ tone: "success", text: `Checked ${checked} items without audio. Linked ${linked.length}.` });
    } catch {
      setAudioResult({ tone: "error", text: "Couldn't link audio files. Check your connection and try again." });
    } finally {
      setLinking(false);
    }
  }

  // Every search or filter change starts again at page 1
  function changeFilter(setter) {
    return (e) => {
      setter(e.target.value);
      setPage(1);
    };
  }

  // Go to another page and scroll back up to the filters
  function goToPage(n) {
    setPage(n);
    document.getElementById("item-filters")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (error) return <Alert>{error}</Alert>;
  if (!items) return <Spinner label="Loading items..." />;

  const query = search.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      (type === "all" || item.type === type) &&
      (status === "all" || item.status === status) &&
      (categoryId === "all" || item.category_ids?.includes(categoryId)) &&
      [item.arabic, item.bangla, item.english, item.bn_transliteration, item.en_transliteration]
        .some((text) => (text ?? "").toLowerCase().includes(query))
  );

  // Only the rows of the current page are drawn
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  const categoryName = (id) => categories.find((c) => c.id === id)?.name_en ?? id;
  const countBy = (value) => items.filter((i) => i.status === value).length;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {items.length} items · {countBy("published")} published · {countBy("draft")} drafts ·{" "}
          {countBy("archived")} archived
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleLinkAudio}
            disabled={linking}
            title="Links public/audio/<item id>.mp3 to items that have no audio yet"
            className={buttonClass("secondary", "md", "disabled:opacity-60")}
          >
            <Icon name="volume" className="size-4" />
            {linking ? "Checking files..." : "Link audio files"}
          </button>
          <Link to="/admin/items/new" className={buttonClass("primary", "md")}>
            <Icon name="plus" className="size-4" />
            New item
          </Link>
        </div>
      </div>

      {audioResult && (
        <div className="mb-4">
          <Alert tone={audioResult.tone}>{audioResult.text}</Alert>
        </div>
      )}

      <div id="item-filters" className="mb-4 grid scroll-mt-4 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          value={search}
          onChange={changeFilter(setSearch)}
          placeholder="Search Arabic, Bangla or English"
          aria-label="Search items"
          className={`${inputClass} lg:col-span-1`}
        />
        <select value={type} onChange={changeFilter(setType)} className={inputClass} aria-label="Type">
          <option value="all">All types</option>
          {ITEM_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <select value={status} onChange={changeFilter(setStatus)} className={inputClass} aria-label="Status">
          <option value="all">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <select
          value={categoryId}
          onChange={changeFilter(setCategoryId)}
          className={inputClass}
          aria-label="Category"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name_en}</option>
          ))}
        </select>
      </div>

      {visible.length > 0 && (
        <p className="mb-2 text-sm text-slate-500">
          Showing {firstIndex + 1}–{firstIndex + pageItems.length} of {visible.length}
        </p>
      )}

      {visible.length === 0 ? (
        <EmptyState title="No items match">Try a different search or filter.</EmptyState>
      ) : (
        <ul className={`${cardClass} divide-y divide-slate-100`}>
          {pageItems.map((item) => (
            <li key={item.id}>
              <Link
                to={`/admin/items/${item.id}`}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{item.bangla}</p>
                  <p className="truncate text-sm text-slate-500">
                    {item.english || "No English yet"} · {item.bn_transliteration}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    <Badge tone={statusTone[item.status]}>{labelOf(STATUSES, item.status)}</Badge>
                    <Badge>{labelOf(ITEM_TYPES, item.type)}</Badge>
                    {item.category_ids?.map((id) => (
                      <Badge key={id} tone="sky">{categoryName(id)}</Badge>
                    ))}
                    {!item.audio && <Badge tone="red">No audio</Badge>}
                  </div>
                </div>
                <p lang="ar" dir="rtl" className="shrink-0 text-2xl font-semibold text-emerald-700">
                  {item.arabic}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={currentPage} total={totalPages} onChange={goToPage} />
    </div>
  );
}
