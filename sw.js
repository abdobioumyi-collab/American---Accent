const SHELL = 'acc-shell-v2';
const AUDIO = 'accent-audio-v1';
const SHELL_FILES = ['./', './index.html'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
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

  if (url.origin === self.location.origin) {
    /* show the cached page at once, and refresh it in the background so a new
       build lands on the student's next open without touching this file */
    e.respondWith(caches.open(SHELL).then((c) =>
      c.match(req).then((hit) => {
        const net = fetch(req).then((r) => {
          if (r && r.ok) { try { c.put(req, r.clone()); } catch (err) {} }
          return r;
        }).catch(() => hit);
        return hit || net;
      })
    ));
  }
});
