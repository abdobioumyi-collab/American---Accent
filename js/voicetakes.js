
/* ===== تسجيلات الطالب + بروفايلات الطلبة =====
   - كل تسجيل بيتحفظ: الطالب بيسمع صوته، والمستر بيسمع كل التسجيلات.
   - الصوت مرفوع على بكت مقفول، ومفيش أي قراءة مباشرة من الصفحة:
     الصفحة بتطلب من الدالة voice-takes وهي بترجّع لينك قصير الأجل. */
(function(){
  'use strict';
  var ANIMALS = ['🦁','🐯','🦊','🐼','🐨','🦉','🐸','🐵','🦅','🐺','🐻','🐧'];
  var MAX_MS = 180000, MAX_BYTES = 6000000;
  var rec = null, chunks = [], startedAt = 0, lastCtx = {};
  var TTL_TIMER = null;

  function sb(){ try{ return (typeof _supabase !== 'undefined') ? _supabase : null; }catch(e){ return null; } }
  function cfg(){
    var c = sb(); if(!c) return null;
    var u = c.supabaseUrl || c.url || '', k = c.supabaseKey || c.key || '';
    if(!u || !k) return null;
    return { u: u, k: k };
  }
  function digits(v){ return String(v == null ? '' : v).replace(/\D/g, ''); }
  /* جلسة المالك معروفة من كلمة سر الإدارة: هويته جاهزة، مش محتاج يكتب اسمه ورقمه */
  function ownerCode(){
    try{
      if(typeof adminVerifiedNow !== 'function' || !adminVerifiedNow()) return '';
      var c = '';
      try{ c = localStorage.getItem('bayomyiVerifiedCode') || ''; }catch(e){}
      if(!c){ try{ c = (typeof KING_PHONES !== 'undefined' && KING_PHONES[0]) || ''; }catch(e){} }
      c = digits(c);
      return c.length >= 10 ? c : '';
    }catch(e){ return ''; }
  }
  function myCode(){
    var c = '';
    try{ c = digits(typeof studentCode !== 'undefined' ? studentCode : ''); }catch(e){ c = ''; }
    if(c && c.length >= 10) return c;
    return ownerCode();
  }
  function myName(){ try{ return String(typeof studentName !== 'undefined' && studentName ? studentName : ''); }catch(e){ return ''; } }
  function isAdmin(){ try{ return document.body.classList.contains('is-king') || (typeof qgIsAdminView === 'function' && qgIsAdminView()); }catch(e){ return false; } }
  function toast(m){ try{ if(typeof showToast === 'function') showToast(m); }catch(e){} }
  function esc(t){ try{ return window.escapeHtml(t); }catch(e){ return String(t == null ? '' : t).replace(/[<>&]/g, ''); } }

  function callFn(body){
    var c = cfg();
    if(!c) return Promise.reject(new Error('no client'));
    return fetch(c.u + '/functions/v1/voice-takes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: c.k, Authorization: 'Bearer ' + c.k },
      body: JSON.stringify(body)
    }).then(function(r){ if(!r.ok) throw new Error('fn ' + r.status); return r.json(); });
  }

  /* ---------- السياق: أي درس/قصة/فقرة ---------- */
  function ctx(){
    var out = { lesson: null, story: null, para: null };
    try{ if(typeof currentLessonId !== 'undefined' && currentLessonId != null) out.lesson = Number(currentLessonId); }catch(e){}
    try{ var st = window.SQ && SQ.currentStory ? SQ.currentStory() : null; if(st) out.story = String(st.id); }catch(e){}
    try{ var s2 = window.SQ && SQ.stateOf ? SQ.stateOf() : null; if(s2 && s2.kind === 'read' && s2.i != null) out.para = Number(s2.i) + 1; }catch(e){}
    return out;
  }

  /* ---------- التسجيل نفسه: بنسجّل على نفس الميكروفون اللي التطبيق فتحه ---------- */
  function begin(stream){
    try{
      if(rec || !window.MediaRecorder) return;
      var mime = '';
      var tries = ['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/aac'];
      for(var i = 0; i < tries.length; i++){ if(MediaRecorder.isTypeSupported(tries[i])){ mime = tries[i]; break; } }
      if(!mime) return;
      lastCtx = ctx();
      /* 24kbps كفاية جدًا لتحويل الكلام لنص، وبتقلل اللي بيترفع للسيرفر 4-5 مرات */
      try{ rec = new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 24000 }); }
      catch(e0){ rec = new MediaRecorder(stream, { mimeType: mime }); }
      chunks = []; startedAt = Date.now();
      rec.ondataavailable = function(e){ if(e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = function(){ finish(mime); };
      rec.start(1000);
      setTimeout(function(){ stop(); }, MAX_MS + 150);
      try{ stream.getAudioTracks().forEach(function(t){ t.addEventListener('ended', stop); }); }catch(e){}
    }catch(e){ rec = null; }
  }
  function stop(){
    try{ if(rec && rec.state === 'recording') rec.stop(); }catch(e){}
  }
  window.__vtStopTake = stop;
  function finish(mime){
    var blob = null;
    try{ blob = new Blob(chunks, { type: mime.split(';')[0] }); }catch(e){}
    var secs = Math.round((Date.now() - startedAt) / 100) / 10;
    rec = null; chunks = [];
    if(!blob || !blob.size || blob.size > MAX_BYTES) return;
    var url = '';
    try{ url = URL.createObjectURL(blob); }catch(e){}
    window.__lastTake = { url: url, blob: blob, seconds: secs, at: Date.now() };
    try{ if(window.__accSaveTake) window.__accSaveTake(blob, mime.split(';')[0], secs, lastCtx); }catch(e){}
    upload(blob, mime.split(';')[0], secs, lastCtx);
  }
  function upload(blob, mime, secs, c){
    var code = myCode();
    if(!code || code.length < 10) return;   // مفيش هوية = مفيش رفع، والتسجيل بيفضل على الجهاز بس
    callFn({ action:'save', code: code, name: myName(), lesson_id: c.lesson, story_id: c.story,
             para_index: c.para, mime: mime, bytes: blob.size, seconds: secs })
      .then(function(res){
        if(!res || !res.token || !res.path) return;
        var cl = sb(); if(!cl) return;
        return cl.storage.from('voice-takes').uploadToSignedUrl(res.path, res.token, blob, { contentType: mime });
      })
      .catch(function(){ /* الدالة لسه مش منشورة: التسجيل بيفضل على الجهاز، مفيش أي إزعاج */ });
  }

  /* مفيش تسجيل مجهول: الميك ميفتحش تسجيل غير لما الطالب يكون معروف */
  var pendingStream = null, gateAsking = false;
  function hasIdentity(){ var c = myCode(); return !!c && c.length >= 10; }
  window.__vtState = function(){ return { identity: hasIdentity(), code: myCode(), recording: !!(rec && rec.state === 'recording'), waiting: !!pendingStream }; };
  function askIdentity(){
    if(gateAsking) return;
    gateAsking = true;
    try{
      if(typeof openGateModal === 'function'){
        openGateModal('🎙️ عشان تسجيلك يتحفظ باسمك: اكتب اسمك ورقمك مرة واحدة بس.');
      }else{
        toast('🎙️ اكتب اسمك ورقمك مرة واحدة عشان تسجيلك يتحفظ باسمك');
      }
    }catch(e){}
    var iv = setInterval(function(){
      if(!hasIdentity()) return;
      clearInterval(iv); gateAsking = false;
      try{ if(typeof closeGateModal === 'function') closeGateModal(); }catch(e){}
      if(pendingStream){
        var s2 = pendingStream; pendingStream = null;
        begin(s2);
        toast('🎙️ تمام، سجّل دلوقتي');
      }
    }, 600);
    setTimeout(function(){ clearInterval(iv); gateAsking = false; }, 180000);
  }
  try{
    var md = navigator.mediaDevices;
    if(md && md.getUserMedia && !md.__vtWrapped){
      var orig = md.getUserMedia.bind(md);
      md.getUserMedia = function(c){
        return orig(c).then(function(stream){
          try{
            if(c && c.audio){
              window.__vtStream = stream;
              if(hasIdentity()) begin(stream);
              else { pendingStream = stream; askIdentity(); }
            }
          }catch(e){}
          return stream;
        });
      };
      md.__vtWrapped = true;
    }
  }catch(e){}

  /* ---------- زرار «اسمع صوتك» بعد أي تسجيل ---------- */
  function showHearPill(){
    var old = document.getElementById('vtHear');
    if(old && old.parentNode) old.parentNode.removeChild(old);
    var t = window.__lastTake; if(!t || !t.url) return;
    var d = document.createElement('div');
    d.id = 'vtHear';
    d.style.cssText = 'position:fixed;bottom:78px;left:50%;transform:translateX(-50%);z-index:400;display:flex;gap:8px;'
      + 'align-items:center;padding:10px 16px;border-radius:999px;background:#2E6B62;color:#fff;font-family:Cairo,sans-serif;'
      + 'font-weight:900;font-size:.86rem;box-shadow:0 10px 26px rgba(0,0,0,.28);cursor:pointer';
    d.innerHTML = '🔊 اسمع صوتك';
    d.onclick = function(){ hearSelf(); };
    document.body.appendChild(d);
    clearTimeout(TTL_TIMER);
    TTL_TIMER = setTimeout(function(){ if(d.parentNode) d.parentNode.removeChild(d); }, 25000);
  }
  var PLAYER = null;
  function playUrl(url){
    if(!url) return;
    try{ if(PLAYER){ PLAYER.pause(); PLAYER.currentTime = 0; PLAYER = null; } }catch(e){}
    try{
      PLAYER = new Audio(url);
      PLAYER.play().catch(function(){ toast('مش قادر أشغّل التسجيل على الجهاز ده'); });
    }catch(e){}
  }
  window.__vtPlay = playUrl;
  function hearSelf(){
    var t = window.__lastTake;
    if(!t || !t.url) return;
    playUrl(t.url);
  }
  window.__vtHear = hearSelf;

  /* ---------- شاشة التسجيلات ---------- */
  function modal(){
    var m = document.getElementById('sqModal'), b = document.getElementById('sqBox');
    if(!m || !b){ return null; }
    m.classList.add('show');
    return b;
  }
  function closeModal(){ try{ var m = document.getElementById('sqModal'); if(m) m.classList.remove('show'); }catch(e){} }
  function when(iso){
    var t = Date.parse(iso || ''); if(!t) return '';
    var d = Math.round((Date.now() - t) / 60000);
    if(d < 1) return 'دلوقتي';
    if(d < 60) return 'من ' + d + ' دقيقة';
    var h = Math.round(d / 60); if(h < 24) return 'من ' + h + ' ساعة';
    return 'من ' + Math.round(h / 24) + ' يوم';
  }
  function css(){
    if(document.getElementById('vtCss')) return;
    var st = document.createElement('style');
    st.id = 'vtCss';
    st.textContent = ''
      + '#sqBox .vt-head{display:flex;align-items:center;gap:10px;margin:2px 0 14px}'
      + '#sqBox .vt-ic{width:44px;height:44px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1.2rem;'
      + 'background:linear-gradient(135deg,#4FA69A,#8E3856);color:#fff;flex:none;box-shadow:0 8px 18px rgba(142,56,86,.25)}'
      + '#sqBox .vt-tt{flex:1;min-width:0;text-align:right}'
      + '#sqBox .vt-tt b{display:block;font-size:1rem;font-weight:900;line-height:1.3}'
      + '#sqBox .vt-tt small{display:block;font-size:.7rem;font-weight:800;color:#9c8f9f;margin-top:2px}'
      + '#sqBox .vt-x{border:none;background:rgba(0,0,0,.05);width:34px;height:34px;border-radius:50%;cursor:pointer;color:#8C7B8A;font-size:.95rem}'
      + '#sqBox .vt-card{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:18px;margin-bottom:9px;'
      + 'background:#fff;border:1px solid rgba(142,56,86,.10);box-shadow:0 6px 16px rgba(60,40,60,.07)}'
      + '#sqBox .vt-play{flex:none;width:46px;height:46px;border-radius:50%;border:none;cursor:pointer;color:#fff;font-size:1rem;'
      + 'background:linear-gradient(135deg,#4FA69A,#2E6B62);box-shadow:0 6px 14px rgba(46,107,98,.3);display:flex;align-items:center;justify-content:center}'
      + '#sqBox .vt-play:active{transform:scale(.94)}'
      + '#sqBox .vt-play.on{background:linear-gradient(135deg,#C2577A,#8E3856);box-shadow:0 6px 14px rgba(142,56,86,.32)}'
      + '#sqBox .vt-mid{flex:1;min-width:0}'
      + '#sqBox .vt-l1{font-size:.86rem;font-weight:900;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '#sqBox .vt-l1 span{direction:ltr;unicode-bidi:isolate;color:#8E3856;font-size:.76rem;font-weight:800;margin-inline-start:6px}'
      + '#sqBox .vt-l2{font-size:.72rem;font-weight:800;color:#9c8f9f;margin-top:2px}'
      + '#sqBox .vt-del{flex:none;border:none;background:#fdeef0;color:#b3243b;border-radius:12px;padding:9px 11px;'
      + 'font-weight:900;font-family:Cairo,sans-serif;font-size:.72rem;cursor:pointer}'
      + '#sqBox .vt-empty{text-align:center;padding:26px 10px;color:#9c8f9f;font-weight:800;font-size:.85rem;line-height:1.9}'
      + '#sqBox .vt-empty em{display:block;font-size:2.2rem;font-style:normal;margin-bottom:8px}';
    document.head.appendChild(st);
  }
  function takeRow(t, admin){
    var who = admin ? ('<b>' + esc(t.student_name || 'طالب') + '</b><span>' + esc(t.student_code || '') + '</span>') : '';
    var what = (t.lesson_id ? ('درس ' + t.lesson_id) : 'تسجيل') + (t.para_index ? (' · فقرة ' + t.para_index) : '');
    var secs = t.seconds ? (' · ' + Math.round(t.seconds) + ' ثانية') : '';
    return '<div class="vt-card">'
      + '<button type="button" class="vt-play" data-url="' + esc(t.url || '') + '" aria-label="تشغيل">▶</button>'
      + '<div class="vt-mid"><div class="vt-l1">' + (who || esc(what)) + '</div>'
      + '<div class="vt-l2">' + (who ? esc(what) + ' · ' : '') + esc(when(t.created_at)) + esc(secs) + '</div></div>'
      + (admin ? '<button type="button" class="vt-del" data-id="' + esc(t.id || '') + '">حذف</button>' : '')
      + '</div>';
  }
  function bindRows(box, admin){
    Array.prototype.forEach.call(box.querySelectorAll('.vt-play'), function(b){
      b.onclick = function(){
        var u = b.getAttribute('data-url'); if(!u) return;
        Array.prototype.forEach.call(box.querySelectorAll('.vt-play.on'), function(x){ x.classList.remove('on'); });
        b.classList.add('on');
        var a = window.__vtPlay ? null : null;
        try{
          if(window.__vtPlay) window.__vtPlay(u);
        }catch(e){}
      };
    });
    if(!admin) return;
    Array.prototype.forEach.call(box.querySelectorAll('.vt-del'), function(b){
      b.onclick = function(){
        var id = b.getAttribute('data-id'); if(!id) return;
        b.disabled = true; b.textContent = '...';
        callFn({ action:'del', id: id, pass: (appSettings && appSettings.admin_password) || '' })
          .then(function(){ openAll(); })
          .catch(function(){ b.disabled = false; b.textContent = 'حذف'; toast('مش قادر أحذف دلوقتي'); });
      };
    });
  }
  function head(title, sub){
    return '<div class="vt-head"><div class="vt-ic">🎧</div><div class="vt-tt"><b>' + esc(title) + '</b>'
      + '<small>' + esc(sub) + '</small></div><button type="button" class="vt-x" id="vtX">✕</button></div>';
  }
  function openMine(){
    css();
    var b = modal(); if(!b) return;
    var code = myCode();
    b.innerHTML = head('تسجيلاتي', 'اسمع صوتك زي ما سجلته') + '<div id="vtList"></div>';
    b.querySelector('#vtX').onclick = closeModal;
    if(!code){ b.querySelector('#vtList').innerHTML = '<div class="vt-empty"><em>🎙️</em>سجّل دخولك الأول عشان تقدر تسجّل صوتك.</div>'; return; }
    b.querySelector('#vtList').innerHTML = '<div class="vt-empty"><em>⏳</em>بجيب تسجيلاتك…</div>';
    callFn({ action:'mine', code: code }).then(function(res){
      var list = (res && res.takes) || [];
      var box = b.querySelector('#vtList');
      if(!box) return;
      box.innerHTML = list.length ? list.map(function(t){ return takeRow(t, false); }).join('')
        : '<div class="vt-empty"><em>🌱</em>لسه مفيش تسجيلات.<br>سجّل فقرة من القصة وهتلاقيها هنا على طول.</div>';
      bindRows(box, false);
    }).catch(function(){
      var box = b.querySelector('#vtList');
      if(box) box.innerHTML = '<div class="vt-empty"><em>🎧</em>التسجيلات على السيرفر لسه مش مظبوطة.<br>آخر تسجيل لسه تقدر تسمعه من كارت النتيجة.</div>';
    });
  }
  function openAll(){
    css();
    var b = modal(); if(!b) return;
    b.innerHTML = head('تسجيلات الطلبة', 'كل اللي الطلبة سجلوه') + '<div id="vtList"></div>';
    b.querySelector('#vtX').onclick = closeModal;
    b.querySelector('#vtList').innerHTML = '<div class="vt-empty"><em>⏳</em>بجيب التسجيلات…</div>';
    callFn({ action:'all', pass: (appSettings && appSettings.admin_password) || '' }).then(function(res){
      var list = (res && res.takes) || [];
      var box = b.querySelector('#vtList');
      if(!box) return;
      box.innerHTML = list.length ? list.map(function(t){ return takeRow(t, true); }).join('')
        : '<div class="vt-empty"><em>🌙</em>لسه مفيش تسجيلات من الطلبة.</div>';
      bindRows(box, true);
    }).catch(function(){
      var box = b.querySelector('#vtList');
      if(box) box.innerHTML = '<div class="vt-empty"><em>⚙️</em>الدالة voice-takes لسه مش منشورة على Supabase،<br>فمفيش قائمة تجيبها دلوقتي.</div>';
    });
  }

  /* ---------- صفوف في القائمة السريعة ---------- */
  function addRows(){
    var menu = document.getElementById('sqPanel');
    if(!menu || !menu.classList.contains('show')) return;
    if(document.getElementById('vtMineRow')) return;
    var wrap = document.createElement('div');
    wrap.id = 'vtRows';
    var rows = '';
    if(isAdmin()){
      rows += '<div class="sq-div"></div><button type="button" class="sq-row" id="vtAllRow">'
        + '<span class="sq-ic p">🎧</span><span class="sq-lb">تسجيلات الطلبة<small>اسمع كل اللي الطلبة سجلوه</small></span></button>';
    } else {
      rows += '<div class="sq-div"></div><button type="button" class="sq-row" id="vtMineRow">'
        + '<span class="sq-ic p">🎧</span><span class="sq-lb">تسجيلاتي<small>اسمع صوتك</small></span></button>';
    }
    wrap.innerHTML = rows;
    menu.appendChild(wrap);
    var a = document.getElementById('vtAllRow'); if(a) a.onclick = function(){ openAll(); };
    var m = document.getElementById('vtMineRow'); if(m) m.onclick = function(){ openMine(); };
  }
  function wrapMenu(){
    if(window.__vtMenuWrapped) return;
    var orig = window.sqToggle;
    if(typeof orig !== 'function'){ setTimeout(wrapMenu, 800); return; }
    window.__vtMenuWrapped = true;
    window.sqToggle = function(){
      var r = orig.apply(this, arguments);
      try{ addRows(); }catch(e){}
      return r;
    };
  }
  wrapMenu();

  /* ---------- بروفايل الطالب: حاجات بسيطة، مفيش أرقام ولا بيانات شخصية ---------- */
  function animalOf(key){
    var h = 0, s = String(key || '');
    for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
    return ANIMALS[h % ANIMALS.length];
  }
  function arNum(n){
    var d = '٠١٢٣٤٥٦٧٨٩';
    return String(n).replace(/\d/g, function(x){ return d[+x]; });
  }
  /* الحقائق اللي في الكارت كلها من بياناته الحقيقية: مستواه، امتحاناته، دروسه، ونشاطه */
  var LESSON_LVL = null;
  function lessonLevelMap(cl){
    if(LESSON_LVL) return Promise.resolve(LESSON_LVL);
    return Promise.all([
      cl.from('lessons').select('id,category_id').limit(3000),
      cl.from('course_categories').select('id,level').limit(300)
    ]).then(function(r){
      var cat = {}, lv = {};
      ((r[1] && r[1].data) || []).forEach(function(c){ cat[c.id] = Number(c.level) || 0; });
      ((r[0] && r[0].data) || []).forEach(function(l){ lv[l.id] = cat[l.category_id] || 0; });
      LESSON_LVL = lv;
      return lv;
    }, function(){ LESSON_LVL = {}; return {}; });
  }
  function lvlName(n){
    n = Number(n) || 0;
    if(n === 1) return 'المستوى الأول';
    if(n === 2) return 'المستوى الثاني';
    if(n === 3) return 'المستوى الثالث';
    return '';
  }
  function pfCss(){
    if(document.getElementById('accPfCss')) return;
    var s = document.createElement('style'); s.id = 'accPfCss';
    s.textContent = '.pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}'
      + '.pf-fact{background:rgba(0,0,0,.045);border-radius:14px;padding:9px 11px;text-align:start;min-width:0}'
      + '.pf-lab{font-size:.68rem;font-weight:800;color:#8f8499}'
      + '.pf-val{font-size:.86rem;font-weight:900;margin-top:2px;color:#3a3340;overflow:hidden;text-overflow:ellipsis}'
      + '.pf-wide{margin-top:8px;background:rgba(0,0,0,.045);border-radius:14px;padding:10px 12px}'
      + '.pf-hrow{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.76rem;font-weight:900;color:#3a3340}'
      + '.pf-hrow b{font-size:.86rem}'
      + '.pf-bar{height:8px;border-radius:999px;background:rgba(0,0,0,.08);margin-top:7px;overflow:hidden}'
      + '.pf-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#c9a6ff,#ff9ec4)}'
      + '.pf-chart{display:flex;align-items:flex-end;gap:6px;height:58px;margin-top:9px}'
      + '.pf-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%}'
      + '.pf-col i{display:block;width:100%;border-radius:6px 6px 3px 3px;background:linear-gradient(180deg,#c9a6ff,#f2a7c3);min-height:4px}'
      + '.pf-col.z i{background:rgba(0,0,0,.10)}'
      + '.pf-axis{display:flex;gap:6px;margin-top:5px}'
      + '.pf-axis span{flex:1;text-align:center;font-size:.58rem;font-weight:800;color:#a99fae}'
      + '.pf-none{text-align:center;font-size:.76rem;font-weight:800;color:#a99fae;padding:16px 0 8px}'
      + '.pf-tenure{margin-top:10px;text-align:center;font-size:.74rem;font-weight:900;color:#7d7388}'
      + '.pf-foot{text-align:center;font-size:.72rem;font-weight:800;color:#a99fae;margin-top:12px}'
      + '@media (max-width:340px){.pf-grid{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }
  function pfKing(){
    try{ if(typeof adminVerifiedNow === 'function' && adminVerifiedNow()) return true; }catch(e){}
    try{ if(document.body.classList.contains('is-king')) return true; }catch(e){}
    try{ if(typeof qgIsAdminView === 'function' && qgIsAdminView()) return true; }catch(e){}
    return false;
  }
  function fact(label, value){
    return '<div class="pf-fact"><div class="pf-lab">' + esc(label) + '</div><div class="pf-val">' + esc(value) + '</div></div>';
  }
  function pfAgo(ms){
    if(!ms) return 'مفيش نشاط';
    var d = Math.floor((Date.now() - ms) / 86400000);
    if(d <= 0) return 'النهاردة';
    if(d === 1) return 'امبارح';
    if(d < 7) return 'من ' + arNum(d) + ' أيام';
    if(d < 30){ var w = Math.round(d / 7); return w <= 1 ? 'من أسبوع' : ('من ' + arNum(w) + ' أسابيع'); }
    if(d < 365){ var m = Math.round(d / 30); return m <= 1 ? 'من شهر' : ('من ' + arNum(m) + ' شهور'); }
    return 'من سنة تقريباً';
  }
  function arPlural(n, one, two, few, many){
    n = Number(n) || 0;
    if(n === 1) return one;
    if(n === 2) return two;
    if(n >= 3 && n <= 10) return arNum(n) + ' ' + few;
    return arNum(n) + ' ' + many;
  }
  function pfPaint(b, name, st, ex, lp, lmap){
    pfCss();
    var anim = animalOf(name);
    var exN = ex ? ex.length : null, lpN = lp ? lp.length : null;
    var maxLv = 0, last = 0, sum = 0, graded = 0;
    var days = {};
    var dayKey = function(t){ var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    (ex || []).forEach(function(e){
      if(Number(e.level) > maxLv) maxLv = Number(e.level);
      var t = Date.parse(e.created_at || '') || 0;
      if(t){ if(t > last) last = t; days[dayKey(t)] = 1; }
      if(!e.disqualified && typeof e.percentage === 'number'){ sum += e.percentage; graded++; }
    });
    (lp || []).forEach(function(p){
      var v = Number(lmap[p.lesson_id]) || 0; if(v > maxLv) maxLv = v;
      var t = Date.parse(p.updated_at || '') || 0;
      if(t){ if(t > last) last = t; days[dayKey(t)] = 1; }
    });
    var seen = st && st.last_seen_at ? (Date.parse(st.last_seen_at) || 0) : 0;
    if(seen){ if(seen > last) last = seen; days[dayKey(seen)] = 1; }
    var active = !!seen && (Date.now() - seen) < 7 * 86400000;
    var studying = last ? ((Date.now() - last) < 10 * 86400000 ? 'بيذاكر دلوقتي' : 'بقاله فترة مذاكرة') : 'لسه مبدأش';
    var lvlTxt = lvlName(maxLv) || 'لسه مبدأش';
    var exTxt = exN === null ? 'مش باين' : (exN ? arPlural(exN, 'امتحان واحد', 'امتحانين', 'امتحانات', 'امتحان') : 'مفيش امتحانات');
    var lpTxt = lpN === null ? 'مش باين' : (lpN ? arPlural(lpN, 'درس واحد', 'درسين', 'دروس', 'درس') : 'لسه مفتحش دروس');
    var opens = st ? (Number(st.total_opens) || 0) : 0;
    var openTxt = st ? (opens ? arPlural(opens, 'مرة واحدة', 'مرتين', 'مرات', 'مرة') : 'لسه مابدأش') : 'مش باين';
    /* نسبة النشاط: قد إيه كان بيذاكر في آخر ٤ أسابيع */
    var recent = 0;
    Object.keys(days).forEach(function(k){ /* placeholder */ });
    var DAY = 86400000, now = Date.now();
    var activeDays = 0;
    var seenDay = {};
    var addDay = function(t){ if(!t) return; if(now - t > 28 * DAY) return; seenDay[dayKey(t)] = 1; };
    (ex || []).forEach(function(e){ addDay(Date.parse(e.created_at || '') || 0); });
    (lp || []).forEach(function(p){ addDay(Date.parse(p.updated_at || '') || 0); });
    addDay(seen);
    activeDays = Object.keys(seenDay).length;
    var rate = Math.round(activeDays / 28 * 100);
    /* الرسمة: آخر ٦ أسابيع، الأقدم يمين والأحدث شمال */
    var weeks = [0, 0, 0, 0, 0, 0];
    var bump = function(t){
      if(!t) return;
      var ago = Math.floor((now - t) / DAY);
      if(ago < 0 || ago >= 42) return;
      var w = 5 - Math.floor(ago / 7);
      if(w < 0) w = 0;
      weeks[w] += 1;
    };
    (ex || []).forEach(function(e){ bump(Date.parse(e.created_at || '') || 0); });
    (lp || []).forEach(function(p){ bump(Date.parse(p.updated_at || '') || 0); });
    var hasAny = weeks.some(function(v){ return v > 0; });
    var wmax = Math.max.apply(null, weeks.concat([1]));
    var bars = weeks.map(function(v, i){
      var h = v ? Math.max(8, Math.round(v / wmax * 100)) : 0;
      return '<div class="pf-col' + (v ? '' : ' z') + '"><i style="height:' + h + '%"></i></div>';
    }).join('');
    var axis = ['٦', '٥', '٤', '٣', '٢', '١'].map(function(t){ return '<span>' + t + '</span>'; }).join('');
    var html = '<h3>بروفايل الطالب <button class="sq-x" id="vtX">✕</button></h3>'
      + '<div style="text-align:center;padding:4px 0 2px">'
      + '<div style="width:88px;height:88px;margin:0 auto 9px;border-radius:50%;display:flex;align-items:center;justify-content:center;'
      + 'font-size:2.5rem;background:linear-gradient(135deg,#EDE5FF,#FDE7EF)">' + anim + '</div>'
      + '<div style="font-size:1.05rem;font-weight:900">' + esc(name) + '</div>'
      + '<div style="font-size:.78rem;font-weight:800;color:#7d7388;margin-top:2px">'
      + (active ? 'نشيط الأسبوع ده ✨' : 'بعيد عننا شوية 🌙') + '</div>'
      + '</div>'
      + '<div class="pf-grid">'
      + fact('المستوى', lvlTxt)
      + fact('الامتحانات', exTxt)
      + fact('الدروس', lpTxt)
      + fact('فتح التطبيق', openTxt)
      + '</div>'
      + '<div class="pf-wide"><div class="pf-hrow"><span>نسبة النشاط (٤ أسابيع)</span><b>' + arNum(Math.round(rate)) + '٪</b></div>'
      + '<div class="pf-bar"><i style="width:' + (rate ? Math.max(3, rate) : 0) + '%"></i></div></div>'
      + '<div class="pf-grid">'
      + fact('متوسط الدرجات', graded ? (arNum(Math.round(sum / graded)) + '٪') : 'مفيش امتحانات')
      + fact('آخر نشاط', pfAgo(last))
      + '</div>'
      + '<div class="pf-wide"><div class="pf-hrow"><span>نشاطه آخر ٦ أسابيع</span><b>' + esc(studying) + '</b></div>'
      + (hasAny ? ('<div class="pf-chart">' + bars + '</div><div class="pf-axis">' + axis + '</div>')
                  : '<div class="pf-none">مفيش نشاط في آخر ٦ أسابيع</div>')
      + '</div>';
    if(pfKing() && st && st.created_at){
      var dd = Math.max(1, Math.round((Date.now() - Date.parse(st.created_at)) / DAY));
      var since = dd < 30 ? ('معانا من حوالي ' + arNum(dd) + ' يوم') : ('معانا من حوالي ' + arNum(Math.round(dd / 30)) + ' شهر');
      html += '<div class="pf-tenure">📅 ' + esc(since) + '</div>';
    }
    html += '<div class="pf-foot">مفيش أي بيانات شخصية هنا 👌</div>';
    b.innerHTML = html;
    var x = b.querySelector('#vtX'); if(x) x.onclick = closeModal;
  }
  function profileSheet(row){
    try{ if(window.__accProfile){ window.__accProfile(row); return; } }catch(e){}
    var b = modal(); if(!b) return;
    pfCss();
    var name = String(row.full_name || '').trim();
    b.innerHTML = '<h3>بروفايل الطالب <button class="sq-x" id="vtX">✕</button></h3>'
      + '<div style="text-align:center;font-weight:900;color:#7d7388;padding:10px 0">بلاش تزعل مني… بجيب بياناته 🙈</div>';
    var x0 = b.querySelector('#vtX'); if(x0) x0.onclick = closeModal;
    var cl = sb(); if(!cl) return;
    cl.from('students').select('id,student_code,status,device_id,created_at,full_name,total_opens,total_words_heard,total_sentences_heard,total_seconds_active,last_seen_at,exam_allowed_1,exam_allowed_2,exam_allowed_3').eq('full_name', name).limit(1).then(function(r){
      var st = (r && r.data && r.data[0]) || null;
      if(!st){ pfPaint(b, name, null, null, null, {}); return; }
      var code = String(st.student_code || '');
      Promise.all([
        cl.from('exam_results').select('level,percentage,created_at,disqualified').eq('student_code', code),
        cl.from('lesson_progress').select('lesson_id,updated_at,passed').eq('student_code', code),
        lessonLevelMap(cl)
      ]).then(function(res){
        pfPaint(b, name, st, (res[0] && res[0].data) || [], (res[1] && res[1].data) || [], res[2] || {});
      }, function(){
        pfPaint(b, name, st, null, null, {});
      });
    }).catch(function(){ closeModal(); });
  }
  document.addEventListener('click', function(e){
    var el = e.target && e.target.closest ? e.target.closest('.honor-card .hp, .honor-card .honor-row') : null;
    if(!el) return;
    var nm = el.getAttribute('data-name');
    if(!nm) return;
    e.preventDefault(); e.stopPropagation();
    profileSheet({ full_name: nm });
  }, true);

  window.__vtMine = openMine;
  window.__vtAll = openAll;
  window.__vtProfile = profileSheet;
})();
