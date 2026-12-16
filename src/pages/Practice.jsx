import { useState } from "react";
import { Link } from "react-router-dom";
import Flashcard from "../components/Flashcard";
import Icon from "../components/Icon";
import ResultScreen from "../components/ResultScreen";
import { Alert, Spinner } from "../components/ui";
import { useContent } from "../hooks/useContent";
import { useFocusSession } from "../hooks/useFocusMode";
import { useLocale } from "../hooks/useLocale";
import { useNow } from "../hooks/useNow";
import { useProgress } from "../hooks/useProgress";
import { shuffled } from "../lib/format";
import { isDue, XP_CORRECT, XP_WRONG } from "../lib/progress";
import { SHOW_WORDS_PAGE } from "../lib/features";
import { buttonClass, chipClass } from "../lib/styles";

const SESSION_SIZE = 20; // short sessions are easier to finish
const RETRY_GAP = 3; // cards before a "don't know" card comes back

// Each mode picks which cards go into the deck. tile: colours of its icon tile.
const modes = [
  { id: "due", icon: "repeat", tile: "bg-coral-soft text-coral-ink" },
  { id: "new", icon: "plus", tile: "bg-lime-soft text-zest-ink" },
  { id: "hard", icon: "alert", tile: "bg-lilac text-emerald-600" },
  { id: "all", icon: "shuffle", tile: "bg-slate-100 text-slate-600" },
];

// The two big answer buttons under a flipped card (v3 design)
const bigButton = "flex min-h-16 items-center justify-center gap-2 rounded-[20px] px-6 text-lg font-bold transition";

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
  const [results, setResults] = useState({ known: 0, unknown: 0, xp: 0 });
  const [retried, setRetried] = useState(() => new Set()); // ids already put back once
  // While cards or the result show, hide the menus (focus mode)
  useFocusSession(Boolean(deck));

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
    setResults({ known: 0, unknown: 0, xp: 0 });
    setRetried(new Set());
  }

  // A card marked "don't know" comes back once, RETRY_GAP cards later (or at
  // the end), so the session ends with it seen again.
  // The result counts first tries only; retries still save the answer.
  function mark(known) {
    const card = deck[index];
    recordAnswer(card.id, known);
    const firstTry = !retried.has(card.id);
    setResults((r) => ({
      known: r.known + (firstTry && known ? 1 : 0),
      unknown: r.unknown + (firstTry && !known ? 1 : 0),
      xp: r.xp + (known ? XP_CORRECT : XP_WRONG), // every answer earns XP, retries too
    }));
    if (!known && firstTry) {
      const at = Math.min(index + 1 + RETRY_GAP, deck.length);
      setDeck([...deck.slice(0, at), card, ...deck.slice(at)]);
      setRetried(new Set(retried).add(card.id));
    }
    setIndex(index + 1);
    setFlipped(false);
  }

  // 1. Pick a mode
  if (!deck) {
    return (
      <div className="mx-auto max-w-4xl">
        <h1 className="text-4xl font-extrabold text-ink sm:text-5xl">{t("practice.title")}</h1>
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
                className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 text-start transition hover:border-ink disabled:opacity-50 disabled:hover:border-slate-200"
              >
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${mode.tile}`}>
                  <Icon name={mode.icon} className="size-6" />
                </span>
                <span className="flex-1">
                  <span className="block font-display text-xl font-extrabold text-ink">{t(`practice.mode.${mode.id}`)}</span>
                  <span className="block text-sm text-slate-600">{t(`practice.mode.${mode.id}Text`)}</span>
                </span>
                <span className="font-display text-3xl font-extrabold text-ink">{num(count)}</span>
              </button>
            );
          })}
        </div>

        {/* The Words library: every published word and phrase, with search.
            On phones this is the way to it (the tab bar has Conversations instead). */}
        {SHOW_WORDS_PAGE && <Link
          to="/words"
          className="mt-4 flex items-center gap-4 rounded-3xl bg-ink p-5 text-white transition hover:bg-slate-800"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-lime">
            <Icon name="list" className="size-6" />
          </span>
          <span className="flex-1">
            <span className="block font-display text-xl font-extrabold">{t("practice.wordsLibrary")}</span>
            <span className="block text-sm text-on-midnight">
              {t("practice.wordsLibraryText", { count: num(content.items.length) })}
            </span>
          </span>
          <Icon name="right" className="size-6 text-lime rtl:rotate-180" />
        </Link>}

        <p className="mt-8 text-center text-slate-600">
          {t("practice.quizPrompt")}{" "}
          <Link to="/quiz" className="font-bold text-emerald-600 hover:underline">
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
        total={results.known + results.unknown}
        xp={results.xp}
      >
        <button onClick={() => setDeck(null)} className={buttonClass("go", "lg")}>
          {t("practice.again")}
        </button>
        <Link to="/" className={buttonClass("secondary", "lg")}>
          {t("common.goHome")}
        </Link>
      </ResultScreen>
    );
  }

  // 2. Practising (v3 design): the title and "8/20", the four modes as a
  // switch (choosing one starts a new deck), the card stack, and the answer buttons
  const word = deck[index];
  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setDeck(null)}
          aria-label={t("common.close")}
          title={t("common.close")}
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-ink hover:border-ink"
        >
          <Icon name="x" className="size-5" />
        </button>
        <h1 className="flex-1 text-2xl font-extrabold text-ink">{t("practice.title")}</h1>
        <span className="font-bold text-emerald-600">
          {num(index + 1)}/{num(deck.length)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-1 rounded-2xl border border-slate-200 bg-white p-1">
        {modes.map((mode) => {
          const count = itemsForMode(mode.id, items, progress, now).length;
          return (
            <button
              key={mode.id}
              onClick={() => start(mode.id)}
              disabled={count === 0}
              aria-pressed={mode.id === modeId}
              className={`min-h-10 rounded-xl px-1 text-[13px] transition disabled:opacity-40 ${
                mode.id === modeId ? "bg-ink font-bold text-white" : "font-semibold text-slate-600 hover:text-ink"
              }`}
            >
              {t(`practice.mode.${mode.id}`)}
            </button>
          );
        })}
      </div>

      <div className="mt-5 short:mt-3">
        {/* A new key per card, so a flipped card doesn't spin back and reveal the next answer */}
        <Flashcard
          key={word.id}
          word={word}
          flipped={flipped}
          onFlip={() => setFlipped(!flipped)}
          box={progress[word.id] ? progress[word.id].box ?? 0 : null}
        />
      </div>

      {flipped ? (
        <div className="mt-6 grid grid-cols-2 gap-3 short:mt-4">
          <button onClick={() => mark(false)} className={`${bigButton} bg-coral-soft text-coral-ink hover:bg-coral`}>
            <Icon name="x" className="size-5" />
            {t("practice.dontKnow")}
          </button>
          <button onClick={() => mark(true)} className={`${bigButton} bg-lime text-ink hover:bg-lime-soft`}>
            <Icon name="check" className="size-5" />
            {t("practice.know")}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setFlipped(true)}
          className={`${bigButton} mt-6 w-full bg-ink text-white hover:bg-slate-800 short:mt-4`}
        >
          {t("practice.showMeaning")}
        </button>
      )}
      <p className="mt-4 text-center text-sm text-slate-500 short:mt-2 short:text-xs">{t("practice.srsHint")}</p>
    </div>
  );
}
