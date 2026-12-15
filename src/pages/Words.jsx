import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import WordCard from "../components/WordCard";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { hasSavedContent, loadFirstItems } from "../lib/content";

const typeFilters = ["all", "word", "phrase"];

// How many topic chips show before the "+ N more" button
const SHOWN_TOPICS = 7;

// How many words one page shows
const PAGE_SIZE = 24; // fills rows of 2, 3 or 4 cards evenly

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
    "min-h-11 rounded-2xl border border-slate-200 bg-white px-5 font-semibold text-ink hover:border-ink disabled:opacity-40 disabled:hover:border-slate-200";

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
              className={`hidden min-h-11 min-w-11 rounded-2xl border px-3 font-bold sm:inline-block ${
                n === page ? "border-ink bg-ink text-white" : "border-slate-200 bg-white text-ink hover:border-ink"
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

// The public word and phrase library, with search and filters, built like
// the "Words library" artboard of the v3 design: a title with the card / list
// switch, a midnight search panel with the word / phrase filter, topic chips
// (the first few, then "+ N more"), and the word cards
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
  const [allTopics, setAllTopics] = useState(false);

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

  // For logged-in learners: how many words they know, and each word's status
  const knownCount = user && ready ? allItems.filter((item) => progress[item.id]?.known).length : 0;
  function statusOf(item) {
    if (!user) return null;
    const entry = progress[item.id];
    return !entry ? "new" : entry.known ? "known" : "hard";
  }

  // Topic chips: the first few, unless the learner opened them all
  // (the chosen topic always stays visible)
  const shownTopics = allTopics
    ? categories
    : categories.filter((c, i) => i < SHOWN_TOPICS || c.id === categoryId);

  return (
    <div className="space-y-5">
      {/* Title and count, with the card / list switch on the right */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-ink sm:text-5xl">{t("words.title")}</h1>
          <p className="mt-1.5 text-slate-500">
            {ready ? t("words.count", { count: num(allItems.length) }) : t("words.subtitle")}
            {user && ready && ` · ${t("words.knownCount", { count: num(knownCount) })}`}
          </p>
        </div>
        <div className="flex gap-1 rounded-2xl border border-slate-200 bg-white p-1">
          {[
            { value: false, key: "words.cards", icon: "grid" },
            { value: true, key: "words.list", icon: "list" },
          ].map((option) => (
            <button
              key={option.key}
              onClick={() => setListView(option.value)}
              aria-pressed={listView === option.value}
              aria-label={t(option.key)}
              title={t(option.key)}
              className={`flex h-10 w-11 items-center justify-center rounded-xl transition ${
                listView === option.value ? "bg-ink text-white" : "text-slate-500 hover:text-ink"
              }`}
            >
              <Icon name={option.icon} className="size-5" />
            </button>
          ))}
        </div>
      </div>

      {/* Midnight search panel: the search box and all / word / phrase (lime when chosen) */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-[26px] bg-ink p-3 sm:p-3.5">
        <label className="flex min-h-14 flex-[1_1_20rem] items-center gap-3 rounded-[18px] bg-white px-4 focus-within:ring-4 focus-within:ring-lime">
          <Icon name="search" className="size-5 shrink-0 text-slate-500" />
          <input
            type="search"
            placeholder={t("words.search")}
            aria-label={t("words.search")}
            value={search}
            onChange={(e) => changeSearch(e.target.value)}
            disabled={!ready}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-slate-500"
          />
        </label>
        <div className="flex flex-1 gap-1 rounded-2xl bg-midnight-card p-1 sm:flex-none">
          {typeFilters.map((value) => (
            <button
              key={value}
              onClick={() => changeType(value)}
              aria-pressed={type === value}
              disabled={!ready}
              className={`min-h-12 flex-1 rounded-xl px-4 text-[15px] font-semibold transition disabled:opacity-50 sm:flex-none ${
                type === value ? "bg-lime font-bold text-ink" : "text-on-brand hover:text-white"
              }`}
            >
              {t(`type.${value}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Topic chips: indigo when chosen */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {[{ id: "all", label: t("filter.allTopics") }, ...shownTopics.map((c) => ({ id: c.id, label: localized(c, "name") }))].map(
            (topic) => (
              <button
                key={topic.id}
                onClick={() => changeCategory(topic.id)}
                aria-pressed={categoryId === topic.id}
                className={`min-h-11 rounded-full px-4 text-sm font-semibold transition ${
                  categoryId === topic.id
                    ? "bg-emerald-600 text-white"
                    : "border border-slate-200 bg-white text-slate-800 hover:border-ink"
                }`}
              >
                {topic.label}
              </button>
            ),
          )}
          {categories.length > SHOWN_TOPICS && (
            <button
              onClick={() => setAllTopics(!allTopics)}
              aria-expanded={allTopics}
              className="min-h-11 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-emerald-600 hover:border-emerald-600"
            >
              {allTopics ? t("words.fewerTopics") : t("words.moreTopics", { count: num(categories.length - SHOWN_TOPICS) })}
            </button>
          )}
        </div>
      )}

      <p id="words-found" className="scroll-mt-24 text-sm font-semibold text-slate-500">
        {ready ? t("words.found", { count: num(visible.length) }) : t("words.loadingAll")}
      </p>

      {visible.length === 0 ? (
        <EmptyState title={t("words.noneTitle")}>{t("words.noneText")}</EmptyState>
      ) : (
        <div className={`grid gap-4 ${listView ? "" : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}`}>
          {pageItems.map((item) => (
            <WordCard
              key={item.id}
              item={item}
              categoryLabel={categoryName[item.category_ids?.[0]]}
              status={statusOf(item)}
              listView={listView}
            />
          ))}
        </div>
      )}

      {ready && <Pagination page={currentPage} total={totalPages} onChange={goToPage} />}
    </div>
  );
}
