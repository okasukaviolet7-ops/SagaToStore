// Install the shell atomically. Changes activate only when all old clients close.
const prefix = "sagatoedu-" + self.registration.scope + "-";
const cacheName = prefix + "2026.12.19.4-web";
const shell = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/css/site.css",
  "./assets/css/world.css",
  ..."art clips core model pages study widgets world rapor admission extras app"
    .split(" ")
    .map((s) => "./assets/js/" + s + ".js"),
  "./assets/fonts/jakarta.woff2",
  "./assets/illustrations/logo.svg",
  "./assets/mascot/saga.svg",
  "./assets/audio/0.mp3",
  "./assets/audio/1.mp3",
  "./assets/mascot/app192.png",
  "./assets/mascot/app512.png",
  "./assets/backgrounds/light/campus.webp",
  "./assets/backgrounds/layers/room4.webp",
  "./data/questions/index.json",
  "./data/exam-config/2027.json",
  "./data/admissions/rules.json",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll(shell.map((url) => new Request(url, { cache: "reload" }))),
      ),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== cacheName) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
const pinned = new Set(
  shell.map((s) => new URL(s, self.registration.scope).href),
);
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (
    r.method !== "GET" ||
    !r.url.startsWith(self.registration.scope) ||
    new URL(r.url).search
  )
    return;
  const path = r.url.slice(self.registration.scope.length);
  if (
    !pinned.has(r.url.split("#")[0]) &&
    !path.startsWith("assets/") &&
    !path.startsWith("data/")
  )
    return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(r);
      if (cached && pinned.has(r.url.split("#")[0])) return cached;
      try {
        const fresh = await fetch(r);
        if (fresh.ok && !fresh.redirected)
          await cache.put(r, fresh.clone()).catch(() => {});
        return fresh;
      } catch {
        if (cached) return cached;
        return new Response("Belum tersedia luring", { status: 503 });
      }
    })(),
  );
});
