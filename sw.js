// Lahjio service worker: lets the app open without internet.
//
// This file is a template. At every build, the "lahjio-service-worker" plugin
// in vite.config.js fills in VERSION and APP_FILES (marked below) and writes
// the result to dist/sw.js. src/main.jsx registers it, in builds only.
//
// What it keeps on the phone:
//   - the app's own files (page, scripts, styles, icon): downloaded once per
//     deploy, so the app starts offline and opens fast on weak mobile data.
//     Admin pages are left out; admins need the internet anyway.
//   - every audio file and font the first time it's used, so it plays again
//     offline without downloading it twice.
// Everything else (Firestore, the blog and Learn pages, content.json) goes to
// the network as usual. Offline, lessons come from the content copy saved by
// lib/content.js, and progress from Firestore's own offline cache
// (src/firebase.js), which sends saved answers when the phone is back online.

const VERSION = "b2269715d36d";
const APP_FILES = ["assets/Account-CgwlFfTs.js","assets/AuthCard-BKJUghkQ.js","assets/Conversation-CFlYog8o.js","assets/Conversations-lcNr0Cro.js","assets/Course-BX2tVFCU.js","assets/Courses-DttIQJkJ.js","assets/DarkStage-CqHFLYZt.js","assets/EditProfile-DprFW0DB.js","assets/ForgotPassword-ga3jipSl.js","assets/GoogleButton-05N89O-m.js","assets/GuideRedirect-GbHj9Jsu.js","assets/Lesson-DVos-T9s.js","assets/Login-CSEmHNFq.js","assets/NotFound-BF_N3Ieo.js","assets/PhoneInput-Cfwyqhzx.js","assets/Practice-CBkybeqC.js","assets/Privacy-065O00SQ.js","assets/Progress-iUa0O4lR.js","assets/Quiz-S_wWCF6M.js","assets/ResultScreen-CA9UFdM6.js","assets/Signup-4UMlsipo.js","assets/Terms-C7MPFnKH.js","assets/Words-CZjMbC1E.js","assets/account-1ot6viH1.js","assets/analytics-0Tb5b2vk.js","assets/constants-iF7aaSWo.js","assets/conversations-D1F0ofqI.js","assets/firebase-CNznGpl9.js","assets/hi-ses68PLF.js","assets/index-BXn_UY-i.js","assets/index-DyNuv4TW.css","assets/index.esm-DuwlBfaH.js","assets/phone-DzIfCU8a.js","assets/quiz-KNRnvyBB.js","assets/react-BdOZWl1M.js","assets/reply-C3lj2qsj.js","assets/rolldown-runtime-WkwZ5CU-.js","assets/ur-DgSCAeB8.js","icon.svg","index.html","manifest.webmanifest"];

const APP_CACHE = `lahjio-app-${VERSION}`;
const MEDIA_CACHE = "lahjio-media-v1";
const MEDIA_LIMIT = 800; // audio files and fonts kept, about 30 MB at most

// Look up saved files by address only. Servers can answer "Vary: Origin", and
// browsers send an Origin header with scripts but not when we save them, so
// without this a saved file would never be found. Every address here is unique.
const MATCH = { ignoreVary: true };

// A new version: download all app files before taking over. cache: "reload"
// skips the browser's own cache, which could still hold the old index.html.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(APP_CACHE)
      .then((cache) => cache.addAll(APP_FILES.map((file) => new Request(file, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

// Remove old versions, but keep the one before this: a page that is still
// open may load one of its files (a lazy-loaded page) after a deploy.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const appCaches = (await caches.keys()).filter((name) => name.startsWith("lahjio-app-"));
      const keep = new Set([APP_CACHE, ...appCaches.filter((name) => name !== APP_CACHE).slice(-1)]);
      await Promise.all(appCaches.filter((name) => !keep.has(name)).map((name) => caches.delete(name)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // Firebase, Google: not ours

  const scope = new URL(self.registration.scope).pathname; // "/" on lahjio.com

  // The app's page itself (the links inside the app are all #/...)
  if (request.mode === "navigate" && (url.pathname === scope || url.pathname === `${scope}index.html`)) {
    event.respondWith(appPage(request));
  } else if (/\.(mp3|woff2)$/.test(url.pathname)) {
    event.respondWith(media(request));
  } else if (url.pathname.startsWith(`${scope}assets/`)) {
    // Scripts and styles: their names change whenever they change, so a saved
    // copy is always right
    event.respondWith(caches.match(request, MATCH).then((saved) => saved ?? fetch(request)));
  }
  // Anything else: the browser handles it as if there were no service worker
});

// index.html from this version's files, or from the network if it's missing
async function appPage(request) {
  const cache = await caches.open(APP_CACHE);
  const saved = await cache.match("index.html", MATCH);
  return saved ?? fetch(request);
}

// Audio and fonts: saved the first time, then always taken from the phone.
// An audio file is never changed in place (a new recording gets a new name,
// see CLAUDE.md), so a saved copy never goes out of date.
async function media(request) {
  const cache = await caches.open(MEDIA_CACHE);
  let response = await cache.match(request.url, MATCH);
  if (!response) {
    // Ask for the whole file (without the browser's "Range" header), so the
    // answer can be saved and reused
    response = await fetch(request.url);
    if (response.status === 200) {
      await cache.put(request.url, response.clone());
      trimMedia(cache);
    }
  }
  // Audio players ask for byte ranges; cut the part they asked for
  const range = request.headers.get("range");
  return range && response.status === 200 ? partialResponse(response, range) : response;
}

// Keeps at most MEDIA_LIMIT files, removing the oldest first
async function trimMedia(cache) {
  const keys = await cache.keys();
  const extra = keys.length - MEDIA_LIMIT;
  for (let i = 0; i < extra; i++) await cache.delete(keys[i]);
}

// A "206 Partial Content" answer for a range like "bytes=0-" or "bytes=100-199"
async function partialResponse(response, range) {
  const blob = await response.blob();
  const size = blob.size;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let start = match && match[1] !== "" ? Number(match[1]) : null;
  let end = match && match[2] !== "" ? Number(match[2]) : null;
  if (!match || (start === null && end === null)) {
    return new Response(blob, { status: 200, headers: response.headers });
  }
  if (start === null) {
    // "bytes=-500": the last 500 bytes
    start = Math.max(size - end, 0);
    end = size - 1;
  } else {
    end = end === null ? size - 1 : Math.min(end, size - 1);
  }
  if (start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const part = blob.slice(start, end + 1);
  return new Response(part, {
    status: 206,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(part.size),
      "Accept-Ranges": "bytes",
    },
  });
}
