import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Opens every new page at the top. Without this the browser keeps the old
// scroll position, so a link clicked near the bottom of one page opened the
// next page near its bottom too.
// Only the page address counts: a change of ?filter= on the same page keeps
// the scroll. The browser's back and forward buttons ("POP") are left alone,
// so going back returns roughly where the learner was.
export default function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  // Before the browser paints, so the new page never flashes at the old position
  useLayoutEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
}
