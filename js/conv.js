/* ٢٦ ديسمبر: كورس المحادثات (المستوى الأول) جوه التطبيق — نفس بيانات الوكلاء اللي
   بنته: عشرة دروس، حوار شات، ترجمة تحت خط رفيع، ملاحظات مطوية، صور جوه الرسايل،
   وخمس أسئلة لكل درس. مفيش صوت ومفيش زرار تشغيل، والصفحة بتقول كده. */
(function(){
  'use strict';
  /* ٢٧ ديسمبر (طلبه): المستويات ٢ و٣ بقوا داخل التطبيق ورا مفتاح المستوى.
     نفس الشكل بالظبط: نفس الكارت ونفس شاشة الدرس ونفس شاشة الأسئلة. */
  function ccLevelNow(){
    var n = 0;
    try{ n = parseInt(localStorage.getItem('bayomyiSelectedLevel'), 10); }catch(e){}
    return (n === 2 || n === 3) ? n : 1;
  }
  function ccCourseFor(lv){
    if(lv === 2 && window.CONV_COURSE_L2 && (window.CONV_COURSE_L2.lessons || []).length) return window.CONV_COURSE_L2;
    if(lv === 3 && window.CONV_COURSE_L3 && (window.CONV_COURSE_L3.lessons || []).length) return window.CONV_COURSE_L3;
    return window.CONV_COURSE || { lessons: [] };
  }
  function ccApplyCourse(){
    var lv = ccLevelNow();
    D = ccCourseFor(lv);
    LS = (D.lessons || []).slice();
    CLVL = lv;
    CNAME = D.course || CNAME;
    return lv;
  }
  var D = window.CONV_COURSE || { lessons: [] };
  var LS = (D.lessons || []).slice();
  var CID = null;                 /* معرّف كورس المحادثة بتاعه — بيتلقط من القائمة نفسها */
  var CNAME = 'كورس المحادثة', CLVL = 1;
  var showAr = true;
  var openNotes = {};
  var answers = {};   /* "n:qi" -> {picked, right} */

  /* ٢٦ ديسمبر (شكوى: القسم فاضي على تليفونه): المعرّف كان بيتلقط مرة واحدة وقت
     الإقلاع. لو الأقسام لسه ما وصلتش من السيرفر في اللحظة دي، المعرّف يفضل فاضي
     والدروس ما تترسمش أبدًا. بقى بنطابق بالاسم وقت الفتح نفسه — مش وقت الإقلاع. */
  function catNameOf(id){
    try{
      var lists = [];
      if(typeof categories !== 'undefined' && categories) lists.push(categories);
      try{ if(typeof window.getVisibleCategories === 'function'){ var v = window.getVisibleCategories(); if(v) lists.push(v); } }catch(e){}
      for(var k=0;k<lists.length;k++){
        for(var i=0;i<lists[k].length;i++){
          var c = lists[k][i];
          if(c && String(c.id) === String(id)) return String(c.name || c.title || '');
        }
      }
    }catch(e){}
    return '';
  }
  function isConvCat(id){
    if(id === null || id === undefined) return false;
    if(CID !== null && String(id) === String(CID)) return true;
    return /محادث/.test(catNameOf(id));
  }
  function findHisCourse(){
    try{
      var list = [];
      if(typeof categories !== 'undefined' && categories && categories.length) list = categories;
      else if(typeof window.getVisibleCategories === 'function') list = window.getVisibleCategories() || [];
      for(var i=0;i<list.length;i++){
        var c = list[i];
        var nm = String((c && (c.name || c.title)) || '');
        if(/محادث/i.test(nm) && c.id !== undefined) return c.id;
      }
    }catch(e){}
    return null;
  }

  function esc(s){
    return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  /* ~كلمة~ بتتحول bdi عشان الإنجليزي جوه العربي ما يكسرش التشكيل */
  function ar(s){
    return esc(s).replace(/~([^~]+)~/g, '<bdi>$1</bdi>');
  }
  function css(){
    if(document.getElementById('cc-css')) return;
    var st = document.createElement('style'); st.id = 'cc-css';
    st.textContent = [
      '.cc-wrap{direction:rtl;max-width:760px;margin:0 auto;padding:6px 4px 30px;font-family:Cairo,system-ui,sans-serif;width:100%;box-sizing:border-box;overflow-x:clip}',
      '.cc-photo img{max-width:100%!important;height:auto!important;display:block}',
      '#wordsContainer{overflow-x:clip}',
      '.cc-head{display:flex;align-items:center;gap:10px;justify-content:space-between;margin:0 2px 14px}',
      '.cc-h1{font-size:1.05rem;font-weight:900;color:#1a1a1a;margin:0}',
      '.cc-sub{font-size:.72rem;color:#8b8b8b;font-weight:700;margin-top:2px}',
      /* ٢٧ ديسمبر (طلبه): شكل أنضف للشيب — حالة واضحة في الحالتين */
      '.cc-toggle{display:inline-flex;align-items:center;gap:7px;border:1.5px solid #E4D9F3;background:#fff;border-radius:999px;padding:8px 14px;font-family:inherit;font-size:.7rem;font-weight:800;color:#6B5B8A;cursor:pointer;white-space:nowrap;box-shadow:0 2px 8px rgba(107,33,168,.07);transition:background .18s ease,border-color .18s ease,color .18s ease,box-shadow .18s ease}',
      '.cc-toggle i{font-size:.78rem;opacity:.9}',
      '.cc-toggle.on{background:linear-gradient(135deg,#7C3AED,#6D28D9);border-color:#6D28D9;color:#fff;box-shadow:0 6px 16px rgba(109,40,217,.28)}',
      '.cc-toggle.on i{opacity:1}',
      '.cc-thread{direction:ltr;display:flex;flex-direction:column;gap:16px;margin-top:6px}',
      '.cc-row{display:flex;justify-content:flex-start;align-items:flex-start;gap:8px}',
      '.cc-av{flex:0 0 26px;width:26px;height:26px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fff;margin-top:7px;background:#E2574C}',
      '.cc-row.me .cc-av{background:#2FA8A0}',
      '.cc-col{display:flex;flex-direction:column;align-items:flex-start;min-width:0;max-width:82%}',
      '.cc-row.me .cc-col{align-items:flex-end}',
      '.cc-row.me{justify-content:flex-end}',
      '.cc-bub{position:relative;max-width:100%;background:#FFFDF7;border:1px solid #F1E7D6;border-radius:16px;padding:10px 14px 9px;box-shadow:0 2px 8px rgba(80,60,20,.05)}',
      '.cc-acts{display:flex;align-items:center;gap:6px;margin:0 0 9px;flex-wrap:wrap}',
      '.cc-act[hidden]{display:none}',
      '.cc-act{width:36px;height:36px;border-radius:50%;border:1px solid #e6e6e6;background:#fff;color:#6b21a8;font-size:14px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:0 0 auto;position:relative}',
      '.cc-mic{width:46px !important;height:46px !important;border:none !important;background:#6b21a8 !important;color:#fff !important;font-size:17px !important;box-shadow:0 10px 20px -12px rgba(107,33,168,.95)}',
      '.cc-mic.rec{background:#dc2626 !important;color:#fff !important;box-shadow:0 0 0 6px rgba(220,38,38,.14)}',
      '.cc-take{background:#dcfce7 !important;border-color:#86efac !important;color:#166534 !important;font-size:12px !important}',
      '.cc-take .cc-take-play{position:absolute;right:-3px;bottom:-3px;width:15px;height:15px;border-radius:50%;background:#166534;color:#fff;font-size:6px;display:inline-flex;align-items:center;justify-content:center}',
      '.cc-bub.playing{outline:2px solid #6b21a8;outline-offset:2px}',
      '.cc-row.me .cc-bub.playing{outline-color:#c4b5fd}',
      '.cc-bub{cursor:pointer}',
      '.cc-act.rec{background:#fee2e2;border-color:#fca5a5;color:#b91c1c}',
      '.cc-act.taken{border-color:#bbf7d0;color:#166534}',
      '.cc-micmsg{font-size:.68rem;font-weight:800;color:#b45309;line-height:1.5}',
      '.cc-row.me .cc-act{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.35);color:#fff}',
      '.cc-row.me .cc-mic{background:#fff !important;color:#6b21a8 !important}',
      '.cc-row.me .cc-take{background:#fff !important;border-color:#fff !important;color:#166534 !important}',
      '.cc-row.me .cc-micmsg{color:#fde68a}',
      '.cc-w{cursor:pointer;border-radius:4px}',
      '.cc-w:active{background:#ede9fe}',
      '.cc-row.me .cc-bub{background:#FCE9E4;border-color:#F6D9D1}',
      '.cc-en{direction:ltr;text-align:left;font-size:17.5px;font-weight:600;line-height:1.45;color:#111}',
      '.cc-row.me .cc-en{color:#1f2937}',
      '.cc-ar{margin-top:7px;padding-top:7px;border-top:1px solid #efefef;direction:rtl;text-align:right;font-size:15px;font-weight:400;line-height:2.1;color:#6f6f6f;letter-spacing:normal}',
      '.cc-row.me .cc-ar{color:#6f6f6f;border-top-color:#EFE3DD}',
      '.cc-wrap.no-ar .cc-ar{display:none}',
      '.cc-photo{margin-top:10px;border-radius:14px;overflow:hidden;border:0;width:62%;max-width:240px;box-shadow:0 6px 16px rgba(80,60,20,.10)}',
      '.cc-photo img{display:block;width:100%;height:auto}',
      '.cc-cap{font-size:.68rem;color:#8a8a8a;font-weight:700;margin-top:4px;text-align:right;direction:rtl}',
      '.cc-note{margin-top:9px}',
      '.cc-note-tab{display:inline-flex;align-items:center;gap:6px;border:0;background:#f6f4ff;color:#5b21b6;border-radius:999px;padding:5px 10px;font-family:inherit;font-size:.68rem;font-weight:800;cursor:pointer}',
      '.cc-note-body{display:none;margin-top:7px;background:#faf8ff;border:1px dashed #ddd0f7;border-radius:12px;padding:9px 11px;font-size:.78rem;line-height:2;color:#3f3f46;direction:rtl;text-align:right}',
      '.cc-note.open .cc-note-body{display:block}',
      '.cc-note-t{font-weight:900;color:#4c1d95;margin-bottom:3px}',
      '.cc-examcard{margin-top:24px;text-align:center}',
      '.cc-exs{display:flex;flex-direction:column;gap:6px;margin-top:10px}',
      '.cc-ex{display:flex;align-items:flex-start;gap:8px;border-radius:12px;padding:8px 10px;border:1px solid #ececec;background:#fafafa}',
      '.cc-ex.ok{border-color:#bbf7d0;background:#f0fdf4}',
      '.cc-ex.no{border-color:#fecaca;background:#fef2f2}',
      '.cc-ex i{font-size:.72rem;margin-top:4px;color:#71717a}',
      '.cc-ex.ok i{color:#16a34a}',
      '.cc-ex.no i{color:#dc2626}',
      '.cc-ex-t{flex:1;min-width:0}',
      '.cc-ex-en{font-size:.8rem;font-weight:800;color:#27272a;direction:ltr;text-align:left;line-height:1.5}',
      '.cc-ex-ar{font-size:.7rem;font-weight:800;color:#71717a;margin-top:2px}',
      '.lessons-nav.cc-lessons{display:flex !important;flex-wrap:nowrap !important;gap:10px !important;overflow-x:auto !important;overflow-y:hidden !important;-webkit-overflow-scrolling:touch;scroll-snap-type:x proximity;padding:4px 2px 10px !important;scrollbar-width:none}',
      '.lessons-nav.cc-lessons::-webkit-scrollbar{display:none}',
      '.lessons-nav.cc-lessons .cc-lesson{flex:0 0 auto !important;width:auto !important;min-width:118px !important;max-width:none !important;height:68px !important;min-height:68px !important;max-height:68px !important;border-radius:16px !important;border:1px solid #E9E9EE !important;background:#fff !important;color:#3f3f46 !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;text-align:center;padding:0 15px !important;margin:0 !important;font-family:Cairo,system-ui,sans-serif !important;font-size:.78rem !important;font-weight:900 !important;line-height:1.2 !important;white-space:nowrap !important;overflow:visible !important;word-break:normal;unicode-bidi:plaintext !important;writing-mode:horizontal-tb !important;scroll-snap-align:start;box-shadow:none !important}',
      '.lessons-nav.cc-lessons .cc-lesson .mc-nocap{flex:0 0 auto !important;white-space:nowrap !important}',
      '.lessons-nav.cc-lessons .cc-lesson.active{background:#6b21a8 !important;border-color:#6b21a8 !important;color:#fff !important;box-shadow:0 10px 20px -14px rgba(107,33,168,.95) !important}',
      '.cc-exam{position:fixed;inset:0;z-index:9999;background:#fff;overflow:auto;direction:rtl;-webkit-overflow-scrolling:touch}',
      '.cc-exam-in{max-width:560px;margin:0 auto;padding:16px 16px 28px}',
      '.cc-exam-top{display:flex;align-items:center;gap:10px;margin-bottom:10px}',
      '.cc-exam-x{width:34px;height:34px;border-radius:50%;border:1px solid #ececec;background:#fff;color:#52525b;font-size:14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}',
      '.cc-exam-h{flex:1;font-size:.95rem;font-weight:900;color:#111}',
      '.cc-exam-c{font-size:.74rem;font-weight:900;color:#9ca3af}',
      '.cc-exam-bar{height:6px;border-radius:99px;background:#f1f1f1;overflow:hidden;margin-bottom:16px}',
      '.cc-exam-bar i{display:block;height:100%;background:#6b21a8;border-radius:99px;transition:width .2s ease}',
      '.cc-exam-prompt{font-size:.95rem;font-weight:900;color:#111;line-height:1.7;margin-bottom:8px}',
      '.cc-exam-line{font-size:1rem;font-weight:800;color:#18181b;direction:ltr;text-align:left;margin:6px 0 14px;line-height:1.6}',
      '.cc-exam-said{font-size:.95rem;font-weight:800;color:#3f3f46;direction:ltr;text-align:left;background:#F7F5FF;border:1px solid #EDE9FE;border-radius:12px;padding:10px 12px;margin:4px 0 14px}',
      '.cc-exam-opts{display:flex;flex-direction:column;gap:9px}',
      '.cc-exam-built{min-height:56px;display:flex;flex-wrap:wrap;gap:7px;align-items:center;justify-content:center;border:1px dashed #d8d2c2;border-radius:14px;padding:10px;margin:4px 0 12px;background:#FDFCF8;direction:ltr}',
      '.cc-exam-built.ok{border-color:#86efac;background:#f0fdf4}',
      '.cc-exam-built.no{border-color:#fca5a5;background:#fef2f2}',
      '.cc-exam-ph{font-size:.76rem;font-weight:800;color:#a1a1aa}',
      '.cc-exam-pool{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;direction:ltr}',
      '.cc-exam-chip{border:1px solid #E7E1D2;background:#fff;border-radius:11px;padding:9px 13px;font-family:inherit;font-size:.86rem;font-weight:800;color:#3f3f46;cursor:pointer}',
      '.cc-exam-chip.lock{cursor:default}',
      '.cc-exam-opt{width:100%;text-align:center;border:1px solid #E7E1D2;background:#fff;border-radius:14px;padding:14px 12px;font-family:inherit;font-size:.92rem;font-weight:800;color:#3f3f46;cursor:pointer}',
      '.cc-exam-opt.ok{background:#dcfce7;border-color:#86efac;color:#166534}',
      '.cc-exam-opt.no{background:#fee2e2;border-color:#fca5a5;color:#991b1b}',
      '.cc-exam-exp{margin-top:14px;background:#FFFBEF;border:1px solid #F1E3C4;border-radius:14px;padding:12px;font-size:.82rem;font-weight:800;color:#5b4a22;line-height:1.8}',
      '.cc-exam-next{width:100%;margin-top:16px;border:none;border-radius:16px;padding:15px;font-family:inherit;font-weight:900;font-size:.95rem;color:#fff;background:#6b21a8;cursor:pointer}',
      '.cc-exam-back{width:100%;margin-top:10px;border:1px solid #ececec;border-radius:16px;padding:13px;font-family:inherit;font-weight:900;font-size:.9rem;color:#52525b;background:#fff;cursor:pointer}',
      '.cc-exam-res{text-align:center;padding:26px 0 8px}',
      '.cc-exam-big{font-size:2.2rem;font-weight:900;color:#111}',
      '.cc-exam-pc{font-size:.9rem;font-weight:900;color:#6b21a8;margin-top:4px}',
      '.cc-exam-note{font-size:.84rem;font-weight:800;color:#71717a;margin-top:10px;line-height:1.8}',
      '.cc-q{margin-top:26px;background:#FFFBF0;border:1px solid #F1E3C4;border-radius:18px;padding:16px 14px 18px;box-shadow:0 10px 24px -20px rgba(120,90,20,.5)}',
      '.cc-qh{font-size:1rem;font-weight:900;color:#3a2e18;text-align:center;margin-bottom:2px}',
      '.cc-qsub{font-size:.7rem;font-weight:800;color:#9a8a63;text-align:center;margin-bottom:10px}',
      '.cc-score{height:8px;background:#f1f1f1;border-radius:999px;overflow:hidden;margin:8px 0 4px}',
      '.cc-score i{display:block;height:100%;width:0;background:#6D28D9;transition:width .25s}',
      '.cc-score-t{font-size:.7rem;color:#777;font-weight:800}',
      '.cc-qi{background:#fff;border:1px solid #F3E9D6;border-radius:14px;padding:12px;margin-top:12px}',
      '.cc-prompt{font-size:.8rem;font-weight:800;color:#27272a;line-height:1.9;direction:rtl;text-align:right}',
      '.cc-gap{direction:ltr;text-align:left;font-size:.95rem;font-weight:700;color:#111;margin:6px 0}',
      '.cc-opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;direction:rtl}',
      '.cc-opt{flex:1 1 100%;text-align:center;border:1px solid #E7E1D2;background:#fff;border-radius:12px;padding:10px 12px;font-family:inherit;font-size:.84rem;font-weight:800;color:#3f3f46;cursor:pointer}',
      '.cc-opt.ok{background:#dcfce7;border-color:#86efac;color:#166534}',
      '.cc-opt.no{background:#fee2e2;border-color:#fca5a5;color:#991b1b}',
      '.cc-exp{display:none;margin-top:8px;font-size:.75rem;line-height:1.95;color:#52525b;background:#fafafa;border-radius:10px;padding:8px 10px;direction:rtl;text-align:right}',
      '.cc-exp.show{display:block}',
      '.cc-back{border:1px solid #e6e6e6;background:#fff;border-radius:999px;padding:6px 11px;font-family:inherit;font-size:.66rem;font-weight:800;color:#444;cursor:pointer;white-space:nowrap}',
      '@media (min-width:1024px){.cc-wrap{max-width:1000px}.cc-cols{display:grid;grid-template-columns:1.35fr .9fr;gap:22px;align-items:start}.cc-q{margin-top:0}}'
    ].join('\n');
    document.head.appendChild(st);
  }


  /* ٢٦ ديسمبر (طلبه): كل سطر وكل كلمة ليها تسجيل، ومفيش صوت جهاز أبدًا.
     المانيفست في js/conv-audio.js — لو مفيش ملف للسطر أو الكلمة بنعمل لا شيء بهدوء. */
  var convAu = null, auP = null;
  function audioEl(){
    if(!convAu){ convAu = new Audio(); convAu.preload = 'auto'; }
    return convAu;
  }
  function ensureAudio(){
    if(window.CONV_AUDIO) return Promise.resolve(window.CONV_AUDIO);
    if(auP) return auP;
    auP = new Promise(function(res){
      try{
        if(window.CONV_AUDIO) return res(window.CONV_AUDIO);
        var el = document.createElement('script'); el.src = 'js/conv-audio.js'; el.async = false;
        el.onload = el.onerror = function(){ auP = null; res(window.CONV_AUDIO || null); };
        document.body.appendChild(el);
      }catch(e){ res(null); }
    });
    return auP;
  }
  var playingKey = null;
  function setPlaying(key){
    playingKey = key || null;
    try{
      document.querySelectorAll('.cc-bub').forEach(function(b){
        b.classList.toggle('playing', !!key && b.getAttribute('data-bub') === key);
      });
    }catch(e){}
  }
  window.__ccPlaying = function(){ return playingKey; };
  function stopAudio(){
    try{ if(convAu){ convAu.onended = null; convAu.pause(); } }catch(e){}
    setPlaying(null);
  }
  function playURL(url, key){
    if(!url) return false;
    try{
      try{ window.__accStopAllAudio && window.__accStopAllAudio(); }catch(e){}
      var a = audioEl(); stopAudio();
      a.src = url; a.currentTime = 0;
      a.onended = function(){ setPlaying(null); };
      var pr = a.play(); if(pr && pr.catch) pr.catch(function(){});
      setPlaying(key || null);
      return true;
    }catch(e){ return false; }
  }
  function playSeq(urls){
    urls = (urls || []).filter(Boolean);
    if(!urls.length) return;
    var a = audioEl(); stopAudio();
    var i = 0;
    a.onended = function(){
      i++;
      if(i < urls.length){ a.src = urls[i]; var pr = a.play(); if(pr && pr.catch) pr.catch(function(){}); }
      else { a.onended = null; }
    };
    a.src = urls[0];
    var p0 = a.play(); if(p0 && p0.catch) p0.catch(function(){});
  }

  /* ===== المايك على كل سطر: بيسجّل صوته على السطر، وبيعيد سماعه ===== */
  var takes = {};              /* key -> blob url */
  var recLine = null, recMR = null, recChunks = [], recStart = 0, recStream = null;
  function msgFor(key, text, ms){
    var el = document.querySelector('.cc-micmsg[data-msg="' + key + '"]');
    if(!el) return;
    el.textContent = text || '';
    if(text && ms) setTimeout(function(){ if(el.textContent === text) el.textContent = ''; }, ms);
  }
  function offlineNow(){
    try{ if(navigator.onLine === false) return true; }catch(e){}
    try{ if(typeof window.accOffline === 'function') return !!window.accOffline(); }catch(e){}
    return false;
  }
  /* التسجيل بيتحفظ في نفس مخزن تسجيلات التطبيق (accRec / takes) عشان يفضل موجود
     بعد ما يقفل الصفحة، والملفات القديمة بتتقري تاني عند فتح الدرس */
  function cidb(cb){
    try{
      var r = indexedDB.open('accRec', 1);
      r.onupgradeneeded = function(){ try{ r.result.createObjectStore('takes'); }catch(e){} };
      r.onsuccess = function(){ cb(r.result); };
      r.onerror = function(){ cb(null); };
    }catch(e){ cb(null); }
  }
  function ckey(k){ return 'cc:' + k; }
  function saveTakeIDB(k, blob){
    cidb(function(db){ if(!db) return; try{ db.transaction('takes','readwrite').objectStore('takes').put(blob, ckey(k)); }catch(e){} });
  }
  function loadTake(k, cb){
    if(takes[k]) return cb(takes[k]);
    cidb(function(db){
      if(!db) return cb(null);
      try{
        var g = db.transaction('takes','readonly').objectStore('takes').get(ckey(k));
        g.onsuccess = function(){ if(g.result && g.result.size){ try{ takes[k] = URL.createObjectURL(g.result); }catch(e){} cb(takes[k] || null); } else cb(null); };
        g.onerror = function(){ cb(null); };
      }catch(e){ cb(null); }
    });
  }
  function micButtons(key){
    return {
      mic: document.querySelector('.cc-mic[data-mic="' + key + '"]'),
      take: document.querySelector('.cc-take[data-take="' + key + '"]')
    };
  }
  function setMicState(key, st){
    var b = micButtons(key); if(!b.mic) return;
    b.mic.classList.toggle('rec', st === 'rec');
    b.mic.innerHTML = '<i class="fa-solid fa-' + (st === 'rec' ? 'stop' : 'microphone') + '"></i>';
    if(b.take) b.take.hidden = !takes[key];
  }
  function stopRec(){
    try{ if(recMR && recMR.state === 'recording') recMR.stop(); }catch(e){}
  }
  function startRec(key){
    var les = lessonByN(String(key).split(':')[0]);
    var lineIdx = Number(String(key).split(':')[1]);
    if(offlineNow()){ msgFor(key, 'التسجيل محتاج إنترنت — الأوفلاين للسمع والتنقل بس', 4000); return; }
    if(!window.MediaRecorder){ msgFor(key, 'المايك مش متاح على الجهاز ده', 4000); return; }
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ msgFor(key, 'المتصفح مش بيدعم المايك', 4000); return; }
    msgFor(key, 'بنجهز المايك…');
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
      .then(function(stream){
        recStream = stream;
        recChunks = [];
        recMR = new MediaRecorder(stream);
        recMR.ondataavailable = function(e){ if(e.data && e.data.size) recChunks.push(e.data); };
        recMR.onstop = function(){
          var blob = new Blob(recChunks, { type: recChunks[0] ? recChunks[0].type : 'audio/webm' });
          if(!blob.size || blob.size < 1200){ msgFor(key, 'الميكروفون مش شغال — اتأكد إن المايك مسموح وجرّب تاني', 5000); setMicState(key, 'idle'); return; }
          try{ if(takes[key]) URL.revokeObjectURL(takes[key]); }catch(e){}
          takes[key] = URL.createObjectURL(blob);
          saveTakeIDB(key, blob);
          try{
            if(window.__accSaveTake){
              window.__accSaveTake(blob, (blob.type || 'audio/webm'), Math.max(1, Math.round((Date.now() - recStart) / 1000)), { lesson: 'conv-' + (les ? les.n : ''), line: lineIdx + 1 });
            }
          }catch(e){}
          setMicState(key, 'idle');
          msgFor(key, '', 0);
        };
        recStart = Date.now();
        recMR.start();
        setMicState(key, 'rec');
        msgFor(key, 'بنسمعك… اتكلم', 0);
      })
      .catch(function(){ msgFor(key, 'مش قادر أوصل للمايك — اسمح للموقع بالمايك وجرّب تاني', 5000); setMicState(key, 'idle'); });
  }
  function toggleRec(key){
    if(recLine === key && recMR && recMR.state === 'recording'){ stopRec(); return; }
    if(recMR && recMR.state === 'recording') stopRec();
    recLine = key;
    startRec(key);
  }
  function playTake(key){
    if(!takes[key]){ msgFor(key, 'مفيش تسجيل للسطر ده لسّة', 3500); return; }
    try{ stopAudio(); var a = new Audio(takes[key]); a.play(); }catch(e){}
  }
  window.__ccTakes = function(){ return takes; };

  function lineKey(n, i){ return n + ':' + i; }
  function linePath(n, i){
    var m = window.CONV_AUDIO; if(!m || !m.lines) return '';
    return m.lines[lineKey(n, i)] || m.lines[n + '-' + i] || '';
  }
  function chunkPaths(n, i){
    var m = window.CONV_AUDIO; if(!m || !m.chunks) return [];
    var id = (m.ids && m.ids[lineKey(n, i)]) || '';
    if(!id){ var path = linePath(n, i); id = String(path).split('/').pop().replace(/\.(mp3|wav|m4a)$/i, ''); }
    var out = [];
    for(var p = 1; p <= 9; p++){
      var u = m.chunks[id + '-p' + p];
      if(!u) break;
      out.push(u);
    }
    return out;
  }
  function wordKeyOf(w){ return String(w || '').toLowerCase().replace(/[^a-z0-9']/g, ''); }
  function wordPath(w){
    var m = window.CONV_AUDIO; if(!m || !m.words) return '';
    return m.words[wordKeyOf(w)] || m.words[String(w || '').toLowerCase()] || '';
  }
  function playLine(n, i){
    var k = n + ':' + i;
    if(playURL(linePath(n, i), k)) return;
    ensureAudio().then(function(){ playURL(linePath(n, i), k); });
  }
  function playChunks(n, i){
    var seq = chunkPaths(n, i);
    if(seq.length){ setPlaying(n + ':' + i); return playSeq(seq); }
    ensureAudio().then(function(){ setPlaying(n + ':' + i); playSeq(chunkPaths(n, i)); });
  }
  function playWord(w, key){
    if(playURL(wordPath(w))) return;
    ensureAudio().then(function(){
      if(playURL(wordPath(w))) return;
      /* قاعدة المستر: الدوسة الساكتة مرفوضة — بنقول بصراحة إن مفيش تسجيل للكلمة */
      if(key) msgFor(key, 'مفيش تسجيل للكلمة دي لسه', 2500);
    });
  }
  window.__ccPlayLine = playLine;
  window.__ccPlayChunks = playChunks;
  window.__ccPlayWord = playWord;
  window.__ccAudio = function(){ return convAu; };
  ensureAudio();

  function lessonByN(n){ for(var i=0;i<LS.length;i++){ if(String(LS[i].n) === String(n)) return LS[i]; } return null; }

  /* ٢٦ ديسمبر: بناء نص الدرس في دالة لوحده — عشان يتجهّز مرة واحدة عند الفتح */
  function lessonHtml(les){
    var h = '<div class="cc-wrap' + (showAr ? '' : ' no-ar') + '" data-cc="' + les.n + '">'
      + '<div class="cc-head"><div><div class="cc-h1">' + esc(les.title) + '</div>'
      + '<div class="cc-sub">' + (function(){
          var m = window.CONV_AUDIO;
          var has = !!(m && m.lines && (m.lines[les.n + ':0'] || m.lines[les.n + '-0']));
          return 'اقرأ المحادثة · ' + ({1:'المستوى الأول',2:'المستوى الثاني',3:'المستوى الثالث'}[CLVL] || 'المستوى الأول') + ' · ' + (has ? 'اسمع السطر أو سجّل صوتك' : 'مفيش صوت للدرس ده لسه');
        })() + '</div></div>'
      + '<div style="display:flex;gap:8px"><button type="button" class="cc-toggle' + (showAr ? ' on' : '') + '" id="ccTr" aria-pressed="' + (showAr ? 'true' : 'false') + '">'
      + '<i class="fa-solid ' + (showAr ? 'fa-eye' : 'fa-eye-slash') + '"></i><span>' + (showAr ? 'الترجمة ظاهرة' : 'الترجمة مخفية') + '</span></button>'
      + '</div></div>'
      + '<div class="cc-cols"><div><div class="cc-thread">';
    les.lines.forEach(function(l, i){
      var mine = String(l.who) === 'me';
      var words = String(l.en || '').split(/(\s+)/).map(function(w){
        if(!w.trim()) return w;
        return '<span class="cc-w" data-w="' + esc(w) + '">' + esc(w) + '</span>';
      }).join('');
      h += '<div class="cc-row' + (mine ? ' me' : '') + '">'
        + '<span class="cc-av" aria-hidden="true">' + (mine ? 'B' : 'A') + '</span>'
        + '<div class="cc-col"><div class="cc-bub" data-bub="' + les.n + ':' + i + '">'
        + '<div class="cc-acts">'
        + '<button type="button" class="cc-act cc-play" data-line="' + les.n + ':' + i + '" aria-label="اسمع السطر"><i class="fa-solid fa-volume-high"></i></button>'
        + '<button type="button" class="cc-act cc-playc" data-chunks="' + les.n + ':' + i + '" aria-label="اسمع السطر مقطّع" hidden><i class="fa-solid fa-scissors"></i></button>'
        + '<button type="button" class="cc-act cc-mic" data-mic="' + les.n + ':' + i + '" aria-label="سجّل بصوتك على السطر"><i class="fa-solid fa-microphone"></i></button>'
        + '<button type="button" class="cc-act cc-take" data-take="' + les.n + ':' + i + '" aria-label="اسمع تسجيلك بصوتك" title="اسمع تسجيلك بصوتك" hidden><i class="fa-solid fa-user"></i><i class="cc-take-play fa-solid fa-play"></i></button>'
        + '<span class="cc-micmsg" data-msg="' + les.n + ':' + i + '"></span>'
        + '</div>'
        + '<div class="cc-en">' + words + '</div>'
        + '<div class="cc-ar">' + ar(l.ar) + '</div>'
        + '</div>';
      if(l.photo && (l.photo.uri || l.photo.file)){
        var src = l.photo.uri || ('photos/' + l.photo.file);
        h += '<div class="cc-photo"><img data-src="' + src + '" loading="lazy" decoding="async" alt="' + esc(l.photo.alt || '') + '"></div>'
          + (l.photo.caption ? '<div class="cc-cap">' + ar(l.photo.caption) + '</div>' : '');
      }
      if(l.note && l.note.title){
        h += '<div class="cc-note" data-note="' + les.n + ':' + i + '">'
          + '<button type="button" class="cc-note-tab">ملاحظة</button>'
          + '<div class="cc-note-body"><div class="cc-note-t">' + ar(l.note.title) + '</div>' + ar(l.note.body || '')
          + ((l.note.examples || []).length ? '<div class="cc-exs">' + l.note.examples.map(function(ex){
              return '<div class="cc-ex' + (ex.ok ? ' ok' : ' no') + '"><i class="fa-solid fa-' + (ex.ok ? 'check' : 'xmark') + '"></i>'
                + '<div class="cc-ex-t"><div class="cc-ex-en">' + esc(ex.en || '') + '</div>'
                + '<div class="cc-ex-ar">' + ar(ex.ar || '') + '</div></div></div>';
            }).join('') + '</div>' : '')
          + '</div></div>';
      }
      h += '</div></div>';
    });
    var qn = (les.questions || []).length;
    h += '</div></div><div class="mc-card cc-examcard">'
      + '<div class="mc-quizhead">اختبار المحادثة</div>'
      + '<button type="button" class="mc-quizbtn" id="ccExamBtn"><i class="fa-solid fa-pen-to-square"></i> '
      + (qn ? 'ابدأ اختبار المحادثة' : 'مفيش أسئلة للدرس ده') + '</button>'
      + '<div class="mc-quizmeta" id="ccExamMeta">' + (qn ? qn + ' أسئلة · سؤال ورا سؤال' : '') + '</div>'
      + '</div>';
    return h;
  }

  /* ٢٦ ديسمبر (طلبه): كل الدروس بتتجهّز مرة واحدة عند الفتح في فترات خمول،
     وبتتخزن كعقدة جاهزة. وقت السحب: نسخة من عقدة جاهزة — مفيش بناء ولا تحليل
     ولا فك صور، فاللحظة اللي بيظهر فيها «بيتحمل» مش موجودة. */
  var CC_NODES = {};
  function ccBuildNode(les){
    var d = document.createElement('div');
    d.innerHTML = lessonHtml(les);
    return d.firstElementChild;
  }
  function ccPrewarm(){
    var i = 0, n = LS.length;
    if(!n) return;
    var step = function(){
      var t0 = Date.now();
      while(i < n && Date.now() - t0 < 12){
        var les = LS[i++];
        try{ if(les && les.n != null && !CC_NODES[les.n]) CC_NODES[les.n] = ccBuildNode(les); }catch(e){}
      }
      if(i < n){
        if(window.requestIdleCallback) requestIdleCallback(step, { timeout: 400 });
        else setTimeout(step, 60);
      }
    };
    step();
  }
  window.__ccPrewarm = ccPrewarm;

  function renderLesson(n, opts){
    css();
    var les = lessonByN(n); var box = document.getElementById('wordsContainer');
    if(!les || !box) return;
    /* ٢٦ ديسمبر (شكوى: صفحة الفيديو فضلت مرسومة تحت المحادثة): أول حاجة بناخد
       الشاشة — بنلغي أي رسم متأخر، وبنشيل أي كارت فيديو أو نص قديم. */
    window.__wordsSeq = (window.__wordsSeq || 0) + 1;
    window.__ccActive = true;
    try{
      var stray = box.querySelectorAll('.mc-wrap');
      for(var si = 0; si < stray.length; si++){ try{ stray[si].remove(); }catch(e){} }
      /* ٢٧ ديسمبر: أي شريط قصة أو شاشة قفل من الاستماع بتتشال من صفحة المحادثة */
      try{
        var stray2 = box.querySelectorAll('#sqBar,.sq-bar,.locked-view,.locked-blur-grid');
        for(var sj = 0; sj < stray2.length; sj++){ try{ stray2[sj].remove(); }catch(e){} }
      }catch(e){}
    }catch(e){}
    /* ٢٦ ديسمبر (شكوى: شاشة فاضية لجزء من الثانية وهو بيسحب): مفيش مسح قبل
       الرسم. الدرس القديم بيفضل على الشاشة لحد ما الجديد يبقى جاهز، وبعدها
       بيتبدّل في عملية واحدة — الحاوية ما بتفضاش ولا لإطار واحد. */
    var _node = null;
    try{ if(CC_NODES[les.n]) _node = CC_NODES[les.n].cloneNode(true); }catch(e){ _node = null; }
    if(_node){
      try{ var cw = _node.querySelector ? _node.querySelector('.cc-wrap') : _node; if(cw && cw.classList) cw.classList.toggle('no-ar', !showAr); }catch(e){}
      try{ if(box.replaceChildren) box.replaceChildren(_node); else { box.innerHTML = ''; box.appendChild(_node); } }
      catch(e){ box.innerHTML = lessonHtml(les); }
    } else {
      box.innerHTML = lessonHtml(les);
    }
    box.classList.add('mc-single');
    try{ if(window.__mcKillPlaceholders) window.__mcKillPlaceholders(); }catch(e){}
    /* ٢٦ ديسمبر (شكوى: التنقل تقيل): الصور بتتحط بعد أول إطار — الشاشة تطلع
       الأول والنص يبقى مقروء، والصور تلحق بعده في نفس اللحظة. */
    var _imgs = box.querySelectorAll('img[data-src]');
    var _fill = function(){
      for(var ii = 0; ii < _imgs.length; ii++){
        var im = _imgs[ii]; if(!im || im.getAttribute('src')) continue;
        im.setAttribute('src', im.getAttribute('data-src'));
      }
    };
    if(_imgs.length){
      if(window.requestAnimationFrame) requestAnimationFrame(function(){ requestAnimationFrame(_fill); });
      else setTimeout(_fill, 0);
    }

    box.querySelectorAll('.cc-play').forEach(function(b){
      if(b.hasAttribute('data-chunks')){
        var ck = String(b.getAttribute('data-chunks')||'').split(':');
        if(chunkPaths(ck[0], ck[1]).length) b.hidden = false;
        b.onclick = function(ev){ ev.stopPropagation(); playChunks(ck[0], ck[1]); };
        return;
      }
      b.onclick = function(ev){ ev.stopPropagation(); var k = String(b.getAttribute('data-line')||'').split(':'); playLine(k[0], k[1]); };
    });
    box.querySelectorAll('.cc-w').forEach(function(w){
      w.onclick = function(ev){ ev.stopPropagation(); var bub = w.closest('.cc-bub'); playWord(w.getAttribute('data-w'), bub ? bub.getAttribute('data-bub') : ''); };
    });
    box.querySelectorAll('.cc-bub').forEach(function(b){
      var k = String(b.getAttribute('data-bub') || '').split(':');
      b.onclick = function(ev){
        if(ev.target.closest('button, .cc-w, .cc-note, .cc-photo, a')) return;
        playLine(k[0], k[1]);
      };
    });
    box.querySelectorAll('.cc-mic').forEach(function(b){
      var k = b.getAttribute('data-mic');
      setMicState(k, 'idle');
      b.onclick = function(ev){ ev.stopPropagation(); toggleRec(k); };
      loadTake(k, function(u){ if(u){ var tb = box.querySelector('.cc-take[data-take="' + k + '"]'); if(tb) tb.hidden = false; } });
    });
    box.querySelectorAll('.cc-take').forEach(function(b){
      var k = b.getAttribute('data-take');
      b.onclick = function(ev){ ev.stopPropagation(); playTake(k); };
    });
    var eb = document.getElementById('ccExamBtn');
    try{
      if(ccLocked(n)){
        var _eb = document.getElementById('ccExamBtn');
        if(_eb){ _eb.classList.add('locked'); _eb.setAttribute('disabled','disabled'); _eb.innerHTML = '<i class="fa-solid fa-lock"></i> الاختبار مقفول — عدّي الدرس اللي قبله'; }
      }
    }catch(e){}

    if(eb) eb.onclick = function(){ openExam(n); };
    var tr = document.getElementById('ccTr');
    /* ٢٧ ديسمبر (شكوى: الزرار ساعات مبيعملش حاجة): التبديل بقى في نفس المكان
       من غير إعادة رسم الدرس خالص — كل دوسة بتقلب الحالة فورًا ومستحيل تضيع. */
    if(tr) tr.onclick = function(ev){
      try{ ev.preventDefault(); ev.stopPropagation(); }catch(_){}
      showAr = !showAr;
      try{
        var cw = document.querySelector('.cc-wrap');
        if(cw && cw.classList){ cw.classList.toggle('no-ar', !showAr); }
        tr.classList.toggle('on', showAr);
        tr.setAttribute('aria-pressed', showAr ? 'true' : 'false');
        var ic = tr.querySelector('i'); if(ic) ic.className = 'fa-solid ' + (showAr ? 'fa-eye' : 'fa-eye-slash');
        var sp = tr.querySelector('span'); if(sp) sp.textContent = showAr ? 'الترجمة ظاهرة' : 'الترجمة مخفية';
      }catch(e){}
    };
    var bk = document.getElementById('ccBack');
    if(bk) bk.onclick = function(){
      skipAutoOpen = true;
      try{ window.loadLessonsForCategory && window.loadLessonsForCategory(CID); }catch(e){}
      /* ٢٦ ديسمبر: «رجوع» بيرجّعه لصف الدروس فوق، مش يسيب الدرس مفتوح تحت */
      setTimeout(function(){
        try{ var nv = document.getElementById('lessonsNav'); if(nv && nv.scrollIntoView) nv.scrollIntoView({ block: 'start' }); }catch(e){}
      }, 40);
    };
    box.querySelectorAll('.cc-note').forEach(function(nd){
      var k = nd.getAttribute('data-note');
      if(openNotes[k]) nd.classList.add('open');
      var b = nd.querySelector('.cc-note-tab');
      if(b) b.onclick = function(){ nd.classList.toggle('open'); openNotes[k] = nd.classList.contains('open'); };
    });
    box.querySelectorAll('.cc-qi').forEach(function(qi){
      var key = qi.getAttribute('data-q');
      var les2 = lessonByN(String(key).split(':')[0]);
      var q = (les2.questions || [])[Number(String(key).split(':')[1])];
      var done = answers[key];
      if(done){ qi.querySelectorAll('.cc-opt').forEach(function(b){
        if(b.getAttribute('data-a') === q.answer) b.classList.add('ok');
        else if(b.getAttribute('data-a') === done.picked) b.classList.add('no');
      }); var e = document.getElementById('ccexp-' + key); if(e) e.classList.add('show'); }
      qi.querySelectorAll('.cc-opt').forEach(function(b){
        b.onclick = function(){
          if(answers[key]) return;
          var picked = b.getAttribute('data-a');
          answers[key] = { picked: picked, right: picked === q.answer };
          renderLesson(n);
        };
      });
    });
    var total = (les.questions || []).length, right = 0;
    Object.keys(answers).forEach(function(k){ if(k.indexOf(les.n + ':') === 0 && answers[k].right) right++; });
    var bar = document.getElementById('ccScoreBar'), st = document.getElementById('ccScoreT');
    if(bar) bar.style.width = (total ? Math.round(right * 100 / total) : 0) + '%';
    if(st) st.textContent = right + ' من ' + total;
    if(!(opts && opts.noScroll)){ try{ box.scrollIntoView({ block: 'start' }); }catch(e){} }
  }
  window.__ccRender = renderLesson;


  /* ===== اختبار المحادثة: نفس شكل اختبار الدرس — سؤال ورا سؤال ===== */
  var examState = { n: null, idx: 0, picked: [], order: {}, res: {}, right: 0, done: false };
  function optLabel(o){ return (o && typeof o === 'object') ? String(o.text || '') : String(o || ''); }
  function optOk(o, q){ return (o && typeof o === 'object') ? !!o.ok : (optLabel(o) === String(q.answer || '')); }
  function closeExam(){
    var el = document.getElementById('ccExam'); if(el) el.remove();
    document.body.style.overflow = '';
    try{ renderLesson(examState.n); }catch(e){}
  }
  function drawExam(){
    var les = lessonByN(examState.n); if(!les) return;
    var qs = les.questions || [];
    var el = document.getElementById('ccExam');
    if(!el){ el = document.createElement('div'); el.id = 'ccExam'; el.className = 'cc-exam'; document.body.appendChild(el); }
    document.body.style.overflow = 'hidden';
    if(examState.done){
      var pc = qs.length ? Math.round(examState.right * 100 / qs.length) : 0;
      el.innerHTML = '<div class="cc-exam-in"><div class="cc-exam-top"><button type="button" class="cc-exam-x" id="ccExamX" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>'
        + '<div class="cc-exam-h">نتيجة اختبار المحادثة</div></div>'
        + '<div class="cc-exam-res"><div class="cc-exam-big">' + examState.right + ' / ' + qs.length + '</div>'
        + '<div class="cc-exam-pc">' + pc + '%</div>'
        + '<div class="cc-exam-note">' + (pc >= 80 ? 'تمام كده — الدرس ده داخل دماغك.' : pc >= 50 ? 'كويس، راجع الشرح اللي فات وكرر الاختبار.' : 'راجع المحادثة تاني وجرب من جديد.') + '</div></div>'
        + '<button type="button" class="cc-exam-next" id="ccExamAgain">أعد الاختبار</button>'
        + '<button type="button" class="cc-exam-back" id="ccExamDone">رجوع للدرس</button></div>';
      el.querySelector('#ccExamX').onclick = closeExam;
      el.querySelector('#ccExamDone').onclick = closeExam;
      el.querySelector('#ccExamAgain').onclick = function(){ examState = { n: examState.n, idx: 0, picked: [], order: {}, res: {}, right: 0, done: false }; drawExam(); };
      return;
    }
    var q = qs[examState.idx] || {};
    var opts = (q.options || []).map(function(o, oi){
      var lb = optLabel(o), cls = 'cc-exam-opt';
      if(examState.picked[examState.idx] !== undefined){
        if(optOk(o, q)) cls += ' ok'; else if(examState.picked[examState.idx] === oi) cls += ' no';
      }
      return '<button type="button" class="' + cls + '" data-o="' + oi + '">' + esc(lb) + '</button>';
    }).join('');
    var orderHtml = '';
    if(q.kind === 'order'){
      var words = q.words || [];
      var pickedW = examState.order[examState.idx] || [];
      var answeredO = examState.res[examState.idx] !== undefined;
      var builtCls = 'cc-exam-built' + (answeredO ? (examState.res[examState.idx] ? ' ok' : ' no') : '');
      orderHtml = '<div class="' + builtCls + '">' + (pickedW.length
          ? pickedW.map(function(wi, pi){ return '<button type="button" class="cc-exam-chip' + (answeredO ? ' lock' : '') + '" data-rm="' + pi + '">' + esc(words[wi]) + '</button>'; }).join('')
          : '<span class="cc-exam-ph">دوس على الكلمات بالترتيب</span>') + '</div>'
        + '<div class="cc-exam-pool">' + words.map(function(w, wi){
            return pickedW.indexOf(wi) > -1 ? '' : '<button type="button" class="cc-exam-chip" data-add="' + wi + '">' + esc(w) + '</button>';
          }).join('') + '</div>';
    }
    var lead = '';
    if(q.kind === 'gap') lead = '<div class="cc-exam-line">' + esc(q.before || '') + ' ______ ' + esc(q.after || '') + '</div>';
    else if(q.kind === 'reply') lead = '<div class="cc-exam-said"><i class="fa-solid fa-comment-dots"></i> ' + esc(q.said || '') + '</div>';
    else if(q.kind === 'jumble') lead = '<div class="cc-exam-line">' + (q.words || []).map(esc).join(' ') + '</div>';
    var answered = examState.picked[examState.idx] !== undefined || examState.res[examState.idx] !== undefined;
    el.innerHTML = '<div class="cc-exam-in"><div class="cc-exam-top"><button type="button" class="cc-exam-x" id="ccExamX" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>'
      + '<div class="cc-exam-h">اختبار المحادثة</div><div class="cc-exam-c" dir="ltr">' + (examState.idx + 1) + ' / ' + qs.length + '</div></div>'
      + '<div class="cc-exam-bar"><i style="width:' + Math.round((examState.idx) * 100 / qs.length) + '%"></i></div>'
      + '<div class="cc-exam-prompt">' + ar(q.prompt || '') + '</div>' + lead
      + (q.kind === 'order' ? orderHtml : '<div class="cc-exam-opts">' + opts + '</div>')
      + (!answered && q.kind === 'order' && (examState.order[examState.idx] || []).length === (q.words || []).length
          ? '<button type="button" class="cc-exam-next" id="ccExamCheck">تحقق</button>' : '')
      + (answered ? '<div class="cc-exam-exp">' + ar(q.explain || '') + '</div>' : '')
      + (answered ? '<button type="button" class="cc-exam-next" id="ccExamNext">' + (examState.idx + 1 === qs.length ? 'خلص الاختبار' : 'التالي') + '</button>' : '')
      + '</div>';
    el.querySelector('#ccExamX').onclick = closeExam;
    el.querySelectorAll('[data-add]').forEach(function(b){
      b.onclick = function(){
        if(examState.res[examState.idx] !== undefined) return;
        var wi = Number(b.getAttribute('data-add'));
        var arr = examState.order[examState.idx] || (examState.order[examState.idx] = []);
        if(arr.indexOf(wi) > -1) return;
        arr.push(wi); drawExam();
      };
    });
    el.querySelectorAll('[data-rm]').forEach(function(b){
      b.onclick = function(){
        if(examState.res[examState.idx] !== undefined) return;
        var pi = Number(b.getAttribute('data-rm'));
        var arr = examState.order[examState.idx] || [];
        arr.splice(pi, 1); examState.order[examState.idx] = arr; drawExam();
      };
    });
    var ck = el.querySelector('#ccExamCheck');
    if(ck) ck.onclick = function(){
      var arr = examState.order[examState.idx] || [];
      var built = arr.map(function(wi){ return (q.words || [])[wi]; }).join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
      var target = String(q.answer || '').replace(/\s+/g, ' ').trim().toLowerCase();
      var ok = built === target;
      examState.res[examState.idx] = ok;
      if(ok) examState.right++;
      drawExam();
    };
    el.querySelectorAll('.cc-exam-opt').forEach(function(b){
      b.onclick = function(){
        if(examState.picked[examState.idx] !== undefined) return;
        var oi = Number(b.getAttribute('data-o'));
        examState.picked[examState.idx] = oi;
        if(optOk((q.options || [])[oi], q)) examState.right++;
        drawExam();
      };
    });
    var nx = el.querySelector('#ccExamNext');
    if(nx) nx.onclick = function(){
      if(examState.idx + 1 === qs.length){
        examState.done = true;
        /* ٢٦ ديسمبر: خلص الاختبار = الدرس اللي بعده بيتفتح فورًا */
        try{
          ccSetPassed('cc-' + examState.n);
          if(CID) setTimeout(function(){ try{ lessonList(CID); }catch(e){} }, 80);
        }catch(e){}
      }
      else examState.idx++;
      drawExam();
    };
  }
  function openExam(n){
    var les = lessonByN(n); if(!les || !(les.questions || []).length) return;
    examState = { n: n, idx: 0, picked: [], order: {}, res: {}, right: 0, done: false };
    drawExam();
  }
  window.__ccExam = openExam;


  /* ٢٦ ديسمبر (تأكيده): أسماء الدروس بالإنجليزي — كلمتين على الأكثر، من غير أرقام. */
  var CC_LABELS = { 1:"Learning English together", 2:"At the supermarket", 3:"Dinner at a friend's house", 4:"A family camping trip", 5:"What did you do as a kid?", 6:"My international family", 7:"Traveling with kids", 8:"Planning a trip to Greece", 9:"A rainy day at home", 10:"My daily routine" };

  /* ٢٦ ديسمبر (طلبه): المحادثة بالتتابع زي الفيديوهات — نفس المخزن بالظبط.
     أول درس مفتوح، والباقي مقفول لحد ما اختبار اللي قبله يعدّي. */
  var PASS_KEY = 'acc_passed_v1';
  function ccPassed(id){ try{ var m = JSON.parse(localStorage.getItem(PASS_KEY) || '{}') || {}; return !!m[String(id)]; }catch(e){ return false; } }
  function ccSetPassed(id){ try{ var m = JSON.parse(localStorage.getItem(PASS_KEY) || '{}') || {}; m[String(id)] = 1; localStorage.setItem(PASS_KEY, JSON.stringify(m)); }catch(e){} }
  /* ٢٧ ديسمبر (قاعدته): القفل بيمشي على الوضع. ملك في وضعه = الاختبار مفتوح،
     وفي «عرض كطالب» بيتقفل زي أي طالب. مفيش استثناء مكتوب بالاسم. */
  function ccLocked(n){
    try{
      var _adminView = (typeof qgIsAdminView === 'function') ? !!qgIsAdminView() : document.body.classList.contains('is-king');
      if(_adminView) return false;
    }catch(e){}
    return Number(n) > 1 && !ccPassed('cc-' + (Number(n) - 1));
  }
  window.__ccSetPassed = ccSetPassed;

  var skipAutoOpen = false;
  /* ٢٧ ديسمبر (قاعدة صارمة): عنوان الدرس في سطر واحد دايمًا — لو مش داخل، الخط يصغر
     بدل ما ينزل سطر تاني. بيتنادى بعد كل رسمة وعند تغيير المقاس. */
  /* ٢٧ ديسمبر (طلبه): مساحة اسم الدرس بقت واسعة — الكارت بياخد عرضه من النص نفسه
     (width:auto + nowrap)، فالعنوان بيفضل سطر واحد من غير تصغير. الدالة دي أمان بس:
     لو كارت طلع أوسع من الشريط، الخط يصغر درجات قليلة بدل ما ينزل سطر تاني. */
  function ccFitTabs(){
    try{
      var nav = document.getElementById('lessonsNav');
      if(!nav) return;
      var bs = nav.querySelectorAll('.cc-lesson');
      var maxW = Math.max(180, nav.clientWidth * 0.92);
      for(var i = 0; i < bs.length; i++){
        var b = bs[i];
        try{ b.style.setProperty('white-space', 'nowrap', 'important'); }catch(e){ b.style.whiteSpace = 'nowrap'; }
        b.style.fontSize = '';
        var cs = window.getComputedStyle ? window.getComputedStyle(b) : null;
        var f = cs ? (parseFloat(cs.fontSize) || 12.48) : 12.48;
        var guard = 0;
        while(b.getBoundingClientRect().width > maxW && f > 9.5 && guard < 8){ f -= 0.5; b.style.fontSize = f + 'px'; guard++; }
      }
    }catch(e){}
  }
  window.__ccFitTabs = ccFitTabs;
  if(!window.__ccFitBound){
    window.__ccFitBound = true;
    window.addEventListener('resize', function(){ setTimeout(ccFitTabs, 60); });
    window.addEventListener('orientationchange', function(){ setTimeout(ccFitTabs, 260); });
  }
  function lessonList(catId){
    if(!isConvCat(catId)) return false;
    CID = catId;
    /* ٢٦ ديسمبر: القسم بياخد الشاشة — مفيش صفحة درس فيديو تفضل مرسومة تحته */
    window.__wordsSeq = (window.__wordsSeq || 0) + 1;
    window.__ccActive = true;
    try{
      var w0 = document.getElementById('wordsContainer');
      if(w0){ var stray0 = w0.querySelectorAll('.mc-wrap'); for(var s0 = 0; s0 < stray0.length; s0++){ try{ stray0[s0].remove(); }catch(e){} } }
    }catch(e){}
    try{
      lessons = LS.map(function(l){ return { id: 'cc-' + l.n, name: l.n + '. ' + l.title, is_active: true, __cc: true }; });
      var nav = document.getElementById('lessonsNav');
      if(nav){
        nav.style.display = '';
        nav.classList.add('cc-lessons');
        nav.innerHTML = lessons.map(function(l){
          var n = l.id.replace('cc-','');
          var lab = CC_LABELS[Number(n)] || (String(l.name).split('. ')[1] || l.name);
          var _lk = ccLocked(n);
          return '<button type="button" class="lesson-tab cc-lesson' + (_lk ? ' mc-locked' : '') + '" data-ccn="' + n + '" title="' + esc(l.name) + '" aria-label="' + esc(l.name) + '">' + esc(lab)
            + (_lk ? '<span class="mc-nocap mc-lockbadge">🔒 مقفول</span>' : '') + '</button>';
        }).join('');
        try{ ccFitTabs(); }catch(e){}
        setTimeout(ccFitTabs, 60); setTimeout(ccFitTabs, 300);
        nav.querySelectorAll('.cc-lesson').forEach(function(b){
          b.onclick = function(){
            var _n0 = b.getAttribute('data-ccn');
            if(ccLocked(_n0)){
              try{
                var old0 = nav.querySelector('.mc-lockmsg'); if(old0) old0.remove();
                var d0 = document.createElement('div');
                d0.className = 'mc-lockmsg';
                d0.textContent = 'الدرس ده مقفول — عدّي اختبار «' + (CC_LABELS[Number(_n0) - 1] || ('الدرس ' + (Number(_n0) - 1))) + '» الأول';
                nav.parentNode && nav.parentNode.insertBefore(d0, nav.nextSibling);
                setTimeout(function(){ try{ d0.remove(); }catch(e){} }, 4200);
              }catch(e){}
              /* ٢٦ ديسمبر (قراره): الدرس المقفول بيفتح عادي — القفل على الاختبار بس */
            }
            nav.querySelectorAll('.cc-lesson').forEach(function(x){ x.classList.remove('active'); });
            b.classList.add('active');
            currentLessonId = 'cc-' + b.getAttribute('data-ccn');
            renderLesson(b.getAttribute('data-ccn'));
          };
        });
      }
      /* ٢٦ ديسمبر (طلبه): الكورس بيفتح على أول درس مش على صفحة فاضية —
         إلا لو رجع من الدرس، ساعتها لازم يشوف شريط الدروس */
      try{
        if(skipAutoOpen){ skipAutoOpen = false; }
        else if(LS.length){
          var first = nav && nav.querySelector('.cc-lesson');
          if(first) first.classList.add('active');
          currentLessonId = 'cc-' + LS[0].n;
          renderLesson(LS[0].n, { noScroll: true });
        }
      }catch(e){}
    }catch(e){}
    return true;
  }

  /* ٢٦ ديسمبر (طلبه: كورس واحد مش اتنين): مبنضيفش كورس جديد خالص.
     بنلقط كورس المحادثة اللي عنده أصلاً ونحط الدروس جواه. */
  function boot(){
    /* ٢٦ ديسمبر: لو ملف البيانات اتقرأ بعدنا (ترتيب التحميل)، بنلقطه هنا */
    if(!LS.length || ccLevelNow() !== CLVL){
      ccApplyCourse();
    }
    CID = findHisCourse();
    /* ٢٦ ديسمبر: لو الأقسام لسه ما وصلتش، بنفضل نجرّب نلقط المعرّف بدل ما نسيب
       القسم فاضي للأبد. المطابقة بالاسم وقت الفتح هي اللي بتشغّل الدروس فعليًا. */
    if(CID === null){
      var tries = 0;
      var t = setInterval(function(){
        CID = findHisCourse();
        if(CID !== null || ++tries > 60){ clearInterval(t); }
      }, 500);
    }
    try{
      var ol = window.loadLessonsForCategory;
      if(typeof ol === 'function' && !ol.__ccWrapped){
        var lw = function(catId){
          if(isConvCat(catId)){
            /* v627: بيانات المحادثة بقت بتتحمّل وقت فتح القسم، مش مع فتح التطبيق */
            try{ if(!LS.length && window.__accConvData) window.__accConvData(); }catch(e){}
            lessonList(catId); return Promise.resolve();
          }
          try{ var nv = document.getElementById('lessonsNav'); if(nv) nv.classList.remove('cc-lessons'); }catch(e){}
          return ol.apply(this, arguments);
        };
        lw.__ccWrapped = true;
        window.loadLessonsForCategory = lw;
        try{ loadLessonsForCategory = lw; }catch(e){}
      }
    }catch(e){}
    try{
      var orw = window.renderWordsGrid;
      if(typeof orw === 'function' && !orw.__ccWrapped){
        var rw = function(){
          if(String(currentLessonId || '').indexOf('cc-') === 0){
            renderLesson(String(currentLessonId).replace('cc-',''));
            return;
          }
          return orw.apply(this, arguments);
        };
        rw.__ccWrapped = true;
        window.renderWordsGrid = rw;
        try{ renderWordsGrid = rw; }catch(e){}
      }
    }catch(e){}
    try{ if(typeof window.renderCategoryNav === 'function') window.renderCategoryNav(); }catch(e){}
    /* ٢٦ ديسمبر: التجهيز المسبق بعد ما الصفحة تبقى جاهزة — في فترات خمول */
    try{ setTimeout(function(){ try{ ccPrewarm(); }catch(e){} }, 900); }catch(e){}
  }
  /* ٢٧ ديسمبر: لما الطالب يغيّر المستوى، كورس المحادثة يتبدّل معاه في نفس اللحظة */
  function ccOnLevelChange(){
    try{
      var before = CLVL;
      ccApplyCourse();
      if(before !== CLVL){
        if(CID !== null && window.__ccActive){ lessonList(CID); }
        else { try{ if(typeof window.renderCategoryNav === 'function') window.renderCategoryNav(); }catch(e){} }
      }
    }catch(e){}
  }
  window.__ccLevelRefresh = ccOnLevelChange;
  try{
    var __ccChoose = window.chooseLevel;
    if(typeof __ccChoose === 'function' && !__ccChoose.__ccWrapped){
      var __ccWrappedChoose = function(n){ var r = __ccChoose.apply(this, arguments); ccOnLevelChange(); return r; };
      __ccWrappedChoose.__ccWrapped = true;
      window.chooseLevel = __ccWrappedChoose;
      try{ chooseLevel = __ccWrappedChoose; }catch(e){}
    }
  }catch(e){}
  try{
    var __ccPrev = window.accLevelsRefresh;
    window.accLevelsRefresh = function(){ try{ if(typeof __ccPrev === 'function') __ccPrev.apply(this, arguments); }catch(e){} ccOnLevelChange(); };
  }catch(e){}
  /* v627: لما بيانات المحادثة توصل (وقت فتح القسم) بنطبّقها ونرسم من جديد */
  window.addEventListener('accConvData', function(){
    try{
      ccApplyCourse();
      try{ if(typeof window.renderCategoryNav === 'function') window.renderCategoryNav(); }catch(e){}
      try{ if(CID !== null && window.__ccActive){ lessonList(CID); } }catch(e){}
      try{ ccPrewarm(); }catch(e){}
    }catch(e){}
  });
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 0); });
  else setTimeout(boot, 0);
})();
