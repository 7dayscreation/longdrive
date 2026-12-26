/* LongDrive service worker — deliberately boring and update-safe.
   Strategy: NETWORK-FIRST for the app shell. Every open tries the
   network first, so a new version is picked up immediately; the cache
   is only a fallback when there is no network (offline shell).
   Audio files are NEVER handled here (offline songs have their own
   cache, managed by player.js), and old shell caches are cleaned on
   activate without touching that audio cache.
   Bump SHELL_VERSION whenever shell files change. */
const SHELL_VERSION = "longdrive-shell-v3";
const SHELL_FILES = [
  "./", "./index.html", "./style.css?v=3", "./player.js?v=3",
  "./manifest.json", "./playlist.json",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-180.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_VERSION)
      .then((cache) => cache.addAll(SHELL_FILES).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("longdrive-shell-") && k !== SHELL_VERSION)
            .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;
  if (url.origin !== self.location.origin) return; /* audio streams: untouched */
  if (url.pathname.includes("/music/")) return;     /* songs: untouched */
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(SHELL_VERSION).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true })
        .then((cached) => cached || caches.match("./index.html")))
  );
});
