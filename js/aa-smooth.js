/* aa-smooth.js — طبقة إصلاح سلاسة American Accent (تجهيز محلي، مش نشر)
   بيعالج: تحميل/تشغيل تلقائي في الرئيسية والريلز، صوتين مع بعض،
   اللي بعده صوته شغال ومش ظاهر، سبتايتل متأخر، وسوايب بيحارب الصباع.
   التركيب على آخر نسخة: سطر CSS + سطر JS في آخر index.html، زي pink-home. */
(function () {
  'use strict';
  if (window.AASmooth) return;

  /* ---------- 1) مشغّل واحد بس في الموقع كله ---------- */
  var current = null; // {el, stop}
  function stopEl(el) {
    try {
      if (el.tagName === 'VIDEO' || el.tagName === 'AUDIO') { el.pause(); }
      else if (el.tagName === 'IFRAME') {
        // يوتيوب
        el.contentWindow && el.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
        // فيسبوك/غيره: شيل الـsrc يوقف الصوت نهائيًا، والبوستر يرجع مكانه
        if (!/youtube|youtu\.be/.test(el.src || '')) {
          el.dataset.aaSrc = el.src; el.removeAttribute('src');
        }
      }
    } catch (e) {}
  }
  function claim(el) {
    if (current && current.el !== el) stopEl(current.el);
    current = { el: el };
    window.__aaNowPlaying = el;
  }
  // أي صوت/فيديو يشتغل يوقف الباقي فورًا — مفيش صوتين مع بعض
  document.addEventListener('play', function (ev) {
    var el = ev.target;
    if (!el || (el.tagName !== 'VIDEO' && el.tagName !== 'AUDIO')) return;
    document.querySelectorAll('video,audio').forEach(function (o) {
      if (o !== el && !o.paused) o.pause();
    });
    claim(el);
  }, true);

  /* ---------- 2) بوستر بس: مفيش تحميل ولا تشغيل قبل ضغطة الطالب ---------- */
  var preconnected = false;
  function preconnect() {
    if (preconnected) return; preconnected = true;
    ['https://www.youtube-nocookie.com', 'https://i.ytimg.com'].forEach(function (h) {
      var l = document.createElement('link');
      l.rel = 'preconnect'; l.href = h; document.head.appendChild(l);
    });
  }
  function ytId(url) {
    var m = String(url || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
    return m ? m[1] : null;
  }
  // حوّل أي iframe فيديو جاهز لبوستر: الـsrc يتشال لحد الضغط
  function posterize(root) {
    (root || document).querySelectorAll('iframe[src]').forEach(function (f) {
      if (f.dataset.aaUserPlayed) return;
      if (f.closest('.accr-item,.accr-ov-vbox,.accw-slide,.accw-stage,#mcPlayer,.vid-stage,#vidStage,#accShFrame')) return;
      var src = f.getAttribute('src') || '';
      if (!/youtube|youtu\.be|facebook|instagram|vimeo/.test(src)) return;
      var id = ytId(src);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'aa-poster' + (f.dataset.aaVertical ? ' aa-vertical' : '');
      btn.setAttribute('aria-label', 'تشغيل الفيديو');
      if (id) btn.innerHTML = '<img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg"><span class="aa-play">▶</span>';
      else btn.innerHTML = '<span class="aa-play">▶</span>';
      btn.dataset.aaSrc = src;
      btn.addEventListener('pointerdown', preconnect, { passive: true });
      btn.addEventListener('click', function () { playPoster(btn); });
      f.replaceWith(btn);
    });
  }
  function playPoster(btn) {
    preconnect();
    var src = btn.dataset.aaSrc || '';
    // التشغيل التلقائي مسموح هنا بس: بعد ضغطة الطالب نفسه
    if (/youtube|youtu\.be/.test(src)) {
      var id = ytId(src);
      src = 'https://www.youtube-nocookie.com/embed/' + id +
        '?autoplay=1&rel=0&playsinline=1&enablejsapi=1';
    } else if (src.indexOf('autoplay') === -1) {
      src += (src.indexOf('?') === -1 ? '?' : '&') + 'autoplay=true';
    }
    var f = document.createElement('iframe');
    f.src = src; f.dataset.aaUserPlayed = '1';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.style.cssText = 'width:100%;height:100%;border:0;display:block;background:#000;aspect-ratio:' +
      (btn.classList.contains('aa-vertical') ? '9/16' : '16/9');
    btn.replaceWith(f);
    claim(f); // يوقف أي صوت تاني شغال
    return f;
  }

  /* ---------- 3) السوايب ما يتحاربش: علامة أثناء لمس الشريط ----------
     في shadow.js سطر واحد في accCenterChip:
       if (window.__aaUserScrolling) return;
     كده التوسيط ما يزقش الشريط عكس صباع الطالب. */
  function guardRails(root) {
    (root || document).querySelectorAll('.lessons-nav,.units-nav,.aa-rail,[data-aa-rail]')
      .forEach(function (rail) {
        if (rail.dataset.aaGuarded) return; rail.dataset.aaGuarded = '1';
        var t = null, cap = null;
        /* v629 (بنده ٥): الحماية بتقعد طول الإيماءة وطول القصور اللي بعدها.
           قبل كده كانت بتفك بعد ٤٥٠ مللي ثابتة، والسحبة السريعة بتكمل بعدها،
           فالتوسيط كان بيزق الشريط في نص القصور. دلوقتي بتفك بعد ٢٠٠ مللي
           من آخر حركة تمرير، ومعاها سقف أمان عشان ما تعلقش أبدًا. */
        function release() {
          clearTimeout(t); clearTimeout(cap); t = cap = null;
          window.__aaUserScrolling = false; rail.classList.remove('aa-user-scrolling');
        }
        function settle(grace) {
          if (!window.__aaUserScrolling) return;
          clearTimeout(t); t = setTimeout(release, grace || 200);
        }
        function hold() {
          window.__aaUserScrolling = true; rail.classList.add('aa-user-scrolling');
          clearTimeout(t); clearTimeout(cap); cap = setTimeout(release, 3000);
        }
        /* المستمع بيتغلف في دالة: تمرير settle نفسه كان بياخد الحدث كـ"سماحية" */
        rail.addEventListener('scroll', function () { settle(); }, { passive: true });
        rail.addEventListener('touchstart', function () { hold(); }, { passive: true });
        rail.addEventListener('touchmove', function () { settle(); }, { passive: true });
        /* بعد رفع الصباع: ٣٥٠ مللي سماحية، وأي حركة تمرير فيهم (قصور) بتمدها */
        rail.addEventListener('touchend', function () { settle(350); }, { passive: true });
        rail.addEventListener('touchcancel', function () { settle(350); }, { passive: true });
        rail.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'mouse' || e.pointerType === 'pen') hold();
        }, { passive: true });
        rail.addEventListener('pointerup', function () { settle(); }, { passive: true });
      });
  }

  /* ---------- 4) لما الفيديو يخلص: اللي بعده يظهر ويشتغل، والصورة تنتقل له ---------- */
  function goNext(nextEl, opts) {
    opts = opts || {};
    if (!nextEl) return;
    // الصورة تنتقل للي شغال: توسيط الشريحة + تمرير للمشغّل
    nextEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    var delay = opts.countdown == null ? 3000 : opts.countdown;
    var host = opts.host || nextEl;
    var bar = document.createElement('div');
    bar.className = 'aa-next-count';
    bar.innerHTML = '<span>اللي بعده: ' + (opts.title || '') + '</span>' +
      '<button type="button">إلغاء</button>';
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.appendChild(bar);
    var timer = setTimeout(function () {
      bar.remove();
      var poster = nextEl.matches('.aa-poster') ? nextEl : nextEl.querySelector('.aa-poster');
      if (poster) playPoster(poster);
      else if (nextEl.tagName === 'VIDEO') { nextEl.play(); }
      else nextEl.click();
    }, delay);
    bar.querySelector('button').addEventListener('click', function () {
      clearTimeout(timer); bar.remove();
    });
    return bar;
  }
  // فيديوهات HTML5: انتهاء = انتقال للي بعده في نفس الشريط/القائمة
  document.addEventListener('ended', function (ev) {
    var el = ev.target;
    if (!el || el.tagName !== 'VIDEO' || el.dataset.aaNoNext) return;
    var item = el.closest('[data-aa-item]') || el;
    var next = item.nextElementSibling;
    if (next) goNext(next, { host: item, title: next.dataset.aaTitle || '' });
  }, true);

  /* ---------- 5) سبتايتل سلس: rAF + تحديث عند تغيير السطر بس ---------- */
  function subtitleSync(video, box, cues) {
    // cues: [{t: seconds, text}] مرتبة. مفيش setInterval ولا إعادة بناء HTML.
    var idx = -1, raf = 0;
    function find(t) {
      var lo = 0, hi = cues.length - 1, ans = -1;
      while (lo <= hi) {
        var mid = (lo + hi) >> 1;
        if (cues[mid].t <= t) { ans = mid; lo = mid + 1; } else hi = mid - 1;
      }
      return ans;
    }
    function tick() {
      var i = find(video.currentTime || 0);
      if (i !== idx) {
        idx = i;
        box.textContent = i >= 0 ? cues[i].text : '';
        box.style.opacity = i >= 0 ? '1' : '0';
      }
      if (!video.paused && !video.ended) raf = requestAnimationFrame(tick);
    }
    video.addEventListener('play', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); });
    video.addEventListener('seeked', tick);
    return { stop: function () { cancelAnimationFrame(raf); } };
  }

  function init(root) { posterize(root); guardRails(root); }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
  // محتوى بيتحمل متأخر (مستويات/ريلز): راقب وحوّله لبوستر قبل ما يشتغل
  var __aaPending=false;
  new MutationObserver(function (ms) {
    if(__aaPending) return;
    for(var i=0;i<ms.length;i++){ var ns=ms[i].addedNodes;
      for(var j=0;j<ns.length;j++){ var n=ns[j];
        if(n.nodeType===1 && (n.tagName==='IFRAME' || (n.querySelector && n.querySelector('iframe,.lessons-nav,.units-nav')))){
          __aaPending=true;
          requestAnimationFrame(function(){ __aaPending=false; init(document); });
          return;
        } } }
  }).observe(document.documentElement, { childList: true, subtree: true });

  window.AASmooth = {
    claim: claim, posterize: posterize, playPoster: playPoster,
    goNext: goNext, subtitleSync: subtitleSync, init: init
  };
})();
