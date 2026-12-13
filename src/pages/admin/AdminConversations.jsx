import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Badge, EmptyState, Spinner } from "../../components/ui";
import { listAll, publishConversation, setConversationStatus } from "../../lib/admin";
import { LEVELS, STATUSES, labelOf, statusTone } from "../../lib/constants";
import { CONVERSATION_LEVELS, learnerSpeaker, speakerOf } from "../../lib/conversations";
import { buttonClass, cardClass } from "../../lib/styles";

// Level first, then order inside the level (the order learners see)
function byLevelAndOrder(a, b) {
  const level = (c) => CONVERSATION_LEVELS.indexOf(c.level ?? "beginner");
  return level(a) - level(b) || (a.order ?? 0) - (b.order ?? 0);
}

// Admin > Conversations: every conversation with its level, status and line
// count, and buttons to publish, unpublish or archive it. New conversations
// and fixes come in through Admin > Import (a conversations file); there is
// no line editor yet.
export default function AdminConversations() {
  const [conversations, setConversations] = useState(null);
  const [itemById, setItemById] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let ignore = false;
    Promise.all([listAll("conversations"), listAll("items")])
      .then(([loaded, items]) => {
        if (ignore) return;
        setConversations(loaded.sort(byLevelAndOrder));
        setItemById(Object.fromEntries(items.map((i) => [i.id, i])));
      })
      .catch(() => {
        if (!ignore) setError("Couldn't load conversations. Are the Firestore rules for conversations published?");
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Runs a change, then shows the new status without reloading the list
  async function change(conversation, status) {
    setBusyId(conversation.id);
    setMessage("");
    setError("");
    try {
      if (status === "published") {
        const items = await publishConversation(conversation);
        setMessage(`Published "${conversation.title_en || conversation.title_bn}"${items > 0 ? ` and ${items} draft items it uses` : ""}.`);
      } else {
        await setConversationStatus(conversation.id, status);
        setMessage(`"${conversation.title_en || conversation.title_bn}" is now ${status}.`);
      }
      setConversations((list) => list.map((c) => (c.id === conversation.id ? { ...c, status } : c)));
    } catch {
      setError("Saving failed. Nothing was changed; try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (error && !conversations) return <Alert>{error}</Alert>;
  if (!conversations) return <Spinner label="Loading conversations..." />;

  return (
    <div>
      <p className="mb-4 text-sm text-slate-600">
        {conversations.length} conversations. Learners see published ones at Conversations. To add or fix one,
        load a conversations file in{" "}
        <Link to="/admin/import" className="font-semibold underline">
          Import
        </Link>{" "}
        (it replaces drafts; set a published one back to draft first).
      </p>

      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert>{error}</Alert>}

      {conversations.length === 0 ? (
        <EmptyState title="No conversations yet">Import a conversations file from content-packs/.</EmptyState>
      ) : (
        <ul className="mt-4 grid gap-3">
          {conversations.map((c) => {
            const lines = c.lines ?? [];
            const learner = speakerOf(c, learnerSpeaker(c));
            const withoutAudio = lines.filter((line) => !line.audio).length;
            // Words the lines use that learners can't see (draft or archived items)
            const hiddenWords = [...new Set(lines.flatMap((line) => line.item_ids ?? []))].filter(
              (id) => itemById[id]?.status !== "published"
            ).length;
            const busy = busyId === c.id;

            return (
              <li key={c.id} className={`${cardClass} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{c.title_en || c.title_bn}</p>
                    <p className="text-sm text-slate-500">
                      {c.title_bn} · <span className="font-mono">{c.id}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {c.status !== "published" && (
                      <button type="button" disabled={busy} onClick={() => change(c, "published")} className={buttonClass("primary", "sm")}>
                        Publish
                      </button>
                    )}
                    {c.status === "published" && (
                      <button type="button" disabled={busy} onClick={() => change(c, "draft")} className={buttonClass("secondary", "sm")}>
                        Back to draft
                      </button>
                    )}
                    {c.status !== "archived" && (
                      <button type="button" disabled={busy} onClick={() => change(c, "archived")} className={buttonClass("ghost", "sm")}>
                        Archive
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  <Badge tone={statusTone[c.status]}>{labelOf(STATUSES, c.status)}</Badge>
                  <Badge>{labelOf(LEVELS, c.level)}</Badge>
                  <Badge tone="sky">{lines.length} lines</Badge>
                  <Badge>Learner plays: {learner.name_en || learner.name_bn || learner.id}</Badge>
                  <Badge>Order {c.order ?? "-"}</Badge>
                  {withoutAudio > 0 && <Badge tone="amber">{withoutAudio} lines without audio</Badge>}
                  {/* Publishing also publishes draft items, so only archived or missing ones stay hidden */}
                  {hiddenWords > 0 && <Badge tone="amber">{hiddenWords} words not published</Badge>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
