import { Suspense, useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Alert, PageHeader, Spinner } from "../../components/ui";
import { db } from "../../firebase";
import { summaryIsStale, updateContentSummary } from "../../lib/admin";
import { staticContentVersion } from "../../lib/content";
import { fetchVersion } from "../../lib/contentFetch";
import { chipClass } from "../../lib/styles";

// The admin area is in English, since only the team uses it
const tabs = [
  { to: "/admin", label: "Items", end: true },
  { to: "/admin/categories", label: "Categories" },
  { to: "/admin/courses", label: "Courses" },
  { to: "/admin/path", label: "Path" },
  { to: "/admin/conversations", label: "Conversations" },
  { to: "/admin/analytics", label: "Analytics" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/admins", label: "Admins" },
  { to: "/admin/feedback", label: "Feedback" },
  { to: "/admin/import", label: "Import" },
  { to: "/admin/english", label: "English" },
];

export default function AdminLayout() {
  const location = useLocation();
  // True when the content file on the website is older than the content
  const [fileOutdated, setFileOutdated] = useState(false);

  // Once per visit to the admin area: rebuild the landing page summary
  // (meta/content.summary) when content changed since it was built.
  // It runs in the background; a failure only leaves the old numbers.
  useEffect(() => {
    summaryIsStale()
      .then((stale) => (stale ? updateContentSummary() : null))
      .catch((err) => console.warn("Could not update the home page summary", err));
  }, []);

  // On every admin page: is the static content file (content/version.json,
  // made by npm run deploy) still the current version? If not, new learners
  // download content from Firestore until the next deploy. With npm run dev
  // there is no file, so nothing is shown there.
  useEffect(() => {
    let ignore = false;
    Promise.all([staticContentVersion(), fetchVersion(db)])
      .then(([fileVersion, version]) => {
        const outdated = fileVersion !== version && (fileVersion !== null || import.meta.env.PROD);
        if (!ignore) setFileOutdated(outdated);
      })
      .catch(() => {}); // offline: just don't show the notice
    return () => {
      ignore = true;
    };
  }, [location.pathname]);

  return (
    <div lang="en">
      <PageHeader title="Admin dashboard" subtitle="Manage what learners see in the app." />

      <nav className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1">
        {tabs.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.end} className={({ isActive }) => chipClass(isActive)}>
            {tab.label}
          </NavLink>
        ))}
      </nav>

      {fileOutdated && (
        <div className="mb-6">
          <Alert tone="info">
            Content changed since the last deploy. Learners still see the new content, but new devices now
            download it from Firestore (about 2,700 reads each) instead of the website's content file. Run{" "}
            <code>npm run deploy</code> when you finish editing to update the file.
          </Alert>
        </div>
      )}

      <Suspense fallback={<Spinner label="Loading..." />}>
        <Outlet />
      </Suspense>
    </div>
  );
}
