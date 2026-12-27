
/* ================= SQ: story quiz + chapter read & record =================
   Self-contained module. Reads its content from #sqData, never writes to any
   table. Everything is wrapped so a failure here can never break the app. */
(function(){
  'use strict';
  var NODE = window.__SQ_DATA ? { textContent: JSON.stringify(window.__SQ_DATA) } : document.getElementById('sqData');
  if(!NODE) return;
  var DATA;
  try{ DATA = JSON.parse(NODE.textContent || '{}'); }catch(e){ return; }
  var STORIES = (DATA && DATA.stories) || [];
  if(!STORIES.length) return;

  var PASS_RATIO = 0.6;

  function normT(t){
    return String(t == null ? '' : t).toLowerCase()
      .replace(/[\u2019\u2018`\u00b4]/g, "'").replace(/[\u201c\u201d]/g, '"')
      .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  var BY_ID = {}, BY_TITLE = {};
  STORIES.forEach(function(s){ BY_ID[String(s.id)] = s; if(s.title_en) BY_TITLE[normT(s.title_en)] = s; });

  /* ٢٤ ديسمبر: خريطة تسجيل القصص — نص كل فقرة -> ملفها الصوتي (audio/stories/<id>/p<n>.mp3).
     voice.js بيعمل التطبيع بنفسه، هنا بنبعت النص الخام زي ما هو. */
  window.__STORY_PAIRS = window.__STORY_PAIRS || [];
  (function(){
    function build(map){
      var out = [];
      for(var i = 0; i < STORIES.length; i++){
        var st = STORIES[i], ps = st.chapter_paragraphs || [], list = map[String(st.id)];
        if(!list || !list.length) continue;
        for(var k = 0; k < ps.length && k < list.length; k++){
          if(ps[k] && list[k]) out.push([ps[k], list[k]]);
        }
      }
      window.__STORY_PAIRS = out;
      try{ window.__storyMapReady = true; }catch(e){}
    }
    try{
      fetch('data/story_audio.json', { cache: 'no-store' })
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(m){ if(m && typeof m === 'object') build(m); })
        .catch(function(){});
    }catch(e){}
  })();

  function currentStory(){
    try{
      var lid = (typeof currentLessonId !== 'undefined') ? currentLessonId : null;
      if(lid != null && BY_ID[String(lid)]) return BY_ID[String(lid)];
      var list = (typeof lessons !== 'undefined' && lessons) ? lessons : [];
      var l = null;
      for(var i = 0; i < list.length; i++){ if(String(list[i].id) === String(lid)){ l = list[i]; break; } }
      if(l && BY_TITLE[normT(l.name)]) return BY_TITLE[normT(l.name)];
    }catch(e){}
    return null;
  }

  /* التقييم اللي بيتعرض للطالب ميكونش غير 100 أو 90 أو 80: 10/10 = 100%، 9 = 90%،
     وأي حاجة أقل بتتعرض 80% — ما ينفعش يشوف رقم أقل من كده أبداً.
     ولو ما جاوبش/سجّل ولا حاجة: مفيش تقييم خالص، مش تقييم واطي. */
  function displayScore(real, total, answered){
    var n = Math.max(0, Math.min(total, Number(real) || 0));
    var did = (answered == null) ? n : (Number(answered) || 0);
    var shown = n >= total ? total : (n >= Math.round(total * 0.9) ? Math.round(total * 0.9) : Math.round(total * 0.8));
    if(!did) return { pass:false, shown:null, total:total, pct:null };
    return { pass:n >= total, shown:shown, total:total, pct:Math.round(shown / total * 100) };
  }

  var UA = navigator.userAgent || '';
  var IS_IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var IS_SAFARI = /safari/i.test(UA) && !/chrome|chromium|crios|edg|fxios|android/i.test(UA);
  var MM = { where:'', stream:null, actx:null, src:null, an:null, buf:null, raf:0, loudAt:0, startedAt:0, spoke:false, fake:false, real:false, err:'', quietSince:0 };
  /* one AudioContext for the whole page: built synchronously inside the tap, resumed on
     every take, never closed. iOS hands back a suspended context if it is built after an
     await, and a suspended analyser reads digital silence while the student is talking. */
  function sqAudio(){
    try{
      if(!MM.actx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if(!AC) return null;
        MM.actx = new AC();
      }
      if(MM.actx.state !== 'running'){ try{ MM.actx.resume(); }catch(e){} }
      return MM.actx;
    }catch(e){ return null; }
  }
  /* iOS, iPadOS and Safari get one capture only: recognition owns the microphone, the bars
     run on a light animation, and we never claim to have measured a silence we cannot measure. */
  function startFake(){
    MM.fake = true; MM.real = false;
    var c = capEl(); if(c){ c.textContent = 'بسمعك... اتكلم'; c.className = 'mic-cap'; }
    if(!MM.raf) MM.raf = window.requestAnimationFrame(meterTick);
  }
  function barsEl(){ return document.getElementById('sqBars'); }
  function capEl(){ return document.getElementById('sqCap'); }
  function resetBars(){
    var b = barsEl(); if(!b) return;
    for(var i = 0; i < b.children.length; i++){ b.children[i].style.height = '6px'; b.children[i].style.opacity = '.35'; }
  }
  /* إذن الميك وحالة الأجهزة: بنسأل مرة واحدة وبنعرضها في سطر التشخيص */
  var MIC_PERM = '', MIC_DEVS = -1;
  try{
    if(navigator.permissions && navigator.permissions.query){
      navigator.permissions.query({ name: 'microphone' }).then(function(p){ MIC_PERM = p.state; }).catch(function(){ MIC_PERM = '?'; });
    } else { MIC_PERM = 'no-api'; }
  }catch(e){ MIC_PERM = 'no-api'; }
  try{
    if(navigator.mediaDevices && navigator.mediaDevices.enumerateDevices){
      navigator.mediaDevices.enumerateDevices().then(function(l){
        MIC_DEVS = (l || []).filter(function(d){ return d.kind === 'audioinput'; }).length;
      }).catch(function(){});
    }
  }catch(e){}
  /* ===== المقياس: أرقام حقيقية من نفس الستريم اللي بيتسجل عليه =====
     كل خطوة هنا لو فشلت بتكتب سببها في MM.err، ومفيش catch بيسكت.
     والتك بيتحرك بـ setInterval مش بـ requestAnimationFrame،
     لأن rAF بيتوقف في الخلفية وبيخلي المقياس أعمى من غير ما حد يعرف. */
  var MIC_TICK = 0, MIC_TICKS = 0, MIC_PEAK = 0;
  function meterStart(){
    MIC_TICKS = 0; MIC_PEAK = 0;
    MM.quietSince = 0; MM.err = ''; MM.lastReal = false; MM.lvl = 0;
    try{
      meterStop(true);
      MM.spoke = false; MM.loudAt = Date.now(); MM.startedAt = Date.now(); MM.where = 'sq';
      MM.fake = false; MM.real = false;
      var c0 = capEl(); if(c0){ c0.textContent = 'بسمعك... اتكلم'; c0.className = 'mic-cap'; }
      var actx = sqAudio();
      if(!actx){ MM.err = 'no-audiocontext'; startFake(); return; }
      function attach(stream, ctx){
        if(!stream || !stream.getAudioTracks) throw new Error('no-stream');
        MM.stream = stream;
        if(ctx.state !== 'running'){ try{ ctx.resume(); }catch(e){} }
        MM.src = ctx.createMediaStreamSource(stream);
        MM.an = ctx.createAnalyser();
        MM.an.fftSize = 512; MM.an.smoothingTimeConstant = 0.65;
        MM.src.connect(MM.an);
        MM.buf = new Uint8Array(MM.an.fftSize);
        MM.real = true; MM.lastReal = true;
        if(!MIC_TICK) MIC_TICK = setInterval(function(){
          try{ meterTick(); }catch(e){ MM.err = MM.err || ('tick:' + String((e && (e.name || e.message)) || 'threw')); }
        }, 100);
      }
      function tryAttach(stream){
        try{ attach(stream, actx); return true; }
        catch(e1){
          MM.err = 'analyser:' + String((e1 && (e1.name || e1.message)) || 'threw');
          try{
            var ctx2 = new (window.AudioContext || window.webkitAudioContext)();
            MM.actx = ctx2;
            attach(stream, ctx2);
            MM.err = '';
            return true;
          }catch(e2){
            MM.err += '|again:' + String((e2 && (e2.name || e2.message)) || 'threw');
            return false;
          }
        }
      }
      var live = window.__vtStream || null;
      try{
        if(live && live.getAudioTracks && !live.getAudioTracks().some(function(t){ return t.readyState === 'live'; })) live = null;
      }catch(e){ live = null; }
      if(live && tryAttach(live)) return;
      if(!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)){
        MM.err = MM.err || 'no-getusermedia'; startFake(); return;
      }
      navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}})
        .then(function(stream){
          if(MM.where !== 'sq'){ try{ stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} return; }
          try{ if(!window.__vtStream) window.__vtStream = stream; }catch(e){}
          if(tryAttach(stream)) return;
          startFake();
        })
        .catch(function(err){
          MM.err = 'getUserMedia:' + String((err && (err.name || err.message)) || 'rejected');
          if(MM.where === 'sq') startFake();
          try{
            var c = capEl();
            if(c){ c.textContent = 'الميكروفون مش متاح — اقفل أي مكالمة واسمح للميكروفون 🎤'; c.className = 'mic-cap bad'; }
            var h = BOX.querySelector('#sqHeard'); if(h) h.innerHTML = recDiagHtml();
          }catch(e){}
        });
    }catch(e){
      MM.err = MM.err || ('meter:' + String((e && (e.name || e.message)) || 'threw'));
      try{ startFake(); }catch(e2){}
    }
  }
  function meterTick(){
    if(MM.where !== 'sq') return;
    var lvl = 0, real = !!(MM.real && MM.an && MM.buf), i, v;
    if(real){
      MM.an.getByteTimeDomainData(MM.buf);
      var sum = 0;
      for(i = 0; i < MM.buf.length; i++){ v = (MM.buf[i] - 128) / 128; sum += v * v; }
      var rms = Math.sqrt(sum / MM.buf.length);
      var db = 20 * Math.log10(rms + 1e-6);
      lvl = Math.max(0, Math.min(1, (db + 60) / 55));
    } else {
      /* nothing is being measured here, so the bars only show that the take is live */
      lvl = 0.26 + 0.18 * Math.abs(Math.sin(Date.now() / 260));
    }
    var b = barsEl(), t = Date.now();
    if(b){
      var kids = b.children;
      for(i = 0; i < kids.length; i++){
        kids[i].style.height = (6 + Math.round(lvl * 22 * (0.55 + 0.45 * Math.sin(t / 110 + i)))) + 'px';
        kids[i].style.opacity = lvl > 0.06 ? '1' : '.35';
      }
    }
    var now = Date.now(), FLOOR = 0.12;
    if(real && lvl > FLOOR){ MM.loudAt = now; MM.spoke = true; }
    /* مفيش وقف تلقائي على السكات خالص: التسجيل بيخلص لما هو يدوس على الميك وبس.
       (كان فيه وقف بعد 3 ثواني سكات، وكان بيقطعه وهو بيفكر في نص الجملة.) */
    MIC_TICKS++; MIC_PEAK = Math.max(MIC_PEAK, lvl); MM.lvl = lvl;
    /* لو المقياس مش بيقرا خالص: بنقوله يدوس على الميك بدل ما يستنى للأبد */
    if(!real && TAKE.on && now - MM.startedAt > 8000){
      var c2 = capEl();
      if(c2){ c2.textContent = 'المقياس مش بيقرا صوت — دوس على الميك لما تخلص'; c2.className = 'mic-cap'; }
    }
  }
  function meterStop(keepCaption){
    MM.where = '';
    if(MIC_TICK){ try{ clearInterval(MIC_TICK); }catch(e){} MIC_TICK = 0; }
    if(MM.raf){ try{ cancelAnimationFrame(MM.raf); }catch(e){} MM.raf = 0; }
    try{ if(MM.src){ MM.src.disconnect(); } }catch(e){}
    try{ if(MM.an){ MM.an.disconnect(); } }catch(e){}
    try{ if(MM.stream){ MM.stream.getTracks().forEach(function(t){ try{ t.stop(); }catch(e){} }); } }catch(e){}
    MM.stream = null; MM.src = null; MM.an = null; MM.buf = null;
    /* بنسيب آخر حالة معروفة للمقياس عشان سطر التشخيص يقول الحقيقة بعد ما نقف */
    MM.lastReal = !!MM.real;
    MM.fake = false; MM.real = false;
    /* the shared context stays open: closing it is what forces a new, suspended one next time */
    if(!keepCaption){ resetBars(); }
  }

  var REC = null, REC_WANT = false, REC_TEXT = '', REC_FINAL = '', REC_AT = 0;
  var REC_ERR = '', REC_EV = 0, REC_ENDS = 0, REC_STARTED = false;
  function srSupported(){
    /* iOS and Safari included on purpose: there recognition is the only capture, so it has
       to be allowed to own the microphone instead of being switched off */
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    return !!SR;
  }
  /* ===== المسار الاحتياطي: نفس التسجيل بيتبعت للسيرفر يرجّع نص، والمقارنة شغالة عليه ===== */
  var STT_ON = true, STT_STATE = '';
  function sttEndpoint(){
    try{
      var c = (typeof _supabase !== 'undefined') ? _supabase : null;
      var u = c && (c.supabaseUrl || c.url);
      if(u) return String(u).replace(/\/+$/, '') + '/functions/v1/stt';
    }catch(e){}
    return '';
  }
  /* تسخين الدالة قبل ما يحتاجها: أول نداء بعد سكون بيكون بارد وبياخد وقت،
     فبنبعت طلب خفيف أول ما القارئ يفتح عشان وقت التسجيل تكون سخنة. */
  function sttWarm(){
    try{
      if(!STT_ON) return;
      var url = sttEndpoint(); if(!url) return;
      var c = (typeof _supabase !== 'undefined') ? _supabase : null;
      var key = String((c && (c.supabaseKey || c.key)) || '');
      if(!key) return;
      fetch(url, { method: 'GET', headers: { apikey: key, Authorization: 'Bearer ' + key } }).catch(function(){});
    }catch(e){}
  }
  function sttTranscribe(blob, cb){
    var url = sttEndpoint(), key = '', code = '';
    try{
      var c = (typeof _supabase !== 'undefined') ? _supabase : null;
      key = String((c && (c.supabaseKey || c.key)) || '');
    }catch(e){}
    try{ code = String(typeof studentCode !== 'undefined' && studentCode ? studentCode : '').replace(/\D/g, ''); }catch(e){}
    if(!STT_ON || !url || !key || !blob || !blob.size){ STT_STATE = 'off'; cb(''); return; }
    STT_STATE = 'posting';
    var fd = new FormData();
    fd.append('code', code);
    var ext = (String(blob.type || '').indexOf('mp4') >= 0) ? 'm4a' : 'webm';
    fd.append('audio', blob, 'take.' + ext);
    var done = false;
    var fin = function(txt, state){ if(done) return; done = true; clearTimeout(to); STT_STATE = state; cb(txt); };
    var to = setTimeout(function(){ fin('', 'timeout'); }, 25000);
    /* لو الفانكشن مش مرفوعة خالص، السيرفر بيرجّع 404 NOT_FOUND،
       والمتصفح بيقول Failed to fetch لما الاتصال نفسه يفشل.
       الاتنين كانوا بيتكتبوا نفس الحاجة، فبقينا نفرّق بينهم بمسبار صغير. */
    function probe(then){
      try{
        fetch(url, { method: 'GET', headers: { apikey: key, Authorization: 'Bearer ' + key } })
          .then(function(r){ then(r.status === 404 ? 'notdeployed' : 'netfail'); })
          .catch(function(){ then('unreachable'); });
      }catch(e){ then('unreachable'); }
    }
    try{
      fetch(url, { method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + key }, body: fd })
        .then(function(r){
          if(r.status === 404){ fin('', 'notdeployed'); return null; }
          if(r.status === 401 || r.status === 403){ fin('', 'unauth'); return null; }
          if(!r.ok) throw new Error('http-' + r.status);
          return r.json();
        })
        .then(function(j){
          if(!j) return;
          var t = String((j && j.text) || '').replace(/\s+/g, ' ').trim();
          fin(t, t ? 'ok' : 'empty');
        })
        .catch(function(e){
          var msg = String((e && e.message) || 'fail');
          if(/Failed to fetch|NetworkError|Load failed/i.test(msg)){ probe(function(st){ fin('', st); }); return; }
          fin('', 'err:' + msg.slice(0, 26));
        });
    }catch(e){ fin('', 'err:threw'); }
  }

  /* سطر تشخيص صغير بيظهر لما مفيش كلام يتقارن: بيقول المتصفح عمل إيه بالظبط
     (مفيش تعرف صوت / ما بدأش / بدأ وما رجّعش ولا كلمة / err:network…) */
  function recLine(){
    var has = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    var bits = [];
    bits.push('SR:' + (has ? 'yes' : 'no'));
    bits.push('lang:en-US');
    bits.push('start:' + (REC_STARTED ? 'yes' : 'no'));
    bits.push('results:' + REC_EV);
    bits.push('end:' + REC_ENDS);
    if(REC_ERR) bits.push('err:' + REC_ERR);
    try{
      var t = window.__lastTake;
      if(t && t.seconds) bits.push('rec:' + Math.round(t.seconds) + 's');
    }catch(e){}
    bits.push('mic:' + ((MM.real || MM.lastReal) ? 'metered' : 'unmetered'));
    bits.push('ticks:' + MIC_TICKS);
    bits.push('peak:' + (Math.round(MIC_PEAK * 100) / 100));
    if(MM.err) bits.push('micerr:' + MM.err);
    if(MIC_PERM) bits.push('perm:' + MIC_PERM);
    if(MIC_DEVS >= 0) bits.push('devs:' + MIC_DEVS);
    if(STT_STATE) bits.push('stt:' + STT_STATE);
    return bits.join(' · ');
  }
  function recDiagHtml(){
    /* سطر التشخيص بيتسجل لكنه مخفي: الطالب ما يشوفهوش، بيتفتح بضغطة طويلة على الكابشن أو الدرجة */
    return '<div class="mic-diag" dir="ltr" style="display:none;font-size:.62rem;font-weight:700;color:#8C7B8A;'
      + 'letter-spacing:.2px;text-align:center;margin-top:8px;line-height:1.7">🎙 ' + esc(recLine()) + '</div>';
  }
  function diagToggle(){
    try{
      var ds = BOX ? BOX.querySelectorAll('.mic-diag') : [];
      for(var i = 0; i < ds.length; i++){
        ds[i].style.display = (ds[i].style.display === 'none') ? '' : 'none';
      }
    }catch(e){}
  }
  function recStart(){
    REC_TEXT = ''; REC_FINAL = ''; REC_AT = 0;
    REC_ERR = ''; REC_EV = 0; REC_ENDS = 0; REC_STARTED = false;
    if(!srSupported()){ REC_ERR = 'not-supported'; return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    function wire(rec){
      /* كل حدث بيجي بقايمة النتايج كاملة: الكلام المؤقت بيتغيّر مكانه مش بيتزود.
         الجمع التراكمي القديم كان بيكرر نفس الكلام ويفسد المقارنة. */
      rec.onresult = function(ev){
        var all = '', fin = '';
        for(var i = 0; i < ev.results.length; i++){
          var r = ev.results[i];
          if(!r || !r[0]) continue;
          var t = String(r[0].transcript || '');
          all += ' ' + t;
          if(r.isFinal) fin += ' ' + t;
        }
        REC_TEXT = all.replace(/\s+/g, ' ').trim();
        REC_FINAL = fin.replace(/\s+/g, ' ').trim();
        REC_AT = Date.now();
        REC_EV++;
      };
      rec.onstart = function(){ REC_STARTED = true; };
      rec.onerror = function(e){ REC_ERR = String((e && (e.error || e.message)) || 'error'); };
      rec.onend = function(){
        REC_ENDS++;
        if(!REC_WANT) return;
        /* not-allowed / service-not-allowed مش هيظبطوا بإعادة المحاولة: بنسجّل الخطأ ونسيبها */
        if(/not-allowed|service-not-allowed|audio-capture/i.test(REC_ERR)) return;
        try{ rec.start(); }catch(e){ if(!REC_ERR) REC_ERR = 'restart-failed'; }
      };
    }
    function make(){
      var r = new SR();
      r.lang = 'en-US'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 3;
      wire(r);
      return r;
    }
    try{
      REC = make();
      REC_WANT = true;
      try{ REC.start(); }
      catch(e){ REC_ERR = 'start:' + String((e && (e.name || e.message)) || 'threw'); }
    }catch(e){ REC = null; REC_ERR = REC_ERR || ('new:' + String((e && (e.name || e.message)) || 'threw')); }
    /* لو ما بدأش خلال 1.4 ثانية: بنقفل النسخة القديمة ونجرب نسخة جديدة مرة واحدة */
    setTimeout(function(){
      if(!REC_WANT || REC_STARTED) return;
      if(!REC_ERR) REC_ERR = 'no-start-event';
      try{ if(REC) REC.abort(); }catch(e){}
      REC = null;
      try{
        REC = make();
        REC.start();
        REC_ERR += '|retry-sent';
      }catch(e2){ REC_ERR += '|retry:' + String((e2 && (e2.name || e2.message)) || 'threw'); }
    }, 1400);
  }
  function recStop(){
    REC_WANT = false;
    if(REC){ try{ REC.stop(); }catch(e){} try{ REC.abort(); }catch(e){} REC = null; }
  }

  /* ================= overlay plumbing ================= */
  var OV = null, BOX = null, state = null;
  function overlay(){
    if(OV) return OV;
    OV = document.createElement('div');
    OV.className = 'sq-ov';
    OV.innerHTML = '<div class="sq-box" role="dialog" aria-modal="true"></div>';
    /* الضغط بره الكارت مبيقفلش: القفل بزرار ✕ بس */
    document.body.appendChild(OV);
    BOX = OV.querySelector('.sq-box');
    /* ضغطة طويلة على الكابشن أو الدرجة = تشخيص للدعم. مش ظاهر في الاستخدام العادي. */
    (function(){
      var t = 0, armed = false;
      function target(e){
        var el = e.target && e.target.closest ? e.target.closest('#sqCap, .rw-score, .rw-praise') : null;
        return el || null;
      }
      function arm(e){ if(!target(e)) return; armed = true; clearTimeout(t); t = setTimeout(function(){ if(armed) diagToggle(); }, 700); }
      function cancel(){ armed = false; clearTimeout(t); }
      BOX.addEventListener('touchstart', arm, {passive:true});
      BOX.addEventListener('touchend', cancel);
      BOX.addEventListener('touchmove', cancel);
      BOX.addEventListener('touchcancel', cancel);
      BOX.addEventListener('mousedown', arm);
      BOX.addEventListener('mouseup', cancel);
      BOX.addEventListener('mouseleave', cancel);
      BOX.addEventListener('contextmenu', function(e){ if(target(e)){ e.preventDefault(); diagToggle(); } });
    })();
    /* دوس على أي كلمة (في الفقرة أو في النتيجة) = تسمع نطقها */
    BOX.addEventListener('click', function(e){
      var el = e.target && e.target.closest ? e.target.closest('.sw') : null;
      if(!el || !BOX.contains(el)) return;
      e.preventDefault(); e.stopPropagation();
      sayWord(el.getAttribute('data-w') || el.textContent, el);
      try{
        var old = el.style.background;
        el.style.background = '#fff3c4';
        setTimeout(function(){ try{ el.style.background = old || ''; }catch(e2){} }, 550);
      }catch(e2){}
    });
    return OV;
  }
  function show(){ overlay().classList.add('show'); }
  function close(){
    try{ recStop(); }catch(e){}
    try{ meterStop(); }catch(e){}
    try{ if(typeof pauseSpeaking === 'function') pauseSpeaking(); }catch(e){}
    state = null;
    try{ sessionStorage.removeItem('sq_reader_state'); }catch(e){}
    if(OV) OV.classList.remove('show');
  }
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && OV && OV.classList.contains('show')) close(); });
  window.addEventListener('pagehide', function(){ try{ recStop(); meterStop(); }catch(e){} });
  document.addEventListener('visibilitychange', function(){ if(document.hidden){ try{ recStop(); meterStop(); }catch(e){} } });

  /* ================= story 23: the merged paragraph needs two clips =================
     Row 573 holds the merged text; its second half was recorded as row 574, whose
     row is gone but whose clip is still in the audio index. We lend the app a
     temporary row (level -1 keeps it out of the word grid) so its own resolver
     finds 23-574-p, and take it back as soon as it has played. */
  var MERGED = null, CHAIN_TEXT = '\u0001sq-chain\u0001';
  (function(){
    var s = BY_ID['23'];
    if(s && s.chapter_paragraphs){
      for(var i = 0; i < s.chapter_paragraphs.length; i++){
        if(/then what are we doing in this zoo/i.test(s.chapter_paragraphs[i])){ MERGED = normT(s.chapter_paragraphs[i]); break; }
      }
    }
  })();
  function chainSecond(cardEl, onFinish){
    var list = null;
    try{ list = (typeof currentWordsList !== 'undefined') ? currentWordsList : null; }catch(e){}
    if(!list || !Array.isArray(list)) return false;
    var row = { id: 574, lesson_id: 23, word_en: CHAIN_TEXT, example_en: '', level: -1 };
    list.push(row);
    var drop = function(){ try{ var k = list.indexOf(row); if(k >= 0) list.splice(k, 1); }catch(e){} };
    try{
      window.speakText(CHAIN_TEXT, cardEl, 1, function(){ drop(); if(typeof onFinish === 'function') onFinish(); });
    }catch(e){ drop(); if(typeof onFinish === 'function') onFinish(); }
    return true;
  }
  if(MERGED && typeof window.speakText === 'function'){
    var _speak = window.speakText;
    window.speakText = function(text, cardEl, rep, onFinish){
      try{
        if(normT(text) === MERGED){
          return _speak.call(this, text, cardEl, rep, function(){ chainSecond(cardEl, onFinish); });
        }
      }catch(e){}
      return _speak.apply(this, arguments);
    };
  }

  /* ================= toolbar inside the story lesson ================= */
  function readDone(st){ try{ return localStorage.getItem('sq_read_' + st.id) === '1'; }catch(e){ return false; } }
  /* القراءة والتسجيل مقفولين لحد ما يعدّي الاختبار 10 من 10 (مش 6 من 10) */
  function quizPassed(st){ try{ return localStorage.getItem('sq_pass_' + st.id) === '1'; }catch(e){ return false; } }
  function markQuizPass(st){
    try{ localStorage.setItem('sq_pass_' + st.id, '1'); }catch(e){}
    try{ syncBar(st); }catch(e){}
    try{ pushRow(st, { quiz_passed: true, best_score: 10, attempt: true }); }catch(e){}
  }
  /* القصة ما تتعلّمش «خلصت» غير لما يسجّل فعلاً: التنقل بالأسهم مش تسجيل */
  function markRead(st){
    if(!state || !(state.recs > 0)) return;
    try{ localStorage.setItem('sq_read_' + st.id, '1'); }catch(e){}
    try{ syncBar(st); }catch(e){}
    try{ pushRow(st, { story_recorded: true }); }catch(e){}
    try{ applyStoryLocks().then(function(){ if(typeof renderLessonsNav === 'function') renderLessonsNav(); }); }catch(e){}
  }
  /* الشريط آخر القصة بالظبط: تحت آخر كارت، مش فوقهم. وبيتشال أول ما يخرج من القصة،
     عشان زرار الاختبار ما يفضلش معلّق فوق قسم تاني */
  function injectBar(){
    var host = document.getElementById('wordsContainer');
    var st = currentStory();
    var old = document.getElementById('sqBar');
    /* ٢٧ ديسمبر (شكواه): شريط القصة بتاع الاستماع كان بيتحط تحت درس المحادثة.
       درس المحادثة ليه اختباره بتاعه، فالشريط ده مايتحطش خالص وهو مفتوح. */
    try{ if(window.__ccActive){ if(old && old.parentNode) old.parentNode.removeChild(old); return; } }catch(e){}
    /* مفيش قفل تلقائي: أي إعادة رسم في الخلفية ما تسحبش شاشة القارئ أو النتيجة من تحت إيده */
    if(!host || !st){ if(old && old.parentNode) old.parentNode.removeChild(old); return; }
    if(old && old.getAttribute('data-story') === String(st.id)){ syncBar(st); return; }
    if(old && old.parentNode) old.parentNode.removeChild(old);
    var bar = document.createElement('div');
    bar.className = 'sq-bar';
    bar.id = 'sqBar';
    bar.setAttribute('data-story', String(st.id));
    bar.style.cssText = 'display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:10px;'
      + 'width:100%;box-sizing:border-box;height:auto;min-height:0;overflow:visible;margin:20px 0 6px;padding:14px 16px;';

    bar.innerHTML =
      '<div class="sq-bar-t"><b>' + esc(st.title_en) + '</b><span>' + esc(st.title_ar) + '</span></div>' +
      '<button type="button" class="sq-btn sq-bar-btn" id="sqQuizBtn">🎯 دخول الاختبار</button>' +
      '<button type="button" class="sq-btn ghost sq-bar-btn" id="sqReadBtn">📖 اقرأ الشابتر</button>' +
      '<button type="button" class="sq-btn ghost sq-bar-btn" id="sqSentBtn">🗣️ تمرين الجُمل — جملة جملة</button>';
    host.parentNode.insertBefore(bar, host.nextSibling);
    bar.querySelector('#sqReadBtn').onclick = function(){ openReader(); };
    bar.querySelector('#sqSentBtn').onclick = function(){
      /* ٢٥ ديسمبر: تمرين الجُمل بيفتح على أول فقرة في القصة، بنفس محرّك تقييم الاختبار */
      try{
        /* stories.json بيسمّي الفقرات chapter_paragraphs، ومن غيرها كانت الجمل بتفتح فاضية */
        var ps = st.chapter_paragraphs || st.paragraphs || st.paras || [];
        var txt = (ps[0] && (ps[0].en || ps[0].text || ps[0])) || '';
        if(typeof window.openSentenceExercise === 'function' && window.openSentenceExercise(String(txt))) return;
      }catch(e){}
      if(typeof showToast === 'function') showToast('تمرين الجُمل مش جاهز للقصة دي');
    };
    bar.querySelector('#sqQuizBtn').onclick = function(){ openQuiz(); };
    syncBar(st);
  }
  function syncBar(st){
    var bar = document.getElementById('sqBar');
    if(!bar || !st) return;
    var t = bar.querySelector('.sq-bar-t span');
    if(t){
      var txt = esc(st.title_ar) + (readDone(st) ? ' · خلصت القراءة ✅' : '');
      if(t.innerHTML !== txt) t.innerHTML = txt;
    }
    var rb = bar.querySelector('#sqReadBtn');
    if(rb){
      if(rb.classList.contains('locked')) rb.classList.remove('locked');
      var lbl = (readDone(st) ? '✅ ' : '📖 ') + 'اقرأ الشابتر';
      if(rb.innerHTML !== lbl) rb.innerHTML = lbl;
      rb.title = '';
    }
  }
  var _rwg = window.renderWordsGrid;
  if(typeof _rwg === 'function'){
    window.renderWordsGrid = function(){
      var r = _rwg.apply(this, arguments);
      try{ injectBar(); }catch(e){}
      return r;
    };
  }

  /* ================= read & record ================= */
  var TAKE = { on:false };
  /* الترتيب حر: الطالب يقدر يقرأ ويسجّل قبل الاختبار أو بعده. اللي مش مسموح إنه يعدّي القصة
     من غير الاتنين مع بعض (اختبار + تسجيل) — وده بيتحقق في قفل القصة اللي بعدها. */
  function openReader(){
    var st = currentStory(); if(!st) return;
    state = { kind:'read', story:st, i:0, recs:0 };
    show(); renderReader();
    try{ sttWarm(); }catch(e){}
    try{ sayAr('اختار قسم وسجل عليه بصوتك'); }catch(e){}
  }
  function renderReader(){
    var st = state.story, ps = st.chapter_paragraphs || [], i = state.i;
    var pct = Math.round((i / ps.length) * 100);
    var list = '';
    for(var k = 0; k < ps.length; k++){
      list += '<p class="' + (k === i ? 'on' : '') + '" data-i="' + k + '"><span class="n">' + (k + 1) + '.</span> ' + esc(ps[k]) + '</p>';
    }
    BOX.innerHTML =
      '<button type="button" class="sq-x" id="sqX" aria-label="إغلاق">✕</button>' +
      '<div class="sq-h" style="display:block;text-align:center">'
        + '<b style="display:block;width:auto">' + esc(st.title_en) + '</b>'
        + '<span style="display:block;width:auto">' + esc(st.title_ar) + '</span></div>' +
      '<div class="sq-prog"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sq-qn">فقرة ' + (i + 1) + ' من ' + ps.length + '</div>' +
      '<div class="sq-hint" style="text-align:center;font-weight:800;font-size:.86rem;color:var(--ink-soft,#8C7B8A);margin:2px 0 8px">اختار قسم من القائمة وسجل عليه 🎙️</div>' +
      '<div class="sq-read cur">' + wordSpans(ps[i]) + '</div>' +
      '<div class="mic-wrap">' +
        '<button type="button" class="mic-btn" id="sqMic" aria-label="دوس واقرأ بصوتك"><i class="fa-solid fa-microphone"></i></button>' +
        '<div class="mic-bars" id="sqBars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
        '<div class="mic-cap" id="sqCap">دوس على الميك واقرأ الفقرة بصوتك 👇</div>' +
      '</div>' +
      '<div class="sq-heard" id="sqHeard"></div>' +
      '<div class="sq-foot">' +
        '<button type="button" class="sq-btn ghost" id="sqPlay">🔊 اسمعها</button>' +
        '<button type="button" class="sq-btn ghost" id="sqPrev"' + (i ? '' : ' disabled') + '>اللي فات</button>' +
        '<button type="button" class="sq-btn teal" id="sqNext">' + (i === ps.length - 1 ? 'خلصت ✅' : 'اللي بعده') + '</button>' +
      '</div>' +
      '<div class="sq-parlist" id="sqList">' + list + '</div>';
    BOX.querySelector('#sqX').onclick = close;
    BOX.querySelector('#sqPlay').onclick = function(){
      try{ if(typeof speakText === 'function') speakText(ps[state.i], null, 1); }catch(e){}
    };
    BOX.querySelector('#sqPrev').onclick = function(){ if(state.i > 0){ stopTake(false); state.i--; renderReader(); } };
    BOX.querySelector('#sqNext').onclick = function(){ stopTake(false); nextPara(); };
    BOX.querySelector('#sqMic').onclick = function(){ toggleTake(); };
    BOX.querySelector('#sqList').onclick = function(e){
      var p = e.target && e.target.closest ? e.target.closest('p[data-i]') : null;
      if(!p) return;
      stopTake(false); state.i = parseInt(p.getAttribute('data-i'), 10) || 0; renderReader();
    };
  }
  /* فقرة واحدة بس: الطالب بيختار برجراف ويقراه، وأول ما يتقبل الخطوة بتخلص وبيتحرك
     على اللي بعدها فورًا — مش بيلف على باقي القصة. */
  /* التنقل لقصة/درس تالي: بنفك الأقفال الأول وبنقفل الطبقة، وبعدها بنروح */
  function goStory(next){
    if(!next) return;
    Promise.resolve().then(function(){ return applyStoryLocks(); }).catch(function(){}).then(function(){
      try{
        if(typeof QG !== 'undefined' && QG && QG.locked && QG.locked.has && QG.locked.has(next.id)){
          if(typeof showToast === 'function') showToast('القصة دي لسه مقفولة — خلّص الاختبار الأول 🎯');
          return;
        }
        close();
        currentLessonId = next.id;
        try{ rememberLesson(next.id); }catch(e){}
        try{ renderLessonsNav(); }catch(e){}
        try{ fetchWordsFromSupabase(); }catch(e){}
        try{ window.scrollTo({top:0, behavior:'smooth'}); }catch(e){}
        if(typeof showToast === 'function') showToast('➡️ ' + storyName(next));
      }catch(e){}
    });
  }
  function nextStoryAfter(st){
    try{
      var list = (typeof lessons !== 'undefined' && lessons) ? lessons : [];
      var chain = list.filter(function(l){ return !!BY_ID[String(l.id)]; });
      for(var i = 0; i < chain.length; i++){
        if(String(chain[i].id) === String(st.id)) return chain[i + 1] || null;
      }
      /* القصة مش في قائمة دروس الكاتيجوري الحالية: نمشي بترتيب القصص نفسه */
      for(var k = 0; k < STORIES.length; k++){
        if(String(STORIES[k].id) === String(st.id)) return STORIES[k + 1] || null;
      }
    }catch(e){}
    return null;
  }
  function storyName(st){ return st ? (st.name || st.title_ar || st.title_en || '') : ''; }
  /* ===== الحكم على القراءة: مقارنة كلمة بكلمة على اللي اتعرف عليه فعلاً =====
     محرك التعرف بيرجّع كلمات مكتوبة مش أصوات، فالمقارنة على الكلمات نفسها:
       نفس الكلمة (أو فرق حرف في كلمة طويلة) = صح
       نفس الحروف الساكنة والحركة مختلفة = قريب
       كلمة تانية = غلط، وكلمة ما اتقالتش = غلط
     المقارنة الصوتية القديمة كانت بترجّع «bimbo» و«Dembo» لنفس الحاجة،
     فكل كلمة تطلع صح والدرجة 100 مهما غلط. */
  function jLev(a, b){
    var n = a.length, m = b.length, i, j, prev = [], cur = [], t, cost;
    if(!n) return m;
    if(!m) return n;
    for(j = 0; j <= m; j++) prev[j] = j;
    for(i = 1; i <= n; i++){
      cur[0] = i;
      for(j = 1; j <= m; j++){
        cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      t = prev; prev = cur; cur = t;
    }
    return prev[m];
  }
  function jKey(w){ return String(w == null ? '' : w).toLowerCase().replace(/[^a-z0-9']/g, '').replace(/'/g, ''); }
  function jCons(w){ return jKey(w).replace(/[aeiouy]/g, ''); }
  function judgeWord(target, heard){
    var a = jKey(target), b = jKey(heard);
    if(!a || !b) return { q: 0, cls: 'no' };
    if(a === b) return { q: 1, cls: 'ok' };
    var L = Math.max(a.length, b.length), sim = 1 - jLev(a, b) / L;
    if(a.length >= 5 && sim >= 0.84) return { q: 1, cls: 'ok' };
    if(sim >= 0.9) return { q: 1, cls: 'ok' };
    if(a.length >= 4 && sim >= 0.7 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return { q: 1, cls: 'ok' };
    var ca = jCons(a), cb = jCons(b);
    if(ca && ca === cb && sim >= 0.5) return { q: 0.45, cls: 'warn' };
    if(sim >= 0.7) return { q: 0.45, cls: 'warn' };
    return { q: 0, cls: 'no' };
  }
  function judgeRead(para, heard){
    var txt = String(heard == null ? '' : heard).trim();
    /* علامات الاقتباس المنحنية في النص بتلخبط المحاذاة: بنوحّدها قبل المقارنة
       عشان «can’t» في الفقرة و«can't» من التعرف يتحسبوا نفس الكلمة */
    function apost(t){ return String(t == null ? '' : t).replace(/[\u2018\u2019\u02BC\u00B4`]/g, "'"); }
    var paraN = apost(para), txtN = apost(txt);
    var base = null;
    try{ base = (window.PronScore && txtN) ? PronScore.score(paraN, txtN) : null; }catch(e){ base = null; }
    var tgt = (base && base.words && base.words.length) ? base.words : null;
    if(!tgt){
      var list = [];
      try{ list = PronScore.normalize(paraN) || []; }catch(e){ list = String(paraN || '').toLowerCase().split(/\s+/); }
      tgt = list.map(function(w){ return { word: w, heard: '' }; });
    }
    /* قرأ نفس الكلام بالظبط زي ما التعرف سمعه = 100 من غير أي لف */
    var exact = false;
    try{
      var hn = PronScore.normalize(txtN) || [], tn = tgt.map(function(x){ return x.word; });
      exact = hn.length > 0 && hn.length === tn.length && hn.join(' ') === tn.join(' ');
    }catch(e){ exact = false; }
    var out = [], nOk = 0, nClose = 0, nNo = 0, q = 0, i, w, j;
    for(i = 0; i < tgt.length; i++){
      w = tgt[i]; j = exact ? { q: 1, cls: 'ok' } : judgeWord(w.word, w.heard);
      if(j.cls === 'ok') nOk++; else if(j.cls === 'warn') nClose++; else nNo++;
      q += j.q;
      out.push({ word: w.word, heard: w.heard || '', cls: j.cls, q: j.q });
    }
    var spoken = !!(base && !base.heardNothing && (base.heard || []).length);
    var pct = out.length ? Math.max(55, Math.round(100 * q / out.length)) : 0;
    if(spoken && nOk === out.length) pct = 100;
    return { words: out, ok: nOk, close: nClose, no: nNo, pct: pct, spoken: spoken, heard: txt };
  }
  window.SqJudge = { word: judgeWord, read: judgeRead };
  /* ٢٥ ديسمبر: نفس محرّك التقييم ونفس تحويل الصوت لنص اللي الاختبار بيستخدمهم،
     مكشوفين عشان تمرين الجُمل يستخدمهم هو كمان — مفيش مصحّح تاني. */
  window.SqSTT = { transcribe: sttTranscribe, supported: srSupported };

  var PRAISE = ['إيه الجمال ده 👏','جامد جدًا والله 💪','كده بالظبط 🔥','تسلم إيدك، كلامك واضح ✨','برافو عليك 🌟'];
  function praiseFor(pct){
    if(pct >= 97) return PRAISE[Math.floor(Math.random() * PRAISE.length)];
    if(pct >= 88) return ['قريب جدًا، كام كلمة وبس 👌','حلو أوي، نضّف الكلمات المعلّمة وكده تمام ✨','شغل جميل 💪'][Math.floor(Math.random() * 3)];
    if(pct >= 70) return ['حلو، بصّ على الكلمات الأحمر وكرّرها 🎯','ماشي في السكة، ركّز على اللي معلّم أحمر 👇'][Math.floor(Math.random() * 2)];
    return ['خلّينا نعيدها: اسمع الفقرة الأول وبعدين اقراها 🎧','هدّي واقراها كلمة كلمة، هتظبط 💪'][Math.floor(Math.random() * 2)];
  }
  /* ===== دوس على أي كلمة تسمع نطقها ===== */
  /* النطق من ملفات الصوت بتاعتنا بس. لو الكلمة ملهاش ملف، مفيش صوت موبايل بدالها. */
  /* الكلمة اللي ملهاش مقطع: مفيش صوت ومفيش أي رسالة.
     التنبيه كان بيوصل للطالب إن حاجة بايظة، والسكوت أنضف. بنسجّل بس للدياجنوستيك. */
  var MISSED = {};
  function missWord(w){
    var k = String(w == null ? '' : w).toLowerCase();
    if(!k) return;
    MISSED[k] = 1;
    try{ window.__missCount = Object.keys(MISSED).length; }catch(e){}
  }
  function sayWord(w, el){
    try{
      var t = String(w == null ? '' : w).replace(/[^A-Za-z'\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
      if(!t) return;
      if(window.__sayStoryWord && window.__sayStoryWord(t, el || null, function(ok){ if(!ok) missWord(t); })) return;
      missWord(t);
    }catch(e){}
  }
  /* كل كلمة في نص الفقرة بقت قابلة للدوس، ومحفوظ معاها الكلمة من غير علامات */
  function wordSpans(text){
    var parts = String(text == null ? '' : text).split(/(\s+)/);
    var out = '';
    for(var i = 0; i < parts.length; i++){
      var t = parts[i];
      if(!t) continue;
      if(/^\s+$/.test(t)){ out += t; continue; }
      var core = t.replace(/[\u2019\u2018]/g, "'").replace(/[^A-Za-z'\-]/g, '').replace(/^['\-]+|['\-]+$/g, '');
      if(!core){ out += esc(t); continue; }
      out += '<span class="sw" data-w="' + esc(core) + '" style="cursor:pointer">' + esc(t) + '</span>';
    }
    return out;
  }
  /* الألوان مكتوبة inline كمان، عشان أي ثيم أو ستايل ما يسيبش الكلمة بلون الصفحة */
  var RW_COL = { ok: '#1e8449', warn: '#b8860b', no: '#c0392b' };
  function colourPara(para, judged, soft){
    var words = (judged && judged.words) || [];
    if(!words.length) return '<span class="rw ok" style="color:#1e8449">' + esc(para) + '</span>';
    /* بنلوّن كلمات النص الأصلي نفسه (بحروفه الكبيرة وعلاماته) */
    var orig = String(para || '').split(/\s+/).filter(function(t){ return /[A-Za-z0-9]/.test(t); });
    function normTok(t){ return String(t || '').toLowerCase().replace(/[^a-z0-9']/g, ''); }
    var out = '', k = 0;
    for(var i = 0; i < words.length; i++){
      var w = words[i], disp = w.word;
      for(var j = k; j < orig.length; j++){
        if(normTok(orig[j]) === normTok(w.word)){ disp = orig[j]; k = j + 1; break; }
      }
      var cls = w.cls || 'no';
      var col = RW_COL[cls] || RW_COL.no;
      var deco = (cls === 'no') ? ';text-decoration:underline wavy #c0392b;text-underline-offset:4px' : '';
      /* درجة واطية: مش بنصبغ الفقرة كلها أحمر في وشه — بنهدّي اللون ونشيل الخط المتموّج */
      if(soft && cls === 'no'){ col = '#9A6B62'; deco = ';text-decoration:none'; }
      out += '<span class="rw sw ' + cls + '" data-w="' + esc(disp.replace(/[\u2019\u2018]/g, "'").replace(/[^A-Za-z'\-]/g, '').replace(/^['\-]+|['\-]+$/g, '')) + '" style="color:' + col + deco + ';cursor:pointer">' + esc(disp) + '</span> ';
    }
    return out;
  }

  /* ===== محرك واحد للقراءة في كل مكان =====
     نفس التسجيل (voice-takes)، نفس دالة stt، نفس الحكم (SqJudge)، ونفس كارت القراءة.
     أي شاشة فيها «اقرا بصوتك» بتستخدم الدوال دي، مفيش مُقيّم تاني. */
  var ASK = { on:false, where:'', cb:null, at:0, busy:false };
  function askEls(where){
    if(where === 'exam') return { btn: document.getElementById('examMicBtn'), cap: document.getElementById('examMicCap'), out: document.getElementById('examHeard') };
    if(where === 'story') return { btn: BOX ? BOX.querySelector('#sqMic') : null, cap: BOX ? BOX.querySelector('#sqCap') : null, out: BOX ? BOX.querySelector('#sqHeard') : null };
    return { btn: document.getElementById('qzMic'), cap: document.getElementById('qzMicCap'), out: document.getElementById('qzHeard') };
  }
  function accCard(o){
    o = o || {};
    var jd = o.jd || { pct: 0, words: [], spoken: false };
    var btns = (o.buttons || []).map(function(b, i){
      return '<button type="button" class="sq-btn' + (b.ghost ? ' ghost' : '') + '" data-acc="' + i + '"' +
             (b.primary ? ' style="font-size:1.02rem;padding:15px 18px"' : '') + '>' + esc(b.label) + '</button>';
    }).join('');
    return '<div class="rw-card" style="animation:ac-pop .45s ease;margin-top:10px">' +
      (o.emoji ? '<div style="text-align:center;font-size:2.4rem;line-height:1;margin:2px 0 6px">' + o.emoji + '</div>' : '') +
      (o.head ? '<div style="text-align:center;font-weight:900;font-size:1rem;color:#1E6B49;margin:0 0 8px">' + esc(o.head) + '</div>' : '') +
      (o.sub ? '<div style="text-align:center;font-size:.8rem;font-weight:800;color:#8C7B8A;margin:0 0 10px;line-height:1.7">' + o.sub + '</div>' : '') +
      '<div class="rw-para" dir="ltr">' + colourPara(String(o.para || ''), jd, jd.pct < 70) + '</div>' +
      '<div class="rw-score" dir="ltr"' + (jd.pct < 70 ? ' style="color:#8C7B8A"' : '') + '>' + jd.pct + ' / 100</div>' +
      '<div class="rw-praise">' + praiseFor(jd.pct) + '</div>' +
      '<div class="rw-tail">دوس على أي كلمة تسمع نطقها 👆</div>' +
      (btns ? '<div class="sq-foot">' + btns + '</div>' : '') +
    '</div>';
  }
  function accBind(root, buttons){
    if(!root) return;
    var bs = root.querySelectorAll('[data-acc]');
    for(var i = 0; i < bs.length; i++){
      (function(b){
        b.onclick = function(){
          var k = Number(b.getAttribute('data-acc'));
          var f = buttons && buttons[k] && buttons[k].fn;
          if(typeof f === 'function') f();
        };
      })(bs[i]);
    }
  }
  function askStart(where, cb){
    if(ASK.on){ askStop(); return; }
    if(ASK.busy) return;
    var e = askEls(where);
    ASK.on = true; ASK.where = where; ASK.cb = cb; ASK.at = Date.now();
    try{ if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(x){}
    if(e.btn) e.btn.classList.add('rec');
    if(e.cap){ e.cap.textContent = 'بسمعك... اتكلم'; e.cap.className = 'mic-cap'; }
    if(e.out) e.out.innerHTML = '';
    try{ sttWarm(); }catch(x){}
    var md = navigator.mediaDevices;
    if(!md || !md.getUserMedia){
      ASK.on = false;
      if(e.cap){ e.cap.textContent = 'الميكروفون مش متاح هنا 🎤'; e.cap.className = 'mic-cap bad'; }
      return;
    }
    md.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}}).catch(function(){
      ASK.on = false;
      if(e.cap){ e.cap.textContent = 'الميكروفون مش متاح — اسمح للميكروفون 🎤'; e.cap.className = 'mic-cap bad'; }
    });
  }
  function askStop(){
    if(!ASK.on) return;
    ASK.on = false;
    var e = askEls(ASK.where);
    if(e.btn) e.btn.classList.remove('rec');
    var at = ASK.at, cb = ASK.cb;
    ASK.cb = null;
    try{ if(window.__vtStopTake) window.__vtStopTake(); }catch(x){}
    if(e.cap){ e.cap.className = 'mic-cap wait'; e.cap.innerHTML = 'جاري تجهيز صوتك<span class="dt">.</span><span class="dt">.</span><span class="dt">.</span>'; }
    ASK.busy = true;
    var tries = 0;
    (function waitBlob(){
      var t = window.__lastTake;
      if(!t || !t.blob || !t.blob.size || (t.at || 0) < at - 50){
        if(++tries < 20){ setTimeout(waitBlob, 150); return; }
        ASK.busy = false;
        if(e.cap){ e.cap.textContent = 'مسمعتش حاجة — جرّب تاني 🎤'; e.cap.className = 'mic-cap bad'; }
        if(cb) cb('', 'noblob');
        return;
      }
      sttTranscribe(t.blob, function(txt){
        ASK.busy = false;
        if(e.cap){
          if(txt){ e.cap.textContent = 'سمعتك! تمام 👏'; e.cap.className = 'mic-cap ok'; }
          else { e.cap.textContent = (STT_STATE === 'timeout') ? 'السيرفر اتأخر — جرّب تاني 🙏' : 'مقدرتش أسمع كلام واضح — جرّب تاني'; e.cap.className = 'mic-cap bad'; }
        }
        if(cb) cb(txt || '', STT_STATE);
      });
    })();
  }
  window.AccSpeak = {
    toggle: function(where, cb){ if(ASK.on) askStop(); else askStart(where, cb); },
    isOn: function(){ return ASK.on; },
    card: accCard,
    bind: accBind,
    judge: judgeRead
  };
  /* دوس على أي كلمة في كارت التقييم بره القارئ = تسمع نطقها من ملفاتنا */
  document.addEventListener('click', function(e){
    var el = e.target && e.target.closest ? e.target.closest('#qzHeard .sw, #examHeard .sw') : null;
    if(!el) return;
    e.preventDefault(); e.stopPropagation();
    try{ sayWord(el.getAttribute('data-w') || el.textContent, el); }catch(x){}
  }, true);

  function finishRead(heard){
    var st = state.story;
    var para = (st.chapter_paragraphs || [])[state.i] || '';
    var jd = judgeRead(para, heard);
    try{ if(jd.spoken && window.__accTakeScore) window.__accTakeScore(jd.pct); }catch(e){}
    if(!jd.spoken){
      /* مفيش كلام اتعرف عليه: مفيش مقارنة، فمفيش ألوان ولا درجة — بنقول له جرّب تاني */
      BOX.innerHTML =
        '<button type="button" class="sq-x" id="sqX">✕</button>' +
        '<div class="rw-card">' +
          '<div class="rw-para" dir="ltr" style="color:#8C7B8A">' + esc(para) + '</div>' +
          '<div class="rw-praise" style="color:#8E3856">مقدرتش أسمع كلام أقارنه بالفقرة 🎤</div>' +
          '<div class="rw-tail">دوس على الميك واقرا الفقرة تاني، وخلي صوتك واضح.</div>' +
          recDiagHtml() +
          '<div class="sq-foot"><button type="button" class="sq-btn" id="sqAgain">🎤 جرّب تاني</button></div>' +
        '</div>';
      BOX.querySelector('#sqX').onclick = close;
      BOX.querySelector('#sqAgain').onclick = function(){ renderReader(); };
      return;
    }
    var sc = { pct: jd.pct };
    markRead(st);
    var quizOk = quizPassed(st);
    var next = nextStoryAfter(st);
    var praise = praiseFor(jd.pct);
    var nextOpen = !!next && !(typeof QG !== 'undefined' && QG && QG.locked && QG.locked.has && QG.locked.has(next.id));
    var head = quizOk ? 'خلصت القصة كلها!' : 'سجلت الشابتر بصوتك!';
    var sub = quizOk
      ? (next ? 'القراءة والاختبار تمام — القصة اللي بعدها مستنياك 👇' : 'القراءة والاختبار تمام — دي آخر قصة في المستوى 🏆')
      : 'القراءة اتسجلت ✅ — فاضل الاختبار وهتكون خلصتها';
    var btns = '';
    if(quizOk && next && nextOpen){
      /* الاختبار متعدّي: التقدّم للقصة اللي بعدها هو الزرار الأساسي */
      btns = '<button type="button" class="sq-btn" id="sqGoNext" style="font-size:1.02rem;padding:15px 18px">➡️ القصة اللي بعدها: ' + esc(storyName(next)) + '</button>'
           + '<button type="button" class="sq-btn ghost" id="sqAgain">اقرأ فقرة تانية</button>';
    } else if(!quizOk){
      btns = '<button type="button" class="sq-btn" id="sqGoQuiz" style="font-size:1.02rem;padding:15px 18px">🎯 اختبر نفسك</button>'
           + '<button type="button" class="sq-btn ghost" id="sqAgain">اقرأ فقرة تانية</button>';
    } else {
      btns = '<button type="button" class="sq-btn ghost" id="sqAgain">اقرأ فقرة تانية</button>';
    }
    BOX.innerHTML =
      '<button type="button" class="sq-x" id="sqX">✕</button>' +
      '<div class="rw-card" style="animation:ac-pop .45s ease">' +
        '<div style="text-align:center;font-size:2.7rem;line-height:1;margin:2px 0 6px;animation:qzPulse 1.1s ease-in-out 2">' + (quizOk ? '🎉' : '👏') + '</div>' +
        '<div style="text-align:center;font-weight:900;font-size:1.06rem;color:#1E6B49;margin:0 0 3px">' + head + '</div>' +
        '<div style="text-align:center;font-size:.82rem;font-weight:800;color:#8C7B8A;margin:0 0 10px;line-height:1.7">' + sub + '</div>' +
        '<div class="rw-para" dir="ltr">' + colourPara(para, jd, jd.pct < 70) + '</div>' +
        '<div class="rw-score" dir="ltr"' + (jd.pct < 70 ? ' style="color:#8C7B8A"' : '') + '>' + sc.pct + ' / 100</div>' +
        '<div class="rw-praise">' + praise + '</div>' +
        '<button type="button" class="rw-hear" id="sqHear">🔊 اسمع صوتك</button>' +
        '<div class="rw-tail">دوس على أي كلمة تسمع نطقها 👆</div>' +
        recDiagHtml() +
        '<div class="sq-foot">' + btns + '</div>' +
      '</div>';
    BOX.querySelector('#sqX').onclick = close;
    try{ sessionStorage.setItem('sq_reader_state', JSON.stringify({ l: st.id, i: state.i, heard: jd.heard, at: Date.now() })); }catch(e){}
    var hb = BOX.querySelector('#sqHear');
    if(hb) hb.onclick = function(){ try{ if(window.__vtHear) window.__vtHear(); else if(typeof showToast === 'function') showToast('مفيش تسجيل محفوظ للتشغيل'); }catch(e){} };
    var g = BOX.querySelector('#sqAgain'); if(g) g.onclick = function(){ state.i = 0; renderReader(); };
    var q = BOX.querySelector('#sqGoQuiz'); if(q) q.onclick = function(){ openQuiz(); };
    var nx = BOX.querySelector('#sqGoNext');
    if(nx) nx.onclick = function(){ nx.disabled = true; goStory(next); };
  }
  function nextPara(){
    var ps = state.story.chapter_paragraphs || [];
    if(state.i < ps.length - 1){ state.i++; renderReader(); return; }
    markRead(state.story);
    var st = state.story;
    BOX.innerHTML =
      '<button type="button" class="sq-x" id="sqX">✕</button>' +
      '<div class="sq-score"><div class="big">🎉</div>' +
      '<div class="sub">خلصت الفصل كله!</div>' +
      '<div class="msg">' + ((state.recs || 0)
          ? ('سجلت ' + state.recs + ' قسم بصوتك 👏')
          : 'لسه ما سجلتش ولا قسم — مفيش تقييم غير لما تسجّل.') + '</div>' +
      '<div class="sq-foot"><button type="button" class="sq-btn" id="sqGoQuiz">🎯 اختبر نفسك</button>' +
      '<button type="button" class="sq-btn ghost" id="sqAgain">اقرأ تاني</button></div></div>';
    BOX.querySelector('#sqX').onclick = close;
    BOX.querySelector('#sqGoQuiz').onclick = function(){ openQuiz(); };
    BOX.querySelector('#sqAgain').onclick = function(){ state.i = 0; renderReader(); };
  }
  function toggleTake(){
    if(TAKE.on){ stopTake(true); return; }
    /* أي كلام من صوت الجهاز يتوقف قبل ما الميك يفتح: مفيش تعارض بين الاتنين */
    try{ if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){}
    TAKE.on = true;
    TAKE.at = Date.now();
    var b = BOX.querySelector('#sqMic'); if(b) b.classList.add('rec');
    var c = capEl(); if(c){ c.textContent = 'بسمعك... اتكلم'; c.className = 'mic-cap'; }
    var h = BOX.querySelector('#sqHeard'); if(h) h.textContent = '';
    MM.spoke = false;
    meterStart(); recStart();
    /* الميك بيقف لوحده: سكات 1.3 ثانية بعد ما بدأ يتكلم = خلص كلامه، والنتيجة تظهر على طول */
    /* مفيش وقف تلقائي خالص: التسجيل بيخلص لما هو يدوس على الميك.
       المؤقت اللي كان بيوقف على السكات اتشال لأنه كان بيقطع عليه وهو بيقرا. */
    TAKE.sig = ''; TAKE.lastHeard = Date.now(); TAKE.words = 0; MM.quietSince = 0;
  }
  function stopTake(judge){
    if(!TAKE.on) return;
    TAKE.on = false;
    var b = BOX.querySelector('#sqMic'); if(b) b.classList.remove('rec');
    var heard = (REC_TEXT || '').trim();
    var wasReal = MM.real;
    var tookMs = TAKE.at ? (Date.now() - TAKE.at) : 0;
    /* لو الجهاز مش بيقيس الصوت أصلاً (iOS/Safari) ما ينفعش نقول له «صوتك واطي» —
       بنقبل إنه اتكلم لو ساب الميك شغال وقت معقول، وبنسيبه يكمّل */
    /* من غير كلام اتعرّف عليه مفيش مقارنة ومفيش درجة: نقول له حاول تاني
       بدل ما نطلّع نتيجة من الفراغ */
    var spoke = /[A-Za-z]{2,}/.test(heard);
    TAKE.at = 0;
    meterStop(); recStop();
    /* بنقفل المسجل نفسه عشان الملف يتقفل، وبعدها بنستنى البلوب */
    try{ if(window.__vtStopTake) window.__vtStopTake(); }catch(e){}
    var h = BOX.querySelector('#sqHeard'), c = capEl();
    if(!judge){
      if(c){ c.textContent = 'دوس على الميك واقرأ الفقرة بصوتك 👇'; c.className = 'mic-cap'; }
      return;
    }
    if(!spoke){
      if(MM.spoke || wasReal){
        /* سمعنا صوت بس مفيش كلام اتعرف عليه: بنقول الحقيقة مش بنخترع نتيجة */
        if(c){ c.textContent = 'سمعت صوت بس مش كلام واضح — جرّب تاني 🙏'; c.className = 'mic-cap bad'; }
        try{ if(typeof showToast === 'function') showToast('🎤 مسمعتش كلام أقارنه — جرّب تاني'); }catch(e){}
      } else {
        if(c){ c.textContent = 'مقدرتش أسمعك — دوس على الميك واتكلم'; c.className = 'mic-cap'; }
        try{ if(typeof showToast === 'function') showToast('🎤 جرّب تاني، ودوس على الميك الأول'); }catch(e){}
      }
      if(h) h.innerHTML = recDiagHtml();
      /* المتصفح ما رجّعش كلام: بنبعت نفس التسجيل للسيرفر ونقارن النص اللي يرجع */
      if(STT_ON){
        /* الملف بيقفل بعد لحظة من إيقاف المسجل، فبنستنى البلوب شوية قبل ما نبعت */
        var tries = 0;
        var sendIt = function(){
          var blob = (window.__lastTake && window.__lastTake.blob) || null;
          if(!blob || !blob.size){
            if(++tries < 14){ setTimeout(sendIt, 150); return; }
            if(h) h.innerHTML = recDiagHtml();
            return;
          }
          /* حالة انتظار واحدة أنيقة: مفيش أرقام بتعد، بس نقط بتتنفس */
          if(c){ c.className = 'mic-cap wait'; c.innerHTML = 'جاري تجهيز صوتك<span class="dt">.</span><span class="dt">.</span><span class="dt">.</span>'; }
          sttTranscribe(blob, function(txt){
            if(txt && state && state.kind === 'read'){ try{ finishRead(txt); return; }catch(e){} }
            if(txt && state && state.kind === 'quiz'){ try{ creditSpeak(txt); return; }catch(e){} }
            if(c){
              c.textContent = (STT_STATE === 'timeout')
                ? 'السيرفر اتأخر — جرّب تاني 🙏'
                : 'مقدرتش أسمع كلام أقارنه — جرّب تاني';
              c.className = 'mic-cap bad';
            }
            if(h) h.innerHTML = recDiagHtml();
          });
        };
        sendIt();
      }
      return;
    }
    if(state && state.kind === 'read') state.recs = (state.recs || 0) + 1;
    if(c){ c.textContent = 'سمعتك! تمام 👏'; c.className = 'mic-cap ok'; }
    if(h) h.textContent = heard ? ('«' + heard + '»') : '';
    setTimeout(function(){
      if(!state) return;
      if(state.kind === 'read') finishRead(heard);
      else if(state.kind === 'quiz') creditSpeak(heard);
    }, 650);
  }

  /* صوت التنبيه العربي: مسار التطبيق (speakText → كليبات مسجلة → TTS الجهاز) بيشيل كل
     حرف مش إنجليزي، فمستحيل يقرا جملة عربي. دي أصغر حاجة تقراها: صوت الجهاز العربي نفسه،
     وبيتوقف أول ما الميك يفتح، وما بيتكلمش فوق تسجيل شغال. */
  var LAST_SAY = 0;
  function sayAr(text){
    try{
      if(TAKE && TAKE.on) return;
      if(MM.where === 'sq') return;
      var now = Date.now();
      if(now - LAST_SAY < 6000) return;
      var syn = window.speechSynthesis;
      if(!syn) return;
      var v = null, list = [];
      try{ list = syn.getVoices() || []; }catch(e){}
      for(var i = 0; i < list.length; i++){
        if(/^ar/i.test(list[i].lang || '')){ v = list[i]; if(/EG|SA|AE/i.test(list[i].lang)) break; }
      }
      if(!v) return;                        /* مفيش صوت عربي على الجهاز: السطر المكتوب هو اللي بيفضل */
      try{ syn.cancel(); }catch(e){}
      try{ if(typeof window.pauseSpeaking === 'function') window.pauseSpeaking(); }catch(e){}
      var u = new SpeechSynthesisUtterance(String(text));
      try{ u.lang = v.lang || 'ar-EG'; }catch(e){}
      try{ u.voice = v; }catch(e){}
      try{ u.rate = 0.95; }catch(e){}
      LAST_SAY = now;
      syn.speak(u);
    }catch(e){}
  }

  /* ================= quiz ================= */
  function openQuiz(){
    var st = currentStory(); if(!st) return;
    var qs = (st.questions || []).slice();
    if(!qs.length){
      try{ if(typeof showToast === 'function') showToast('مفيش أسئلة على القصة دي'); }catch(e){}
      return;
    }
    state = { kind:'quiz', story:st, qs:qs, i:0, score:0, done:0, answered:false };
    show();
    /* لو أي حاجة وقعت في الرسم: نقفل الطبقة فوراً، عشان ما تفضلش شاشة فاضية قافلة التطبيق */
    try{ renderQ(); }catch(e){ try{ close(); }catch(e2){} }
  }
  function renderQ(){
    var st = state.story, q = state.qs[state.i], n = state.qs.length;
    var pct = Math.round((state.i / n) * 100);
    var head = '<button type="button" class="sq-x" id="sqX">✕</button>' +
      '<div class="sq-h" style="display:block;text-align:center">'
        + '<b style="display:block;width:auto">' + esc(st.title_en) + '</b>'
        + '<span style="display:block;width:auto">' + esc(st.title_ar) + '</span></div>' +
      '<div class="sq-prog"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sq-qn">سؤال ' + (state.i + 1) + ' من ' + n + '</div>';
    state.answered = false;
    if(q.type === 'mcq'){
      var opts = '';
      (q.options || []).forEach(function(o){
        opts += '<button type="button" class="sq-opt" data-id="' + esc(o.id) + '">' + esc(o.text) + '</button>';
      });
      BOX.innerHTML = head +
        '<div class="sq-prompt">' + esc(q.prompt_en) + '</div>' +
        '<div class="sq-prompt-ar">' + esc(q.prompt_ar) + '</div>' + opts +
        '<div class="sq-fb" id="sqFb"></div>' +
        '<div class="sq-foot"><button type="button" class="sq-btn" id="sqNextQ" disabled>التالي</button></div>';
      BOX.querySelector('#sqX').onclick = close;
      Array.prototype.forEach.call(BOX.querySelectorAll('.sq-opt'), function(btn){
        btn.onclick = function(){ answerMcq(btn.getAttribute('data-id')); };
      });
      BOX.querySelector('#sqNextQ').onclick = function(){ state.i++; if(state.i >= state.qs.length) renderEnd(); else renderQ(); };
    } else {
      BOX.innerHTML = head +
        '<div class="sq-prompt">' + esc(q.prompt_en) + '</div>' +
        '<div class="sq-prompt-ar">' + esc(q.prompt_ar) + '</div>' +
        '<div class="sq-read cur" style="margin-top:10px">' + esc(q.sentence_en) + '</div>' +
        '<div class="mic-wrap">' +
          '<button type="button" class="mic-btn" id="sqMic"><i class="fa-solid fa-microphone"></i></button>' +
          '<div class="mic-bars" id="sqBars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
          '<div class="mic-cap" id="sqCap">دوس على الميك واقرأ الجملة 👇</div>' +
        '</div>' +
        '<div class="sq-heard" id="sqHeard"></div>' +
        '<div class="sq-fb" id="sqFb"></div>' +
        '<div class="sq-foot"><button type="button" class="sq-btn" id="sqNextQ" disabled>التالي</button></div>';
      BOX.querySelector('#sqX').onclick = close;
      BOX.querySelector('#sqMic').onclick = function(){ toggleTake(); };
      BOX.querySelector('#sqNextQ').onclick = function(){ state.i++; if(state.i >= state.qs.length) renderEnd(); else renderQ(); };
    }
  }
  /* ===== درس/اختبار: نفس المحرك ونفس الكارت ===== */
  window.accSpeakQuiz = function(){
    var r = QG.run; if(!r) return;
    var q = r.qs[r.i]; if(!q || q.type !== 'speak') return;
    var out = document.getElementById('qzHeard');
    window.AccSpeak.toggle('quiz', function(txt){
      var jd = judgeRead(String(q.text || ''), txt);
      var pass = !!jd.spoken && jd.pct >= 60;
      var btns = [];
      if(pass){
        r.locked = true; r.score++;
        btns.push({ label: (r.i >= r.qs.length - 1) ? 'شوف النتيجة 🏁' : 'التالي ⬅️', primary:true, fn:function(){ qgNext(); } });
      } else {
        btns.push({ label:'🎤 جرّب تاني', primary:true, fn:function(){ window.accSpeakQuiz(); } });
      }
      if(out){ out.innerHTML = accCard({ para:String(q.text || ''), jd:jd, head: pass ? 'نطقك تمام 👏' : 'قريب، ركّز على الكلمات المعلّمة', buttons: btns }); accBind(out, btns); }
      if(pass){ var fb = document.getElementById('qzFb'); if(fb){ fb.className = 'qz-fb ok'; fb.innerHTML = '✅ تمام!'; } }
    });
  };
  /* الامتحان: التقييم من السيرفر بس (مفيش تعرّف المتصفح في أي درجة)،
     ومفيش سؤال بيعطّل الطالب: لو السيرفر فشل مرتين على نفس السؤال بيتعلّم «لم يتم التقييم»
     وبيعدّي، والسؤال ما بيتحسبش لا له ولا عليه. */
  window.accSpeakExam = function(){
    var ex = currentExam; if(!ex) return;
    var q = ex.questions[ex.index]; if(!q || q.type !== 'speak') return;
    var out = document.getElementById('examHeard');
    var ungarded = function(){
      var html = '<div class="rw-card" style="animation:ac-pop .45s ease;margin-top:10px">' +
        '<div style="text-align:center;font-size:2.2rem;line-height:1;margin:2px 0 6px">🕓</div>' +
        '<div style="text-align:center;font-weight:900;font-size:1rem;color:#8C7B8A;margin:0 0 8px">لم يتم التقييم</div>' +
        '<div class="rw-para" dir="ltr" style="color:#8C7B8A">' + esc(String(q.text || '')) + '</div>' +
        '<div style="text-align:center;font-size:.82rem;font-weight:800;color:#8C7B8A;line-height:1.8;margin-top:8px">' +
          'السيرفر ما قدرش يقيّم السؤال ده، فمش محسوب لك ولا عليك.<br>كمّل عادي، والنتيجة هتوضّح كام سؤال ما اتقيّمش.' +
        '</div>' +
      '</div>';
      if(out) out.innerHTML = html;
      var btn = document.getElementById('examMicBtn');
      if(btn){ btn.classList.remove('correct-answer','wrong-answer'); btn.disabled = true; }
      var nx = document.getElementById('examNextBtn');
      if(nx) nx.disabled = false;
    };
    window.AccSpeak.toggle('exam', function(txt){
      if(ex.srvFailAt !== ex.index){ ex.srvFail = 0; ex.srvFailAt = ex.index; }
      if(!txt){
        ex.srvFail = (ex.srvFail || 0) + 1;
        if(ex.srvFail >= 2){
          ex.pendingAnswer = 'speak_ungraded';
          ex.ungraded = (ex.ungraded || 0) + 1;
          ungarded();
          return;
        }
        if(out) out.innerHTML = '<div style="font-weight:800;color:#8E3856;font-size:.86rem;line-height:1.8">مقدرتش أسمع جملة أقيّمها — دوس على الميك وجرّب تاني 🎤<br><span style="color:#8C7B8A;font-size:.8rem">لو السيرفر واقع تاني، السؤال هيتعلّم «لم يتم التقييم» وتكمّل عادي.</span></div>';
        var b2 = document.getElementById('examMicBtn'); if(b2) b2.disabled = false;
        return;
      }
      ex.srvFail = 0;
      var jd = judgeRead(String(q.text || ''), txt);
      var th = (typeof SPEAK_PASS === 'number') ? SPEAK_PASS : 0.6;
      var pass = !!jd.spoken && (jd.pct / 100) >= th;
      if(pass) ex.pendingAnswer = 'speak_ok';
      else if(ex.pendingAnswer === undefined){ ex.speakTries = (ex.speakTries || 0) + 1; if(ex.speakTries >= 2) ex.pendingAnswer = 'speak_bad'; }
      var btn = document.getElementById('examMicBtn');
      if(btn){ btn.classList.remove('correct-answer','wrong-answer'); btn.classList.add(pass ? 'correct-answer' : 'wrong-answer'); btn.disabled = false; }
      var nx = document.getElementById('examNextBtn');
      if(nx && (pass || ex.pendingAnswer === 'speak_bad')) nx.disabled = false;
      if(out) out.innerHTML = accCard({ para:String(q.text || ''), jd:jd, head: pass ? 'نطقك تمام 👏' : 'قريب، ركّز على الكلمات المعلّمة', buttons: [] });
    });
  };
  function creditSpeak(heard){
    if(!state || state.answered) return;
    state.answered = true;
    state.done = (state.done || 0) + 1;
    var q = state.qs[state.i] || {};
    var tgt = String(q.sentence_en || q.text || q.prompt || '');
    var jd = judgeRead(tgt, heard || '');
    var pass = !!jd.spoken && jd.pct >= 60;
    if(pass) state.score++;
    var fb = BOX.querySelector('#sqFb');
    if(fb){ fb.className = 'sq-fb ' + (pass ? 'ok' : 'no'); fb.textContent = pass ? '✅ سمعتك، تمام' : 'سمعتك — بصّ على الكلمات المعلّمة 👇'; }
    var nx = BOX.querySelector('#sqNextQ'); if(nx) nx.disabled = false;
    var host = BOX.querySelector('#sqHeard');
    if(host && tgt){
      var btns = [];
      if(!pass) btns.push({ label:'🎤 جرّب تاني', primary:true, fn:function(){ state.answered = false; state.done = Math.max(0, (state.done || 1) - 1); if(state.score > 0 && pass) state.score--; renderQ(); } });
      host.innerHTML = accCard({ para: tgt, jd: jd, head: pass ? 'نطقك تمام 👏' : 'قريب، ركّز على الكلمات المعلّمة', buttons: btns });
      accBind(host, btns);
    }
  }
  function answerMcq(picked){
    if(state.answered) return;
    state.answered = true;
    state.done = (state.done || 0) + 1;
    var q = state.qs[state.i];
    var ok = String(picked) === String(q.correct);
    if(ok) state.score++;
    var rightText = '';
    Array.prototype.forEach.call(BOX.querySelectorAll('.sq-opt'), function(b){
      var id = b.getAttribute('data-id');
      if(id === String(q.correct)){ b.classList.add('right'); rightText = b.textContent; }
      else if(id === String(picked)) b.classList.add('wrong');
      else b.classList.add('dim');
      b.disabled = true;
    });
    var fb = BOX.querySelector('#sqFb');
    if(fb){
      fb.className = 'sq-fb ' + (ok ? 'ok' : 'no');
      fb.textContent = ok ? '✅ إجابة صح' : ('❌ الإجابة الصح: ' + rightText);
    }
    var nx = BOX.querySelector('#sqNextQ'); if(nx) nx.disabled = false;
  }
  function renderEnd(){
    var total = state.qs.length;
    var d = displayScore(state.score, total, state.done);
    var st = state.story;
    var passed = state.score >= total;
    if(passed) markQuizPass(st);
    var msg = passed
      ? 'اختار قسم وسجل عليه 🎙️'
      : (state.done ? 'قربت. لازم 10 من 10 عشان تفتح القراءة والتسجيل — جرّب تاني.' : 'ما جاوبتش ولا سؤال، فمفيش تقييم.');
    var next = passed ? nextStoryAfter(st) : null;
    var nextOpen = !!next && !(typeof QG !== 'undefined' && QG && QG.locked && QG.locked.has && QG.locked.has(next.id));
    BOX.innerHTML =
      '<button type="button" class="sq-x" id="sqX">✕</button>' +
      '<div class="sq-score">' +
        (passed ? '<div style="text-align:center;font-size:2.7rem;line-height:1;margin:2px 0 6px;animation:qzPulse 1.1s ease-in-out 2">🎉</div>' : '') +
        '<div class="big">' + (d.shown == null ? '—' : (d.shown + ' / ' + d.total)) + '</div>' +
        '<div class="sub">' + (passed ? 'عدّيت الاختبار!' : (d.pct == null ? 'مفيش تقييم' : ('التقييم ' + d.pct + '%'))) + '</div>' +
        '<div class="msg">' + esc(passed ? ((next && nextOpen) ? 'القصة اللي بعدها مستنياك 👇' : 'سجّل الشابتر بصوتك وهتكون خلّصتها 🎙️') : msg) + '</div>' +
        '<div class="sq-chip">' + esc(st.title_en) + '</div>' +
        '<div class="sq-foot">' +
          (passed && next && nextOpen
            ? '<button type="button" class="sq-btn" id="sqGoNext" style="font-size:1.02rem;padding:15px 18px">➡️ القصة اللي بعدها: ' + esc(storyName(next)) + '</button>'
              + '<button type="button" class="sq-btn ghost" id="sqGoRead">🎙️ سجّل الشابتر</button>'
            : (passed ? '<button type="button" class="sq-btn teal" id="sqGoRead">🎙️ اختار قسم وسجل</button>' : '')) +
          '<button type="button" class="sq-btn ghost" id="sqAgain">جرّب تاني</button>' +
          '<button type="button" class="sq-btn" id="sqDone">تمام</button>' +
        '</div></div>';
    BOX.querySelector('#sqX').onclick = close;
    BOX.querySelector('#sqDone').onclick = close;
    BOX.querySelector('#sqAgain').onclick = function(){ openQuiz(); };
    var gr = BOX.querySelector('#sqGoRead');
    if(gr) gr.onclick = function(){ try{ openReader(); }catch(e){} };
    var gq = BOX.querySelector('#sqGoNext');
    if(gq) gq.onclick = function(){ gq.disabled = true; goStory(next); };
    if(passed) try{ sayAr('اختار قسم وسجل عليه بصوتك'); }catch(e){}
  }

  /* ============ تسلسل القصص: الاختبار والتسجيل على السيرفر ============ */
  var SQ_HAS_REC = null, SQ_MIGRATED = false;
  function sqClient(){ try{ if(typeof _supabase !== 'undefined' && _supabase) return _supabase; }catch(e){} return null; }
  function myCode(){ try{ return (typeof studentCode !== 'undefined' && studentCode) ? String(studentCode) : ''; }catch(e){ return ''; } }
  /* ٢٧ ديسمبر (قاعدته): القفل بيمشي على الوضع اللي هو فيه. ملك في وضعه = مفيش قفل،
     وفي «عرض كطالب» بيتعامل طالب عادي بالظبط. مفيش استثناء مكتوب بالاسم. */
  function isTeacher(){
    try{
      if(typeof qgIsAdminView === 'function') return !!qgIsAdminView();
      return document.body.classList.contains('is-king');
    }catch(e){ return false; }
  }
  function progOf(id){ try{ var p = (typeof QG !== 'undefined' && QG.progress) ? QG.progress[id] : null; return p || null; }catch(e){ return null; } }
  /* العمود الجديد: لو لسه مش موجود في الداتابيز، الشرط بيتشال بدل ما يقفل القصص على الطلبة */
  async function probeRec(){
    if(SQ_HAS_REC !== null) return SQ_HAS_REC;
    var c = sqClient();
    if(!c) return (SQ_HAS_REC = false);
    try{ var r = await c.from('lesson_progress').select('story_recorded').limit(1); SQ_HAS_REC = !r.error; }
    catch(e){ SQ_HAS_REC = false; }
    return SQ_HAS_REC;
  }
  async function pushRow(st, patch){
    var c = sqClient(), code = myCode();
    if(!c || !code) return false;
    try{
      var now = new Date().toISOString(), prev = progOf(st.id) || {};
      var row = {
        student_code: code, lesson_id: st.id,
        passed: true,
        quiz_passed: !!(patch && patch.quiz_passed) || !!prev.quiz_passed,
        best_score: Math.max(prev.best_score || 0, (patch && patch.best_score) || 0),
        attempts: (prev.attempts || 0) + ((patch && patch.attempt) ? 1 : 0),
        updated_at: now,
        passed_at: prev.passed_at || now
      };
      if(patch && patch.story_recorded && SQ_HAS_REC !== false) row.story_recorded = true;
      var r = await c.from('lesson_progress').upsert(row, { onConflict: 'student_code,lesson_id' });
      if(r && r.error){ return false; }
      try{ QG.progress[st.id] = Object.assign({}, prev, row); }catch(e){}
      return true;
    }catch(e){ return false; }
  }
  /* مرة واحدة: أي نجاح محفوظ على الجهاز من قبل يترفع للسيرفر عشان ما يضيعش */
  async function migrateLocal(){
    if(SQ_MIGRATED) return;
    SQ_MIGRATED = true;
    try{ if(localStorage.getItem('sq_pass_migrated') === '1') return; }catch(e){}
    await probeRec();
    for(var i = 0; i < STORIES.length; i++){
      var st = STORIES[i], had = false;
      try{ had = localStorage.getItem('sq_pass_' + st.id) === '1'; }catch(e){}
      if(!had) continue;
      var prev = progOf(st.id);
      if(prev && prev.quiz_passed) continue;
      await pushRow(st, { quiz_passed: true, best_score: 10, attempt: true });
    }
    try{ localStorage.setItem('sq_pass_migrated', '1'); }catch(e){}
  }
  async function applyStoryLocks(){
    /* المدرس والأدمن مفيش عليهم أقفال — وأي قفل قديم متعلّق من جلسة طالب بنشيله */
    if(!myCode() || isTeacher()){ try{ if(QG && QG.locked && QG.locked.clear) QG.locked.clear(); }catch(e){} return; }
    await probeRec();
    try{ if(typeof qgLoadProgress === 'function') await qgLoadProgress(); }catch(e){}
    var list = (typeof lessons !== 'undefined' && lessons) ? lessons : [];
    var chain = list.filter(function(l){ return !!BY_ID[String(l.id)]; });
    /* أبعد قصة خلّصها الطالب بالكامل (اختبار + تسجيل) = كل اللي قبلها مفتوح، واللي بعدها مقفول */
    var frontier = 0;
    for(var i = 0; i < chain.length; i++){
      var row = progOf(chain[i].id);
      var okQuiz = !!(row && (row.quiz_passed || row.passed));
      var okRec = (SQ_HAS_REC === false) ? true : !!(row && row.story_recorded);
      if(i === 0 || (okQuiz && okRec)) frontier = i;
    }
    for(var j = frontier + 1; j < chain.length; j++){
      try{ if(QG && QG.locked && QG.locked.add) QG.locked.add(chain[j].id); }catch(e){}
    }
  }
  var _qp = window.qgPrepare;
  if(typeof _qp === 'function'){
    window.qgPrepare = async function(){
      var r = await _qp.apply(this, arguments);
      try{ await applyStoryLocks(); }catch(e){}
      return r;
    };
  }
  /* شاشة القفل الخاصة بالقصة: بتقول السبب الحقيقي (اختبار ناقص ولا تسجيل ناقص) وبتوديه على الخطوة */
  function storyLockedView(lesson, prev, okQuiz){
    var box = document.getElementById('wordsContainer');
    if(!box || !prev) return;
    var ghost = '', i;
    for(i = 0; i < 6; i++) ghost += '<div class="ghost-card"><div class="ghost-line w60"></div><div class="ghost-line w40"></div><div class="ghost-line w80"></div></div>';
    var desc = 'قبل «' + esc(lesson.name) + '» لازم تخلّص «' + esc(prev.name) + '» كاملة: '
      + (okQuiz ? 'ناقصك تسجيل الشابتر بس 🎤 — الترتيب حر، بس الاتنين مطلوبين.'
                : 'ناقصك الاختبار وتسجيل الشابتر — الترتيب حر، بس الاتنين مطلوبين.');
    var btn = okQuiz
      ? '<button type="button" class="qz-go" onclick="__sqGoto(' + prev.id + ',&#39;read&#39;)">🎤 سجّل شابتر «' + esc(prev.name) + '»</button>'
      : '<button type="button" class="qz-go" onclick="__sqGoto(' + prev.id + ',&#39;quiz&#39;)">🎯 اختبر نفسك في «' + esc(prev.name) + '»</button>';
    box.innerHTML = '<div class="locked-view"><div class="locked-blur-grid">' + ghost + '</div>'
      + '<div class="locked-overlay"><div class="locked-icon"><i class="fa-solid fa-lock"></i></div>'
      + '<h3>القصة دي لسه مقفولة 🔒</h3><p>' + desc + '</p>' + btn + '</div></div>';
  }
  window.__sqGoto = function(id, mode){
    try{
      currentLessonId = Number(id);
      rememberLesson(Number(id));
      try{ renderLessonsNav(); }catch(e){}
      if(mode === 'read') openReader(); else openQuiz();
    }catch(e){}
  };
  var _qlc = window.qgLockedClick;
  if(typeof _qlc === 'function'){
    window.qgLockedClick = async function(lesson){
      if(isTeacher() || !myCode()) return _qlc.apply(this, arguments);
      try{
        var list = (typeof lessons !== 'undefined' && lessons) ? lessons : [];
        var chain = list.filter(function(l){ return !!BY_ID[String(l.id)]; });
        var idx = -1;
        for(var i = 0; i < chain.length; i++){ if(String(chain[i].id) === String(lesson.id)){ idx = i; break; } }
        if(idx > 0){
          var prevStory = chain[idx - 1], pr = progOf(prevStory.id);
          var okQuiz = !!(pr && (pr.quiz_passed || pr.passed));
          var okRec = (SQ_HAS_REC === false) ? true : !!(pr && pr.story_recorded);
          if(!okQuiz || !okRec){
            try{ if(typeof showToast === 'function') showToast('🔒 القصة دي لسه مقفولة: ' + (okQuiz ? 'سجّل شابتر «' : 'عدّي اختبار «') + prevStory.name + '» الأول'); }catch(e){}
            try{ storyLockedView(lesson, prevStory, okQuiz); }catch(e){}
            return;
          }
        }
      }catch(e){}
      return _qlc.apply(this, arguments);
    };
  }
  setTimeout(function(){ try{ migrateLocal().then(function(){ return applyStoryLocks(); }).then(function(){ if(typeof renderLessonsNav === 'function') renderLessonsNav(); }); }catch(e){} }, 2500);

  /* لو الصفحة اتعملها تحميل تاني (PWA على الموبايل أو أي حاجة تانية) ما يرميهوش
     في أول الكورس: بنرجّعه لنفس الفقرة ونفس النتيجة اللي كان شايفها */
  function restoreReader(){
    var raw = null;
    try{ raw = sessionStorage.getItem('sq_reader_state'); }catch(e){ raw = null; }
    if(!raw) return;
    var sv = null;
    try{ sv = JSON.parse(raw); }catch(e){ sv = null; }
    if(!sv || !sv.l) return;
    if(Date.now() - (Number(sv.at) || 0) > 20 * 60000){ try{ sessionStorage.removeItem('sq_reader_state'); }catch(e){} return; }
    var gate = document.getElementById('gateOverlay');
    if(gate && gate.classList.contains('show')) return;
    var st = BY_ID[String(sv.l)];
    if(!st) return;
    try{ currentLessonId = st.id; }catch(e){}
    var ps = st.chapter_paragraphs || [];
    state = { kind:'read', story: st, i: Math.max(0, Math.min(ps.length - 1, Number(sv.i) || 0)), recs: 1 };
    show();
    if(sv.heard){ try{ finishRead(sv.heard); return; }catch(e){} }
    renderReader();
  }
  setTimeout(restoreReader, 2800);

  window.SQ = {
    stories: STORIES, openQuiz: openQuiz, openReader: openReader, restore: restoreReader,
    currentStory: currentStory, displayScore: displayScore, close: close,
    quizPassed: quizPassed, sayAr: sayAr, syncBar: syncBar,
    storyLocks: applyStoryLocks, pushRow: pushRow,
    _setRec: function(v){ SQ_HAS_REC = v; }, _recFlag: function(){ return SQ_HAS_REC; },
    stateOf: function(){ return state; },
    resetStory: function(id){ try{ localStorage.removeItem('sq_pass_' + id); localStorage.removeItem('sq_read_' + id); syncBar(currentStory()); }catch(e){} }
  };
})();

