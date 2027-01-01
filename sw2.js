const SHELL = 'acc-shell-v612';
const BUILD = 612; /* v416: أرضية النسخة — أي صفحة/مانيفست أقدم من الرقم ده يترفض تخزينه وعرضه أونلاين */   /* ⬅️ زوّد الرقم ده في كل نشرة: كده النسخة القديمة بتتمسح والجديدة بتتحمّل */
/* ٢٥ ديسمبر: v2 — الكاش القديم كان بيحفظ ردود 404 كمان، فالكلمة اللي كانت ناقصة
   وقتها تفضل ساكتة للأبد حتى بعد ما الملف يتحط. النسخة الجديدة بتحفظ الردود الناجحة بس. */
const AUDIO = 'accent-audio-v2';
const LEGACY_AUDIO = 'accent-audio-v1';   /* صوت محفوظ من نسخ قديمة: يفضل موجود وما يتنزّلش تاني */
const BOOKS = 'acc-books-v1';

/* كل ملفات البرنامج: الصفحة، الخطوط، الأيقونات، صور الحيوانات، السكربتات والاستايلات.
   بتتحفظ مرة واحدة على الجهاز أول ما البرنامج يفتح، وبعد كده البرنامج بيفتح من غير نت خالص. */
const SHELL_FILES = [
  './purple.css', './purple.js', './css/aa-smooth.css', './js/aa-smooth.js',
  './', './index.html', './fonts.css', './manifest.json',
  './assets/teacher.jpg',
  './assets/fa/all.min.css',
  './js/moviecourse.js',
  './js/shadow.js',
  './js/mc-ipa.js',
  './vendor/vosk/vosk.js',
  './js/mc-videos.js',
  './js/mc-cap-off.js',
  './js/mc-captions.js',
  './js/mc-captions-ar.js',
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
  './js/sentex.js',
  './js/karaoke.js',
  './css/karaoke.css',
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
  './data/audio-manifest.json',
  './data/audio-files.json',
  './data/conv-audio.json',
  './js/conv-data-L2.js',
  './js/conv-data-L3.js',
  './js/conv-data.js',
  './js/conv.js',
  './js/conv-audio.js',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png'
];

function fetchT(req, ms) {
  return Promise.race([
    fetch(req),
    new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms || 4000))
  ]);
}


/* v415: ممنوع الرجوع لنسخة أقدم. حافة CDN أو كاش HTTP ممكن يرجّعوا صفحة/مانيفست
   أقدم لدقايق بعد النشر، فالرقم كان بيقلب 414 -> 413 -> 414 والشاشة تهتز.
   القاعدة: ما نخزّنش ولا نعرض صفحة رقمها أقل من اللي عندنا. */
function buildOfText(txt) {
  const m = /name="acc-build"\s+content="(\d+)"/.exec(txt || '');
  return m ? parseInt(m[1], 10) : 0;
}
async function cachedBuild(cache) {
  try {
    const hit = await cache.match('./index.html');
    if (hit) return buildOfText(await hit.clone().text());
  } catch (err) {}
  return 0;
}
/* يخزّن الصفحة بس لو رقمها >= اللي متخزّن، ويرجّع true لو اتخزّنت */
async function storeIndexIfNewer(cache, response) {
  try {
    const txt = await response.clone().text();
    const nb = buildOfText(txt);
    const ob = await cachedBuild(cache);
    if (!nb || nb < BUILD || (ob && nb < ob)) return false;
    await cache.put(new Request('./index.html'), response.clone());
    await cache.put(new Request('./'), response.clone());
    return true;
  } catch (err) { return false; }
}
async function storeManifestIfNewer(cache, response) {
  try {
    const j = await response.clone().json();
    const nv = parseInt(j && j.version, 10) || 0;
    if (!nv || nv < BUILD) return false;
    const old = await cache.match('./manifest.json');
    if (old) {
      const oj = await old.clone().json().catch(() => null);
      const ov = parseInt(oj && oj.version, 10) || 0;
      if (ov && nv < ov) return false;
    }
    await cache.put(new Request('./manifest.json'), response.clone());
    return true;
  } catch (err) { return false; }
}
/* v415: الأصول الثابتة (أيقونات FontAwesome وخطوط وصور) ممكن تكون في شيل قديم
   لسه ما اتمسحش، والشيل الجديد فاضي لحد ما fillShell يخلّص — فكانت الأيقونات
   تختفي وتتطلب من الشبكة. دلوقتي بندوّر في الشيلات القديمة وننسخ للجديد فورًا. */
async function matchAnyShell(reqOrUrl, opts) {
  const names = (await caches.keys()).filter((k) => k.indexOf('acc-shell-') === 0 && k !== SHELL);
  for (const name of names) {
    try {
      const old = await caches.open(name);
      const hit = await old.match(reqOrUrl, opts || { ignoreSearch: true });
      if (hit) return hit;
    } catch (err) {}
  }
  return null;
}
let _filling = null;

async function pool(items, limit, fn) {
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const item = items[i++];
      try { await fn(item); } catch (err) {}
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

/* v414: تفعيل السيرفس وركر الجديد ما يستناش تنزيل ملفات الشيل كلها (~70 ملف) —
   ده كان بيخلي النسخة القديمة تفضل شغالة دقيقة أو اتنين على النت البطيء.
   التثبيت بيجيب الصفحة والمانيفست بس، والباقي بيتملى في الخلفية بعد التفعيل. */
async function fillShell() {
    if (_filling) return _filling;
    _filling = fillShellOnce().finally(() => { _filling = null; });
    return _filling;
}
async function fillShellOnce() {
    const cache = await caches.open(SHELL);
    const oldNames = (await caches.keys()).filter((k) => k.indexOf('acc-shell-') === 0 && k !== SHELL);
    const oldCaches = [];
    for (const name of oldNames) oldCaches.push(await caches.open(name));
    await pool(SHELL_FILES, 4, async (u) => {
      /* v413: './' و './index.html' نفس الصفحة بالظبط — تنزيل واحد بس. */
      if (u === './') return;
      /* v415: اللي موجود في الشيل الجديد ما يتنزّلش تاني — fill-shell بتتبعت مع
         كل فتحة، وإعادة تنزيل الكود كل مرة كانت بتزاحم الأيقونات والخطوط.
         الصفحة والمانيفست بس اللي بيتراجعوا (وبحماية عدم الرجوع لورا). */
      if (u !== './index.html' && u !== './manifest.json') {
        const have = await cache.match(u, { ignoreSearch: true });
        if (have) return;
      }
      /* الأصول الثابتة (خطوط/أيقونات/صور) بتتنسخ من الشيل القديم بدل إعادة تنزيلها.
         الكود والبيانات بس هي اللي بتتطلب من الشبكة في كل تحديث. */
      const dynamic = /\.(?:html|js|css|json)$/i.test(u) || u === './';
      if (!dynamic) {
        for (const old of oldCaches) {
          const hit = await old.match(u, { ignoreSearch: true });
          if (hit) { await cache.put(new Request(u), hit.clone()); return; }
        }
      }
      try {
        const response = await fetchT(new Request(u, { cache: 'reload' }), 8000);
        if (response && response.ok) {
          if (u === './index.html') { await storeIndexIfNewer(cache, response); return; }
          if (u === './manifest.json') { await storeManifestIfNewer(cache, response); return; }
          await cache.put(new Request(u), response.clone()); return;
        }
        throw new Error('bad response');
      } catch (err) {
        /* v416: الكود القديم ما يتنسخش للشيل الجديد (خلطة نسختين) — الأصول الثابتة بس */
        if (dynamic) return;
        for (const old of oldCaches) {
          const hit = await old.match(u, { ignoreSearch: true });
          if (hit) { await cache.put(new Request(u), hit.clone()); return; }
        }
      }
    });
    const idx = await cache.match('./index.html');
    if (idx) { try { await cache.put(new Request('./'), idx.clone()); } catch (err) {} }
  }

self.addEventListener('install', (e) => {
  /* v419: التثبيت ما يفعّلش شيل فاضي. قبل كده skipWaiting كانت فورية، ولو الحافة
     رجّعت صفحة قديمة اترفض تخزينها واتفعّل الشيل الجديد فاضي واخد التحكم،
     وبعدين مسارات الرجوع ممكن تعرض القديمة. دلوقتي: محاولات متكررة برابط كاسر
     للكاش، وskipWaiting بس بعد تخزين صفحة >= BUILD فعلًا، ولو فشلت كل المحاولات
     التثبيت بيتلغي (السيرفس وركر القديم يفضل) والمتصفح يعيد المحاولة الفتحة الجاية. */
  e.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    let stored = (await cachedBuild(cache)) >= BUILD;
    for (let attempt = 0; attempt < 4 && !stored; attempt++) {
      try {
        const r = await fetchT(new Request('./index.html?accfresh=' + Date.now() + attempt, { cache: 'no-store' }), 8000);
        if (r && r.ok) stored = await storeIndexIfNewer(cache, r);
      } catch (err) {}
      if (!stored) await new Promise((res) => setTimeout(res, 700));
    }
    try {
      const r = await fetchT(new Request('./manifest.json?accfresh=' + Date.now(), { cache: 'no-store' }), 8000);
      if (r && r.ok) await storeManifestIfNewer(cache, r);
    } catch (err) {}
    const idx = await cache.match('./index.html');
    if (idx) { try { await cache.put(new Request('./'), idx.clone()); } catch (err) {} }
    if (!stored) throw new Error('acc: shell index older than BUILD, abort install');
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    /* v312: ما نمسحش الشيل القديم غير لما الجديد يكون كامل فعلًا،
       وإلا البرنامج يفتح ناقص كورسات/كود أوفلاين */
    let complete = false;
    try {
      const c = await caches.open(SHELL);
      const core = ['./index.html', './js/voice.js', './js/moviecourse.js', './js/shadow.js', './data/audio-manifest.json'];
      complete = true;
      for (const u of core) {
        if (!(await c.match(u, { ignoreSearch: true }))) { complete = false; break; }
      }
    } catch (err) {}
    if (complete) {
      const keys = await caches.keys();
      await Promise.all(keys
        .filter((k) => k !== SHELL && k !== AUDIO && k !== LEGACY_AUDIO && k !== BOOKS)
        .map((k) => caches.delete(k)));
    }
    await self.clients.claim();
    /* ١ يناير (طلب المستر): التحميل الجماعي للصوت اتقفل — الطالب بينزّل المقطع
       لما يدوس عليه بس، والـ fetch handler بيكاشه من أول مرة. fillAudio موجودة
       بس مش بتشتغل غير لو حد ظبّط self.__accAllowBulkAudio — ومفيش حاجة بتظبّطه. */
  })());
});

/* ٢٩ ديسمبر (طلبه: كل صوت محفوظ على الجهاز وبيلعب فورًا من غير نت):
   بعد ما الشيل يخلص، بننزّل كل ملفات الصوت (٤٨٠١ ملف، ~٢٠٧ ميجا) في كاش الصوت
   في الخلفية، ٣ ملفات في المرة، وما بننزّلش اللي موجود، وما بنكسرش حاجة لو النت قطع —
   بيكمّل من حيث وقف في الفتحة اللي بعدها. */
const AUDIO_LIST = './data/audio-files.json';
let _audioFill = null;
async function fillAudio() {
  if (!self.__accAllowBulkAudio) return;   /* ١ يناير: مقفول — التحميل الجماعي مش شغال */
  if (_audioFill) return _audioFill;
  _audioFill = (async () => {
    let list = null;
    try {
      const cache = await caches.open(SHELL);
      let r = await cache.match(AUDIO_LIST, { ignoreSearch: true });
      if (!r) {
        r = await fetchT(new Request(AUDIO_LIST, { cache: 'reload' }), 8000);
        if (r && r.ok) { try { await cache.put(new Request(AUDIO_LIST), r.clone()); } catch (e) {} }
      }
      if (r && r.ok) list = (await r.json()).files || null;
    } catch (err) {}
    if (!list || !list.length) return;
    /* مقاطع القصص البعيدة (سوبابيز) كمان بتتحفظ */
    try {
      const mr = await (await caches.open(SHELL)).match('./data/audio-manifest.json', { ignoreSearch: true });
      if (mr) {
        const mj = await mr.json();
        (mj.storyWordClips || []).forEach((u) => { if (u) list.push(u); });
      }
    } catch (err) {}
    const cache = await caches.open(AUDIO);
    await pool(list, 3, async (u) => {
      const req = new Request(u, { mode: 'cors' });
      const have = await cache.match(new Request(u), { ignoreSearch: true });
      if (have) return;
      const res = await fetchT(req, 12000);
      if (res && res.ok && res.status === 200) {
        try { await cache.put(new Request(u), res.clone()); } catch (e) {}
      }
    });
  })().finally(() => { _audioFill = null; });
  return _audioFill;
}
self.__accFillAudio = fillAudio;

/* الصفحة بتقول للسيرفس وركر يخزّن ملفات زيادة (زي صفحات الكتب) */
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'version') {
    try { if (e.ports && e.ports[0]) e.ports[0].postMessage({ shell: SHELL }); } catch (err) {}
    return;
  }
  if (d.type === 'fill-shell') {
    e.waitUntil((async () => {
      await fillShell();
      /* ١ يناير: fillAudio() اتشالت من هنا — كانت بتنزّل كل ملفات الصوت (٧٢٦١ ملف) */
      if (self.__accAllowBulkAudio) { try { fillAudio(); } catch (err) {} }
      /* بعد اكتمال الشيل الجديد نمسح الشيلات القديمة (الصوت والكتب ما يتلمسوش) */
      const c = await caches.open(SHELL);
      const core = ['./index.html', './js/voice.js', './js/moviecourse.js', './js/shadow.js', './data/audio-manifest.json'];
      let complete = true;
      for (const u of core) { if (!(await c.match(u, { ignoreSearch: true }))) { complete = false; break; } }
      if (complete) {
        const keys = await caches.keys();
        await Promise.all(keys.filter((k) => k.indexOf('acc-shell-') === 0 && k !== SHELL).map((k) => caches.delete(k)));
      }
    })().catch(() => {}));
    return;
  }
  if (d.type === 'refresh-shell') {
    e.waitUntil((async () => {
      const c = await caches.open(SHELL);
      await Promise.all(['./index.html', './manifest.json', './fonts.css'].map(async (u) => {
        try {
          const r = await fetchT(new Request(u + '?accfresh=' + Date.now(), { cache: 'no-store' }), 6000);
          if (!r || !r.ok) return;
          if (u === './index.html') await storeIndexIfNewer(c, r);
          else if (u === './manifest.json') await storeManifestIfNewer(c, r);
          else await c.put(new Request(u), r.clone());
        } catch (err) {}
      }));
    })().catch(() => {}));
    return;
  }
  if (d.type === 'cache-urls' && Array.isArray(d.urls)) {
    e.waitUntil((async () => {
      const cache = await caches.open(BOOKS);
      await pool(d.urls.slice(0, 400), 2, async (u) => {
        if (await cache.match(u, { ignoreSearch: true })) return;
        const response = await fetchT(new Request(u, { cache: 'reload' }), 6000);
        if (response && response.ok) await cache.put(new Request(u), response.clone());
      });
    })().catch(() => {}));
  }
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }

  /* ٢٦ ديسمبر (المستر شاف نسخة مخلوطة على تليفونه): الصفحة والكود بقوا
     «الشبكة الأول» — أي ريفريش عادي بيجيب أحدث نسخة، والكاش بيبقى للطوارئ بس
     (أوفلاين أو نت بطيء). ده اللي بيمنع نص-نسخة قديمة ونص-نسخة جديدة. */
  const _sameOrigin = url.origin === self.location.origin;
  const _isNav = req.mode === 'navigate' || (_sameOrigin && (/^\/$/.test(url.pathname) || /\/index\.html$/.test(url.pathname)));
  const _isCode = _sameOrigin && /\.(?:js|css|json)$/i.test(url.pathname) && url.pathname.indexOf('/data/') !== 0;
  /* v413 (طلبه: مفيش تحميل مرتين ومفيش دقيقة انتظار):
     ١) الصفحة بتتفتح من الشبكة على طول، بطلب شرطي عادي (من غير cache:'reload')
        — سيرفر فيرسل 304 لو مفيش جديد، فالفتحة بتبقى سريعة والنسخة محدثة دايماً.
     ٢) ملفات المحتوى بقت بشورت نسخة (?v=رقم البناء)، فأي ملف في الكاش بيخص بناء
        معيّن — فالكاش الأول بقى آمن وسريع، وما فيش تنزيل كامل مع كل فتحة.
        الملفات اللي من غير شورت (قليلة) بتفضل الشبكة الأول زي ما كانت. */
  const _versioned = /[?&]v=/.test(url.search);
  if (_isNav) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const key = './index.html';
      /* v413: نفس البناء اللي متخزّن؟ الفتحة بتتم من الكاش فورًا — والشبكة بتتسأل
         عن ملف صغير (manifest.json) أقل من كيلو، فمفيش تنزيل صفحة مع كل فتحة.
         لو رقم البناء على السيرفر مختلف، بننزّل الصفحة الجديدة زي الأول. */
      try {
        const cachedDoc = await c.match(key);
        if (cachedDoc) {
          const txt = await cachedDoc.clone().text();
          const mb = /name="acc-build"\s+content="(\d+)"/.exec(txt);
          if (mb && mb[1]) {
            let vj = null;
            try {
              const vr = await fetchT(new Request('manifest.json?ts=' + Date.now(), { cache: 'no-store' }), 4000);
              if (vr && vr.ok) vj = await vr.json();
            } catch (err) {}
            /* v414: أونلاين وفحص النسخة ما ردّش؟ ما نرجعش للصفحة القديمة —
               نكمّل لتحت ونجيب الصفحة من الشبكة. الكاش القديم للأوفلاين بس. */
            if ((!vj || !vj.version) && self.navigator && self.navigator.onLine === false) return cachedDoc;
            /* v415: مانيفست أقدم من الصفحة اللي عندنا = حافة قديمة، ما ننزلش لورا */
            if (parseInt(mb[1], 10) >= BUILD && vj && vj.version && parseInt(vj.version, 10) <= parseInt(mb[1], 10)) return cachedDoc;
          }
        }
      } catch (err) {}
      /* v416: الصفحة بتتطلب برابط كاسر للكاش وno-store، وبتتفحص قبل العرض:
         لو السيرفر/الحافة رجّعوا نسخة أقدم من BUILD نعيد المحاولة، ولو فضلت أقدم
         نعرض صفحة إعادة محاولة بدل النسخة القديمة (أونلاين بس). */
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const sep = req.url.indexOf('?') >= 0 ? '&' : '?';
          const fresh = await fetchT(new Request(req.url + sep + 'accfresh=' + Date.now() + attempt, { cache: 'no-store', credentials: 'same-origin' }), 8000);
          if (fresh && fresh.ok) {
            const fb = buildOfText(await fresh.clone().text());
            if (fb >= BUILD) {
              if (fresh.type === 'basic') await storeIndexIfNewer(c, fresh);
              return fresh;
            }
            const keep = await c.match(key);
            if (keep && (await cachedBuild(c)) >= BUILD) return keep;
            if (attempt === 1 && self.navigator && self.navigator.onLine !== false) {
              /* v419: ممنوع عرض صفحة أقدم أونلاين نهائيًا — قبل كده بعد 5 محاولات
                 كنا بنرجّع الصفحة القديمة نفسها. دلوقتي بنفضل نعيد المحاولة
                 بمهلة بتكبر، والطالب شايف دائرة تحميل بس لحد ما الجديد يوصل. */
              const tries = parseInt((url.searchParams.get('accr') || '0'), 10) || 0;
              /* v625: بعد 3 محاولات نعرض أحدث صفحة عندنا بدل دائرة لا تنتهي */
              if (tries >= 3) { const kh = await c.match(key); if (kh) return kh; }
              const wait = Math.min(1500 + tries * 1000, 8000);
              return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#FBF5E9;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0"><div style="width:44px;height:44px;border-radius:50%;border:4px solid #EADFCF;border-top-color:#E1654B;animation:s .8s linear infinite"></div><style>@keyframes s{to{transform:rotate(360deg)}}</style><script>setTimeout(function(){location.replace(location.pathname+"?accr=' + (tries + 1) + '&accfresh="+Date.now())},' + wait + ')</' + 'script>',
                { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
            }
          }
        } catch (err) { break; }
      }
      /* v419: الرجوع للكاش أونلاين بس لو الصفحة المخزنة >= BUILD؛
         الأقدم منها بتتعرض أوفلاين بس (أحسن من شاشة فاضية في الحصة). */
      const hit = (await c.match(key)) || (await c.match('./')) || (await c.match(req, { ignoreSearch: true }));
      const _tries = parseInt((url.searchParams.get('accr') || '0'), 10) || 0;
      if (hit && ((await cachedBuild(c)) >= BUILD || (self.navigator && self.navigator.onLine === false) || _tries >= 3)) return hit;
      if (self.navigator && self.navigator.onLine !== false) {
        const tries = parseInt((url.searchParams.get('accr') || '0'), 10) || 0;
        const wait = Math.min(1500 + tries * 1000, 8000);
        return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#FBF5E9;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0"><div style="width:44px;height:44px;border-radius:50%;border:4px solid #EADFCF;border-top-color:#E1654B;animation:s .8s linear infinite"></div><style>@keyframes s{to{transform:rotate(360deg)}}</style><script>setTimeout(function(){location.replace(location.pathname+"?accr=' + (tries + 1) + '&accfresh="+Date.now())},' + wait + ')</' + 'script>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
      }
      if (hit) return hit;
      return fetch(req);
    })());
    return;
  }
  if (_versioned && _sameOrigin && /\.(?:js|css|json)$/i.test(url.pathname) && url.pathname.indexOf('/audio-manifest.json') < 0) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const key = new Request(url.origin + url.pathname + url.search);
      const hit = await c.match(key);
      if (hit) return hit;
      try {
        const fresh = await fetchT(new Request(req, { cache: 'reload' }), 10000);
        if (fresh && fresh.ok) {
          if (fresh.type === 'basic') { try { await c.put(key, fresh.clone()); } catch (err) {} }
          return fresh;
        }
      } catch (err) {}
      if (self.navigator && self.navigator.onLine === false) {
        const alt = await c.match(new Request(url.origin + url.pathname), { ignoreSearch: true });
        if (alt) return alt;
      }
      return fetch(req);
    })());
    return;
  }
  if (_isCode) {
    e.respondWith((async () => {
      try {
        const fresh = await fetchT(new Request(req, { cache: 'reload' }), 2500);
        if (fresh && fresh.ok) {
          if (fresh.type === 'basic') {
            const c = await caches.open(SHELL);
            try { await c.put(new Request(url.origin + url.pathname), fresh.clone()); } catch (err) {}
          }
          return fresh;
        }
      } catch (err) {}
      const c = await caches.open(SHELL);
      const hit = (await c.match(req, { ignoreSearch: true }))
        || (await c.match(new Request(url.origin + url.pathname), { ignoreSearch: true }))
        || (await matchAnyShell(new Request(url.origin + url.pathname)));
      if (hit) {
        try { await c.put(new Request(url.origin + url.pathname), hit.clone()); } catch (err) {}
        return hit;
      }
      return fetch(req);
    })());
    return;
  }

  /* ٢٥ ديسمبر (طلب المستر): مقاطع الصوت نفسها بتتحمّل من مخزن سوبابيز (أوريجين تاني)،
     وكانت بتعدّي من غير أي كاش — فبمجرد ما النت يقطع كل الأصوات تختفي.
     دلوقتي بنكاشها في كاش دائم (accent-audio-v2) بنفس أسلوب الملفات المحلية. */
  const isAudio = url.pathname.indexOf('/accent-audio/') >= 0
    || (url.origin === self.location.origin && url.pathname.indexOf('/audio/') >= 0);
  if (isAudio) {
    e.respondWith((async () => {
      const key = new Request(url.origin + url.pathname);
      for (const name of [AUDIO, LEGACY_AUDIO, SHELL]) {
        const cache = await caches.open(name);
        const hit = await cache.match(key, { ignoreSearch: true });
        if (hit) return hit;
      }
      /* ٢٦ ديسمبر: أوفلاين حقيقي — مفيش لازمة نستنى الشبكة ٦ ثواني على كل ملف
         مش موجود في الكاش؛ بنفشل فورًا ونسيب الصفحة تجرّب اللي بعده. */
      if (self.navigator && self.navigator.onLine === false) {
        return new Response('', { status: 504, statusText: 'offline' });
      }
      const response = await fetchT(req, 6000);
      /* ممنوع نحفظ 404 أو أي رد مش ناجح — كان بيقفل الكلمة للأبد.
         وطلبات Range ما بتتحفظش؛ التحميل الخلفي بيحفظ الملف الكامل. */
      if (response && response.ok && response.status === 200 && !req.headers.get('range')) {
        try {
          const cache = await caches.open(AUDIO);
          await cache.put(key, response.clone());
        } catch (err) {}
      }
      return response;
    })());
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
  /* v279: مانيفست الصوت من الكاش فورًا والتحديث وراه — انتظار الشبكة هنا
     كان بيأخر أول لمسة صوت ثانية-ثانيتين */
  if (url.pathname.slice(-21) === '/audio-manifest.json') {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const key = new Request(url.origin + url.pathname);
      const hit = await c.match(key, { ignoreSearch: true });
      const net = fetch(req).then((r) => {
        if (r && r.ok) { try { c.put(key, r.clone()); } catch (err) {} }
        return r;
      }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      const r = await net;
      return r || Response.error();
    })());
    return;
  }

  const dyn = /\.(?:js|css|json)$/i.test(url.pathname) || url.pathname.indexOf('/data/') >= 0;
  if (dyn) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      const key = new Request(url.origin + url.pathname);
      const hit = await c.match(key, { ignoreSearch: true });
      const net = fetch(req).then((r) => {
        if (r && r.ok) { try { c.put(key, r.clone()); } catch (err) {} }
        return r;
      }).catch(() => null);
      if (hit) {
        /* v312: شبكة معلّقة ما تأخرش طبقة الصوت — الكاش بعد 1.2 ثانية والتحديث وراه */
        const raced = await Promise.race([
          net,
          new Promise((res) => setTimeout(() => res(null), 1200))
        ]);
        if (raced) return raced;
        e.waitUntil(net);
        return hit;
      }
      const r = await Promise.race([
        net,
        new Promise((res) => setTimeout(() => res(null), 8000))
      ]);
      return r || Response.error();
    })());
    return;
  }

  e.respondWith((async () => {
    const key = new Request(url.origin + url.pathname);
    for (const name of [SHELL, BOOKS]) {
      const cache = await caches.open(name);
      const hit = await cache.match(key, { ignoreSearch: true });
      if (hit) return hit;
    }
    /* v415: أيقونات/خطوط/صور من الشيل القديم فورًا بدل انتظار الشبكة */
    const oldHit = await matchAnyShell(key);
    if (oldHit) {
      try {
        const cache = await caches.open(SHELL);
        await cache.put(key, oldHit.clone());
      } catch (err) {}
      return oldHit;
    }
    const response = await fetch(req);
    if (response && response.ok) {
      try {
        const cache = await caches.open(url.pathname.indexOf('/books/') >= 0 || url.pathname.indexOf('/shorts/') >= 0 ? BOOKS : SHELL);
        await cache.put(key, response.clone());
      } catch (err) {}
    }
    return response;
  })());
});

