/* ٢٥ ديسمبر (طلب المستر، من فكرة Waylish): تمرين الجُمل — جملة واحدة في المرة.
   نفس محرّك التقييم ونفس تحويل الصوت لنص اللي الاختبار بيستخدمهم (SqJudge / SqSTT)،
   مفيش مصحّح جديد ومفيش تقييم مخترع. */
(function(){
  'use strict';
  var OV = null, SENTS = [], IDX = 0, RATE = 1, FAV_KEY = 'accSentFavs', REC = null, CHUNKS = [], BUSY = false;

  function favs(){ try{ return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); }catch(e){ return []; } }
  function isFav(t){ return favs().indexOf(t) > -1; }
  function toggleFav(t){
    var a = favs(), i = a.indexOf(t);
    if(i > -1) a.splice(i, 1); else a.push(t);
    try{ localStorage.setItem(FAV_KEY, JSON.stringify(a)); }catch(e){}
    return i === -1;
  }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function splitSentences(text){
    return String(text || '')
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map(function(s){ return s.trim(); })
      .filter(function(s){ return s.length > 1; });
  }

  function build(){
    if(OV) return OV;
    OV = document.createElement('div');
    OV.className = 'sx-ov';
    OV.innerHTML =
      '<div class="sx-box" role="dialog" aria-modal="true">'
      + '<div class="sx-head"><span class="sx-count" id="sxCount"></span>'
      + '<button type="button" class="sx-x" id="sxClose" aria-label="إغلاق">✕</button></div>'
      + '<div class="sx-sent" id="sxSent" dir="ltr"></div>'
      + '<div class="sx-verdict" id="sxVerdict"></div>'
      + '<div class="sx-row">'
      + '<button type="button" class="sx-b sx-play" id="sxPlay">🔊 اسمع الجملة</button>'
      + '<button type="button" class="sx-b sx-replay" id="sxReplay">🔁 أعِد الجملة</button>'
      + '</div>'
      + '<div class="sx-row">'
      + '<button type="button" class="sx-b sx-mic" id="sxMic">🎤 سجّل واقرا الجملة</button>'
      + '<button type="button" class="sx-b sx-fav" id="sxFav" aria-pressed="false">🤍</button>'
      + '</div>'
      + '<div class="sx-row sx-speed">'
      + '<span class="sx-lbl">السرعة</span>'
      + '<button type="button" class="sx-s" data-r="0.75">0.75×</button>'
      + '<button type="button" class="sx-s on" data-r="1">1×</button>'
      + '<button type="button" class="sx-s" data-r="1.25">1.25×</button>'
      + '</div>'
      + '<div class="sx-nav">'
      + '<button type="button" class="sx-b" id="sxPrev">‹ اللي قبلها</button>'
      + '<button type="button" class="sx-b" id="sxNext">اللي بعدها ›</button>'
      + '</div>'
      + '</div>';
    document.body.appendChild(OV);
    var st = document.createElement('style');
    st.textContent = '.sx-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(20,25,35,.45);display:none;align-items:center;justify-content:center;padding:14px}'
      + '.sx-ov.show{display:flex}'
      + '.sx-box{background:#fff;border-radius:20px;padding:16px;width:100%;max-width:560px;box-shadow:0 20px 50px rgba(20,30,45,.3);direction:rtl}'
      + '.sx-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}'
      + '.sx-count{font:900 .92rem inherit;color:#41505f}'
      + '.sx-x{border:0;background:#f1f4f8;border-radius:12px;width:34px;height:34px;font-size:1rem;cursor:pointer}'
      + '.sx-sent{font:800 1.15rem/1.6 Poppins,system-ui;color:#1b2430;text-align:left;padding:14px;border-radius:14px;background:#f7f9fb;min-height:64px}'
      + '.sx-sent .w{transition:background .15s}'
      + '.sx-sent .w.ok{background:#d9f5e4;border-radius:6px;padding:0 2px}'
      + '.sx-sent .w.warn{background:#fdf0cd;border-radius:6px;padding:0 2px}'
      + '.sx-sent .w.no{background:#fbdcdc;border-radius:6px;padding:0 2px}'
      + '.sx-verdict{font:800 .86rem inherit;margin:10px 2px;min-height:20px;color:#41505f}'
      + '.sx-row{display:flex;gap:8px;margin-top:8px}'
      + '.sx-b{flex:1;border:1px solid rgba(20,30,45,.1);background:#f7f9fb;border-radius:14px;padding:12px 8px;font:800 .88rem inherit;color:#2b3440;cursor:pointer}'
      + '.sx-b:active{transform:scale(.98)}'
      + '.sx-play{background:#eef4ff;color:#1f4f9c}'
      + '.sx-replay{background:#e9f1fe;color:#1f6feb}'
      + '.sx-mic{background:#e8f7ee;color:#1f9254}'
      + '.sx-fav{flex:0 0 62px;font-size:1.2rem}'
      + '.sx-fav.on{background:#ffe6ee}'
      + '.sx-speed{align-items:center}'
      + '.sx-lbl{font:800 .82rem inherit;color:#41505f;margin-inline-end:6px}'
      + '.sx-s{flex:1;border:1px solid rgba(20,30,45,.1);background:#fff;border-radius:12px;padding:9px;font:800 .82rem inherit;cursor:pointer}'
      + '.sx-s.on{background:#2b4a86;border-color:#2b4a86;color:#fff}'
      + '.sx-nav{display:flex;gap:8px;margin-top:10px}'
      + '.sx-nav .sx-b{background:#f1f4f8}';
    document.head.appendChild(st);

    OV.querySelector('#sxClose').onclick = close;
    OV.querySelector('#sxPlay').onclick = function(){ speak(false); };
    OV.querySelector('#sxReplay').onclick = function(){ speak(true); };
    OV.querySelector('#sxPrev').onclick = function(){ if(IDX > 0){ IDX--; render(); } };
    OV.querySelector('#sxNext').onclick = function(){ if(IDX < SENTS.length - 1){ IDX++; render(); } };
    OV.querySelector('#sxFav').onclick = function(){ var on = toggleFav(SENTS[IDX]); paintFav(on); };
    var sp = OV.querySelectorAll('.sx-s');
    for(var i = 0; i < sp.length; i++){
      sp[i].onclick = function(){
        for(var k = 0; k < sp.length; k++) sp[k].classList.remove('on');
        this.classList.add('on');
        RATE = parseFloat(this.getAttribute('data-r')) || 1;
      };
    }
    OV.querySelector('#sxMic').onclick = mic;
    return OV;
  }

  function paintFav(on){
    var b = OV.querySelector('#sxFav');
    if(!b) return;
    b.classList.toggle('on', !!on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.textContent = on ? '❤️' : '🤍';
  }

  function render(){
    if(!SENTS.length) return;
    OV.querySelector('#sxCount').textContent = 'جملة ' + (IDX + 1) + ' من ' + SENTS.length;
    var el = OV.querySelector('#sxSent');
    el.textContent = SENTS[IDX];
    OV.querySelector('#sxVerdict').textContent = '';
    paintFav(isFav(SENTS[IDX]));
    var pv = OV.querySelector('#sxPrev'), nx = OV.querySelector('#sxNext');
    if(pv) pv.disabled = IDX === 0;
    if(nx) nx.disabled = IDX === SENTS.length - 1;
  }

  function speak(again){
    var t = SENTS[IDX];
    if(!t) return;
    try{
      if(typeof window.speakText === 'function'){
        if(again && window.__accSeqOnce !== undefined){ /* إعادة = نفس الملف من أوله */ }
        window.speakText(t);
        var au = document.getElementById('accAu');
        if(au) au.playbackRate = RATE;
      }
    }catch(e){}
  }

  function mic(){
    var t = SENTS[IDX];
    if(!t || BUSY) return;
    var box = OV.querySelector('#sxVerdict');
    if(!window.SqSTT || !window.SqJudge){ box.textContent = 'التقييم مش متاح دلوقتي.'; return; }
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ box.textContent = 'المتصفح مش بيدعم التسجيل.'; return; }
    BUSY = true;
    box.textContent = 'بسمعك… اقرا الجملة 🎤';
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream){
      var mr = new MediaRecorder(stream);
      CHUNKS = [];
      mr.ondataavailable = function(e){ if(e.data && e.data.size) CHUNKS.push(e.data); };
      mr.onstop = function(){
        try{ stream.getTracks().forEach(function(tr){ tr.stop(); }); }catch(e){}
        var blob = new Blob(CHUNKS, { type: mr.mimeType || 'audio/webm' });
        window.SqSTT.transcribe(blob, function(txt){
          BUSY = false;
          if(!txt){ box.textContent = 'مسمعتش حاجة — قرّب المايك واقرا تاني.'; return; }
          var jd = window.SqJudge.read(t, txt);
          if(!jd.spoken){ box.textContent = 'مقدرتش أسمع كلام أقارنه — جرّب تاني بصوت أوضح.'; return; }
          box.textContent = (jd.pct >= 90 ? '✅ ممتاز — ' : jd.pct >= 75 ? '👍 كويس — ' : jd.pct >= 60 ? '⚠️ قريب — ' : '❌ محتاج تعيد — ') + jd.pct + ' / 100';
          var el = OV.querySelector('#sxSent');
          el.innerHTML = jd.words.map(function(w){
            var cls = w.cls === 'ok' ? 'ok' : (w.cls === 'warn' ? 'warn' : 'no');
            return '<span class="w ' + cls + '">' + esc(w.word) + '</span>';
          }).join(' ');
        });
      };
      mr.start();
      setTimeout(function(){ try{ mr.stop(); }catch(e){} }, 6000);
    }).catch(function(){ BUSY = false; box.textContent = 'مش قادر أوصل للمايك.'; });
  }

  function close(){
    try{ if(OV) OV.classList.remove('show'); }catch(e){}
  }

  window.openSentenceExercise = function(text, startAt){
    build();
    SENTS = splitSentences(text);
    if(!SENTS.length) return false;
    IDX = Math.max(0, Math.min(SENTS.length - 1, startAt || 0));
    OV.classList.add('show');
    render();
    return true;
  };
  window.__sentExFavs = favs;
})();
