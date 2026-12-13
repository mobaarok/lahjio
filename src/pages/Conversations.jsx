import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { indexById } from "../lib/content";
import { CONVERSATION_LEVELS, conversationsForLocale, wordCounts } from "../lib/conversations";

// Card colours for the three levels (Bold design)
const LEVEL_LOOKS = {
  beginner: "bg-lime",
  intermediate: "bg-coral-soft",
  advanced: "bg-lilac",
};

// The Conversations page: published conversations in three groups,
// Beginner, Intermediate and Advanced. Open to everyone.
export default function Conversations() {
  const { user } = useAuth();
  const { content, loading, error } = useContent();
  const { progress, conversationProgress } = useProgress();
  const { t, num, locale, localized } = useLocale();

  if (loading) return <Spinner />;
  if (error) return <Alert>{t(error)}</Alert>;

  const conversations = conversationsForLocale(content.conversations, locale);
  const itemById = indexById(content.items);
  const courseById = indexById(content.courses);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-5xl leading-none font-extrabold text-ink sm:text-7xl">
        {t("conversations.title")}
        <span className="text-emerald-600">.</span>
      </h1>
      <p className="mt-3 mb-8 text-lg text-slate-700">{t("conversations.subtitle")}</p>

      {conversations.length === 0 && (
        <EmptyState title={t("conversations.emptyTitle")}>{t("conversations.emptyText")}</EmptyState>
      )}

      {CONVERSATION_LEVELS.map((level) => {
        const list = conversations.filter((c) => (c.level ?? "beginner") === level);
        if (list.length === 0) return null;
        return (
          <section key={level} className="mb-10">
            <h2 className="mb-4 text-2xl font-extrabold text-ink sm:text-3xl">{t(`level.${level}`)}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {list.map((c) => {
                const done = conversationProgress[c.id];
                const words = wordCounts(c, itemById, progress);
                const bestAfter = (c.recommended_course_ids ?? [])
                  .map((id) => courseById[id])
                  .filter(Boolean)
                  .map((course) => localized(course, "title"));
                return (
                  <Link
                    key={c.id}
                    to={`/conversations/${c.id}`}
                    className={`flex flex-col gap-2 rounded-3xl border-2 border-ink p-5 text-ink press-shadow ${LEVEL_LOOKS[level]}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display text-xl leading-tight font-extrabold">{localized(c, "title")}</span>
                      {done && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-lime">
                          <Icon name="check" className="size-4" />
                          {num(done.best_score)}%
                        </span>
                      )}
                    </div>
                    <span className="text-slate-800">{localized(c, "scene")}</span>
                    <span className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-sm font-semibold text-slate-700">
                      <span>{t("conversations.lines", { count: num(c.lines?.length ?? 0) })}</span>
                      {/* Logged in: how many of its words they know. Guests: which courses help. */}
                      {user && words.total > 0 ? (
                        <span>{t("conversations.knownWords", { known: num(words.known), total: num(words.total) })}</span>
                      ) : (
                        bestAfter.length > 0 && <span>{t("conversations.bestAfter", { courses: bestAfter.join(", ") })}</span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
