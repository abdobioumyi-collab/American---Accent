/* ================= KARAOKE: شريط ظل بيتحرك مع الصوت كلمة بكلمة =================
   التوقيت بييجي من خريطة حقيقية (كلمة، بداية ms، نهاية ms) اتقاست من مقاطع الكلمات
   نفسها، مش تقدير. لو مفيش خريطة، الكود بيسكت ومش بيحرك حاجة. */
(function(){
  var MAP = window.KARAOKE_MAP = window.KARAOKE_MAP || {};
  function norm(s){
    s = String(s == null ? '' : s).toLowerCase();
    try{ s = s.normalize('NFD').replace(/[\u0300-\u036f]/g,''); }catch(e){}
    s = s.replace(/[\u2019\u2018`\u00b4]/g,"'").replace(/[\u201c\u201d]/g,'"');
    s = s.replace(/[^a-z0-9' ]+/g,' ');
    return s.replace(/\s+/g,' ').trim();
  }
  function keyOf(t){ return norm(t).slice(0,80); }

  function buildSpans(host, text){
    host.innerHTML = '';
    var parts = String(text).split(/(\s+)/);
    var spans = [];
    parts.forEach(function(p){
      if(!p) return;
      if(/^\s+$/.test(p)){ host.appendChild(document.createTextNode(p)); return; }
      var sp = document.createElement('span');
      sp.className = 'k-word';
      sp.textContent = p;
      host.appendChild(sp);
      spans.push(sp);
    });
    return spans;
  }

  function attach(host, text, audioEl, map){
    if(!host || !audioEl || !map || !map.words || !map.words.length) return null;
    var spans = buildSpans(host, text);
    if(spans.length !== map.words.length) return null;   /* مش متطابق: منعملش حاجة */
    var band = document.createElement('div');
    band.className = 'k-band';
    host.classList.add('k-host');
    host.appendChild(band);
    var raf = null, lastIdx = -1;

    function rects(){
      var hr = host.getBoundingClientRect();
      return spans.map(function(sp){
        var r = sp.getBoundingClientRect();
        return {l: r.left - hr.left, w: r.width, t: r.top - hr.top, h: r.height};
      });
    }
    var R = null;
    function measure(){ R = rects(); }

    function paint(){
      var t = (audioEl.currentTime || 0) * 1000;
      var ws = map.words, i = 0;
      while(i < ws.length - 1 && t >= ws[i].e) i++;
      if(t < ws[0].s) i = 0;
      if(!R) measure();
      var cur = R[i], nxt = R[Math.min(i + 1, R.length - 1)];
      var span = Math.max(1, ws[i].e - ws[i].s);
      var raw = Math.max(0, Math.min(1, (t - ws[i].s) / span));
      /* الشريط يفضل على الكلمة طول ما هي بتتنطق، ويبدأ يزحف للكلمة اللي بعدها في آخر 35% */
      var p = raw < 0.65 ? 0 : (raw - 0.65) / 0.35;
      p = p * p * (3 - 2 * p);
      var x = cur.l + (nxt.l - cur.l) * p;
      var w = cur.w + (nxt.w - cur.w) * p;
      var y = cur.t + (nxt.t - cur.t) * p;
      band.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      band.style.width = Math.max(8, w).toFixed(1) + 'px';
      band.style.height = cur.h.toFixed(1) + 'px';
      if(i !== lastIdx){
        if(lastIdx > -1 && spans[lastIdx]) spans[lastIdx].classList.remove('k-on');
        spans[i].classList.add('k-on');
        lastIdx = i;
        /* خلي السطر اللي بيتقرأ في النص */
        var box = host.closest('.karaoke-scroll') || host.parentElement;
        if(box){
          var br = box.getBoundingClientRect(), sr = spans[i].getBoundingClientRect();
          if(sr.top < br.top + 8 || sr.bottom > br.bottom - 8){
            box.scrollTo({top: box.scrollTop + (sr.top - br.top) - br.height/2 + sr.height/2, behavior:'smooth'});
          }
        }
      }
      raf = requestAnimationFrame(paint);
    }
    function start(){
      measure();
      /* أول فريم من غير transition: الشريط يستقر على الكلمة الأولى فورًا بدل ما يزحف من بره الشاشة */
      band.style.transition = 'none';
      paintOnce();
      setTimeout(function(){ band.style.transition = ''; }, 60);
      if(raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(paint);
    }
    function paintOnce(){
      var t = (audioEl.currentTime || 0) * 1000;
      var ws = map.words, i = 0;
      while(i < ws.length - 1 && t >= ws[i].e) i++;
      if(!R) measure();
      var cur = R[i];
      band.style.transform = 'translate3d(' + cur.l.toFixed(1) + 'px,' + cur.t.toFixed(1) + 'px,0)';
      band.style.width = Math.max(8, cur.w).toFixed(1) + 'px';
      band.style.height = cur.h.toFixed(1) + 'px';
      if(spans[i]) spans[i].classList.add('k-on');
      lastIdx = i;
    }
    function stop(){ if(raf) cancelAnimationFrame(raf); raf = null; if(lastIdx>-1 && spans[lastIdx]) spans[lastIdx].classList.remove('k-on'); band.style.transform='translate3d(-9999px,0,0)'; }

    audioEl.addEventListener('play', start);
    audioEl.addEventListener('seeked', measure);
    audioEl.addEventListener('ended', stop);
    audioEl.addEventListener('pause', stop);
    window.addEventListener('resize', measure);
    band.style.transform = 'translate3d(-9999px,0,0)';
    return {measure: measure, stop: stop, spans: spans, band: band};
  }

  window.karaokeAttach = attach;
  window.karaokeFor = function(text){ var m = window.KARAOKE_MAP || MAP; return m[keyOf(text)] || null; };
})();
