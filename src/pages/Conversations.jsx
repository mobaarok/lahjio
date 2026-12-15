import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { Alert, EmptyState, Spinner } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useContent } from "../hooks/useContent";
import { useLocale } from "../hooks/useLocale";
import { useProgress } from "../hooks/useProgress";
import { indexById } from "../lib/content";
import { CONVERSATION_LEVELS, conversationsForLocale, wordCounts } from "../lib/conversations";

// Level tag colours (v3: lime, peach, pale indigo)
const LEVEL_LOOKS = {
  beginner: "bg-lime-soft text-zest-ink",
  intermediate: "bg-coral-soft text-coral-ink",
  advanced: "bg-lilac text-emerald-700",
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
    <div className="mx-auto max-w-5xl">
      {/* Midnight header, like the Courses page */}
      <section className="mb-8 rounded-[32px] bg-ink p-6 text-white sm:p-10">
        <h1 className="text-3xl leading-tight font-extrabold sm:text-5xl">{t("conversations.title")}</h1>
        <p className="mt-3 max-w-xl leading-relaxed text-on-midnight sm:text-lg">{t("conversations.subtitle")}</p>
      </section>

      {conversations.length === 0 && (
        <EmptyState title={t("conversations.emptyTitle")}>{t("conversations.emptyText")}</EmptyState>
      )}

      {CONVERSATION_LEVELS.map((level) => {
        const list = conversations.filter((c) => (c.level ?? "beginner") === level);
        if (list.length === 0) return null;
        return (
          <section key={level} className="mb-10">
            <h2 className="mb-4 flex items-center gap-3 text-2xl font-extrabold text-ink">
              <span className={`rounded-xl px-3 py-1 text-sm font-bold ${LEVEL_LOOKS[level]}`}>{num(list.length)}</span>
              {t(`level.${level}`)}
            </h2>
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
                    className="flex flex-col gap-2 rounded-3xl border border-slate-200 bg-white p-5 text-ink transition hover:border-ink"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display text-xl leading-tight font-extrabold">{localized(c, "title")}</span>
                      {done && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-ink px-2.5 py-1 text-xs font-bold text-lime">
                          <Icon name="check" className="size-4" />
                          {num(done.best_score)}%
                        </span>
                      )}
                    </div>
                    <span className="text-slate-600">{localized(c, "scene")}</span>
                    <span className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-sm font-semibold text-slate-500">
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
