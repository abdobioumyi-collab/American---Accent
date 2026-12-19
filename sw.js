const SHELL = 'acc-shell-v32';
const AUDIO = 'accent-audio-v1';
const SHELL_FILES = ['./', './index.html', './fonts.css', './assets/fa/all.min.css', './js/supabase-v2.min.js'];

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
    /* النسخة المحفوظة تظهر فورًا والتحديث بيحصل في الخلفية، فالفتح التاني
       مش مستني الشبكة خالص. التحديث الإجباري (?u=) بيقرأ من الشبكة. */
    const forced = /[?&]u=/.test(url.search);
    e.respondWith(caches.open(SHELL).then((c) =>
      c.match(req, { ignoreSearch: true }).then((hit) => {
        const net = fetch(req).then((r) => {
          if (r && r.ok) {
            try { c.put(req, r.clone()); } catch (err) {}
            if (forced) { try { c.put(new Request(url.origin + url.pathname), r.clone()); } catch (err) {} }
          }
          return r;
        }).catch(() => hit || null);
        if (forced) return net;
        if (hit) { net.catch(() => {}); return hit; }
        return net;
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
