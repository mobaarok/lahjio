import { useEffect } from "react";
import { Spinner } from "../components/ui";
import { useLocale } from "../hooks/useLocale";
import { guideUrl } from "../lib/staticPages";

// The in-app Learning guide (/#/guide) was removed on 2026-12-06. The guide is
// now a plain page (public/bn/learn/ and public/en/learn/), so old links to
// /#/guide land here and are sent on to it in the learner's language.
export default function GuideRedirect() {
  const { contentLocale } = useLocale();

  useEffect(() => {
    // replace: the old address isn't kept in the browser history
    window.location.replace(guideUrl(contentLocale));
  }, [contentLocale]);

  return <Spinner />;
}
