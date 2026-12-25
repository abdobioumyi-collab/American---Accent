const SHELL = 'acc-shell-v293';   /* ⬅️ زوّد الرقم ده في كل نشرة: كده النسخة القديمة بتتمسح والجديدة بتتحمّل */
/* ٢٥ ديسمبر: v2 — الكاش القديم كان بيحفظ ردود 404 كمان، فالكلمة اللي كانت ناقصة
   وقتها تفضل ساكتة للأبد حتى بعد ما الملف يتحط. النسخة الجديدة بتحفظ الردود الناجحة بس. */
const AUDIO = 'accent-audio-v2';

/* كل ملفات البرنامج: الصفحة، الخطوط، الأيقونات، صور الحيوانات، السكربتات والاستايلات.
   بتتحفظ مرة واحدة على الجهاز أول ما البرنامج يفتح، وبعد كده البرنامج بيفتح من غير نت خالص. */
const SHELL_FILES = [
  './', './index.html', './fonts.css', './manifest.json',
  './assets/teacher.jpg',
  './assets/fa/all.min.css',
  './js/moviecourse.js',
  './js/mc-videos.js',
  './assets/fa/webfonts/fa-solid-900.woff2',
  './assets/fa/webfonts/fa-regular-400.woff2',
  './assets/fa/webfonts/fa-brands-400.woff2',
  './assets/fa/webfonts/fa-v4compatibility.woff2',
  './assets/fonts/Cairo-400-arabic.woff2',
  './assets/fonts/Cairo-700-arabic.woff2',
  './assets/fonts/Cairo-900-arabic.woff2',
  './assets/fonts/Cairo-400-latin.woff2',
  './assets/fonts/Cairo-700-latin.woff2',
  './assets/fonts/Cairo-900-latin.woff2',
  './assets/fonts/Poppins-400-latin.woff2',
  './assets/fonts/Poppins-600-latin.woff2',
  './assets/fonts/Poppins-800-latin.woff2',
  './assets/fonts/DancingScript-700-latin.woff2',
  './assets/fonts/PlayfairDisplay-Italic-700.woff2',
  './assets/fonts/CormorantGaramond-Italic-600.woff2',
  './assets/fonts/BodoniModa-Italic-700.woff2',
  './assets/fonts/LibreBaskerville-Italic-700.woff2',
  './assets/fonts/PinyonScript-400.woff2',
  './assets/animals/noto/lion.svg',
  './assets/animals/noto/tiger.svg',
  './assets/animals/noto/eagle.svg',
  './assets/animals/noto/bird.svg',
  './assets/animals/noto/leopard.svg',
  './assets/animals/noto/wolf.svg',
  './assets/animals/noto/cat.svg',
  './assets/animals/noto/owl.svg',
  './assets/animals/noto/shark.svg',
  './assets/animals/noto/crocodile.svg',
  './js/supabase-v2.min.js',
  './js/firstpaint.js',
  './js/sq.js',
  './js/voice.js',
  './js/karaoke.js',
  './css/karaoke.css',
  './audio/karaoke/dumbo_para1.mp3',
  './audio/karaoke/dumbo_para1_seam.mp3',
  './audio/karaoke/dumbo_para1_nat2.mp3',
  './audio/karaoke/dumbo_p2_nat.mp3',
  './audio/karaoke/dumbo_p3_nat.mp3',
  './audio/karaoke/dumbo_p4_nat.mp3',
  './audio/karaoke/dumbo_p5_nat.mp3',
  './audio/karaoke/dumbo_p6_nat.mp3',
  './audio/karaoke/camel_p1_seam.mp3',
  './audio/karaoke/camel_p2_seam.mp3',
  './audio/karaoke/camel_p3_seam.mp3',
  './audio/karaoke/camel_p4_seam.mp3',
  './audio/karaoke/camel_p5_seam.mp3',
  './audio/karaoke/catbell_p1_seam.mp3',
  './audio/karaoke/catbell_p2_seam.mp3',
  './audio/karaoke/catbell_p3_seam.mp3',
  './audio/karaoke/catbell_p4_seam.mp3',
  './audio/karaoke/catbell_p5_seam.mp3',
  './audio/karaoke/dumbo_p2_seam.mp3',
  './audio/karaoke/dumbo_p3_seam.mp3',
  './audio/karaoke/dumbo_p4_seam.mp3',
  './audio/karaoke/dumbo_p5_seam.mp3',
  './audio/karaoke/dumbo_p6_seam.mp3',
  './audio/karaoke/lesson_sentence_seam.mp3',
  './audio/karaoke/miser_p1_seam.mp3',
  './audio/karaoke/miser_p2_seam.mp3',
  './audio/karaoke/miser_p3_seam.mp3',
  './audio/karaoke/miser_p4_seam.mp3',
  './audio/karaoke/miser_p5_seam.mp3',
  './audio/karaoke/miser_p6_seam.mp3',
  './audio/karaoke/lesson_sentence.mp3',
  './audio/karaoke/dumbo_p2.mp3',
  './audio/karaoke/dumbo_p3.mp3',
  './audio/karaoke/dumbo_p4.mp3',
  './audio/karaoke/dumbo_p5.mp3',
  './audio/karaoke/dumbo_p6.mp3',
  './audio/karaoke/catbell_p1.mp3',
  './audio/karaoke/catbell_p2.mp3',
  './audio/karaoke/catbell_p3.mp3',
  './audio/karaoke/catbell_p4.mp3',
  './audio/karaoke/catbell_p5.mp3',
  './audio/karaoke/miser_p1.mp3',
  './audio/karaoke/miser_p2.mp3',
  './audio/karaoke/miser_p3.mp3',
  './audio/karaoke/miser_p4.mp3',
  './audio/karaoke/miser_p5.mp3',
  './audio/karaoke/miser_p6.mp3',
  './audio/karaoke/camel_p1.mp3',
  './audio/karaoke/camel_p2.mp3',
  './audio/karaoke/camel_p3.mp3',
  './audio/karaoke/camel_p4.mp3',
  './audio/karaoke/camel_p5.mp3',
  './js/pronscore.js',
  './js/sqmodule.js',
  './js/loginwatch.js',
  './js/voicetakes.js',
  './js/panels.js',
  './js/seedstudents.js',
  './js/profile.js',
  './js/admin.js',
  './js/admin2.js',
  './js/grammar.js',
  './css/gx-lessons.css',
  './css/gxb.css',
  './css/sq-story.css',
  './css/accadmin.css',
  './css/accadmin2.css',
  './css/acc-print.css',
  './css/pronscorestyle.css',
  './css/cefr-progress.css',
  './data/stories.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then((c) =>
    Promise.all(SHELL_FILES.map((u) =>
      c.add(new Request(u, { cache: 'reload' })).catch(() => {})
    ))
  ).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== AUDIO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* الصفحة بتقول للسيرفس وركر يخزّن ملفات زيادة (زي صفحات الكتب) */
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'refresh-shell') {
    e.waitUntil(caches.open(SHELL).then((c) =>
      Promise.all(['./', './index.html', './manifest.json', './sw.js', './fonts.css'].map((u) =>
        fetch(u, { cache: 'reload' })
          .then((r) => (r && r.ok ? c.put(new Request(u), r.clone()) : null))
          .catch(() => {})
      ))
    ).catch(() => {}));
    return;
  }
  if (d.type === 'cache-urls' && Array.isArray(d.urls)) {
    e.waitUntil(caches.open(SHELL).then((c) =>
      Promise.all(d.urls.slice(0, 400).map((u) =>
        c.match(u).then((hit) => hit || c.add(new Request(u, { cache: 'reload' })).catch(() => {}))
      ))
    ).catch(() => {}));
  }
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }

  /* ٢٥ ديسمبر (طلب المستر): مقاطع الصوت نفسها بتتحمّل من مخزن سوبابيز (أوريجين تاني)،
     وكانت بتعدّي من غير أي كاش — فبمجرد ما النت يقطع كل الأصوات تختفي.
     دلوقتي بنكاشها في كاش دائم (accent-audio-v2) بنفس أسلوب الملفات المحلية. */
  if (url.pathname.indexOf('/accent-audio/') >= 0 || /accent-audio/i.test(url.href)) {
    e.respondWith(caches.open(AUDIO).then((c) =>
      c.match(req).then((hit) => hit || fetch(req).then((r) => {
        /* ممنوع نحفظ 404 أو أي رد مش ناجح — كان بيقفل الكلمة للأبد */
        if (r && r.ok && r.status === 200) { try { c.put(req, r.clone()); } catch (err) {} }
        return r;
      }))
    ));
    return;
  }

  if (url.origin !== self.location.origin) return;

  /* فحص النسخة لازم يروح للشبكة على طول: من غير كده السيرفس وركر بيرجّع المانيفست القديم
     والتحديث بياخد فتحة زيادة. */
  if (url.pathname.slice(-13) === '/manifest.json') return;

  if (req.mode === 'navigate') {
    /* ٢٤ ديسمبر: الصفحة بقت network-first. قبل كده كانت cache-first فالتحديث كان
       محتاج فتحتين (واحد يجيب السيرفس وركر وواحد يجيب الصفحة) — وده اللي خلّى
       المتصفح يفضل يقول رقم قديم. دلوقتي لو الشبكة ردّت في خلال ٢ ثانية بنستخدم
       الجديد، ولو مفيش نت خالص بنفتح من المحفوظ زي الأول. */
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const key = new Request(url.origin + url.pathname);
      const hit = await c.match(key);
      const net = fetch(req).then((r) => {
        if (r && r.ok) { try { c.put(key, r.clone()); } catch (err) {} }
        return r;
      });
      if (hit) {
        const raced = await Promise.race([
          net.catch(() => null),
          new Promise((res) => setTimeout(() => res(null), 2000))
        ]);
        if (raced) return raced;
        net.catch(() => {});
        return hit;
      }
      return net.catch(() => hit || Response.error());
    })());
    return;
  }

  /* ٢٥ ديسمبر: السكربتات والبيانات (js/css/json و data/) بقت network-first.
     قبل كده كانت cache-first، فالصفحة الجديدة كانت بتشتغل بكود قديم محفوظ
     (voice.js القديم = البوابة القديمة = سكوت) من غير ما حد يحس. */
  const dyn = /\.(?:js|css|json)$/i.test(url.pathname) || url.pathname.indexOf('/data/') >= 0;
  if (dyn) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const hit = await c.match(req);
      try {
        const r = await fetch(req);
        if (r && r.ok) { try { c.put(req, r.clone()); } catch (err) {} }
        return r;
      } catch (err) {
        return hit || Response.error();
      }
    })());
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
