import { useEffect, useState } from "react";
import { Alert, Badge, EmptyState, Field, Spinner } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { addAdmin, findUserByEmail, loadAdmins, removeAdmin } from "../../lib/adminAccess";
import { buttonClass, cardClass, inputClass } from "../../lib/styles";

const formatDate = (ms) => (ms ? new Date(ms).toLocaleDateString() : "—");

// Admin > Admins: the list of admins. The owner can add admins by email
// and remove them; other admins only see the list.
export default function AdminAdmins() {
  const { user } = useAuth();
  const [admins, setAdmins] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // The "Add an admin" form: the typed email and the learner found for it
  const [email, setEmail] = useState("");
  const [found, setFound] = useState(null);

  // Loads the list when the page opens
  useEffect(() => {
    let ignore = false;
    loadAdmins()
      .then((list) => {
        if (!ignore) setAdmins(list);
      })
      .catch(() => {
        if (!ignore) setError("Couldn't load admins. Check that the new Firestore rules are published.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Loads the list again after a change
  async function refresh() {
    setAdmins(await loadAdmins());
  }

  // Runs an action, showing a message when it works and an error when it doesn't
  async function run(action, success) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(success);
    } catch {
      setError("That didn't work. Only the owner can add or remove admins.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFind(event) {
    event.preventDefault();
    setFound(null);
    await run(async () => {
      const result = await findUserByEmail(email);
      // "none" shows the "nobody found" note below the form
      setFound(result ?? "none");
    }, "");
  }

  async function handleAdd() {
    await run(async () => {
      await addAdmin(found, user.uid);
      setFound(null);
      setEmail("");
      await refresh();
    }, `${found.name || found.email} is now an admin.`);
  }

  async function handleRemove(admin) {
    const who = admin.name || admin.email || admin.uid;
    if (!window.confirm(`Remove admin access from ${who}? Their account and progress stay.`)) return;
    await run(async () => {
      await removeAdmin(admin.uid);
      await refresh();
    }, `${who} is no longer an admin.`);
  }

  if (!admins) return error ? <Alert>{error}</Alert> : <Spinner label="Loading admins..." />;

  // Only the owner (owner: true on their admin document) can make changes
  const iAmOwner = admins.some((a) => a.uid === user.uid && a.owner);
  const alreadyAdmin = found && found !== "none" && admins.some((a) => a.uid === found.uid);

  return (
    <div className="space-y-6">
      {error && <Alert>{error}</Alert>}
      {message && <Alert tone="success">{message}</Alert>}

      {/* The list of current admins */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">Admins ({admins.length})</h2>
        <ul className={`${cardClass} divide-y divide-slate-100`}>
          {admins.map((admin) => (
            <li key={admin.uid} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">
                  {admin.name || "No name"} {admin.owner && <Badge tone="emerald">Owner</Badge>}{" "}
                  {admin.uid === user.uid && <Badge>You</Badge>}
                </p>
                <p className="truncate text-xs text-slate-500">{admin.email || admin.uid}</p>
                {admin.added_at && <p className="text-xs text-slate-500">Added {formatDate(admin.added_at)}</p>}
              </div>
              {/* The owner can't be removed here (also blocked by the rules) */}
              {iAmOwner && !admin.owner && (
                <button
                  type="button"
                  onClick={() => handleRemove(admin)}
                  disabled={busy}
                  className={buttonClass("danger", "sm")}
                >
                  Remove admin
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Adding an admin: owner only */}
      {iAmOwner ? (
        <section className={`${cardClass} p-4`}>
          <h2 className="mb-1 text-lg font-bold text-ink">Add an admin</h2>
          <p className="mb-3 text-sm text-slate-600">
            Admins can edit all content and see every learner. The person must have signed in to Lahjio at least once.
          </p>

          <form onSubmit={handleFind} className="flex flex-wrap items-end gap-2">
            <div className="min-w-60 flex-1">
              <Field label="Email">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setFound(null);
                  }}
                  placeholder="name@example.com"
                  className={inputClass}
                />
              </Field>
            </div>
            <button type="submit" disabled={busy} className={buttonClass("secondary")}>
              Find
            </button>
          </form>

          {/* What the search found */}
          {found === "none" && (
            <p className="mt-3 text-sm text-slate-600">
              No learner with that email. Ask them to sign in to Lahjio once, then try again.
            </p>
          )}
          {found && found !== "none" && (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-slate-100 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-900">
                  {found.duplicate ? "Several accounts" : found.name || "No name"}
                </p>
                <p className="truncate text-xs text-slate-500">{found.email}</p>
              </div>
              {found.duplicate ? (
                <Badge tone="red">More than one account has this email: check Admin &gt; Users</Badge>
              ) : found.is_deleted ? (
                <Badge tone="red">Deleted account: can't be an admin</Badge>
              ) : alreadyAdmin ? (
                <Badge>Already an admin</Badge>
              ) : !found.email_verified ? (
                <Badge tone="red">Email not verified: ask them to verify it, then open the app once</Badge>
              ) : (
                <button type="button" onClick={handleAdd} disabled={busy} className={buttonClass("primary", "sm")}>
                  Make admin
                </button>
              )}
            </div>
          )}
        </section>
      ) : (
        <EmptyState title="Only the owner can add or remove admins">Ask the owner if someone needs access.</EmptyState>
      )}
    </div>
  );
}
