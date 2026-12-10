import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import WordCard from "../components/WordCard";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { hasSavedContent, loadFirstItems } from "../lib/content";
import { chipClass } from "../lib/styles";

const typeFilters = ["all", "word", "phrase"];

// The word cards take turns through these Bold colours
const CARD_LOOKS = ["border-2 border-ink bg-white", "bg-lilac", "bg-lime-soft", "bg-coral-soft"];

// How many words one page shows
const PAGE_SIZE = 15;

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

// Previous / page numbers / Next buttons under the word list
function Pagination({ page, total, onChange }) {
  const { t, num } = useLocale();
  if (total <= 1) return null;

  const arrowClass =
    "min-h-11 rounded-full border-2 border-ink bg-white px-4 font-bold text-ink hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white";

  return (
    <nav aria-label={t("words.pages")} className="mt-8 flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button onClick={() => onChange(page - 1)} disabled={page === 1} className={arrowClass}>
          {t("words.prev")}
        </button>
        {/* The numbered buttons are hidden on small phones; the text below says where you are */}
        {pageNumbers(page, total).map((n, i) =>
          n === "…" ? (
            <span key={`gap-${i}`} className="hidden px-1 font-bold text-slate-500 sm:inline">
              …
            </span>
          ) : (
            <button
              key={n}
              onClick={() => onChange(n)}
              aria-current={n === page ? "page" : undefined}
              className={`hidden min-h-11 min-w-11 rounded-full border-2 border-ink px-3 font-bold sm:inline-block ${
                n === page ? "bg-ink text-white" : "bg-white text-ink hover:bg-slate-100"
              }`}
            >
              {num(n)}
            </button>
          )
        )}
        <button onClick={() => onChange(page + 1)} disabled={page === total} className={arrowClass}>
          {t("words.next")}
        </button>
      </div>
      <p className="text-sm font-semibold text-slate-600">{t("words.page", { page: num(page), total: num(total) })}</p>
    </nav>
  );
}

// The public word and phrase library, with search and filters
export default function Words() {
  const { content, loading, error } = useContent();
  const { user } = useAuth();
  const { progress } = useProgress();
  const { t, num, localized } = useLocale();

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [categoryId, setCategoryId] = useState("all");
  const [listView, setListView] = useState(false);
  const [page, setPage] = useState(1);

  // First visit only (nothing saved on the phone yet): fetch the first page of
  // words on its own, so cards show at once while all the words download
  const [firstItems, setFirstItems] = useState(null);
  useEffect(() => {
    if (hasSavedContent()) return;
    let ignore = false;
    loadFirstItems(PAGE_SIZE)
      .then((items) => {
        if (!ignore) setFirstItems(items);
      })
      .catch(() => {
        // Not a problem: the spinner stays until the full list arrives
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Every filter change starts again at page 1
  function changeSearch(value) {
    setSearch(value);
    setPage(1);
  }
  function changeType(value) {
    setType(value);
    setPage(1);
  }
  function changeCategory(value) {
    setCategoryId(value);
    setPage(1);
  }

  // Go to another page and scroll back up to the "found" line
  function goToPage(n) {
    setPage(n);
    document.getElementById("words-found")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (error) return <Alert>{t(error)}</Alert>;
  if (loading && !firstItems) return <Spinner />;

  // While all the words are still downloading, only the first page is shown,
  // and search, filters and page buttons wait for the full list
  const ready = !loading;
  const categories = ready ? content.categories : [];
  const allItems = ready ? content.items : firstItems;

  const categoryName = Object.fromEntries(categories.map((c) => [c.id, localized(c, "name")]));
  const query = search.trim().toLowerCase();

  const visible = allItems.filter(
    (item) =>
      (type === "all" || item.type === type) &&
      (categoryId === "all" || item.category_ids?.includes(categoryId)) &&
      [item.arabic, item.bangla, item.english, item.bn_transliteration, item.en_transliteration].some((text) =>
        (text ?? "").toLowerCase().includes(query)
      )
  );

  // Only the cards of the current page are drawn
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageItems = visible.slice(firstIndex, firstIndex + PAGE_SIZE);

  return (
    <div>
      {/* Big title with the Cards / List switch on the right */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl leading-none font-extrabold text-ink sm:text-7xl">
            {t("words.title")}
            <span className="text-emerald-600">.</span>
          </h1>
          <p className="mt-3 text-lg text-slate-700 sm:text-xl">{t("words.subtitle")}</p>
        </div>
        <div className="flex rounded-full border-2 border-ink bg-white p-1">
          {[
            { value: false, key: "words.cards" },
            { value: true, key: "words.list" },
          ].map((option) => (
            <button
              key={option.key}
              onClick={() => setListView(option.value)}
              aria-pressed={listView === option.value}
              className={`min-h-10 rounded-full px-5 text-sm font-bold ${
                listView === option.value ? "bg-ink text-white" : "text-ink"
              }`}
            >
              {t(option.key)}
            </button>
          ))}
        </div>
      </div>

      {/* Round search box and the word / phrase buttons (lime when chosen) */}
      <div className="mt-7 flex flex-wrap gap-3">
        <label className="flex min-h-14 flex-[1_1_20rem] items-center gap-3 rounded-full border-2 border-ink bg-white px-5 focus-within:ring-4 focus-within:ring-emerald-600/15">
          <Icon name="search" className="size-5 shrink-0 text-ink" />
          <input
            type="search"
            placeholder={t("words.search")}
            aria-label={t("words.search")}
            value={search}
            onChange={(e) => changeSearch(e.target.value)}
            disabled={!ready}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-slate-400"
          />
        </label>
        <div className="flex gap-2">
          {typeFilters.map((value) => (
            <button
              key={value}
              onClick={() => changeType(value)}
              aria-pressed={type === value}
              disabled={!ready}
              className={`min-h-14 rounded-full border-2 border-ink px-5 font-bold text-ink ${
                type === value ? "bg-lime" : "bg-white hover:bg-slate-100"
              } disabled:opacity-50`}
            >
              {t(`type.${value}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Topic chips. They scroll sideways on small phones instead of wrapping into many rows. */}
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button onClick={() => changeCategory("all")} aria-pressed={categoryId === "all"} className={chipClass(categoryId === "all")}>
          {t("filter.allTopics")}
        </button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => changeCategory(c.id)} aria-pressed={categoryId === c.id} className={chipClass(categoryId === c.id)}>
            {localized(c, "name")}
          </button>
        ))}
      </div>

      <p id="words-found" className="mt-5 scroll-mt-24 text-sm font-semibold text-slate-600">
        {ready ? t("words.found", { count: num(visible.length) }) : t("words.loadingAll")}
      </p>

      {visible.length === 0 ? (
        <div className="mt-4">
          <EmptyState title={t("words.noneTitle")}>{t("words.noneText")}</EmptyState>
        </div>
      ) : (
        <div className={`mt-4 grid gap-4 ${listView ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {pageItems.map((item, i) => (
            <WordCard
              look={CARD_LOOKS[(firstIndex + i) % CARD_LOOKS.length]}
              key={item.id}
              item={item}
              categoryLabel={categoryName[item.category_ids?.[0]]}
              known={Boolean(user) && progress[item.id]?.known}
              listView={listView}
            />
          ))}
        </div>
      )}

      {ready && <Pagination page={currentPage} total={totalPages} onChange={goToPage} />}
    </div>
  );
}
