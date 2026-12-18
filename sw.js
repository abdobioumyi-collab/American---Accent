const SHELL = 'acc-shell-v10';
const AUDIO = 'accent-audio-v1';
const SHELL_FILES = ['./', './index.html'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== AUDIO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }

  if (url.pathname.indexOf('/accent-audio/') >= 0) {
    e.respondWith(caches.open(AUDIO).then((c) =>
      c.match(req).then((hit) => hit || fetch(req).then((r) => {
        try { c.put(req, r.clone()); } catch (err) {}
        return r;
      }))
    ));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(caches.open(SHELL).then((c) =>
      c.match(req).then((hit) => {
        const net = fetch(req).then((r) => {
          if (r && r.ok) { try { c.put(req, r.clone()); } catch (err) {} }
          return r;
        }).catch(() => hit || null);
        const slow = new Promise((res) => setTimeout(() => res(hit || null), 3000));
        return Promise.race([net, slow]).then((r) => r || hit || net);
      })
    ));
    return;
  }

  e.respondWith(caches.open(SHELL).then((c) =>
    c.match(req).then((hit) => {
      const net = fetch(req).then((r) => {
        if (r && r.ok) { try { c.put(req, r.clone()); } catch (err) {} }
        return r;
      }).catch(() => hit || null);
      return hit || net;
    })
  ));
});
