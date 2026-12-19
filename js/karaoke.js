/* ================= KARAOKE: شريط ظل بيتحرك مع الصوت كلمة بكلمة =================
   التوقيت بييجي من خريطة حقيقية (كلمة، بداية ms، نهاية ms) اتقاست من مقاطع الكلمات
   نفسها، مش تقدير. لو مفيش خريطة، الكود بيسكت ومش بيحرك حاجة. */
(function(){
  var MAP = window.KARAOKE_MAP = window.KARAOKE_MAP || {"dembo the elephant woke up one morning and took a tour in the forest looking for friends he ran into a monkey and asked him can we be friends monkey you're too big and you can't swing on trees like me so i can't be your friend said the monkey then he left": {"audio": "audio/karaoke/dumbo_para1.mp3", "words": [{"w": "Dembo", "s": 0, "e": 518}, {"w": "the", "s": 558, "e": 927}, {"w": "elephant", "s": 967, "e": 1763}, {"w": "woke", "s": 1803, "e": 2466}, {"w": "up", "s": 2506, "e": 2896}, {"w": "one", "s": 2936, "e": 3477}, {"w": "morning", "s": 3517, "e": 4309}, {"w": "and", "s": 4349, "e": 4959}, {"w": "took", "s": 4999, "e": 5658}, {"w": "a", "s": 5698, "e": 5789}, {"w": "tour", "s": 5829, "e": 6547}, {"w": "in", "s": 6587, "e": 7100}, {"w": "the", "s": 7140, "e": 7439}, {"w": "forest", "s": 7479, "e": 8418}, {"w": "looking", "s": 8458, "e": 9238}, {"w": "for", "s": 9278, "e": 9832}, {"w": "friends", "s": 9872, "e": 10613}, {"w": "He", "s": 10653, "e": 11240}, {"w": "ran", "s": 11280, "e": 12252}, {"w": "into", "s": 12292, "e": 13049}, {"w": "a", "s": 13089, "e": 13565}, {"w": "monkey", "s": 13605, "e": 14359}, {"w": "and", "s": 14399, "e": 15018}, {"w": "asked", "s": 15058, "e": 15689}, {"w": "him", "s": 15729, "e": 16334}, {"w": "Can", "s": 16374, "e": 17157}, {"w": "we", "s": 17197, "e": 17585}, {"w": "be", "s": 17625, "e": 17980}, {"w": "friends", "s": 18020, "e": 18600}, {"w": "monkey", "s": 18640, "e": 19286}, {"w": "You're", "s": 19326, "e": 19781}, {"w": "too", "s": 19821, "e": 20636}, {"w": "big", "s": 20676, "e": 21347}, {"w": "and", "s": 21387, "e": 21957}, {"w": "you", "s": 21997, "e": 22590}, {"w": "can't", "s": 22630, "e": 23392}, {"w": "swing", "s": 23432, "e": 24464}, {"w": "on", "s": 24504, "e": 24991}, {"w": "trees", "s": 25031, "e": 26024}, {"w": "like", "s": 26064, "e": 26490}, {"w": "me", "s": 26530, "e": 26857}, {"w": "so", "s": 26897, "e": 27569}, {"w": "I", "s": 27609, "e": 28040}, {"w": "can't", "s": 28080, "e": 28691}, {"w": "be", "s": 28731, "e": 29483}, {"w": "your", "s": 29523, "e": 30205}, {"w": "friend", "s": 30245, "e": 30928}, {"w": "said", "s": 30968, "e": 31567}, {"w": "the", "s": 31607, "e": 31977}, {"w": "monkey", "s": 32017, "e": 32715}, {"w": "then", "s": 32755, "e": 33308}, {"w": "he", "s": 33348, "e": 33785}, {"w": "left", "s": 33825, "e": 34503}]}, "if you're free after class we could grab a bite somewhere near the station": {"audio": "audio/karaoke/lesson_sentence.mp3", "words": [{"w": "If", "s": 0, "e": 475}, {"w": "you're", "s": 515, "e": 802}, {"w": "free", "s": 842, "e": 1268}, {"w": "after", "s": 1308, "e": 1837}, {"w": "class", "s": 1877, "e": 2628}, {"w": "we", "s": 2668, "e": 3388}, {"w": "could", "s": 3428, "e": 3971}, {"w": "grab", "s": 4011, "e": 4689}, {"w": "a", "s": 4729, "e": 5043}, {"w": "bite", "s": 5083, "e": 5645}, {"w": "somewhere", "s": 5685, "e": 6368}, {"w": "near", "s": 6408, "e": 6868}, {"w": "the", "s": 6908, "e": 7408}, {"w": "station", "s": 7448, "e": 8263}]}};
  function norm(s){
    s = String(s == null ? '' : s).toLowerCase();
    try{ s = s.normalize('NFD').replace(/[\u0300-\u036f]/g,''); }catch(e){}
    s = s.replace(/[\u2019\u2018`\u00b4]/g,"'").replace(/[\u201c\u201d]/g,'"');
    s = s.replace(/[^a-z0-9' ]+/g,' ');
    return s.replace(/\s+/g,' ').trim();
  }
  function keyOf(t){ return norm(t); }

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


  window.karaokeMountInto = function(el, text){
    var map = window.karaokeFor(text);
    if(!el || !map) return false;
    var wrap = document.createElement('div');
    wrap.className = 'karaoke-scroll';
    var line = document.createElement('div');
    line.className = 'k-text';
    wrap.appendChild(line);
    var au = document.createElement('audio');
    au.preload = 'metadata'; au.src = map.audio; au.setAttribute('playsinline','');
    wrap.appendChild(au);
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'k-play'; btn.textContent = '\u25B6 اسمع مع الكلمات';
    btn.onclick = function(ev){
      if(ev) ev.stopPropagation();
      if(au.paused){ au.currentTime = 0; au.play(); btn.textContent = '\u23F8 وقف'; }
      else { au.pause(); btn.textContent = '\u25B6 اسمع مع الكلمات'; }
    };
    au.addEventListener('ended', function(){ btn.textContent = '\u25B6 اسمع مع الكلمات'; });
    el.innerHTML = '';
    el.appendChild(wrap);
    el.appendChild(btn);
    karaokeAttach(line, text, au, map);
    return true;
  };


  var scanTimer = null;
  function scan(){
    if(!window.karaokeFor || !window.karaokeMountInto) return;
    var cards = document.querySelectorAll('.word-card');
    for(var i=0;i<cards.length;i++){
      var card = cards[i];
      if(card.dataset && card.dataset.kDone) continue;
      var el = card.querySelector('.word-en');
      var ex = card.querySelector('.example-block .example-en') || card.querySelector('.example-block .example-lines');
      if(el && !el.querySelector('.k-band') && window.karaokeFor(el.textContent)){
        if(window.karaokeMountInto(el, el.textContent) && card.dataset) card.dataset.kDone = '1';
      } else if(ex && !ex.querySelector('.k-band') && window.karaokeFor(ex.textContent)){
        if(window.karaokeMountInto(ex, ex.textContent) && card.dataset) card.dataset.kDone = '1';
      }
    }
  }
  function scanSoon(){ if(scanTimer) return; scanTimer = setTimeout(function(){ scanTimer = null; try{ scan(); }catch(e){} }, 250); }
  try{
    new MutationObserver(scanSoon).observe(document.documentElement, {childList:true, subtree:true});
    document.addEventListener('DOMContentLoaded', function(){ setTimeout(scan, 600); });
    setTimeout(scan, 1500);
  }catch(e){}

  window.karaokeAttach = attach;
  window.karaokeFor = function(text){ var m = window.KARAOKE_MAP || MAP; return m[keyOf(text)] || null; };
})();
