import { useState } from "react";
import { Link } from "react-router-dom";
import Flashcard from "../components/Flashcard";
import Icon from "../components/Icon";
import ResultScreen from "../components/ResultScreen";
import { Alert, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { shuffled } from "../lib/format";
import { isDue, XP_CORRECT, XP_WRONG } from "../lib/progress";
import { buttonClass, chipClass } from "../lib/styles";

const SESSION_SIZE = 20; // short sessions are easier to finish

// Each mode picks which cards go into the deck. pill: colour of its count.
const modes = [
  { id: "due", icon: "flame", pill: "bg-coral" },
  { id: "new", icon: "plus", pill: "bg-lime" },
  { id: "hard", icon: "x", pill: "bg-lilac" },
  { id: "all", icon: "shuffle", pill: "bg-slate-200" },
];

// The big "pressable" answer buttons of the Bold design
const bigButton =
  "flex min-h-16 items-center justify-center rounded-full border-2 border-ink px-6 text-lg font-bold text-ink press-shadow";

function itemsForMode(mode, items, progress, now) {
  if (mode === "due") {
    return items
      .filter((item) => isDue(progress[item.id], now))
      .sort((a, b) => (progress[a.id].next_review_at ?? 0) - (progress[b.id].next_review_at ?? 0));
  }
  if (mode === "new") return items.filter((item) => !progress[item.id]);
  if (mode === "hard") return items.filter((item) => progress[item.id] && !progress[item.id].known);
  return items;
}

// Flashcard practice. The deck is fixed when a session starts, so marking a
// card doesn't reshuffle the cards still to come.
export default function Practice() {
  const { content, loading, error } = useContent();
  const progressState = useProgress();
  const { progress, recordAnswer } = progressState;
  const { t, num, localized } = useLocale();
  const now = useNow();

  const [categoryId, setCategoryId] = useState("all");
  const [deck, setDeck] = useState(null); // null = choosing a mode
  const [modeId, setModeId] = useState("due");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [results, setResults] = useState({ known: 0, unknown: 0 });

  if (loading || progressState.loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const items = content.items.filter((item) => categoryId === "all" || item.category_ids?.includes(categoryId));

  function start(mode) {
    let cards = itemsForMode(mode, items, progress, now);
    if (mode !== "due") cards = shuffled(cards);
    setDeck(cards.slice(0, SESSION_SIZE));
    setModeId(mode);
    setIndex(0);
    setFlipped(false);
    setResults({ known: 0, unknown: 0 });
  }

  function mark(known) {
    recordAnswer(deck[index].id, known);
    setResults((r) => ({ known: r.known + (known ? 1 : 0), unknown: r.unknown + (known ? 0 : 1) }));
    setIndex(index + 1);
    setFlipped(false);
  }

  // 1. Pick a mode
  if (!deck) {
    return (
      <div className="mx-auto max-w-4xl">
        <h1 className="text-5xl leading-none font-extrabold text-ink sm:text-7xl">
          {t("practice.title")}
          <span className="text-emerald-600">.</span>
        </h1>
        <p className="mt-3 mb-6 text-lg text-slate-700">{t("practice.subtitle", { count: num(SESSION_SIZE) })}</p>

        <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1">
          <button onClick={() => setCategoryId("all")} className={chipClass(categoryId === "all")}>
            {t("filter.allTopics")}
          </button>
          {content.categories.map((c) => (
            <button key={c.id} onClick={() => setCategoryId(c.id)} className={chipClass(categoryId === c.id)}>
              {localized(c, "name")}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {modes.map((mode) => {
            const count = itemsForMode(mode.id, items, progress, now).length;
            return (
              <button
                key={mode.id}
                onClick={() => start(mode.id)}
                disabled={count === 0}
                className="flex items-center gap-4 rounded-3xl border-2 border-ink bg-white p-5 text-left press-shadow hover:bg-slate-100 disabled:opacity-50 disabled:shadow-none"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-lime">
                  <Icon name={mode.icon} className="size-6" />
                </span>
                <span className="flex-1">
                  <span className="block font-display text-xl font-extrabold text-ink">{t(`practice.mode.${mode.id}`)}</span>
                  <span className="block text-sm text-slate-600">{t(`practice.mode.${mode.id}Text`)}</span>
                </span>
                <span className={`rounded-full px-3.5 py-1 font-display text-xl font-extrabold text-ink ${mode.pill}`}>{num(count)}</span>
              </button>
            );
          })}
        </div>

        {/* The Words library: every published word and phrase, with search.
            On phones this is the way to it (the tab bar has Conversations instead). */}
        <Link
          to="/words"
          className="mt-4 flex items-center gap-4 rounded-3xl border-2 border-ink bg-lime-soft p-5 press-shadow hover:bg-lime"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-lime">
            <Icon name="list" className="size-6" />
          </span>
          <span className="flex-1">
            <span className="block font-display text-xl font-extrabold text-ink">{t("practice.wordsLibrary")}</span>
            <span className="block text-sm text-slate-700">
              {t("practice.wordsLibraryText", { count: num(content.items.length) })}
            </span>
          </span>
          <Icon name="right" className="size-6 text-ink rtl:rotate-180" />
        </Link>

        <p className="mt-8 text-center text-slate-600">
          {t("practice.quizPrompt")}{" "}
          <Link to="/quiz" className="font-bold text-ink underline">
            {t("practice.quizLink")}
          </Link>
        </p>
      </div>
    );
  }

  // 3. Session finished
  if (index >= deck.length) {
    return (
      <ResultScreen
        title={t("practice.done")}
        score={results.known}
        total={deck.length}
        xp={results.known * XP_CORRECT + results.unknown * XP_WRONG}
      >
        <button onClick={() => setDeck(null)} className={buttonClass("primary", "lg")}>
          {t("practice.again")}
        </button>
        <Link to="/" className={buttonClass("secondary", "lg")}>
          {t("common.goHome")}
        </Link>
      </ResultScreen>
    );
  }

  // 2. Practising
  const word = deck[index];
  return (
    <div className="mx-auto max-w-xl">
      {/* "Card 4 of 20" with the mode name, and a thick progress bar */}
      <div className="mb-3 flex items-center gap-3">
        <button
          onClick={() => setDeck(null)}
          aria-label={t("common.close")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink text-ink hover:bg-slate-100"
        >
          <Icon name="x" className="size-5" />
        </button>
        <span className="flex-1 font-bold text-ink">
          {t("practice.cardOf", { n: num(index + 1), total: num(deck.length) })}
        </span>
        <span className="font-bold text-emerald-600">{t(`practice.mode.${modeId}`)}</span>
      </div>
      <div className="mb-7 h-4 overflow-hidden rounded-full border-2 border-ink bg-slate-100">
        <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${(index / deck.length) * 100}%` }} />
      </div>

      {/* A new key per card, so a flipped card doesn't spin back and reveal the next answer */}
      <Flashcard key={word.id} word={word} flipped={flipped} onFlip={() => setFlipped(!flipped)} />

      {flipped ? (
        <div className="mt-10 grid grid-cols-2 gap-3">
          <button onClick={() => mark(false)} className={`${bigButton} bg-coral-soft`}>
            {t("practice.dontKnow")}
          </button>
          <button onClick={() => mark(true)} className={`${bigButton} bg-lime`}>
            {t("practice.know")}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setFlipped(true)}
          className="mt-10 flex min-h-16 w-full items-center justify-center rounded-full bg-ink text-lg font-bold text-lime hover:bg-slate-800"
        >
          {t("practice.showMeaning")}
        </button>
      )}
      <p className="mt-4 text-center text-sm text-slate-600">{t("practice.srsHint")}</p>
    </div>
  );
}
