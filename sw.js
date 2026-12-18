const prefix = "shiguang-" + self.registration.scope,
  key = prefix + "-3";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(key)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "manifest.webmanifest",
          "icon-180.png",
          "icon-192.png",
          "icon-512.png",
        ]),
      )
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix + "-") && k !== key)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
self.onfetch = (e) => {
  const u = new URL(e.request.url);
  if (!u.href.startsWith(self.registration.scope) || e.request.method !== "GET")
    return;
  e.respondWith(
    (async () => {
      const c = await caches.open(key),
        path =
          e.request.mode === "navigate" &&
          [
            self.registration.scope,
            self.registration.scope + "index.html",
          ].includes(u.origin + u.pathname)
            ? "./index.html"
            : e.request;
      try {
        const res = await fetch(e.request);
        if (res.ok) await c.put(path, res.clone());
        return res;
      } catch {
        return (await c.match(path)) || Response.error();
      }
    })(),
  );
};
