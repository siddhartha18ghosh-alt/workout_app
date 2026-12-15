// Offline support: cache the app files, serve them instantly, refresh them in the background.
const V = "workout-v4";
const ASSETS = ["./", "index.html", "manifest.webmanifest", "icon.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(r, { ignoreSearch: true }).then(hit => {
      const net = fetch(r)
        .then(res => { if (res.ok) caches.open(V).then(c => c.put(r, res.clone())); return res; })
        .catch(() => hit || caches.match("index.html"));
      return hit || net;
    })
  );
});
