/* ٢٦ ديسمبر: كورس Shadowing — فيديو، سطر إنجليزي وعربي، مايك، والطالب هو اللي بيختار السطر.
   مفيش درجة، مفيش صح وغلط، التسجيل بيتحفظ، والتخطي ظاهر دايمًا. */
(function(){
  var CSS = ''
    + '.sh-wrap{width:100%;max-width:100%;margin:0 auto 26px;box-sizing:border-box}'
    + '.sh-head{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:0 14px}'
    + '.sh-head .sh-t{flex:1;min-width:0}'
    + '.sh-head .sh-t b{display:block;font-size:1.02rem;font-weight:900;color:var(--text-dark);direction:ltr;text-align:right;unicode-bidi:isolate}'
    + '.sh-head .sh-t span{display:block;font-size:.72rem;font-weight:700;color:var(--text-light);margin-top:2px}'
    + '.sh-pill{background:rgba(139,92,246,.14);color:#7C3AED;font-weight:900;font-size:.7rem;padding:6px 11px;border-radius:999px;white-space:nowrap}'
    + '.sh-dark{background:#0B0713;border-radius:22px;padding:10px 10px 12px;box-shadow:0 16px 34px rgba(20,10,35,.28);position:relative}'
    + '.sh-vid{position:relative;border-radius:14px;overflow:hidden;background:#160f22;aspect-ratio:16/9}'
    + '.sh-vid iframe{position:absolute;inset:0;width:100%;height:100%;border:0}'
    + '.sh-poster{position:absolute;inset:0;z-index:2;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;cursor:pointer}'
    + '.sh-poster.hide{display:none}'
    + '.sh-poster i{width:56px;height:56px;border-radius:50%;background:rgba(168,85,247,.92);color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 8px 20px rgba(168,85,247,.45)}'
    + '.sh-more{position:absolute;top:16px;left:16px;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.16);color:#d9cff0;font-size:1rem;letter-spacing:1px;z-index:6;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;line-height:1}'
    + '.sh-menu{position:absolute;top:56px;left:16px;z-index:7;background:#150E22;border:1px solid #2C1F45;border-radius:14px;padding:6px;display:none;min-width:186px;box-shadow:0 18px 40px rgba(0,0,0,.5)}'
    + '.sh-menu.on{display:block}'
    + '.sh-menu button{display:flex;align-items:center;gap:9px;width:100%;background:none;border:0;color:#e7e0f5;font-family:inherit;font-size:.78rem;font-weight:800;padding:9px 10px;border-radius:9px;text-align:right;cursor:pointer}'
    + '.sh-menu button:active{background:rgba(168,85,247,.18)}'
    + '.sh-menu i{color:#b39ddb;width:16px;text-align:center}'
    + '.sh-bar{display:flex;align-items:center;gap:8px;background:linear-gradient(90deg,#8B5CF6,#A855F7);border-radius:12px;padding:8px 11px;margin-top:10px;color:#fff;font-size:.73rem;font-weight:900;cursor:pointer}'
    + '.sh-bar span{flex:1}'
    + '.sh-rail{display:flex;gap:5px;margin-top:8px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;padding-bottom:2px;touch-action:pan-x;-webkit-overflow-scrolling:touch}'
    + '.sh-rail::-webkit-scrollbar{display:none}'
    + '.sh-chip{flex:0 0 28px;height:28px;border-radius:9px;background:#160F24;border:1px solid #241839;color:#8f84ab;font-size:.68rem;font-weight:900;display:flex;align-items:center;justify-content:center;font-family:inherit;padding:0;cursor:pointer}'
    + '.sh-chip.on{background:#8B5CF6;border-color:#8B5CF6;color:#fff;box-shadow:0 4px 12px rgba(139,92,246,.5)}'
    + '.sh-chip.done{border-color:#6D4FA8;color:#c4b3e6}'
    + '.sh-ready{font-size:.66rem;font-weight:800;color:#8f84ab;text-align:center;margin-top:5px;min-height:14px}'
    + '.sh-ready.ok{color:#5FD08A}'
    + '.sh-line{position:relative;background:#140D22;border:1px solid #241839;border-radius:16px;padding:13px 12px 15px;margin-top:8px}'
    + '.sh-en{direction:ltr;unicode-bidi:isolate;text-align:left;color:#fff;font-size:1.04rem;font-weight:900;line-height:1.7;padding-left:54px}'
    + '.sh-en .mc-w{border-radius:6px;padding:0 1px}'
    + '.sh-en .mc-w.on{background:rgba(168,85,247,.34);color:#fff}'
    + '.sh-ar{color:#a99ec4;font-size:.85rem;font-weight:700;line-height:1.85;margin-top:6px;padding-left:54px;text-align:right}'
    + '.sh-ar.off{display:none}'
    + '.sh-ipa{position:absolute;left:10px;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;background:#2A1C42;border:1px solid #4C3A6E;color:#c4b3e6;font-size:.6rem;font-weight:900;display:flex;align-items:center;justify-content:center;line-height:1.1;text-align:center;padding:0;cursor:pointer;font-family:inherit}'
    + '.sh-ipa.on{background:#3B2A5C;border-color:#7C5BC0;color:#e9defb}'
    + '.sh-row3{display:flex;align-items:center;gap:9px;margin-top:11px}'
    + '.sh-small{flex:0 0 66px;background:#140D22;border:1px solid #241839;border-radius:14px;padding:8px 6px;text-align:center;color:#fff;font-family:inherit;cursor:pointer}'
    + '.sh-listen{flex:1;min-height:60px;border-radius:18px;border:0;background:linear-gradient(135deg,#FFF6E5,#FFE3B0);color:#2A1C42;display:flex;align-items:center;justify-content:center;gap:8px;font-family:inherit;font-size:.95rem;font-weight:900;cursor:pointer;padding:0 12px;box-shadow:0 10px 24px rgba(255,214,140,.22);-webkit-tap-highlight-color:transparent;transition:transform .12s ease}'
    + '.sh-listen i{font-size:1.05rem;color:#7C3AED}'
    + '.sh-listen:active{transform:scale(.97)}'
    + '.sh-listen.play{background:linear-gradient(135deg,#FFF0CF,#FFD98A);box-shadow:0 6px 18px rgba(255,214,140,.34)}'
    + '.sh-small b{display:block;font-size:.8rem;font-weight:900}'
    + '.sh-small span{display:block;font-size:.6rem;font-weight:700;color:#8f84ab;margin-top:1px}'
    + '.sh-mic{width:72px;height:72px;border-radius:50%;background:radial-gradient(circle at 30% 25%,#C084FC,#8B5CF6 65%);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 26px rgba(139,92,246,.5);flex:0 0 72px;border:0;cursor:pointer;color:#fff;padding:0}'
    + '.sh-mic.rec{background:radial-gradient(circle at 30% 25%,#FB7185,#E11D48 65%);box-shadow:0 10px 26px rgba(225,29,72,.45)}'
    + '.sh-row2{display:flex;gap:9px;margin-top:11px}'
    + '.sh-next{flex:2;background:#FACC15;color:#241a02;border:0;border-radius:14px;padding:13px 10px;font-size:.85rem;font-weight:900;font-family:inherit;cursor:pointer}'
    + '.sh-again{flex:1;background:transparent;color:#e7e0f5;border:1px solid #3B2B57;border-radius:14px;padding:13px 10px;font-size:.82rem;font-weight:900;font-family:inherit;cursor:pointer}'
    + '.sh-note{font-size:.68rem;font-weight:800;color:#b39ddb;text-align:center;margin-top:9px;min-height:16px}'
    + '.sh-take{background:var(--card-bg);border:1px solid color-mix(in srgb,var(--text-light) 14%,transparent);border-radius:16px;padding:11px 12px;margin-top:11px;display:flex;align-items:center;gap:9px}'
    + '.sh-take .ic{width:30px;height:30px;border-radius:10px;background:rgba(139,92,246,.12);display:flex;align-items:center;justify-content:center;font-size:.9rem;color:#7C3AED}'
    + '.sh-take .tx{flex:1;min-width:0}.sh-take .tx b{display:block;font-size:.78rem;font-weight:900;color:var(--text-dark)}.sh-take .tx span{font-size:.66rem;color:var(--text-light);font-weight:700}'
    + '.sh-take .go{background:#8B5CF6;color:#fff;border:0;border-radius:11px;padding:9px 13px;font-family:inherit;font-size:.72rem;font-weight:900;cursor:pointer}'
    + '.sh-ipabox{margin-top:9px;background:#FBF8FF;border:1px solid #E8E1F6;border-radius:14px;padding:10px 11px;display:none}'
    + '.sh-ipabox.on{display:block}'
    + '.sh-ipah{display:flex;align-items:center;justify-content:space-between;font-size:.68rem;font-weight:900;color:#6f57a8;margin-bottom:8px}'
    + '.sh-ipax{cursor:pointer;padding:0 4px}'
    + '.sh-ipaw{display:flex;flex-wrap:wrap;gap:6px;direction:ltr}'
    + '.sh-ipaw span{background:#fff;border:1px solid #EDE7F8;border-radius:10px;padding:5px 8px;text-align:center;min-width:48px}'
    + '.sh-ipaw b{display:block;font-size:.72rem;font-weight:900;color:var(--text-dark)}'
    + '.sh-ipaw i{display:block;font-style:normal;font-size:.72rem;font-weight:700;color:#7a63b3;margin-top:2px}'
    + '.sh-ipaw span.unk i{color:#b08a2e}'
    + '.sh-pts{background:rgba(250,204,21,.18);color:#8a6a00;font-weight:900;font-size:.68rem;padding:6px 10px;border-radius:999px;white-space:nowrap}'
    + '.sh-score{font-size:.78rem;font-weight:900;text-align:center;margin-top:9px;min-height:0}'
    + '.sh-score.ok{color:#2E9C93}'
    + '.sh-score.no{color:#C2410C}'
    + '.sh-score.tip{color:#7C3AED}'
    + '.sh-en .mc-w.near{color:#B45309;text-decoration:underline wavy #F59E0B;text-underline-offset:4px}'
    + '.sh-en .mc-w.bad{color:#B91C1C;text-decoration:underline wavy #EF4444;text-underline-offset:4px;font-weight:900}'
    + '.sh-en .mc-w{cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.sh-en .mc-w.tap{background:rgba(124,58,237,.20);border-radius:7px;box-shadow:0 0 0 4px rgba(124,58,237,.20)}'
    + '.sh-note:empty{display:none}'
    + '.sh-hint{font-size:.68rem;font-weight:800;color:#8B8073;margin-top:7px;direction:rtl;text-align:right}'
    + '.sh-fb{display:none;margin-top:10px;font-size:.78rem;font-weight:800;line-height:1.9;color:#4A3F35;background:#FFFDF8;border:1px solid #EFE7DB;border-radius:16px;padding:12px 14px;direction:rtl;text-align:right;box-shadow:0 4px 14px rgba(51,43,36,.08)}'
    + '.sh-fb.on{display:block}'
    + '.sh-fb .t{font-size:.72rem;font-weight:900;color:#8B8073;margin-bottom:6px}'
    + '.sh-fb b{color:#B91C1C}'
    + '.sh-fb i{font-style:normal;color:#0F766E}'
    + '.sh-fb .sh-w{cursor:pointer;-webkit-tap-highlight-color:transparent;border-bottom:1px dashed rgba(124,58,237,.45)}'
    + '.sh-fb .sh-w.tap{background:rgba(124,58,237,.18);border-radius:6px}'
    + '.sh-scorebox{display:none;align-items:center;gap:14px;margin-top:10px;padding:13px 16px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12)}'
    + '.sh-scorebox.on{display:flex}'
    + '.sh-num{font-size:3rem;font-weight:900;line-height:.95;letter-spacing:-1.5px;direction:ltr;color:#fff}'
    + '.sh-num i{font-style:normal;font-size:1.05rem;font-weight:900;margin-inline-start:1px;opacity:.75}'
    + '.sh-vd{font-size:.95rem;font-weight:900;margin-top:5px;color:#fff}'
    + '.sh-scorebox.ok .sh-num,.sh-scorebox.ok .sh-vd{color:#34D399}'
    + '.sh-scorebox.near .sh-num,.sh-scorebox.near .sh-vd{color:#FBBF24}'
    + '.sh-scorebox.no .sh-num,.sh-scorebox.no .sh-vd{color:#F87171}'
    + '.sh-ptspill{margin-inline-start:auto;background:#7C3AED;color:#fff;font-weight:900;font-size:.76rem;padding:9px 14px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 12px rgba(124,58,237,.35)}'
    + '.sh-chop{display:none;align-items:center;gap:9px;background:#F5F0FF;border:1px solid #E4D9FF;border-radius:14px;padding:11px 12px;margin-top:10px;color:#5B21B6}'
    + '.sh-chop.on{display:flex}'
    + '.sh-chop .t{flex:1;font-size:.78rem;font-weight:800;line-height:1.65}'
    + '.sh-chop .b{background:#7C3AED;color:#fff;border:0;border-radius:11px;padding:9px 12px;font-family:inherit;font-weight:900;font-size:.72rem;cursor:pointer;white-space:nowrap}'
    + '.sh-done{display:inline-block;margin-inline-start:6px;font-size:.6rem;font-weight:800;color:#8B8073;background:rgba(139,128,115,.12);border-radius:999px;padding:1px 7px;vertical-align:middle}'
    + '.sh-done.ok{color:#2E9C93;background:rgba(46,156,147,.14)}'
    + '.acc-sw{will-change:transform,opacity;transition:transform .16s cubic-bezier(.22,.61,.36,1),opacity .16s linear}'
    + '.acc-sw.in-r{transform:translateX(34%);opacity:.55;transition:none}'
    + '.acc-sw.in-l{transform:translateX(-34%);opacity:.55;transition:none}'
    + '.sh-empty{background:var(--card-bg);border:1px solid color-mix(in srgb,var(--text-light) 14%,transparent);border-radius:18px;padding:22px;text-align:center;font-weight:800;color:var(--text-light)}';

  function inject(){
    if(document.getElementById('sh-css')) return;
    var s = document.createElement('style'); s.id = 'sh-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function esc(s){
    return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* قواعد كورس Shadowing: ٤٥ درس زي الـ٤٥ فيديو، والدرس بيتحسب خلص لما يتسجل ١٠ سطور منه. */
  var DONE_MIN = 10;
  function openDB(cb){
    try{
      var req = indexedDB.open('accRec', 1);
      req.onupgradeneeded = function(){ try{ req.result.createObjectStore('takes'); }catch(e){} };
      req.onsuccess = function(){ cb(req.result); };
      req.onerror = function(){ cb(null); };
    }catch(e){ cb(null); }
  }
  /* ===== قاعدة الأوفلاين (قرار المستر، ٢٦ ديسمبر، وبتتطبق على كل منصاته) =====
     الأوفلاين للاستماع والتنقل بس: يفتح البرنامج، يتنقل بين الدروس والمستويات،
     يسمع كل جملة، يشوف الأمثلة، يدوس كلمة. أي حاجة بتسجّل نشاط الطالب — التسجيل
     والتقييم، الامتحانات، الشهادات — لازم نت، لأنها لازم تطلع صح وتوصل للسيرفر.
     مفيش تقييم أوفلاين ومفيش درجة ضعيفة من مسار بديل: لو مش قادر يقيّم بالمحرك
     الحقيقي، مفيش تقييم خالص. التسجيل اللي بدأ والنت قطع بيتحفظ على الجهاز
     وبيتقول للطالب إنه محفوظ وهيتقيّم لما النت يرجع. */
  function accOffline(){
    try{ return navigator.onLine === false; }catch(e){ return false; }
  }
  var MSG_OFFLINE_REC = 'التسجيل محتاج نت — وصّل النت الأول وهنسمعك';
  var MSG_OFFLINE_TAKE = 'تسجيلك اتحفظ على الجهاز. هيتقيّم لما النت يرجع.';
  /* مفيش صوت جهاز مكان تسجيلنا: لو المقطع مش محفوظ نقولها بصراحة */
  var MSG_NO_CLIP = 'السطر ده مش محفوظ على الجهاز — شغّل النت مرة عشان ينزل';

  /* ===== مصدر النص المسموع: دالة واحدة بترجع {text, words, engine} من الصوت.
     المحرك بيتغيّر بمفتاح واحد (acc_stt_engine) من غير ما نلمس التصحيح. ===== */
  var STT = { engines: {}, order: ['cloud', 'vosk', 'browser'] };
  STT.register = function(name, fn){ STT.engines[name] = fn; };
  STT.engine = function(){
    try{ return localStorage.getItem('acc_stt_engine') || 'vosk'; }catch(e){ return 'vosk'; }
  };
  STT.setEngine = function(name){ try{ localStorage.setItem('acc_stt_engine', name); }catch(e){} };
  /* ٢٦ ديسمبر (شكوى المستر: الدرجة تقعد على «بسمع التسجيل…» وما تخلصش):
     كل محرك له سقف زمني، ومحرك السحابة بيتخطى خالص لما الجهاز أوفلاين —
     كان بيستنى رد مش جاي، فالتحليل كله يقف مكانه. */
  /* 31 Dec (his report: the score card never showed on his phone): the vosk model is a
     41 MB download, so a cold first recording could never finish inside 12 s and the
     card never rendered. Cold start now gets 60 s, warm runs 20 s. */
  var STT_WARM = false;
  var STT_TIMEOUT = { vosk: 60000, cloud: 5000, browser: 8000 };
  function sttTimeout(name){ if(name==='vosk') return STT_WARM ? 20000 : 60000; return STT_TIMEOUT[name] || 8000; }
  function sttCap(name, p){
    var ms = sttTimeout(name);
    return Promise.race([p, new Promise(function(res){ setTimeout(function(){ res({ text: '', words: null, engine: name, error: 'timeout' }); }, ms); })]);
  }
  STT.transcribe = function(blob, opts){
    opts = opts || {};
    var want = opts.engine || STT.engine();
    var offline = false;
    try{ offline = (navigator.onLine === false); }catch(e){ offline = false; }
    /* أوفلاين: المحرك الحقيقي بس — مفيش سحابة ومفيش مسار بديل بيدي درجة ضعيفة */
    var list = offline ? [want] : [want].concat(STT.order.filter(function(x){ return x !== want; }));
    var lastErr = '', tries = {};
    function tryAt(i){
      if(i >= list.length) return Promise.resolve({ text: '', words: null, engine: 'none', error: lastErr || 'no-engine' });
      var name = list[i], fn = STT.engines[name];
      if(!fn) return tryAt(i + 1);
      return sttCap(name, Promise.resolve().then(function(){ return fn(blob, opts); }))
        .then(function(r){
          if(r && r.text && String(r.text).trim()){ r.engine = name; if(name==='vosk') STT_WARM = true; return r; }
          if(r && r.error) lastErr = name + ': ' + r.error;
          /* المحرك المختار بيتجرب مرتين قبل ما ننزل لمحرك أبطأ — التسجيل التاني
             كان بيروح للمسار البطيء لما فاضي أول مرة، وده اللي كان بيوصل ٢٠ ثانية */
          tries[name] = (tries[name] || 0) + 1;
          if(r && r.error === 'timeout') return tryAt(i + 1);
          if(name === want && tries[name] < 1) return tryAt(i);
          return tryAt(i + 1);
        })
        .catch(function(err){ lastErr = name + ': ' + ((err && err.message) || 'failed'); return tryAt(i + 1); });
    }
    return tryAt(0);
  };
  /* ===== Vosk: موديل إنجليزي صغير (٤٠ ميجا) بيتحمّل من ملفات الموقع نفسه،
     بيقرا التسجيل المسجّل مباشرة — مفيش مايك ومفيش حساب ولا إنترنت بعد أول تحميل ===== */
  var VOSK_URL = '/vendor/vosk/model.tar.gz';
  var VOSK_JS = '/vendor/vosk/vosk.js';
  var VOSK_P = null;
  function loadVosk(){
    if(VOSK_P) return VOSK_P;
    VOSK_P = new Promise(function(res, rej){
      function boot(){
        try{
          var p = window.Vosk.createModel(VOSK_URL);
          Promise.resolve(p).then(function(m){ res(m); }, function(e){ VOSK_P = null; rej(e || new Error('model')); });
        }catch(e){ VOSK_P = null; rej(e); }
      }
      if(window.Vosk && window.Vosk.createModel) return boot();
      var sc = document.createElement('script');
      sc.src = VOSK_JS;
      sc.onload = boot;
      sc.onerror = function(){ VOSK_P = null; rej(new Error('vosk-load')); };
      document.head.appendChild(sc);
    });
    return VOSK_P;
  }
  STT.warmVosk = function(){ try{ loadVosk().catch(function(){}); }catch(e){} };
  STT.register('vosk', function(blob){
    if(!blob || !blob.size) return Promise.reject(new Error('no-audio'));
    return loadVosk().then(function(model){
      return new Promise(function(res, rej){
        var AC = window.AudioContext || window.webkitAudioContext;
        if(!AC) return rej(new Error('no-audiocontext'));
        var ac;
        try{ ac = new AC({ sampleRate: 16000 }); }catch(e){ ac = new AC(); }
        var fr = new FileReader();
        fr.onload = function(){
          ac.decodeAudioData(fr.result, function(buf){
            try{
              var rec = new model.KaldiRecognizer(16000);
              var text = '', words = [], finished = false;
              try{ if(rec.setWords) rec.setWords(true); }catch(e){}
              function collect(r){
                if(!r) return;
                if(r.text) text += ' ' + r.text;
                (r.result || []).forEach(function(w){ words.push({ word: w.word, start: w.start, end: w.end, conf: w.conf }); });
              }
              function finish(){
                if(finished) return; finished = true;
                /* بنفضي الـ recognizer بعد كل تسجيل: لو قعدوا متراكمين في الوركر
                   التسجيل اللي بعده بيبطأ (شفنا تسجيل وصل ٢٠ ثانية) */
                try{ rec.remove(); }catch(e){}
                try{ ac.close(); }catch(e){}
                res({ text: String(text).trim(), words: words });
              }
              rec.on('result', function(m){ collect(m && m.result); });
              rec.acceptWaveform(buf);
              try{ rec.retrieveFinalResult(); }catch(e){}
              var t0 = Date.now();
              (function poll(){
                if(finished) return;
                if(String(text).trim()) return setTimeout(finish, 250);
                if(Date.now() - t0 > 9000) return finish();
                setTimeout(poll, 200);
              })();
            }catch(e){ try{ ac.close(); }catch(e2){} rej(e); }
          }, function(){ try{ ac.close(); }catch(e){} rej(new Error('decode')); });
        };
        fr.onerror = function(){ try{ ac.close(); }catch(e){} rej(new Error('read')); };
        fr.readAsArrayBuffer(blob);
      });
    });
  });
  window.__accSTT = STT;

  /* ===== النقط: ١٠ لكل سطر عدّي، و٥٠ بونس لما يخلص ١٠ سطور في الدرس.
     أول تسجيل ناجح للسطر في اليوم بس هو اللي بياخد نقط (اليوم بتوقيت القاهرة). ===== */
  var PASS_DEFAULT = 70;
  function passMin(){
    try{ var v = parseInt(localStorage.getItem('sh_pass') || '', 10); return (v >= 50 && v <= 95) ? v : PASS_DEFAULT; }catch(e){ return PASS_DEFAULT; }
  }
  function todayKey(){
    try{ return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); }
    catch(e){ return new Date().toISOString().slice(0, 10); }
  }
  function normW(w){ return String(w == null ? '' : w).toLowerCase().replace(/[^a-z0-9']/g, ''); }
  /* نسبة كلمات السطر اللي اتقالت فعلاً — مفيش تفصيل بيتعرض للطالب */
  function scoreLine(spoken, text){
    var want = String(text || '').split(/\s+/).map(normW).filter(Boolean);
    if(!want.length) return 0;
    var got = String(spoken || '').toLowerCase().split(/\s+/).map(normW).filter(Boolean);
    var pool = {};
    got.forEach(function(w){ pool[w] = (pool[w] || 0) + 1; });
    var hit = 0;
    want.forEach(function(w){ if(pool[w] > 0){ pool[w]--; hit++; } });
    return Math.round(hit * 100 / want.length);
  }
  function totalPts(){ try{ return parseInt(localStorage.getItem('sh_pts') || '0', 10) || 0; }catch(e){ return 0; } }
  function setPts(n){ try{ localStorage.setItem('sh_pts', String(n)); }catch(e){} }
  function passedList(id){ try{ var a = JSON.parse(localStorage.getItem('sh_ok:' + id) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
  function markPassed(id, idx){
    var a = passedList(id);
    if(a.indexOf(idx) < 0){ a.push(idx); try{ localStorage.setItem('sh_ok:' + id, JSON.stringify(a)); }catch(e){} }
  }
  function awardLine(id, idx){
    var k = 'sh_aw:' + id + ':' + idx, today = todayKey(), first = false;
    try{ if(localStorage.getItem(k) !== today){ localStorage.setItem(k, today); first = true; } }catch(e){}
    markPassed(id, idx);
    if(!first) return 0;
    setPts(totalPts() + 10);
    var bonus = 0;
    if(passedList(id).length >= DONE_MIN){
      try{
        if(localStorage.getItem('sh_bonus:' + id) !== '1'){ localStorage.setItem('sh_bonus:' + id, '1'); setPts(totalPts() + 50); bonus = 50; }
      }catch(e){}
    }
    return 10 + bonus;
  }

  function lessonDone(lessonId, cb){
    openDB(function(db){
      if(!db || !db.transaction){ cb(0); return; }
      var n = 0, pre = 'sh:' + lessonId + ':';
      try{
        var cur = db.transaction('takes', 'readonly').objectStore('takes').openKeyCursor();
        cur.onsuccess = function(e){
          var c = e.target.result;
          if(!c){ cb(n); return; }
          if(String(c.key).indexOf(pre) === 0) n++;
          try{ c.continue(); }catch(err){ cb(n); }
        };
        cur.onerror = function(){ cb(n); };
      }catch(e){ cb(0); }
    });
  }

  /* سطور الدرس: بنجمع الكلمات بتوقيتها، وبعدين بنقطّع على نهاية الجملة.
     الطول أو السكتة مابيقطعوش غير عند فاصلة ولما السطر يطول قوي — عشان مايتقطعش في نص الجملة. */
  function linesFromCues(cues, arList, pairs){
    var W = [], prev = [], AW = [];
    cues = cues || [];
    for(var i = 0; i < cues.length; i++){
      var c = cues[i], t = String((c && c[2]) || '').trim();
      if(!t) continue;
      var cur = t.split(/\s+/), k = 0, max = Math.min(prev.length, cur.length);
      for(var n = max; n > 0; n--){
        if(prev.slice(prev.length - n).join(' ') === cur.slice(0, n).join(' ')){ k = n; break; }
      }
      var delta = cur.slice(k);
      prev = cur;
      var arTxt = String((c && c[3]) || (arList && arList[i]) || '').trim();
      if(!delta.length){
        /* مقطع مالوش كلام جديد: عربيه بيلزق في آخر كلمة اتسجلت */
        if(W.length && arTxt){
          var lastW = W[W.length - 1];
          lastW.ar = (lastW.ar || []).concat(arTxt.split(/\s+/).filter(Boolean));
        }
        continue;
      }
      var arW = arTxt ? arTxt.split(/\s+/).filter(Boolean) : [];
      for(var d = 0; d < delta.length; d++){
        W.push({ w: delta[d], s: c[0], e: c[1], ci: i, dp: d, dl: delta.length, ar: arW });
      }
    }
    if(!W.length) return [];
    /* ٢٧ ديسمبر (شكوى المستر في مستوى ٣: «فوق بيقول حاجة وتحت بيقول حاجة بعيدة»):
       كابشن مستوى ٣ (b1) جاي من يوتيوب بحروف صغيرة ومن غير أي نقط أو فواصل، فالتقطيع
       القديم كان بيلزق ٤–٥ جمل في سطر واحد (لحد ٢٦٠ حرف)، والسطر المعروض يبقى متأخر
       عن الكلام بجملتين تلاتة. الحل: لو الكابشن مفيهوش ترقيم، بنقطّع عند السكتة
       الطبيعية (٠.٥٥ ثانية) أو عند ١٥٠ حرف. المستويات ١ و٢ فيها ترقيم فمش بتتأثر. */
    var _punct = 0;
    for(var pw = 0; pw < W.length; pw++){ if(/[.!?؟۔]["')\]”’]?$/.test(W[pw].w)) _punct++; }
    var _noPunct = W.length > 40 && (_punct / W.length) < 0.02;
    var groups = [], g = [], chars = 0;
    for(var q = 0; q < W.length; q++){
      g.push(W[q]);
      chars += W[q].w.length + 1;
      var end = /[.!?؟۔]["')\]”’]?$/.test(W[q].w);
      var comma = /[,،;:]["')\]”’]?$/.test(W[q].w);
      var _gapNext = (q + 1 < W.length) ? (W[q + 1].s - W[q].e) : 9;
      var pause = _noPunct && ((_gapNext >= 0.35 && chars >= 30) || chars >= 90);
      if(end || pause || (chars >= 200 && comma) || chars >= (_noPunct ? 150 : 260)){ groups.push(g); g = []; chars = 0; }
    }
    if(g.length) groups.push(g);
    /* سطر مفيد بس: بنرمي المقاطع الفارغة زي "So," و"Yeah." وبنسيب الجمل الكاملة.
       وأي سطر يعدّي ٢٠ كلمة بيتقسم عند فاصلة، ولو مفيش فاصلة بيفضل زي ما هو. */
    var JUNK = { so:1, yeah:1, yes:1, no:1, okay:1, ok:1, right:1, well:1, hey:1, hi:1, hmm:1, oh:1, ah:1, um:1, uh:1, like:1, alright:1, sure:1, thanks:1, bye:1, hello:1, and:1, but:1, or:1 };
    function clean(w){ return String(w).toLowerCase().replace(/[^a-z']/g, ''); }
    var keep = [];
    groups.forEach(function(ws){
      var words = ws.map(function(x){ return clean(x.w); }).filter(Boolean);
      if(!words.length) return;
      if(words.length <= 3 && words.every(function(w){ return JUNK[w]; })) return;
      if(words.length <= 2) return;   /* "Time." و"You ready?" مش سطر يتسجل */
      if(ws.length > 20){
        var cut = -1;
        for(var z = 0; z < ws.length && z <= 24; z++){ if(/[,،;:]/.test(ws[z].w)) cut = z; }
        if(cut >= 3 && cut < ws.length - 2){
          keep.push(ws.slice(0, cut + 1));
          keep.push(ws.slice(cut + 1));
          return;
        }
      }
      keep.push(ws);
    });
    /* العربي لكل سطر: بناخد من عربي كل مقطع الجزء اللي السطر بيستخدمه بس،
       فالسطر مايبدأش ولا يخلص في نص جملة عربي. */
    function arForGroup(ws){
      var byCue = {}, order = [];
      ws.forEach(function(x){
        if(!byCue[x.ci]){ byCue[x.ci] = { ar: x.ar || [], ps: [], dl: x.dl || 1 }; order.push(x.ci); }
        byCue[x.ci].ps.push(x.dp);
      });
      var out = [];
      order.forEach(function(ci){
        var g = byCue[ci], L = g.ar.length;
        if(!L) return;
        var a = Math.min.apply(null, g.ps), b = Math.max.apply(null, g.ps) + 1;
        var i0 = Math.floor(a / g.dl * L), i1 = Math.ceil(b / g.dl * L);
        if(i1 <= i0) i1 = Math.min(L, i0 + 1);
        var piece = g.ar.slice(i0, i1).join(' ');
        if(piece) out.push(piece);
      });
      return out.join(' ');
    }

    var out = keep.map(function(ws){
      var text = ws.map(function(x){ return x.w; }).join(' ');
      var ar = arForGroup(ws);
      /* العربي في الكابشن متقطّع غير الإنجليزي: لو السطر الإنجليزي جملة كاملة،
         بنقطع العربي عند آخر نقطة له عشان مايجيبش أول كلمة من الجملة اللي بعدها */
      /* لو العربي بيبدأ بجزء قصير من الجملة اللي قبلها، بنشيله — السطر بيبدأ بجملة كاملة */
      if(ar){
        var lead = ar.match(/^([^.؟!۔]{1,40}[.؟!۔])\s+/);
        if(lead && lead[1].length < ar.length * 0.35) ar = ar.slice(lead[0].length);
      }
      if(/[.!?]["')\]”’]?$/.test(text) && ar){
        var m = ar.match(/^[\s\S]*[.؟!۔]/);
        if(m && m[0].trim().length >= Math.max(6, ar.length * 0.35)) ar = m[0].trim();
      }
      return { start: ws[0].s, end: ws[ws.length - 1].e, text: text, ar: ar };
    });
    /* لو عندنا ترجمة عربية، بنقطّعها هي كمان لجمل ونربطها بالجملة الإنجليزية اللي في نفس الترتيب.
       ده بيمنع إن العربي يبدأ أو يخلص في نص الجملة لأن تقطيع الكابشن مختلف. */
    if(arList && arList.length){
      var arAll = arList.map(function(x){ return String(x || '').trim(); }).filter(Boolean).join(' ');
      var arSent = arAll.split(/(?<=[.؟!۔])\s+/).map(function(x){ return x.trim(); }).filter(Boolean);
      if(arSent.length && Math.abs(arSent.length - out.length) <= Math.max(2, Math.round(out.length * 0.15))){
        for(var ai = 0; ai < out.length && ai < arSent.length; ai++){ out[ai].ar = arSent[ai]; }
      }
    }
    /* الدروس القديمة: العربي محفوظ بتقطيع تاني — بنربط بأقرب سطر إنجليزي */
    if(pairs && pairs.length >= 5){
      out.forEach(function(o){
        if(o.ar) return;
        var best = '', bs = 0;
        pairs.forEach(function(cd){
          var a = String(o.text).toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
          var b = String(cd.en).toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
          if(!a.length || !b.length) return;
          var seen = {}, hit = 0;
          b.forEach(function(w){ seen[w] = 1; });
          a.forEach(function(w){ if(seen[w]) hit++; });
          var j = hit / (a.length + b.length - hit);
          if(j > bs){ bs = j; best = cd.ar; }
        });
        o.ar = (bs >= 0.45) ? best : '';
      });
    }
    return out;
  }
  window.__accLines = linesFromCues;

  /* v631: بنك جمل التأسيس (مستويين مع بعض) — الشادونج بياخد منه ٤ جمل كل يوم */
  var FOUND = null, FOUND_P = null;
  function loadFound(){
    if(FOUND) return Promise.resolve(FOUND);
    if(FOUND_P) return FOUND_P;
    FOUND_P = fetch('data/shadow-sent.json', {cache:'force-cache'})
      .then(function(r){ return r.json(); })
      .then(function(d){
        FOUND = [];
        [1,2].forEach(function(lv){ (d[lv]||[]).forEach(function(x){ if(x && x.text && x.clip) FOUND.push(x); }); });
        window.__SHADOW_SENT = FOUND;
        return FOUND;
      })
      .catch(function(){ FOUND = []; return FOUND; });
    return FOUND_P;
  }
  try{ loadFound(); }catch(e){}
  /* v672 (طلبه): الأربعة اليومية بقت ٣ جمل عادية + واحدة قشطة أطول وأصعب،
     لكل مستوى لوحده، بتدور على اليوم بالتاريخ، وبتلف على البنك كله قبل أي تكرار.
     مفيش جملة من القصص، ومفيش كلمة واحدة زي february، ومفيش مكرر. */
  var SHADOW_POOL = null;
  function shadowLevel(){ try{ return Number(selectedLevel || 1) || 1; }catch(e){ return 1; } }
  function shadowPool(cb){
    if(SHADOW_POOL) return cb(SHADOW_POOL);
    try{
      fetch('data/shadow-pool.json', { cache: 'force-cache' })
        .then(function(r){ return r.ok ? r.json() : null; })
        .then(function(j){ SHADOW_POOL = j || null; cb(SHADOW_POOL); })
        .catch(function(){ cb(null); });
    }catch(e){ cb(null); }
  }
  window.__shPool = function(){ shadowPool(function(){}); };
  /* v677 (كلامه: الجملة بتتغير بعد ما يدوس سجّل): نفس الأربعة بتتخزن لليوم وللمستوى،
     فأي إعادة رسم بترجع نفس الجمل بدل ما تختار تاني. */
  var DAY_CACHE = { key: '', out: null };
  function dailyFour(){
    var lvl = shadowLevel();
    var _d = new Date();
    var _day = Math.floor(Date.UTC(_d.getFullYear(), _d.getMonth(), _d.getDate()) / 86400000);
    var _key = lvl + '|' + _day + '|' + (SHADOW_POOL ? 'p' : 'f');
    if(DAY_CACHE.key === _key && DAY_CACHE.out) return DAY_CACHE.out;
    var P = SHADOW_POOL && (SHADOW_POOL['v' + lvl] || SHADOW_POOL.v1);
    if(P && P.ordinary && P.ordinary.length){
      var d = new Date();
      var day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
      var o = P.ordinary, L = (P.long && P.long.length) ? P.long : o;
      var n = o.length, s0 = (day * 3) % n, out = [];
      function mk(x){ return { text:x.t, ar:x.ar || '', clip:x.clip, lesson:x.lesson || '' }; }
      for(var i = 0; i < 3 && i < n; i++) out.push(mk(o[(s0 + i) % n]));
      out.push(mk(L[day % L.length]));
      DAY_CACHE = { key: _key, out: out };
      return out;
    }
    /* الاحتياطي: لو ملف البنك ما وصلش، نفس السلوك القديم */
    var arr = FOUND || [];
    if(!arr.length) return [];
    var d2 = new Date();
    var day2 = Math.floor(Date.UTC(d2.getFullYear(), d2.getMonth(), d2.getDate()) / 86400000);
    var rnd = (function(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })(day2 * 2654435761);
    var pool = arr.slice(), out2 = [];
    for(var i2=pool.length-1;i2>0;i2--){ var j=Math.floor(rnd()*(i2+1)); var t2=pool[i2]; pool[i2]=pool[j]; pool[j]=t2; }
    for(var k=0;k<4 && k<pool.length;k++) out2.push(pool[k]);
    DAY_CACHE = { key: _key, out: out2 };
    return out2;
  }
  window.__shDailyFour = dailyFour;

  function buildLines(lesson){
    /* v672: بنجيب بنك الجمل مرة واحدة في الخلفية؛ أول ما يوصل بنعيد الرسم مرة */
    if(!SHADOW_POOL){
      shadowPool(function(){ try{ var h=document.getElementById('accShHome'); if(h){ h.setAttribute('data-built',''); } }catch(e){} });
    }
    /* v631 (طلبه): جمل الشادونج من دروس التأسيس، ٤ كل يوم، عشوائي من المستويين مع بعض.
       مفيش جملة من فيديو بقى. */
    if(lesson && lesson.__shadow){
      var four = dailyFour();
      if(four.length){
        return four.map(function(x, i){
          return { text:x.text, ar:x.ar||'', start:0, end:0, clip:x.clip, from:x.lesson||'', idx:i };
        });
      }
    }
    var vid = lesson && lesson.videoId;
    var shared = (vid && window.MC_CAPTIONS && window.MC_CAPTIONS[vid]) || null;
    var sharedAr = (vid && window.MC_CAPTIONS_AR && window.MC_CAPTIONS_AR[vid]) || null;
    var cues = (shared && shared.length) ? shared : ((lesson && lesson.cues) || []);
    var lns = (lesson && lesson.lines) || [];
    var pairs = lns.filter(function(x){ return x && x.en && x.ar; });
    return linesFromCues(cues, sharedAr, pairs);
  }

  function shCover(lesson){
    /* v631: مفيش فيديو في الشادونج — صورة الدرس نفسه، ولو مفيش، غلاف هادي باسم الدرس */
    try{
      var img = lesson && (lesson.image_url || lesson.image || lesson.cover);
      if(img) return img;
    }catch(e){}
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#0d0a0d"/>' +
      '<text x="50%" y="47%" fill="#FFFFFF" font-family="Cairo,Arial" font-size="30" font-weight="700" text-anchor="middle">' +
      String((lesson && lesson.name) || 'Shadowing').replace(/[<>&]/g,'') + '</text>' +
      '<text x="50%" y="60%" fill="#C9B8E8" font-family="Cairo,Arial" font-size="18" text-anchor="middle">Shadowing</text></svg>');
  }
  function shView(lesson){
    var lines = buildLines(lesson);
    window.__shLines = lines;
    var h = '<div class="sh-wrap" data-lesson="' + esc(lesson.id) + '">'
      + '<div class="sh-head"><div class="sh-t"><b>' + esc(lesson.name) + '</b><span>Shadowing · المستوى ' + (lesson.level || '') + '</span></div>'
      + '<div class="sh-pill" id="shPill">سطر 1 من ' + lines.length + '</div>'
      + '<div class="sh-pts" id="shPts">0 نقطة</div></div>'
      + '<div class="sh-dark">'
      + '<div class="sh-vid"><div class="sh-poster" id="shPoster" style="background-image:url(' + esc(shCover(lesson)) + ')"><i class="fa-solid fa-play"></i></div></div>'
      + '<button type="button" class="sh-more" id="shMore" aria-label="أدوات تانية">⋯</button>'
      + '<div class="sh-menu" id="shMenu">'
      + '<button type="button" id="shMFull"><i class="fa-solid fa-expand"></i> تكبير الشاشة</button>'
      + '<button type="button" id="shMMute"><i class="fa-solid fa-volume-high"></i> كتم الصوت</button>'
      + '<button type="button" id="shMAr"><i class="fa-solid fa-language"></i> الترجمة العربية</button>'
      + '<button type="button" id="shMPrev"><i class="fa-solid fa-backward-step"></i> السطر اللي فات</button>'
      + '<button type="button" id="shMNext"><i class="fa-solid fa-forward-step"></i> السطر اللي بعده</button>'
      + '</div>'
      + '<div class="sh-bar" id="shBar"><span>اختار أي سطر وسجل عليه</span><i class="fa-solid fa-chevron-down" id="shBarIco"></i></div>'
      + '<div class="sh-rail" id="shRail"></div>'
      + '<div class="sh-ready" id="shReady"></div>'
      + '<div class="sh-line"><div class="sh-en" id="shEn"></div><div class="sh-ar" id="shAr"></div>'
      + '<div class="sh-hint" id="shHint">دوس على أي كلمة تسمعها لوحدها</div>'
      + '<button type="button" class="sh-ipa" id="shIpaBtn" aria-label="نطق السطر">IPA<br>/ə/</button></div>'
      + '<div class="sh-score" id="shScore"></div>'
      + '<div class="sh-scorebox" id="shScoreBox"><div><div class="sh-num" id="shNum">0<i>٪</i></div><div class="sh-vd" id="shVd"></div></div><div class="sh-ptspill" id="shPtsPill"></div></div>'
      + '<div class="sh-fb" id="shFb"></div>'
      + '<div class="sh-row3">'
      + '<button type="button" class="sh-small" id="shSpd"><b id="shSpdV">1×</b><span>السرعة</span></button>'
      + '<button type="button" class="sh-mic" id="shMic" aria-label="سجّل"><i class="fa-solid fa-microphone" id="shMicIco"></i></button>'
      + '<button type="button" class="sh-listen" id="shRep" aria-label="اسمع الجملة"><i class="fa-solid fa-volume-high"></i><span>اسمع الجملة</span></button>'
      + '</div>'
      + '<div class="sh-chop" id="shChop"><div class="t">حاول تسمعها تاني وتربطها أكتر عشان تبان زي الـnative speaker</div>'
      + '<button type="button" class="b" id="shChopPlay">اسمع الأصل</button></div>'
      + '<div class="sh-row2"><button type="button" class="sh-next" id="shNext">السطر اللي بعده</button>'
      + '<button type="button" class="sh-again" id="shAgain">جرّب تاني</button></div>'
      + '<div class="sh-note" id="shNote"></div>'
      + '<div class="sh-ipabox" id="shIpaBox"><div class="sh-ipah"><b>نطق السطر — كلمة كلمة</b><div class="sh-ipax" id="shIpaX">✕</div></div><div class="sh-ipaw" id="shIpaW"></div></div>'
      + '</div>'
      + '<div class="sh-take"><div class="ic"><i class="fa-solid fa-headphones"></i></div>'
      + '<div class="tx"><b>تسجيلك محفوظ</b><span id="shTakeSub">اسمعه وقارنه بالأصل</span></div>'
      + '<button type="button" class="go" id="shTakePlay">اسمعه</button></div>'
      + '</div>';
    return h;
  }

  function shList(course){
    var nav = document.getElementById('lessonsNav');
    if(!nav) return;
    nav.style.display = '';
    nav.innerHTML = '';
    if(!course.lessons.length){
      document.getElementById('wordsContainer').innerHTML = '<div class="sh-wrap"><div class="sh-empty">🎧 دروس الـ Shadowing جاية قريب.</div></div>';
      return;
    }
    course.lessons.forEach(function(ls){
      var btn = document.createElement('div');
      btn.className = 'unit-tab lesson-tab' + (ls.id === currentLessonId ? ' active' : '');
      btn.innerHTML = '<span dir="ltr" style="unicode-bidi:isolate">' + (ls.num ? ls.num + '. ' : '') + esc(ls.name) + '</span>';
      btn.onclick = function(){
        currentLessonId = ls.id;
        document.querySelectorAll('.lesson-tab').forEach(function(el){ el.classList.remove('active'); });
        btn.classList.add('active');
        try{ pauseSpeaking(); }catch(e){}
        shRender(ls);
      };
      nav.appendChild(btn);
    });
    course.lessons.forEach(function(ls, i){
      var el = nav.children[i];
      (function(ls2, el2){
        var n = passedList(ls2.id).length;
        var b = document.createElement('span');
        b.className = 'sh-done' + (n >= DONE_MIN ? ' ok' : '');
        b.textContent = n >= DONE_MIN ? 'تم' : (n + '/' + DONE_MIN);
        el2.appendChild(b);
      })(ls, el);
    });
    var first = course.lessons[0];
    currentLessonId = first.id;
    var t = nav.querySelector('.lesson-tab'); if(t) t.classList.add('active');
    shRender(first);
  }

  function shRender(lesson){
    /* v677: ممنوع أي إعادة رسم والسطر بيتسجل — ده اللي كان بيغيّر الجملة في نص التسجيل */
    try{ if(typeof REC !== 'undefined' && REC && REC.state === 'recording') return; }catch(e){}
    inject();
    window.__shActive = true;
    var already = document.querySelector('.sh-wrap');
    if(already && already.getAttribute('data-lesson') === String(lesson.id) && document.getElementById('shPoster')) return;   /* v631: مفيش iframe بقى */
    try{ if(window.__mcPlayer && window.__mcPlayer.pauseVideo) window.__mcPlayer.pauseVideo(); }catch(e){}
    var box = document.getElementById('wordsContainer');
    if(!box) return;
    box.innerHTML = shView(lesson);
    box.classList.add('mc-single');
    var wcs = document.querySelectorAll('.words-container');
    for(var wi = 0; wi < wcs.length; wi++) wcs[wi].classList.add('mc-single');
    wireSh(lesson);
    /* ١ يناير (طلب المستر — بند ٦): موديل فوسك ٤٠ ميجا ما بيتحمّلش مع فتح الدرس.
       بيتحمّل أول ما الطالب يسجّل فعلاً، والتحميل بيبدأ من STT.register('vosk') نفسه. */

    /* تسخين الدرس اللي جنبه: صورة الفيديو بتتحمّل قبل السحب */
    try{
      var lss = (window.__movieCourse && window.__movieCourse.courses || []).reduce(function(a, c){ return a.concat(c.__shadow ? c.lessons : []); }, []);
      for(var qi = 0; qi < lss.length; qi++){
        if(lss[qi].id === lesson.id){
          [lss[qi - 1], lss[qi + 1]].forEach(function(l){ if(l && l.videoId){ var im = new Image(); im.src = 'https://i.ytimg.com/vi/' + l.videoId + '/hqdefault.jpg'; } });
          break;
        }
      }
    }catch(e){}
  }

  /* ===== تشغيل السطر، التسجيل، والـ IPA ===== */
  var REC = null, CHUNKS = [], URLM = null, IDX = 0, RATE = 1, REC_LINE = -1, LAST_IDX = {};
  /* المايك بيتفتح مرة واحدة مع فتح الدرس ويفضل شغال، والتسجيل بيبدأ فورًا عند اللمس */
  var WARM = null, WARM_WANT = false, MIC_ERR = '', WARM_P = null;
  function warmMic(cb){
    WARM_WANT = true;
    if(WARM && WARM.active){ if(cb) cb(WARM); return; }
    if(WARM_P){ WARM_P.then(function(st){ if(cb) cb(st); }); return; }
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ MIC_ERR = 'متصفحك مش بيدعم المايك'; if(cb) cb(null); return; }
    WARM_P = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    WARM_P.then(function(st){
      WARM = st; MIC_ERR = '';
      if(!WARM_WANT){ try{ st.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} WARM = null; return; }
      if(cb) cb(st);
    }).catch(function(err){
      WARM = null; WARM_P = null;
      var n = (err && err.name) || '', m = (err && err.message) || '';
      try{ console.error('[shadow mic]', n, m); }catch(e){}
      MIC_ERR = (n === 'NotAllowedError' || n === 'SecurityError')
        ? 'لازم تسمح بالمايك من المتصفح، وبعدها اضغط تاني'
        : ('مش قادر أفتح المايك' + (n ? ' (' + n + ')' : ''));
      if(cb) cb(null);
    });
  }
  function dropWarm(){
    WARM_WANT = false;
    if(WARM){ try{ WARM.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} WARM = null; }
  }
  var RATES = [0.75, 0.85, 1, 1.25];
  /* ٢٦ ديسمبر (المؤشر لازم يقول الحقيقة): السرعة اللي في الكارت هي اللي بتتطبق
     على صوت السطر، والافتراضي ١ = سرعة المقطع نفسه. مفيش رقم تاني مخزّن. */
  var SH_PLAYER = null;
  function liveRate(){
    try{ if(typeof speechRate === 'number' && speechRate > 0) return speechRate; }catch(e){}
    return 1;
  }
  window.__shApplyRate = function(r){
    try{ if(!(r > 0)) r = 1; RATE = r;
      if(SH_PLAYER){ try{ SH_PLAYER.setPlaybackRate(r); }catch(e){} }
    }catch(e){}
  };
  function paintShRate(){
    try{
      var v = document.getElementById('shSpdV');
      if(v){ var r = liveRate(); v.textContent = (r === 1 ? '1' : r) + '\u00d7'; }
    }catch(e){}
  }

  function wireSh(lesson){
    var lines = window.__shLines || [];
    var player = null, stopTimer = 0;

    function yt(cb){
      if(window.__mcLoadYT) window.__mcLoadYT(cb);
      else if(window.YT && window.YT.Player) cb();
    }
    yt(function(){
      try{ if(window.__shPlayer && window.__shPlayer.destroy) window.__shPlayer.destroy(); }catch(e){}
      try{
        var _fr = document.getElementById('shFrame');
        if(!_fr) return;   /* v631: الشادونج مبقاش فيه فيديو، فمفيش لاعب يتعمل */
        window.__shPlayer = new YT.Player(_fr, { events: {
          onReady: function(ev){ player = ev.target; SH_PLAYER = player; try{ player.setPlaybackRate(liveRate()); }catch(e){} },
          onStateChange: function(ev){}
        }});
      }catch(e){}
    });

    function clip(i){
      var l = lines[i];
      if(!l) return;
      /* v631: مفيش فيديو في الشادونج، فمفيش استنى لاعب — السطر بيتشغل من مقطعه */
      if(!player){ if(!document.getElementById('shFrame')) { playLineAudio(i); return; } yt(function(){ clip(i); }); return; }
      var po = document.getElementById('shPoster'); if(po) po.classList.add('hide');
      try{
        player.seekTo(l.start, true);
        try{ player.setPlaybackRate(RATE); }catch(e){}
        player.playVideo();
        clearTimeout(stopTimer);
        var ms = Math.max(700, (l.end - l.start) * 1000 / RATE + 150);
        stopTimer = setTimeout(function(){ try{ player.pauseVideo(); }catch(e){} }, ms);
      }catch(e){}
    }

    function setMic(state){
      var b = document.getElementById('shMic'), ico = document.getElementById('shMicIco');
      if(!b) return;
      b.classList.toggle('rec', state === 'rec');
      if(ico) ico.className = state === 'rec' ? 'fa-solid fa-stop' : 'fa-solid fa-microphone';
    }
    function idb(cb){
      try{
        var req = indexedDB.open('accRec', 1);
        req.onupgradeneeded = function(){ try{ req.result.createObjectStore('takes'); }catch(e){} };
        req.onsuccess = function(){ cb(req.result); };
        req.onerror = function(){ cb(null); };
      }catch(e){ cb(null); }
    }
    function takeKey(){ return 'sh:' + lesson.id + ':' + IDX; }
    function saveTake(blob){
      idb(function(db){ if(!db) return; try{ db.transaction('takes', 'readwrite').objectStore('takes').put(blob, takeKey()); }catch(e){} });
    }
    function markTake(has){
      var sub = document.getElementById('shTakeSub'), go = document.getElementById('shTakePlay');
      if(go){ go.disabled = !has; go.style.opacity = has ? '1' : '.45'; }
      var n = passedList(lesson.id).length;
      if(sub){
        var head = n >= DONE_MIN ? 'الدرس خلص (' + n + ' سطر)' : ('عدّيت ' + n + ' من ' + DONE_MIN + ' سطور');
        sub.textContent = head + (has ? ' · اسمع نفسك جانب الأصل' : ' · النقط على الأداء');
      }
      var ptsEl = document.getElementById('shPts');
      if(ptsEl) ptsEl.textContent = totalPts() + ' نقطة';
    }
    function loadTake(){
      if(URLM){ try{ URL.revokeObjectURL(URLM); }catch(e){} URLM = null; }
      idb(function(db){
        if(!db){ markTake(false); return; }
        try{
          var g = db.transaction('takes', 'readonly').objectStore('takes').get(takeKey());
          g.onsuccess = function(){
            var has = !!g.result;
            if(has){ try{ URLM = URL.createObjectURL(g.result); }catch(e){} }
            markTake(has);
          };
          g.onerror = function(){ markTake(false); };
        }catch(e){ markTake(false); }
      });
    }

    function buildRail(){
      var rail = document.getElementById('shRail');
      if(!rail) return;
      var h = '';
      for(var i = 0; i < lines.length; i++) h += '<button type="button" class="sh-chip" data-i="' + i + '">' + (i + 1) + '</button>';
      rail.innerHTML = h;
      rail.onclick = function(ev){
        var t = ev.target.closest ? ev.target.closest('.sh-chip') : null;
        if(!t) return;
        var i = parseInt(t.getAttribute('data-i'), 10);
        show(i);
      };
    }

    function show(i){
      if(!lines.length) return;
      IDX = Math.max(0, Math.min(i, lines.length - 1));
      try{ LAST_IDX[lesson.id] = IDX; }catch(e){}
      var l = lines[IDX];
      var en = document.getElementById('shEn'), ar = document.getElementById('shAr');
      if(en){
        en.innerHTML = String(l.text).split(/\s+/).filter(Boolean).map(function(w){
          var k = w.toLowerCase().replace(/[^a-z0-9']/g, '');
          return '<span class="mc-w" data-k="' + k + '">' + esc(w) + '</span>';
        }).join(' ');
      }
      if(ar) ar.textContent = l.ar || '';
      var pill = document.getElementById('shPill');
      if(pill) pill.textContent = 'سطر ' + (IDX + 1) + ' من ' + lines.length;
      var rail = document.getElementById('shRail');
      if(rail) for(var c = 0; c < rail.children.length; c++) rail.children[c].classList.toggle('on', c === IDX);
      var note = document.getElementById('shNote'); if(note) note.textContent = '';
      var scEl = document.getElementById('shScore'); if(scEl){ scEl.className = 'sh-score'; scEl.textContent = ''; }
      var fbEl = document.getElementById('shFb'); if(fbEl){ fbEl.className = 'sh-fb'; fbEl.innerHTML = ''; }
      var sbEl = document.getElementById('shScoreBox'); if(sbEl){ sbEl.className = 'sh-scorebox'; }
      var chopEl = document.getElementById('shChop'); if(chopEl) chopEl.classList.remove('on');
      var ptsEl = document.getElementById('shPts'); if(ptsEl) ptsEl.textContent = totalPts() + ' نقطة';
      setMic('idle');
      loadTake();
      var box = document.getElementById('shIpaBox');
      if(box && box.classList.contains('on')) ipaFill();
      /* تجهيز صوت السطر (واللي قبله وبعده) قبل ما الطالب يدوس */
      try{ primeAround(IDX); }catch(e){}
    }

    function ipaFill(){
      var host = document.getElementById('shEn'), wrap = document.getElementById('shIpaW');
      if(!host || !wrap) return;
      var spans = host.querySelectorAll('.mc-w'), html = '';
      for(var q = 0; q < spans.length; q++){
        var w = spans[q].textContent || '';
        var k = String(spans[q].getAttribute('data-k') || '').toLowerCase();
        var ipa = (window.MC_IPA && k && window.MC_IPA[k]) || '';
        html += '<span class="' + (ipa ? '' : 'unk') + '"><b>' + esc(w) + '</b><i>' + (ipa || '—') + '</i></span>';
      }
      wrap.innerHTML = html || '<span class="unk"><b>—</b><i>—</i></span>';
    }

    buildRail();
    /* جاهز أوفلاين: الدرس بيقول بصراحة كام سطر محفوظ على الجهاز فعلاً */
    var readyTimer = null;
    function paintReady(){
      var el = document.getElementById('shReady');
      if(!el) return;
      var urls = [];
      for(var i = 0; i < lines.length; i++){ var u = sentenceURL(lines[i]); if(u) urls.push(u); }
      if(!urls.length){
        /* مانيفست السطور لسه بيوصل: بنعيد المحاولة بدل ما نسيب السطر فاضي */
        el.textContent = '';
        if(!readyTimer) readyTimer = setTimeout(function(){ readyTimer = null; paintReady(); }, 1200);
        return;
      }
      var have = {};
      caches.open('accent-audio-v2').then(function(c){ return c.keys(); }).then(function(keys){
        (keys || []).forEach(function(r){ have[r.url] = 1; });
        var n = 0;
        for(var j = 0; j < urls.length; j++){ if(have[location.origin + urls[j]] || have[urls[j]]) n++; }
        el.textContent = n >= urls.length ? ('الدرس جاهز أوفلاين ✓ · ' + urls.length + ' سطر') : ('بينزل للجهاز · ' + n + ' من ' + urls.length + ' سطر');
        el.className = 'sh-ready' + (n >= urls.length ? ' ok' : '');
        if(n < urls.length && !readyTimer) readyTimer = setInterval(function(){ paintReady(); }, 6000);
        if(n >= urls.length && readyTimer){ clearInterval(readyTimer); readyTimer = null; }
      }).catch(function(){});
    }
    paintReady();
    /* v677: بنرجع لنفس السطر اللي كان واقف عليه، مش لأول سطر */
    var _startIdx = 0;
    try{ _startIdx = LAST_IDX[lesson.id] || 0; }catch(e){ _startIdx = 0; }
    show(_startIdx);
    var po0 = document.getElementById('shPoster');
    if(po0) po0.onclick = function(){ clip(IDX); };

    var bar = document.getElementById('shBar');
    if(bar) bar.onclick = function(){ var r = document.getElementById('shRail'); if(r) r.scrollIntoView({ block: 'nearest' }); };

    /* صوت السطر بس: التسجيل الأصلي لو موجود، وإلا صوت الجهاز. الفيديو ديكور ومش بيشغّل حاجة. */
    var LINE_AUDIO = {};
    function LINE_KEY(t){
      return String(t == null ? '' : t).toLowerCase()
        .replace(/[\u2019']/g, '')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    (function(){
      try{
        fetch('/data/line-audio.json', { cache: 'force-cache' }).then(function(r){ return r.ok ? r.json() : null; })
          .then(function(m){ if(m && typeof m === 'object'){ for(var k in m){ if(m[k]) LINE_AUDIO[k] = m[k]; } } try{ primeAround(IDX); }catch(e){} })
          .catch(function(){});
      }catch(e){}
    })();
    function sentenceURL(l){
      if(!l) return '';
      /* v631: جملة التأسيس بتيجي ومعاها مسار مقطعها من البنك */
      if(l.clip) return l.clip;
      /* ١) ملف السطر نفسه لو موجود في بنك السطور (data/line-audio.json) */
      try{
        var k = LINE_KEY(l.text);
        if(k && LINE_AUDIO[k]) return LINE_AUDIO[k];
      }catch(e){}
      /* ٢) مقطع من الماستر الموضعي، بشرط إن السطر موجود فعلًا (مش 0 = مش موجود) */
      try{
        if(window.__accSeqExact){
          var pos = window.__accSeqExact(String(l.text || ''));
          if(pos == null) return '';
          var g = window.__acc.currentGrade ? window.__acc.currentGrade() : null;
          if(!g) return '';
          return window.__acc.clipURL(pos, g) || '';
        }
      }catch(e){}
      return '';
    }
    function speakLine(t){
      try{ if(window.__accNativeSpeak) { window.__accNativeSpeak(t); return; } }catch(e){}
      try{
        var u = new SpeechSynthesisUtterance(t);
        u.lang = 'en-US'; u.rate = liveRate();
        window.speechSynthesis.speak(u);
      }catch(e){}
    }
    /* مش بنشغّل رابط مش موجود: بنتأكد منه مرة واحدة، ولو مش موجود بننطق بالصوت
       بدل ما الدوسة تطلع ساكتة أو تعلّق على 400 */
    var lineOK = {};

    /* ٢٦ ديسمبر (شكوى المستر: أول دوسة بتستنى حوالي ثانية، والدوس المتكرر بيشغّل
       السطر ٤-٥ مرات فوق بعض): صوت واحد بس في نفس الوقت، وملف السطر بيتجهز
       قبل الدوسة فبتطلع فورًا. لو لسه مش جاهز بيبدأ أول ما يبقى جاهز، من غير دوسة تانية. */
    var CUR = null;        /* الصوت الشغال دلوقتي */
    var PLAY_TOKEN = 0;
    var PRIME = {};        /* الرابط -> { el, obj, ready } */
    /* المشغّل المشترك بتاع التطبيق هو اللي بيوقف الصوت — مش تنفيذ تاني هنا */
    function stopAudio(){
      PLAY_TOKEN++;
      try{
        if(window.__accStopAll) window.__accStopAll(CUR);
        else if(window.__accStopAllAudio) window.__accStopAllAudio();
        else if(CUR){ CUR.pause(); try{ CUR.currentTime = 0; }catch(e){} }
      }catch(e){}
      CUR = null;
      var b = document.getElementById('shRep');
      if(b) b.classList.remove('play');
    }
    window.__shStopAudio = stopAudio;
    function primeMake(rec, src, revoke){
      try{
        var a = new Audio();
        a.preload = 'auto';
        a.src = src;
        try{ a.load(); }catch(e){}
        rec.el = a; rec.obj = revoke ? src : null; rec.ready = true; rec.pending = false;
      }catch(e){ rec.pending = false; }
    }
    /* بنجهز ملف السطر (من المخزن على الجهاز أو من النت) قبل ما الطالب يدوس */
    function primeLine(i){
      try{
        var l = lines[i]; if(!l) return;
        var u = sentenceURL(l); if(!u) return;
        var rec = PRIME[u];
        if(rec && (rec.ready || rec.pending)) return;
        rec = PRIME[u] = { el: null, obj: null, ready: false, pending: true };
        try{
          if(window.__acc && window.__acc.getStored){
            window.__acc.getStored(u).then(function(bl){
              if(bl && bl.size) primeMake(rec, URL.createObjectURL(bl), true);
              else primeMake(rec, u, false);
            }, function(){ primeMake(rec, u, false); });
            return;
          }
        }catch(e){}
        primeMake(rec, u, false);
      }catch(e){}
    }
    window.__shPrimeLine = primeLine;
    var PRIME_ORDER = [];   /* آخر ٦ سطور بس بنسيبهم مجهزين، مش الدرس كله */
    function primeTrim(keepUrl){
      while(PRIME_ORDER.length > 6){
        var old = PRIME_ORDER.shift();
        if(!old || old === keepUrl) continue;
        var r = PRIME[old];
        if(!r) continue;
        try{ if(r.el && r.el !== CUR) r.el.pause(); }catch(e){}
        try{ if(r.obj && (!CUR || CUR.src !== r.obj)) URL.revokeObjectURL(r.obj); }catch(e){}
        delete PRIME[old];
      }
    }
    function primeAround(i){
      primeLine(i);
      primeLine(i + 1);
      if(i > 0) primeLine(i - 1);
      var l = lines[i];
      var u = l ? sentenceURL(l) : '';
      if(u){ PRIME_ORDER.push(u); primeTrim(u); }
    }
    function speakLine(t){
      try{ if(window.__accNativeSpeak) { window.__accNativeSpeak(t); return; } }catch(e){}
      try{
        var u = new SpeechSynthesisUtterance(t);
        u.lang = 'en-US'; u.rate = liveRate();
        window.speechSynthesis.speak(u);
      }catch(e){}
    }
    function playClipURL(u, fallbackText){
      try{
        var a = new Audio(u);
        a.playbackRate = liveRate();
        CUR = a;
        a.onerror = function(){ if(CUR === a){ CUR = null; lineMissing(); } };
        var p = a.play();
        if(p && p.catch) p.catch(function(){ if(CUR === a){ CUR = null; lineMissing(); } });
      }catch(e){ lineMissing(); }
    }
    function playBlob(blob, fallbackText){
      try{
        var u2 = URL.createObjectURL(blob);
        var a = new Audio(u2);
        a.playbackRate = liveRate();
        CUR = a;
        a.onended = function(){ try{ URL.revokeObjectURL(u2); }catch(e){} if(CUR === a) CUR = null; };
        a.onerror = function(){ if(CUR === a){ CUR = null; lineMissing(); } };
        var p = a.play();
        if(p && p.catch) p.catch(function(){ if(CUR === a){ CUR = null; lineMissing(); } });
      }catch(e){ lineMissing(); }
    }
    function markPlaying(on){
      var b = document.getElementById('shRep');
      if(b) b.classList.toggle('play', !!on);
    }
    /* ٢٦ ديسمبر (قرار المستر): التظليل يمشي مع الصوت مش مع الفيديو — الكلمة اللي
       بتتقال دلوقتي هي اللي مضوّية، والتظليل بيخلص لما المقطع يخلص بالظبط. */
    function shKaraoke(el){
      try{
        var host = document.getElementById('shEn');
        if(!host || !el) return;
        var spans = host.querySelectorAll('.mc-w');
        if(!spans.length) return;
        var n = spans.length;
        function clearAll(){ for(var i=0;i<n;i++){ spans[i].classList.remove('cur','done'); } }
        function tick(){
          var d = el.duration;
          if(!d || !isFinite(d) || d <= 0) return;
          var idx = Math.min(n - 1, Math.floor((el.currentTime / d) * n));
          for(var i = 0; i < n; i++){
            spans[i].classList.toggle('done', i < idx);
            spans[i].classList.toggle('cur', i === idx);
          }
        }
        if(el.__karaTick){ el.removeEventListener('timeupdate', el.__karaTick); }
        el.__karaTick = tick;
        el.addEventListener('timeupdate', tick);
        el.addEventListener('ended', function(){ clearAll(); });
        tick();
      }catch(e){}
    }
    function lineMissing(){
      var n = document.getElementById('shNote');
      if(n) n.textContent = MSG_NO_CLIP;
      try{ console.warn('[shadow] no stored clip for line', IDX + 1); }catch(e){}
    }
    function playLineAudio(i){
      var l = lines[i];
      if(!l) return;
      var u = sentenceURL(l), txt = l.text;
      stopAudio();                    /* صوت واحد بس: أي حاجة شغالة بتقف الأول */
      if(!u){ lineMissing(); return; }   /* مفيش تسجيل للسطر: مفيش صوت جهاز مكانه */
      var rec = PRIME[u];
      if(rec && rec.el){
        try{
          var el = rec.el;
          el.playbackRate = liveRate();
          try{ el.currentTime = 0; }catch(e){}
          el.onended = function(){ if(CUR === el){ CUR = null; markPlaying(false); } };
          CUR = el;
          markPlaying(true);
          shKaraoke(el);
          var p = el.play();
          if(p && p.catch) p.catch(function(){ if(CUR === el){ CUR = null; markPlaying(false); } });
        }catch(e){ playClipURL(u, txt); }
        return;
      }
      /* لسه مش جاهز: بيبدأ أول ما يبقى جاهز */
      var token = PLAY_TOKEN;
      var started = false;
      function start(src, revoke){
        if(started || token !== PLAY_TOKEN) return;
        started = true;
        try{
          var a = new Audio(src);
          a.playbackRate = liveRate();   /* نفس الرقم اللي في الكارت — الافتراضي ١ */
          CUR = a;
          markPlaying(true);
          shKaraoke(a);
          a.onerror = function(){ if(CUR === a){ CUR = null; markPlaying(false); lineMissing(); } };
          a.onended = function(){
            if(CUR === a){ CUR = null; markPlaying(false); }
            if(revoke){ try{ URL.revokeObjectURL(src); }catch(e){} }
          };
          var p = a.play();
          if(p && p.catch) p.catch(function(){ if(CUR === a){ CUR = null; markPlaying(false); } });
          PRIME[u] = { el: a, obj: revoke ? src : null, ready: true, pending: false };
        }catch(e){ lineMissing(); }
      }
      try{
        if(window.__acc && window.__acc.getStored){
          window.__acc.getStored(u).then(function(bl){
            if(bl && bl.size){ start(URL.createObjectURL(bl), true); return; }
            /* أوفلاين ومفيش محفوظ: مبنستناش الشبكة ومبنشغّلش صوت الجهاز */
            if(accOffline()){ lineMissing(); return; }
            start(u, false);
          }, function(){ if(accOffline()){ lineMissing(); return; } start(u, false); });
          return;
        }
      }catch(e){}
      if(accOffline()){ lineMissing(); return; }
      start(u, false);
    }
    window.__shPlayLine = playLineAudio;

    /* دوسة على كلمة: بتشغّل الكلمة لوحدها من ملفها، ومفيش فيديو ولا تنقّل */
    function playWordTap(w){
      var urls = [];
      try{ urls = (window.__wordClipURLs ? window.__wordClipURLs(w) : []); }catch(e){ urls = []; }
      stopAudio();                    /* صوت واحد بس: الكلمة بتقف لو السطر شغال */
      var started = false;
      function fallback(){ if(!started){ started = true; speakLine(w); } }
      if(!urls.length){ fallback(); return; }
      /* ٢٦ ديسمبر: الملف المحفوظ الأول (زي دوسة الكلمة في القاموس) — مفيش انتظار شبكة */
      try{
        if(window.__acc && window.__acc.getStored){
          var ci = 0;
          var nextStored = function(){
            if(ci >= urls.length){ if(!started){ started = true; (function(){ var i2=0; var tryNet=function(){ if(i2>=urls.length){ fallback(); return; } var a=new Audio(urls[i2++]); a.onerror=function(){ tryNet(); }; CUR=a; var pp=a.play(); if(pp&&pp.catch) pp.catch(function(){ tryNet(); }); }; tryNet(); })(); } return; }
            var u = urls[ci++];
            window.__acc.getStored(u).then(function(bl){ if(bl && bl.size){ var b=URL.createObjectURL(bl); var a2=new Audio(b); a2.playbackRate=liveRate(); CUR=a2; started=true; var p2=a2.play(); if(p2&&p2.catch) p2.catch(function(){}); } else nextStored(); }, nextStored);
          };
          nextStored();
          return;
        }
      }catch(e){}
      (function tryAt(i){
        if(i >= urls.length){ fallback(); return; }
        try{
          var a = new Audio(urls[i]);
          a.playbackRate = liveRate();
          a.onerror = function(){ if(!started) tryAt(i + 1); };
          CUR = a;
          var p = a.play();
          if(p && p.then) p.then(function(){ started = true; }, function(){ tryAt(i + 1); });
          else started = true;
        }catch(e){ tryAt(i + 1); }
      })(0);
    }
    window.__shPlayWord = playWordTap;
    document.addEventListener('click', function(ev){
      if(!ev.target || !ev.target.closest) return;
      var t = ev.target.closest('#shEn .mc-w, #shFb .sh-w');
      if(!t) return;
      var w = t.getAttribute('data-w') || (t.textContent || '').trim();
      if(!w) return;
      t.classList.add('tap');
      setTimeout(function(){ t.classList.remove('tap'); }, 260);
      playWordTap(w);
    });

    var next = document.getElementById('shNext');
    if(next) next.onclick = function(){ if(IDX + 1 < lines.length){ show(IDX + 1); } else { var n = document.getElementById('shNote'); if(n) n.textContent = 'ده آخر سطر في الدرس'; } };

    var again = document.getElementById('shAgain');
    if(again) again.onclick = function(){ show(IDX); playLineAudio(IDX); };

    var chopPlay = document.getElementById('shChopPlay');
    if(chopPlay) chopPlay.onclick = function(){ playLineAudio(IDX); };
    var rep = document.getElementById('shRep');
    if(rep) rep.onclick = function(){ playLineAudio(IDX); };

    paintShRate();
    var spd = document.getElementById('shSpd');
    if(spd) spd.onclick = function(){
      /* زرار واحد للسرعة في التطبيق كله: بيحرّك نفس الرقم اللي في الكارت */
      var cur = liveRate(), i = RATES.indexOf(cur);
      if(i < 0) i = 2;
      var next = RATES[(i + 1) % RATES.length];
      RATE = next;
      if(typeof updateSpeed === 'function'){ updateSpeed(next); }
      else { paintShRate(); try{ if(SH_PLAYER) SH_PLAYER.setPlaybackRate(next); }catch(e){} }
    };

    var heard = '', recog = null, TAKE_INFO = null, SR_ERR = '';
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    function srStart(){
      heard = '';
      if(!SR) return;
      try{
        recog = new SR();
        recog.lang = 'en-US';
        recog.continuous = true;
        recog.interimResults = true;
        recog.onresult = function(e){
          var t = '';
          for(var i = 0; i < e.results.length; i++){ t += ' ' + e.results[i][0].transcript; }
          heard = t;
        };
        recog.onerror = function(ev){ SR_ERR = (ev && ev.error) || 'error'; try{ console.warn('[shadow sr]', SR_ERR); }catch(e){} };
        recog.onend = function(){};
        recog.start();
      }catch(e){ recog = null; }
    }
    /* كلمة كلمة: الكلمة اللي قربت من الصح بتتعلّم برضه، مش بتعدي في الهدوء */
    function markWords(res){
      var en = document.getElementById('shEn');
      var fb = document.getElementById('shFb');
      if(!en) return;
      var spans = en.querySelectorAll('.mc-w');
      var ws = (res && res.words) || [];
      for(var i = 0; i < spans.length; i++) spans[i].classList.remove('near', 'bad');
      if(!ws.length || !spans.length){
        if(fb){ fb.className = 'sh-fb'; fb.innerHTML = ''; }
        return;
      }
      var off = [];
      for(var k = 0; k < spans.length; k++){
        var w = ws[k];
        if(!w) break;
        var sc = (w.score == null ? 100 : w.score);
        /* المقياس هو تقارب الصوت نفسه: ١٠٠ = نفس النطق بالظبط، ٧٠–٩٩ = قريبة (برتقالي)،
           أقل من ٧٠ أو الكلمة مش مسموعة = غلط (أحمر). الحروف اللي بتتكتب غير الصوت زي to/too
           مابتتعلّمش لأن صوتها واحد. */
        if(!w.heard || w.saidOther || sc < 70){ spans[k].classList.add('bad'); off.push({word: w.word, heard: w.heard, bad: true}); }
        else if(sc < 100){ spans[k].classList.add('near'); off.push({word: w.word, heard: w.heard, bad: false}); }
      }
      if(!fb) return;
      if(!off.length){ fb.className = 'sh-fb'; fb.innerHTML = ''; return; }
      function W(w, cls){
        var clean = String(w == null ? '' : w).replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '');
        if(!clean) return esc(w);
        return '<span class="sh-w ' + (cls || '') + '" data-w="' + esc(clean) + '">' + esc(w) + '</span>';
      }
      var parts = off.slice(0, 3).map(function(o){
        if(o.heard && !o.bad) return '«' + W(o.word) + '» سمعتها <i>«' + W(o.heard) + '»</i> — قريبة';
        if(o.heard) return '«' + W(o.word) + '» قلت مكانها <i>«' + W(o.heard) + '»</i>';
        return '<b>«' + W(o.word) + '»</b> مش مسموعة';
      });
      fb.className = 'sh-fb on';
      fb.innerHTML = '<div class="t">اللي محتاج تركيز</div>' + parts.join('<br>') + (off.length > 3 ? '<br>وكمان ' + (off.length - 3) + ' كلمة' : '');
    }
    window.__shMark = markWords;

    function showScore(sc, pass, add){
      var box = document.getElementById('shScoreBox'), num = document.getElementById('shNum'),
          vd = document.getElementById('shVd'), pill = document.getElementById('shPtsPill'),
          el = document.getElementById('shScore');
      if(el){ el.className = 'sh-score'; el.textContent = ''; el.style.display = 'none'; }
      if(!box || !num || !vd) return;
      var band = sc >= passMin() ? 'ok' : (sc >= 55 ? 'near' : 'no');
      box.className = 'sh-scorebox on ' + band;
      num.innerHTML = sc + '<i>٪</i>';
      vd.textContent = band === 'ok' ? 'تمام' : (band === 'near' ? 'قريب' : 'محتاج شغل');
      if(pill){
        if(pass && add > 0){ pill.style.display = ''; pill.textContent = '+' + add + ' نقطة'; }
        else { pill.style.display = 'none'; pill.textContent = ''; }
      }
      var ptsEl = document.getElementById('shPts');
      if(ptsEl) ptsEl.textContent = totalPts() + ' نقطة';
    }
    /* كلام مقطّع: بنقيس طول التسجيل بعد قص السكوت، ونقارنه بطول المقطع الأصلي.
       أبطأ من ١٫٥ مرة أو فيه ٣ وقفات طويلة = محتاج يربط الكلام. منفصل عن عتبة الـ٧٠. */
    var CHOPPY_RATIO = 1.5, CHOPPY_GAPS = 3, GAP_SEC = 0.45;
    function analyzeTake(blob, cb){
      try{
        var AC = window.AudioContext || window.webkitAudioContext;
        if(!AC || !window.FileReader){ cb(null); return; }
        var ctx = new AC();
        var fr = new FileReader();
        fr.onload = function(){
          try{
            ctx.decodeAudioData(fr.result, function(buf){
              try{
                var d = buf.getChannelData(0), sr = buf.sampleRate, step = Math.floor(sr * 0.05);
                if(step < 1){ cb(null); return; }
                var frames = Math.floor(d.length / step), rms = [], i, j;
                for(i = 0; i < frames; i++){
                  var sum = 0;
                  for(j = i * step; j < (i + 1) * step; j++){ sum += d[j] * d[j]; }
                  rms.push(Math.sqrt(sum / step));
                }
                var max = 0; for(i = 0; i < rms.length; i++){ if(rms[i] > max) max = rms[i]; }
                var thr = Math.max(0.02, max * 0.12);
                var first = -1, last = -1, gaps = 0, run = 0, need = Math.round(GAP_SEC / 0.05);
                for(i = 0; i < rms.length; i++){
                  if(rms[i] >= thr){ if(first < 0) first = i; last = i; run = 0; }
                  else if(first >= 0){ run++; if(run === need) gaps++; }
                }
                try{ ctx.close(); }catch(e){}
                if(first < 0){ cb(null); return; }
                cb({ len: (last - first + 1) * 0.05, gaps: gaps });
              }catch(e){ try{ ctx.close(); }catch(e2){} cb(null); }
            }, function(){ try{ ctx.close(); }catch(e){} cb(null); });
          }catch(e){ try{ ctx.close(); }catch(e2){} cb(null); }
        };
        fr.onerror = function(){ cb(null); };
        fr.readAsArrayBuffer(blob);
      }catch(e){ cb(null); }
    }

    /* لو التعرف الصوتي ماجابش كلام أثناء التسجيل (بيحصل على أندرويد)، بنشغّل التسجيل
       نفسه والمايك سامع، ونجرب نتعرف على الكلام تاني. مفيش خدمة مدفوعة ولا سيرفر. */
    function transcribeByPlayback(blob, cb){
      if(!SR || !blob){ cb(''); return; }
      var url = null, r = null, a = null, done = false;
      function finish(v){
        if(done) return; done = true;
        try{ if(r) r.stop(); }catch(e){}
        try{ if(url) URL.revokeObjectURL(url); }catch(e){}
        cb(v || '');
        /* ١ يناير (بند ٦): المايك ما يفضلش شغال بعد التسجيل — بيتقفل ويترجع يفتح
           عند أول لمسة تسجيل جديدة. */
      }
      /* المايك لازم يبقى فاضي للتعرف على الكلام: بنقفل الستريم الدافي الأول */
      try{ dropWarm(); }catch(e){}
      try{
        url = URL.createObjectURL(blob);
        a = new Audio(url);
        heard = '';
        r = new SR();
        r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
        r.onresult = function(e){
          var t = '';
          for(var i = 0; i < e.results.length; i++){ t += ' ' + e.results[i][0].transcript; }
          if(t.trim()) heard = t;
        };
        r.onerror = function(ev){ SR_ERR = (ev && ev.error) || 'error'; try{ console.warn('[shadow sr2]', SR_ERR); }catch(e){} };
        try{ r.start(); }catch(e){}
        a.onended = function(){ setTimeout(function(){ finish(heard); }, 700); };
        a.play().catch(function(){ finish(''); });
        setTimeout(function(){ finish(heard); }, 6000);
      }catch(e){ finish(''); }
    }

    STT.register('browser', function(blob){
      return new Promise(function(res){
        transcribeByPlayback(blob, function(txt){
          res({ text: txt || '', words: null, engine: 'browser', error: txt ? '' : (SR_ERR || 'empty') });
        });
      });
    });

    function scoreTake(blob){
      /* v677: بنقيّم السطر اللي اتسجل فعلاً، حتى لو الطالب عدّى لسطر تاني وهو مستني */
      var _li = (REC_LINE >= 0) ? REC_LINE : IDX;
      var l = lines[_li];
      var el = document.getElementById('shScore');
      if(!l) return;
      /* قاعدة الأوفلاين: التسجيل بيتحفظ، ومفيش درجة من غير نت.
         لو النت رجع والصفحة لسه مفتوحة على نفس السطر، بنقيّمه ساعتها (رخيص: البلوب في الإيد).
         لو قفل الصفحة قبل كده، التسجيل بيفضل محفوظ من غير درجة. */
      if(accOffline()){
        if(el){ el.className = 'sh-score tip'; el.style.display = ''; el.textContent = MSG_OFFLINE_TAKE; }
        var nb = document.getElementById('shNote'); if(nb) nb.textContent = '';
        var sbx = document.getElementById('shScoreBox'); if(sbx) sbx.className = 'sh-scorebox';
        try{ if(blob){ PENDING = { blob: blob, line: IDX }; } }catch(e){}
        return;
      }
      var spoken = heard;
      /* طول القراءة المتوقع من عدد كلمات السطر — مش من توقيت الفيديو
         (توقيتات الفيديو بتتقاطع وبتبوّظ الحكم على التسجيل التاني) */
      var _words = String(l.text || '').split(/\s+/).filter(Boolean).length;
      var clipLen = Math.max(1.2, _words / 2.4);
      if(TAKE_INFO){
        var ratio = TAKE_INFO.len / clipLen;
        if(ratio > CHOPPY_RATIO || TAKE_INFO.gaps >= CHOPPY_GAPS){
          var card = document.getElementById('shChop');
          if(card) card.classList.add('on');
          if(el){ el.className = 'sh-score'; el.textContent = ''; }
          return;   /* مفيش نقط ومفيش درجة قبل ما يربط الكلام */
        }
      }
      if(!spoken || !String(spoken).trim()){
        if(el){ el.className = 'sh-score tip'; el.style.display = ''; el.textContent = 'بسمع التسجيل…'; }
        window.__accSTT.transcribe(blob, {}).then(function(r){
          if(r && r.text && String(r.text).trim()){ heard = r.text; scoreTake(blob); return; }
          if(el){ el.className = 'sh-score tip'; el.textContent = 'التسجيل اتحفظ، بس مش قادر أحلله — جرّب تاني' + ((r && r.error) ? ' (' + r.error + ')' : ''); }
          try{ console.warn('[shadow] analysis failed', { engine: r && r.engine, error: r && r.error, blob: blob ? blob.size : 0, type: blob ? blob.type : '' }); }catch(e){}
        });
        return;
      }
      var sc = 0, pass = false;
      try{
        if(window.PronScore && window.PronScore.score){
          var r = window.PronScore.score(l.text, spoken, { sentencePass: passMin() });
          sc = Math.round(r.score || 0);
          pass = sc >= passMin();   /* القاعدة: ٧٠ أو أكتر = نقط ويعدّي، أقل = حاول تاني */
          markWords(r);
        } else {
          sc = scoreLine(spoken, l.text);
          pass = sc >= passMin();
        }
      }catch(e){ sc = scoreLine(spoken, l.text); pass = sc >= passMin(); }
      var add = pass ? awardLine(lesson.id, _li) : 0;
      if(IDX === _li) showScore(sc, pass, add);   /* النتيجة تتحط على سطرها بس */
      if(pass){ markTake(true); }
      REC_LINE = -1;
    }
    /* لما النت يرجع: بنقيّم التسجيل المعلّق لو الصفحة لسه على نفس السطر */
    var PENDING = null;
    try{
      window.addEventListener('online', function(){
        try{
          if(!PENDING || !PENDING.blob) return;
          if(PENDING.line !== IDX) return;
          var b = PENDING.blob; PENDING = null;
          scoreTake(b);
        }catch(e){}
      });
    }catch(e){}
    window.__shSetHeard = function(t){ heard = t; };
    window.__shScore = function(t){ heard = t; scoreTake(null); };
    window.__shTakeInfo = function(v){ TAKE_INFO = v; };
    window.__shSrErr = function(){ return SR_ERR; };

    var mic = document.getElementById('shMic');
    /* v630 (بنده ٨): المايك ما يتفتحش ولا يطلب إذن غير لما يدوس زرار التسجيل نفسه.
       قبل كده كان بيتفتح مع أول لمسة على القسم — ولمسة كانت بتروح للتمرير. */
    var takeStart = 0;
    function beginWith(stream){
      var note = document.getElementById('shNote');
      {
        CHUNKS = [];
        REC = new MediaRecorder(stream);
        REC.ondataavailable = function(e){ if(e.data && e.data.size) CHUNKS.push(e.data); };
        REC.onstop = function(){
          /* المايك بيفضل مفتوح (stream دافي) — مش بنقفل التراكات هنا */
          var blob = new Blob(CHUNKS, { type: CHUNKS[0] ? CHUNKS[0].type : 'audio/webm' });
          if(!blob.size || blob.size < 1200){
            setMic('idle');
            if(note) note.textContent = 'الميكروفون مش شغال — اتأكد إن المايك مسموح للموقع وجرّب تاني';
            return;
          }
          saveTake(blob);
          /* ٢٦ ديسمبر: نفس التسجيل بيدخل مسار تسجيلات الطالب (فهرس محلي + السحابة)
             عشان يبان في بروفايله وفي لوحة المستر، مش يفضل محبوس في مخزن الشادوينج */
          try{
            if(window.__accSaveTake){
              window.__accSaveTake(blob, (blob.type || 'audio/webm'), Math.round((Date.now() - takeStart) / 1000), { lesson: lesson.id, line: IDX + 1 });
            }
          }catch(e){}
          if(URLM){ try{ URL.revokeObjectURL(URLM); }catch(e){} }
          URLM = URL.createObjectURL(blob);
          setMic('idle');
          markTake(true);
          if(note) note.textContent = '';
          TAKE_INFO = null;
          /* v677 (كلامه: الدرجة بتتأخر): بنوريه على طول إننا بنحسب، والدرجة تظهر أول ما تيجي.
             والتحليل بيبدأ فورًا بدل ما يستنى ٩٠٠ مللي. */
          try{
            var _sc0 = document.getElementById('shScore');
            if(_sc0){ _sc0.className = 'sh-score tip'; _sc0.style.display = ''; _sc0.textContent = 'بنحسب درجتك…'; }
            var _bx0 = document.getElementById('shScoreBox');
            if(_bx0) _bx0.className = 'sh-scorebox';
          }catch(e){}
          analyzeTake(blob, function(info){ TAKE_INFO = info; });
          scoreTake(blob);
        };
        /* كل تسجيل بيبدأ نضيف: مفيش نص قديم ولا درجة قديمة ولا قياس قديم */
        heard = ''; TAKE_INFO = null; SR_ERR = '';
        var _sb = document.getElementById('shScoreBox'); if(_sb){ _sb.className = 'sh-scorebox'; }
        var _fb = document.getElementById('shFb'); if(_fb){ _fb.className = 'sh-fb'; _fb.innerHTML = ''; }
        var _sc = document.getElementById('shScore'); if(_sc){ _sc.className = 'sh-score'; _sc.textContent = ''; _sc.style.display = 'none'; }
        takeStart = Date.now();
        REC_LINE = IDX;   /* السطر يتقفل من أول ما يدوس سجّل لحد النتيجة */
        REC.start();
        setMic('rec');
        if(note) note.textContent = 'بنسمعك… اقرأ السطر';
      }
    }
    if(mic) mic.onclick = function(){
      var note = document.getElementById('shNote');
      if(REC && REC.state === 'recording'){ try{ REC.stop(); }catch(e){} return; }
      /* قاعدة الأوفلاين: مفيش تسجيل من غير نت */
      if(accOffline()){ if(note) note.textContent = MSG_OFFLINE_REC; return; }
      if(!window.MediaRecorder){ if(note) note.textContent = 'المايك مش متاح على الجهاز ده'; return; }
      /* v677 (كلامه: الدرجة بتتأخر): موديل التحليل ٤١ ميجا بيبدأ ينزل مع دوسة الزرار،
         بيستغل وقت التسجيل نفسه بدل ما يبدأ بعد ما يسجّل. */
      try{ if(STT.warmVosk) STT.warmVosk(); }catch(e){}
      if(WARM && WARM.active){ beginWith(WARM); return; }
      if(note) note.textContent = 'بنجهز المايك…';
      warmMic(function(st){
        if(!st){ if(note) note.textContent = MIC_ERR || 'مش قادر أوصل للمايك'; return; }
        beginWith(st);
      });
    };

    var takePlay = document.getElementById('shTakePlay');
    if(takePlay) takePlay.onclick = function(){
      var note = document.getElementById('shNote');
      stopAudio();
      if(URLM){ try{ var t1 = new Audio(URLM); CUR = t1; t1.play(); }catch(e){} return; }
      idb(function(db){
        if(!db) return;
        var g = db.transaction('takes', 'readonly').objectStore('takes').get(takeKey());
        g.onsuccess = function(){
          if(!g.result){ if(note) note.textContent = 'مفيش تسجيل للسطر ده لسّة'; return; }
          try{ URLM = URL.createObjectURL(g.result); var t2 = new Audio(URLM); CUR = t2; t2.play(); }catch(e){}
        };
      });
    };

    var ipaBtn = document.getElementById('shIpaBtn'), ipaBox = document.getElementById('shIpaBox');
    function ipaOpen(on){
      if(!ipaBox) return;
      ipaBox.classList.toggle('on', !!on);
      if(ipaBtn) ipaBtn.classList.toggle('on', !!on);
      if(on) ipaFill();
    }
    if(ipaBtn) ipaBtn.onclick = function(){ ipaOpen(!(ipaBox && ipaBox.classList.contains('on'))); };
    var ipaX = document.getElementById('shIpaX');
    if(ipaX) ipaX.onclick = function(){ ipaOpen(false); };

    /* ⋯: كل الأدوات الصغيرة جوه */
    var more = document.getElementById('shMore'), menu = document.getElementById('shMenu');
    if(more) more.onclick = function(ev){ ev.stopPropagation(); if(menu) menu.classList.toggle('on'); };
    document.addEventListener('click', function(e){
      if(menu && menu.classList.contains('on') && !menu.contains(e.target) && e.target !== more) menu.classList.remove('on');
    });
    var mFull = document.getElementById('shMFull');
    if(mFull) mFull.onclick = function(){
      var v = document.querySelector('.sh-vid');
      try{ if(document.fullscreenElement) document.exitFullscreen(); else if(v && v.requestFullscreen) v.requestFullscreen(); }catch(e){}
      if(menu) menu.classList.remove('on');
    };
    var mMute = document.getElementById('shMMute');
    if(mMute) mMute.onclick = function(){
      try{ if(player && player.isMuted && player.isMuted()) player.unMute(); else if(player) player.mute(); }catch(e){}
      if(menu) menu.classList.remove('on');
    };
    var mAr = document.getElementById('shMAr');
    if(mAr) mAr.onclick = function(){
      var ar = document.getElementById('shAr');
      if(ar) ar.classList.toggle('off');
      if(menu) menu.classList.remove('on');
    };
    var mPrev = document.getElementById('shMPrev');
    if(mPrev) mPrev.onclick = function(){ show(IDX - 1); playLineAudio(IDX); if(menu) menu.classList.remove('on'); };
    var mNext = document.getElementById('shMNext');
    if(mNext) mNext.onclick = function(){ show(IDX + 1); playLineAudio(IDX); if(menu) menu.classList.remove('on'); };
  }

  /* ===== سحب بين الدروس: طبقتين كاملتين بيتحركوا مع الصباع =====
     الطبقة اللي فوق = الدرس الحالي بكل كروته، والطبقة اللي جنبها = الدرس الجاي بمحتواه.
     مفيش أي إعادة رسم أثناء الحركة — transform بس. */
  var SW = { bound: false, B: null, host: null, cache: {}, pre: {} };
  window.__accSW = SW;
  function swTabs(){ return document.querySelectorAll('#lessonsNav .lesson-tab'); }
  function swActive(){ var t = swTabs(); for(var i = 0; i < t.length; i++){ if(t[i].classList.contains('active')) return i; } return -1; }
  function swLessonId(i){
    try{
      var t = swTabs();
      var tab = t[i];
      if(tab && tab.dataset && (tab.dataset.id || tab.dataset.lesson)) return tab.dataset.id || tab.dataset.lesson;
      var gl = (typeof lessons !== 'undefined' && lessons) ? lessons : [];
      if(gl[i] && gl[i].id != null) return gl[i].id;
      /* آخر حل: نطابق اسم التاب باسم الدرس */
      var want = (tab ? tab.textContent : '').replace(/\d+\/10|تم/g, '').replace(/^\s*\d+\.\s*/, '').trim();
      for(var k = 0; k < gl.length; k++){
        var nm = String(gl[k].name || '').trim();
        if(nm && want.indexOf(nm) >= 0) return gl[k].id;
      }
      return null;
    }catch(e){ return null; }
  }
  function swNeighbour(i){
    var t = swTabs();
    if(i < 0 || i >= t.length) return null;
    return { idx: i, id: swLessonId(i), name: (t[i].textContent || '').replace(/\d+\/10|تم/g, '').trim() };
  }
  function swFetchWords(id){
    if(!id) return Promise.resolve([]);
    if(SW.cache[id]) return Promise.resolve(SW.cache[id]);
    /* v422: كل الكلمات محملة في الخلفية من أول البرنامج (DC) — مفيش شبكة وقت التنقل */
    try{ if(window.DC && DC.ready){ var dcRows = DC.wordsFor(id); if(dcRows && dcRows.length){ SW.cache[id]=dcRows; return Promise.resolve(dcRows); } } }catch(e){}
    try{
      var sb = window._supabase || (typeof _supabase !== 'undefined' ? _supabase : null);
      if(!sb) return Promise.resolve([]);
      return sb.from('course').select('id,word_en,word_ar,example_en,example_ar,order_index,created_at,lesson_id,level,image_url,video_url,video_title').eq('lesson_id', id).order('order_index', { ascending: true })
        .then(function(r){ var rows = (r && r.data) || []; SW.cache[id] = rows; return rows; }, function(){ return []; });
    }catch(e){ return Promise.resolve([]); }
  }
  /* بنجهز الدرس اللي قبل واللي بعد في وقت الفراغ، قبل أي لمسة */
  function swWarm(){
    /* v422: كل دروس الكورس الحالي بتتجهز في الخلفية من أول ما الشريط يظهر،
       مش الجيران بس — أي درس يفتح على طول جاهز من غير رسالة تحميل */
    var t = swTabs();
    for(var i = 0; i < t.length; i++){
      (function(idx){
        var n = swNeighbour(idx);
        if(!n) return;
        if(SW.cache[n.id] || String(n.id).indexOf('cc-') === 0 || String(n.id).indexOf('mc-') === 0) return;
        try{ if(window.DC && DC.ready && DC.wordsFor(n.id).length) return; }catch(e){}
        swFetchWords(n.id).then(function(){}, function(){});
      })(i);
    }
  }
  function swIdle(fn){
    try{
      if(typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 2000 });
      else setTimeout(fn, 400);
    }catch(e){ setTimeout(fn, 400); }
  }
  /* v423: مفيش شيت معاينة وهمي. الشيت القديم كان بيعرض سطور نص بس
     (كلام غريب غير الدرس) لأن دروس الفيديو/المحادثة شكلها الحقيقي
     مش كروت كلمات. دلوقتي الدرس الحالي بيتبع الصباع سنة صغيرة،
     وأول ما السحب يعدي الحد بنفتح الدرس الحقيقي نفسه على طول
     من البيانات المجهزة في الخلفية — من غير أي كلام وسيط. */
  function swStart(dir){
    var i = swActive();
    var n = swNeighbour(i + dir);
    if(!n) return null;
    var host = document.getElementById('wordsContainer');
    if(!host) return null;
    SW.host = host;
    host.style.transition = 'none';
    host.style.willChange = 'transform';
    return { dir: dir, idx: i + dir };
  }
  function swMove(dx, w){
    if(!SW.host) return;
    var capped = Math.max(-90, Math.min(90, dx * 0.45));
    SW.host.style.transform = 'translate3d(' + capped + 'px,0,0)';
    SW._dir = dx > 0 ? 1 : -1;
  }
  function swResetHost(){
    var host = SW.host;
    SW.B = SW.host = null;
    if(!host) return;
    host.style.transition = 'transform .18s cubic-bezier(.22,.61,.36,1)';
    host.style.transform = '';
    host.style.pointerEvents = '';
    setTimeout(function(){ host.style.transition = ''; host.style.willChange = ''; }, 200);
  }
  function swEnd(commit, dir, idx){
    if(commit){
      var host = SW.host;
      SW.B = SW.host = null;
      if(host){ host.style.transition = 'none'; host.style.transform = ''; host.style.willChange = ''; host.style.pointerEvents = ''; }
      var t = swTabs()[idx];
      if(t) t.click();
      return;
    }
    swResetHost();
  }
  /* ٢٩ ديسمبر (طلبه: سحب حقيقي مش أي لمسة تقلب الصفحة):
     - مش بنقرر إن ده سحب غير بعد ١٢px أفقي، ولازم يكون أفقي أكتر من الرأسي ١.٢٥ مرة.
     - مفيش قلب في نص السحب خالص: القلب بس عند رفع الصباع.
     - الشرط: ٢٨٪ من عرض الشاشة (٩٦px على الأقل) أو فليك سريع (٦٠px بسرعة ٠.٤٥px/مللي).
     - عند القلب الصفحة بتطلع بأنيميشن ٢٠٠ms، ولو ماوصلش الشرط بترجع بنعومة.
     - transform بس (GPU) وtouch-action: pan-y عشان مفيش تهنيج على ١٢٠/١٤٤Hz. */
  function swSlideOut(dir, idx){
    var host = SW.host;
    SW.B = SW.host = null;
    var w = window.innerWidth || 390;
    if(host){
      host.style.transition = 'transform .2s cubic-bezier(.32,.72,0,1)';
      host.style.transform = 'translate3d(' + (dir > 0 ? Math.round(w * 0.55) : -Math.round(w * 0.55)) + 'px,0,0)';
      host.style.pointerEvents = 'none';
    }
    setTimeout(function(){
      var t = swTabs()[idx];
      if(t) t.click();
      if(host){
        host.style.transition = 'none';
        host.style.transform = '';
        host.style.pointerEvents = '';
        host.style.willChange = '';
      }
      try{ window.__accSwipeBusy && window.__accSwipeBusy(false); }catch(err){}
      setTimeout(accCenterChip, 60);
    }, 190);
  }
  /* ٢٩ ديسمبر (طلبه: عايز الصفحتين يتحركوا مع الصباع زي سويتش التطبيقات في أندرويد):
     بناخد صورة من الصفحة الحالية، وبنرسم الدرس اللي بعدها في نفس اللحظة (الرسم محلي
     وفوري)، وبنحط الاتنين فوق بعض جنب بعض ونتحرك مع الصباع — والتنقل الحقيقي
     بيحصل بس عند رفع الصباع. الاتجاه: شمال = اللي بعده، يمين = اللي قبله. */
  function swCleanClone(node){
    var c = node.cloneNode(true);
    c.removeAttribute('id');
    var all = c.querySelectorAll('[id]');
    for(var i=0;i<all.length;i++){ all[i].removeAttribute('id'); }
    c.style.width = '100%';
    c.style.height = '100%';
    c.style.margin = '0';
    return c;
  }
  function swPage(node, rect, x, z){
    var g = document.createElement('div');
    g.className = 'acc-sw-page';
    g.style.cssText = 'position:fixed;left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height +
      'px;overflow:hidden;background:' + (getComputedStyle(document.body).backgroundColor || '#fff') + ';z-index:' + z + ';pointer-events:none;will-change:transform;contain:layout paint;' +
      'transform:translate3d(' + x + 'px,0,0);box-shadow:0 10px 30px rgba(0,0,0,.12)';
    g.appendChild(node);
    document.body.appendChild(g);
    return g;
  }
  var swHtml = {};
  function swLessonKey(i){
    var t = swTabs(); var tab = t[i];
    if(!tab) return 'i' + i;
    return t.length + ':' + String((tab.dataset && (tab.dataset.id || tab.dataset.lesson)) || ('i' + i)) + ':' + (tab.textContent || '').trim().slice(0, 40);
  }
  /* بنجهز صفحة الدرس اللي جنبه مقدمًا وقت السكون، عشان وقت السحب مفيش أي
     لمس للـ DOM الحالي — اللمس على عنصر بيتشال بيلغي السحب في كروم. */
  /* ?swipe=2 = كاروسيل الصفحتين (معاينة). الافتراضي زي ما هو. */
  var SWIPE2 = false; /* v474: السوايب ملغي نهائيًا بطلب المستخدم */
  var swPfBusy = false;
  function swPrefetch(){
    if(!SWIPE2 || swPfBusy) return;
    if(SW.pair) return;
    swPfBusy = true;
    try{ swPrefetch2(); }catch(e){}
    swPfBusy = false;
    /* لو لسه مش جاهز (الصفحة بتترسم متأخر) بنعيد المحاولة بهدوء */
    if(SW.pfTries === undefined) SW.pfTries = 0;
    if(swMissing() && SW.pfTries < 30){ SW.pfTries++; setTimeout(swPrefetch, 800); }
  }
  function swMissing(){
    var tabs = swTabs(), i = swActive();
    if(i < 0) return true;
    var miss = false;
    [i + 1, i - 1].forEach(function(j){
      if(j < 0 || j >= tabs.length) return;
      if(swHtml[swLessonKey(j)] == null) miss = true;
    });
    return miss;
  }
  function swPrefetch2(){
    var tabs = swTabs(), i = swActive();
    if(i < 0) return;
    var host = swHost();
    if(!host) return;
    [i + 1, i - 1].forEach(function(j){
      if(j < 0 || j >= tabs.length) return;
      var k = swLessonKey(j);
      if(swHtml[k] != null) return;
      try{
        var keep = host.scrollTop;
        host.style.visibility = 'hidden';
        tabs[j].click();
        swHtml[k] = host.innerHTML;
        tabs[i].click();
        host.style.visibility = '';
        host.scrollTop = keep;
      }catch(e){ try{ host.style.visibility = ''; }catch(e2){} }
    });
  }
  function swBuildPair(dir){
    var host = swHost();
    if(!host) return null;
    var tabs = swTabs(), i = swActive();
    if(i < 0) return null;
    var n = swNeighbour(i + dir);
    if(!n || !tabs[n.idx]) return null;
    var rect = host.getBoundingClientRect();
    var aNode = swCleanClone(host);
    aNode.scrollTop = host.scrollTop;
    var keepTop = host.scrollTop;
    var key = swLessonKey(n.idx);
    var html = swHtml[key];
    if(html == null) return null;   /* مفيش لمس للـ DOM أثناء السحب */
    var bNode = document.createElement('div');
    bNode.className = host.className;
    bNode.style.cssText = 'width:100%;height:100%;margin:0;overflow:hidden;';
    bNode.innerHTML = html;
    host.scrollTop = keepTop;
    var w = window.innerWidth || 390;
    var a = swPage(aNode, rect, 0, 9992);
    var b = swPage(bNode, rect, dir > 0 ? rect.width : -rect.width, 9991);
    host.style.visibility = 'hidden';
    return { a: a, b: b, dir: dir, w: rect.width, idx: n.idx };
  }
  function swDropPair(){
    var P = SW.pair;
    SW.pair = null;
    if(!P) return;
    [P.a, P.b].forEach(function(g){ try{ if(g && g.parentNode) g.parentNode.removeChild(g); }catch(e){} });
    var host = swHost();
    if(host){ host.style.visibility = ''; host.style.transform = ''; host.style.transition = 'none'; }
  }
  function swMovePair(dx, animate, dur){
    var P = SW.pair; if(!P) return;
    var ms = dur || 300;
    var t = animate ? 'transform ' + ms + 'ms cubic-bezier(.22,.9,.24,1)' : 'none';
    var lim = P.w;
    var x = Math.max(-lim, Math.min(lim, dx));
    /* مقاومة مطاطية ناعمة عند الرجوع عكس اتجاه الجار */
    var back = (x > 0) === (P.dir > 0);
    if(back) x = x * 0.35;
    var base = P.dir > 0 ? P.w : -P.w;
    /* الجار يدخل ببارالاكس خفيف زي التطبيقات الاحترافية */
    var bX = base + x + (back ? 0 : (P.dir > 0 ? 1 : -1) * (P.w - Math.abs(x)) * 0.06);
    if(animate && Math.abs(x) >= lim - 1) bX = 0;
    if(animate && x === 0) bX = base;
    P.a.style.transition = t;
    P.b.style.transition = t;
    P.a.style.transform = 'translate3d(' + x + 'px,0,0)';
    P.b.style.transform = 'translate3d(' + bX + 'px,0,0)';
  }
  function swHost(){
    var h = document.getElementById('wordsContainer');
    return (h && h.getClientRects().length) ? h : null;
  }
  function swSlideOut(dir, idx){ var t = swTabs()[idx]; if(t) t.click(); requestAnimationFrame(function(){ swDropPair(); }); }
  function swBind(){
    return; /* v474: لا سحب بين الدروس نهائيًا */
    if(SW.bound) return;
    SW.bound = true;
    var sx = 0, sy = 0, dx = 0, active = false, ignore = false, decided = false, started = null;
    var hist = [];
    var MIN_DECIDE = 8, DOMINANCE = 1.15, MIN_COMMIT = 0.22, MIN_PX = 72, FLICK_PX = 36, FLICK_V = 0.35; var baseDx = 0, rafId = 0, pendDx = 0;
    document.addEventListener('touchstart', function(e){
      if(!e.touches || e.touches.length !== 1) return;
      var host = swHost();
      if(!host) return;
      var t = e.target;
      if(!(t === host || (host.contains && host.contains(t)))) return;
      ignore = !!(t.closest && t.closest('.sh-rail,.mc-strip,.sh-menu,.mc-moremenu,input,textarea,select,.sh-ipaw,.mc-ipaw,.lesson-tab'));
      if(!ignore){
        var n = t;
        while(n && n !== host){
          if(n.scrollWidth && n.clientWidth && n.scrollWidth > n.clientWidth + 4 && getComputedStyle(n).overflowX !== 'visible'){ ignore = true; break; }
          n = n.parentElement;
        }
      }
      try{ host.style.touchAction = 'pan-y'; }catch(err){}
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0;
      active = !ignore; decided = false; started = null;
      hist = []; baseDx = 0; dx = 0;
      try{ window.__accUiBusy && window.__accUiBusy(900); }catch(err){}
      try{ window.__accSwipeBusy && window.__accSwipeBusy(true); }catch(err){}
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', function(e){
      if(!active) return;
      var mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
      if(!decided){
        if(Math.abs(mx) < MIN_DECIDE && Math.abs(my) < MIN_DECIDE) return;
        decided = true;
        if(Math.abs(my) * DOMINANCE > Math.abs(mx)){ active = false; return; }
        var dir = mx > 0 ? -1 : 1;
        baseDx = mx; /* الصفحة تبدأ من صفر: مفيش قفزة أول السحب */
        started = swStart(dir);
        if(!started){ active = false; return; }
        /* لو بناء الصفحتين فشل لأي سبب، بنرجع للسحب البسيط اللي كان شغال —
           التنقل ما يقفش أبدًا. */
        if(SWIPE2){ try{ SW.pair = swBuildPair(dir); }catch(err){ SW.pair = null; } }
      }
      if(e.cancelable) e.preventDefault();
      dx = mx - baseDx;
      var now = performance.now();
      hist.push({ x: dx, t: now });
      while(hist.length > 2 && now - hist[0].t > 90) hist.shift();
      pendDx = dx;
      if(!rafId){ rafId = requestAnimationFrame(function(){ rafId = 0; if(SW.pair){ swMovePair(pendDx, false); } else { swMove(pendDx, window.innerWidth); } }); }
    }, { passive: false, capture: true });
    function velocity(){
      if(hist.length < 2) return 0;
      var a = hist[0], b = hist[hist.length - 1];
      var dt = b.t - a.t;
      if(dt <= 0) return 0;
      return (b.x - a.x) / dt;
    }
    function finish(){
      if(!active) return;
      active = false;
      if(!started){ swResetHost(); swDropPair(); return; }
      var st = started; started = null;
      var v = velocity();
      var w = window.innerWidth || 390;
      var need = Math.max(MIN_PX, Math.round(w * MIN_COMMIT));
      var far = Math.abs(dx) >= need;
      var flick = Math.abs(dx) >= FLICK_PX && Math.abs(v) >= FLICK_V && (v > 0) === (dx > 0);
      if(!SW.pair){
        if(far || flick){ swSlideOut(dx > 0 ? 1 : -1, st.idx); return; }
        swResetHost();
        setTimeout(function(){ try{ window.__accSwipeBusy && window.__accSwipeBusy(false); }catch(e){} }, 260);
        return;
      }
      var P = SW.pair;
      var forward = P.dir > 0 ? (dx < 0) : (dx > 0);
      var projected = Math.abs(dx + v * 170); /* إسقاط السرعة: الفليك الخفيف يكمل */
      var commit = forward && (projected >= Math.max(MIN_PX, P.w * MIN_COMMIT) || flick);
      var remain = commit ? (P.w - Math.abs(dx)) : Math.abs(dx);
      var speed = Math.max(0.9, Math.abs(v));
      var dur = Math.round(Math.max(170, Math.min(360, remain / speed)));
      if(commit){
        swMovePair(P.dir > 0 ? -P.w : P.w, true, dur);
        var idx = P.idx;
        setTimeout(function(){ swSlideOut(P.dir, idx); swResetHost(); try{ window.__accSwipeBusy && window.__accSwipeBusy(false); }catch(e){} }, dur);
        return;
      }
      swMovePair(0, true, dur); setTimeout(swDropPair, dur);
      swResetHost();
      setTimeout(function(){ try{ window.__accSwipeBusy && window.__accSwipeBusy(false); }catch(e){} }, 260);
    }
    document.addEventListener('touchend', finish, { passive: true, capture: true });
    document.addEventListener('touchcancel', function(){ active = false; started = null; swDropPair(); swResetHost(); }, { passive: true, capture: true });
  }
  /* الشريحة بتاعة الدرس المفتوح تتوسّط شريط الأقسام وتاخد اللون الأصفر */
  var CHIP_BUSY = 0;
  window.__accSwipeBusy = function(on){ CHIP_BUSY = on ? Date.now() : 0; };
  function accChipActive(){
    var rail = document.getElementById('lessonsNav');
    if(!rail) return null;
    var chips = rail.querySelectorAll('.lesson-tab');
    var a = rail.querySelector('.lesson-tab.active');
    if(!a){
      var id = null, arr = [];
      try{ id = currentLessonId; }catch(e){}
      try{ arr = lessons || []; }catch(e){}
      for(var i = 0; i < arr.length && i < chips.length; i++){
        if(arr[i] && arr[i].id === id){ a = chips[i]; a.classList.add('active'); break; }
      }
    }
    return a;
  }
  function accCenterChip(){
    if(window.__aaUserScrolling) return; /* v611: التوسيط ما يحاربش الصباع */
    if(CHIP_BUSY && Date.now() - CHIP_BUSY < 350) return;
    var rail = document.getElementById('lessonsNav');
    var a = accChipActive();
    if(!rail || !a) return;
    var r = rail.getBoundingClientRect(), c = a.getBoundingClientRect();
    if(!r.width) return;
    var want = rail.scrollLeft + (c.left - r.left) - (r.width - c.width) / 2;
    /* الشريط عربي (rtl) فالسكرول بيمشي في السالب — بنحدد المدى في الاتجاهين */
    var max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    want = Math.max(-max, Math.min(max, want));
    if(Math.abs(want - rail.scrollLeft) < 2) return;
    try{ rail.scrollTo({ left: want, behavior: 'smooth' }); }
    catch(e){ rail.scrollLeft = want; }
  }
  window.__accCenterChip = accCenterChip;
  (function(){
    var t = null;
    function later(){ if(t) clearTimeout(t); t = setTimeout(accCenterChip, 160); }
    function hook(){
      var rail = document.getElementById('lessonsNav');
      if(!rail){ setTimeout(hook, 700); return; }
      try{
        new MutationObserver(later).observe(rail, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      }catch(e){}
      later();
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(hook, 700); });
    else setTimeout(hook, 700);
  })();

  /* كل ما محتوى الدرس يتغيّر، جهّز جيرانه في وقت الفراغ */
  (function(){
    function watch(){
      var host = document.getElementById('wordsContainer');
      if(!host){ setTimeout(watch, 700); return; }
      var t = null;
      try{
        new MutationObserver(function(){
          if(t) clearTimeout(t);
          t = setTimeout(function(){ swIdle(function(){ swWarm(); swPrefetch(); }); }, 350);
        }).observe(host, { childList: true });
      }catch(e){}
      swIdle(swWarm);
      swIdle(swPrefetch);
      setTimeout(swPrefetch, 1600);
    }
    if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(watch, 900); });
    else setTimeout(watch, 900);
  })();
  window.__accSwipeGlobal = swBind;
  /* ٢٩ ديسمبر: القائمة بتترسم بعد فتح الدرس، فلو العنصر مش موجود وقت الربط
     كان السحب بيموت خالص. دلوقتي بنحاول كل نص ثانية لحد ما يتربط فعلًا. */
  (function bindSwipeWhenReady(){
    var tries = 0;
    function attempt(){
      try{ swBind(); }catch(e){}
      if(SW.bound) return;
      if(++tries < 120) setTimeout(attempt, 500);
    }
    document.addEventListener('DOMContentLoaded', function(){ setTimeout(attempt, 300); });
    if(document.readyState !== 'loading') setTimeout(attempt, 300);
  })();

  window.__shadowList = shList;
  window.__shRender = shRender;
  window.__shBuildLines = buildLines;
  window.__shView = shView;
})();
