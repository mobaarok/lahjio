import { useEffect, useState } from "react";
import { loadSummary } from "../lib/content";

// The landing page's numbers, courses and path (lib/content.js, loadSummary).
// Much lighter than useContent(): it never downloads the items.
// summary is null while loading, on an error, or when no summary exists yet;
// the landing page then just hides the sections that need it.
let summaryPromise = null;

export function useSiteSummary() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let ignore = false;
    summaryPromise ??= loadSummary();

    summaryPromise
      .then((result) => {
        if (!ignore) setSummary(result);
      })
      .catch(() => {
        summaryPromise = null; // offline: try again next time
      });

    return () => {
      ignore = true;
    };
  }, []);

  return summary;
}
