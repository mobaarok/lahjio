import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { savedTrack, saveTrack, trackFromPath } from "../lib/track";

// The course in use, "arabic" or "english" (see lib/track.js). Pages of one
// course also save it as the last choice, for the shared pages.
export function useTrack() {
  const { pathname } = useLocation();
  const fromPath = trackFromPath(pathname);

  useEffect(() => {
    if (fromPath) saveTrack(fromPath);
  }, [fromPath]);

  return fromPath ?? savedTrack();
}
