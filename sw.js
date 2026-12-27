/* v420 — مفتاح تحرير (kill switch) لمرة واحدة.
   المشكلة: أجهزة عالقة على v413، السيرفس وركر القديم بيعرض الصفحة المخزنة
   وكل إصلاحات الكاش (v414-v419) ما وصلتلهاش، لأنها عايشة في كود جديد
   الجهاز ما بيوصلهوش، وClear-Site-Data ما اشتغلش على جهاز المستخدم.
   الحل الجذري المختلف: sw.js نفسه بقى مفتاح تحرير صغير. أول ما المتصفح
   يفحص تحديث sw.js (قناة يثق فيها الكود القديم) يثبّت المفتاح، فيتحقق
   إن السيرفر بيبعت صفحة >= 420 فعلًا، وبعدين يمسح شيلات البرنامج بس
   (الأصوات والكتب ما يتلمسوش)، يلغي تسجيل نفسه، ويعيد تحميل الصفحة
   من غير أي سيرفس وركر متحكم — فتيجي الصفحة الجديدة من الشبكة على طول،
   وهي بتسجّل السيرفس وركر الحقيقي باسم جديد sw2.js من الصفر.
   لو أوفلاين أو السيرفر لسه قديم: ما يمسحش حاجة، ويخدم من الشيل القديم
   كطوارئ لحد ما النت يرجع. */
const TARGET = 423;
self.addEventListener('install', (e) => { e.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    await self.clients.claim();
    let ok = false;
    try {
      const r = await fetch('./manifest.json?accfresh=' + Date.now(), { cache: 'no-store' });
      if (r && r.ok) {
        const j = await r.json().catch(() => null);
        ok = !!(j && parseInt(j.version, 10) >= TARGET);
      }
    } catch (err) {}
    if (!ok) return; /* أوفلاين/سيرفر قديم: سيب كل حاجة زي ما هي */
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.indexOf('acc-shell-') === 0).map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    for (const c of clients) { try { c.navigate(c.url); } catch (err) {} }
  })());
});
self.addEventListener('fetch', (e) => {
  /* شبكة الأول دايمًا؛ الشيل القديم طوارئ أوفلاين بس لحد ما التحرير يكمل */
  e.respondWith((async () => {
    try { return await fetch(e.request); } catch (err) {
      const hit = await caches.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      const idx = await caches.match('./index.html', { ignoreSearch: true });
      if (idx && e.request.mode === 'navigate') return idx;
      throw err;
    }
  })());
});
