import { useState } from "react";
import Icon from "../components/Icon";
import WordCard from "../components/WordCard";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { chipClass } from "../lib/styles";

const typeFilters = ["all", "word", "phrase"];

// The word cards take turns through these Bold colours
const CARD_LOOKS = ["border-2 border-ink bg-white", "bg-lilac", "bg-lime-soft", "bg-coral-soft"];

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

  if (loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const categoryName = Object.fromEntries(content.categories.map((c) => [c.id, localized(c, "name")]));
  const query = search.trim().toLowerCase();

  const visible = content.items.filter(
    (item) =>
      (type === "all" || item.type === type) &&
      (categoryId === "all" || item.category_ids?.includes(categoryId)) &&
      [item.arabic, item.bangla, item.english, item.bn_transliteration, item.en_transliteration].some((text) =>
        (text ?? "").toLowerCase().includes(query)
      )
  );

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
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-slate-400"
          />
        </label>
        <div className="flex gap-2">
          {typeFilters.map((value) => (
            <button
              key={value}
              onClick={() => setType(value)}
              aria-pressed={type === value}
              className={`min-h-14 rounded-full border-2 border-ink px-5 font-bold text-ink ${
                type === value ? "bg-lime" : "bg-white hover:bg-slate-100"
              }`}
            >
              {t(`type.${value}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Topic chips. They scroll sideways on small phones instead of wrapping into many rows. */}
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <button onClick={() => setCategoryId("all")} aria-pressed={categoryId === "all"} className={chipClass(categoryId === "all")}>
          {t("filter.allTopics")}
        </button>
        {content.categories.map((c) => (
          <button key={c.id} onClick={() => setCategoryId(c.id)} aria-pressed={categoryId === c.id} className={chipClass(categoryId === c.id)}>
            {localized(c, "name")}
          </button>
        ))}
      </div>

      <p className="mt-5 text-sm font-semibold text-slate-600">{t("words.found", { count: num(visible.length) })}</p>

      {visible.length === 0 ? (
        <div className="mt-4">
          <EmptyState title={t("words.noneTitle")}>{t("words.noneText")}</EmptyState>
        </div>
      ) : (
        <div className={`mt-4 grid gap-4 ${listView ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {visible.map((item, i) => (
            <WordCard
              look={CARD_LOOKS[i % CARD_LOOKS.length]}
              key={item.id}
              item={item}
              categoryLabel={categoryName[item.category_ids?.[0]]}
              known={Boolean(user) && progress[item.id]?.known}
              listView={listView}
            />
          ))}
        </div>
      )}
    </div>
  );
}
