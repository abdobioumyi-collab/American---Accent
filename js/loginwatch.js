
/* ===== سجل دخول الطلبة: جرس + إشعار على الموبايل + قبول/رفض + قائمة حظر =====
   - الطالب بيدخل عادي جدًا، مفيش أي حجب غير للحظور.
   - كل محاولة دخول (اسم + رقم) بتتسجل وبتوصل للمستر إشعار على طول.
   - قبول = الطالب يفضل يدخل عادي. رفض = الاسم والرقم يدخلوا قائمة الحظر (ومش بيدخل).
   - المحظور لو حاول تاني: المحاولة بتظهر في القائمة وعليها علامة "كان محظور" — مفيش حاجة بتضيع.
   - قائمة الحظر في نفس الجرس، والمستر بيفك الحظر وقت ما يحب.
   - المستر مستثنى: محاولاته مش بتتسجل ولا بتبعتله إشعار.
   - الإشعارات لو مش مسموحة: الجرس والقائمة شغالين عادي، ومفيش حاجة بتوقف التطبيق.
   - كل حاجة على الجداول الموجودة (pending_students + students). مفيش جداول جديدة.
   - TODO(telegram): شوف window.__accLoginHook تحت. مفيش توكن متخزن في الملف. */
(function(){
  'use strict';

  var CFG = { DEDUPE_MS: 15000, REUSE_ENTRY_MS: 10 * 60000, BAN_CACHE_MS: 60000 };
  var T = 'pending_students';
  var ENTRY = 'entry', ENTRY_BLOCKED = 'entry_blocked';
  var ENTRY_TYPES = [ENTRY, ENTRY_BLOCKED];
  var LEGACY = ['new', 'device_change'];
  var BROADCAST_CH = 'academy-login-watch';

  var seen = {};
  var bellEl = null, badgeEl = null, panelEl = null;
  var chAttempts = null, chInsert = null;
  var booted = false, lastBadgeAt = 0, pendingDeep = null;
  var banCache = { at: 0, rows: [] };

  /* ---------- أدوات ---------- */
  function sb(){
    try{ if(typeof _supabase !== 'undefined' && _supabase) return _supabase; }catch(e){}
    try{ return window._supabase || null; }catch(e){ return null; }
  }
  function isAdmin(){ try{ return !!adminVerifiedNow(); }catch(e){ return false; } }
  function isKingPhone(code){ try{ return !!isKingCode(code); }catch(e){ return false; } }
  function getDev(){ try{ return getDeviceId(); }catch(e){ return 'na'; } }
  function esc(v){ try{ return escapeHtml(v); }catch(e){ return String(v == null ? '' : v); } }
  function toast(m){ try{ showToast(m); }catch(e){} }
  function gateErr(m){ try{ showGateError(m); }catch(e){} }
  function gateLoading(v){ try{ setGateLoading(v); }catch(e){} }
  function digits(v){ try{ return normalizeDigits(v); }catch(e){ return String(v || '').replace(/\D/g, ''); } }
  function normName(n){ try{ return normArName(n); }catch(e){ return String(n || '').trim().toLowerCase(); } }
  function fresh(k, ms){ var n = Date.now(); if(seen[k] && n - seen[k] < (ms || CFG.DEDUPE_MS)) return false; seen[k] = n; return true; }
  function nowISO(){ return new Date().toISOString(); }
  function relTime(iso){
    try{
      var d = (Date.now() - new Date(iso).getTime()) / 1000;
      if(d < 60) return 'دلوقتي';
      if(d < 3600) return Math.floor(d / 60) + ' دقيقة';
      if(d < 86400) return Math.floor(d / 3600) + ' ساعة';
      return Math.floor(d / 86400) + ' يوم';
    }catch(e){ return ''; }
  }

  /* ---------- قراءة ---------- */
  async function listEntries(){
    var s = sb(); if(!s) return [];
    var r = await s.from(T).select('id,student_code,full_name,created_at,request_type').in('request_type', ENTRY_TYPES).order('created_at', { ascending: false }).limit(120);
    if(r && r.error) throw r.error;
    return (r && r.data) || [];
  }
  async function listBanned(){
    if(Date.now() - banCache.at < CFG.BAN_CACHE_MS && banCache.rows.length) return banCache.rows;
    var s = sb(); if(!s) return [];
    var r = await s.from('students').select('student_code,full_name,status').eq('status', 'banned').order('full_name', { ascending: true }).limit(200);
    if(r && r.error) throw r.error;
    banCache = { at: Date.now(), rows: (r && r.data) || [] };
    return banCache.rows;
  }
  async function findBan(name, code){
    var rows = [];
    try{ rows = await listBanned(); }catch(e){ return null; }
    for(var i = 0; i < rows.length; i++){
      if(String(rows[i].student_code || '') === String(code)) return rows[i];
      if(name && normName(rows[i].full_name) === normName(name)) return rows[i];
    }
    return null;
  }

  /* ---------- قرار الإشعار: طالب جديد، أو دخول من جهاز تاني. مش كل فتحة ---------- */
  async function shouldNotifyTeacher(code){
    var s = sb(); if(!s) return true;
    var key = ''; try{ key = accPhoneKey(code); }catch(e){ key = String(code || ''); }
    var rows = [];
    try{
      var r = await s.from('students').select('student_code,created_at,device_id').limit(5000);
      if(r && r.error) throw r.error;
      rows = (r && r.data) || [];
    }catch(e){ return true; }
    var row = null;
    for(var i = 0; i < rows.length; i++){
      var k2 = ''; try{ k2 = accPhoneKey(rows[i].student_code); }catch(e){ k2 = String(rows[i].student_code || ''); }
      if(k2 && k2 === key){ row = rows[i]; break; }
    }
    if(!row) return true;                                       // طالب جديد خالص
    if(Date.now() - new Date(row.created_at).getTime() < 10 * 60000) return true;   // لسه بيسجل دلوقتي
    var dev = getDev();
    var changed = !!row.device_id && String(row.device_id).indexOf('kicked-') !== 0 && row.device_id !== dev;
    if(!changed) return false;                                  // نفس الطالب على نفس الجهاز: مفيش إشعار
    try{                                                        // جهاز تاني: إشعار واحد كل ٢٤ ساعة بالكتير
      var pr = await s.from(T).select('created_at').eq('student_code', row.student_code).limit(1);
      var p0 = (pr && pr.data && pr.data[0]) || null;
      if(p0 && (Date.now() - new Date(p0.created_at).getTime()) < 24 * 3600000) return false;
    }catch(e){}
    return true;
  }

  /* ---------- تسجيل المحاولة (صف واحد لكل رقم) ---------- */
  async function logEntry(name, code, flagged){
    var s = sb(); if(!s) return null;
    var type = flagged ? ENTRY_BLOCKED : ENTRY;
    try{
      var r = await s.from(T).select('id,request_type,created_at').eq('student_code', code).limit(1);
      if(r && r.error) throw r.error;
      var row = (r && r.data && r.data[0]) || null;
      if(row && LEGACY.indexOf(row.request_type) !== -1) return null; // طلب قديم — منلمسوش
      if(row){
        var patch = { full_name: name, request_type: type };
        if(Date.now() - new Date(row.created_at).getTime() >= CFG.REUSE_ENTRY_MS) patch.created_at = nowISO();
        var u = await s.from(T).update(patch).eq('id', row.id);
        if(u && u.error) throw u.error;
        return row.id;
      }
      var ins = await s.from(T).insert({ full_name: name, student_code: code, request_type: type }).select('id').maybeSingle();
      if(ins && ins.error) throw ins.error;
      return (ins && ins.data && ins.data.id) || null;
    }catch(e){ console.warn('[login-watch] log:', e && e.message); return null; }
  }

  /* ---------- إشعار الموبايل ---------- */
  function canNotify(){ try{ return ('Notification' in window) && Notification.permission === 'granted'; }catch(e){ return false; } }
  async function pushNotify(title, body, reqId){
    if(!canNotify()) return false;
    var data = { url: '?req=' + encodeURIComponent(reqId || ''), go: { req: reqId || '' }, tag: 'login-req-' + (reqId || Date.now()) };
    try{
      var reg = await navigator.serviceWorker.ready;
      if(reg && reg.showNotification){
        await reg.showNotification(title, { body: body, dir: 'rtl', lang: 'ar', tag: data.tag, renotify: true, data: data });
        return true;
      }
    }catch(e){}
    try{
      var n = new Notification(title, { body: body, dir: 'rtl', lang: 'ar', tag: data.tag, data: data });
      n.onclick = function(){ try{ window.focus(); }catch(e){} openRequest(reqId); };
      return true;
    }catch(e){ return false; }
  }

  /* ---------- بث المحاولة من جهاز الطالب ---------- */
  function broadcastAttempt(p){
    var s = sb(); if(!s || !s.channel) return;
    try{
      var ch = s.channel(BROADCAST_CH, { config: { broadcast: { self: false } } });
      var sent = false;
      ch.subscribe(function(st){
        if(st === 'SUBSCRIBED' && !sent){
          sent = true;
          try{ ch.send({ type: 'broadcast', event: 'attempt', payload: p }); }catch(e){}
          setTimeout(function(){ try{ s.removeChannel(ch); }catch(e){} }, 2500);
        }
      });
    }catch(e){}
  }

  /* ---------- تليجرام عبر Supabase Edge Function (مفيش أي توكن في الصفحة) ----------
     الصفحة بتنادي الدالة login-notify، والتوكن متخزن سيكرت جوه Supabase.
     لو الدالة مش منشورة، النداء بيفشل بهدوء ومفيش أي تأثير على التطبيق. */
  function callNotifyFn(p){
    try{
      var s = sb(); if(!s || !s.functions || !s.functions.invoke) return;
      var res = s.functions.invoke('login-notify', { body: p });
      if(res && res.catch) res.catch(function(){});
    }catch(e){}
  }

  /* ---------- هوك التليجرام (اختياري) ----------
     window.__accLoginHook = async function(p){ ... }   // p = {name, code, at, flagged}
     مفيش أي توكن متخزن في الملف. */
  function fireHook(p){
    try{
      if(typeof window.__accLoginHook === 'function'){
        Promise.resolve(window.__accLoginHook(p)).catch(function(e){ console.warn('[login-watch] hook', e); });
      }
    }catch(e){}
  }

  /* ---------- واجهة ---------- */
  function injectCss(){
    if(document.getElementById('loginBellCss')) return;
    var css = ''
      + '#sqBtn .lw-badge{position:absolute;top:-6px;left:-6px;min-width:20px;height:20px;border-radius:10px;background:#e74c3c;color:#fff;font-size:.68rem;font-weight:900;display:none;align-items:center;justify-content:center;padding:0 5px;line-height:1;box-shadow:0 2px 6px rgba(0,0,0,.28);z-index:2}'
      + '#sqBtn .lw-badge.show{display:flex}'
      + '#sqBtn .lw-badge.pop{animation:lwPop .55s ease}'
      + '@keyframes lwPop{0%{transform:scale(1)}35%{transform:scale(1.25)}100%{transform:scale(1)}}'
      + '#loginBellPanel{position:static;width:auto;max-width:none;max-height:none;overflow:visible;background:transparent;border-radius:0;box-shadow:none;padding:0 0 8px;display:none;direction:rtl;font-family:inherit;border-bottom:1px solid rgba(0,0,0,.09);margin-bottom:6px}'
      + '#loginBellPanel.show{display:block}'
      + '#loginBellPanel .lbp-t{font-weight:900;font-size:.9rem;margin-bottom:8px;color:#1f2937;display:flex;justify-content:space-between;align-items:center}'
      + '#loginBellPanel .lbp-x{border:none;background:transparent;font-size:1rem;cursor:pointer;color:#9ca3af}'
      + '#loginBellPanel .lbp-n{font-size:.74rem;color:#6b7280;line-height:1.7;margin-bottom:8px}'
      + '#loginBellPanel .lbp-s{font-size:.74rem;font-weight:900;color:#374151;margin:12px 0 6px;border-top:1px solid #eef2f7;padding-top:10px}'
      + '#loginBellPanel .lbp-btn{width:100%;font-family:inherit;font-weight:900;font-size:.8rem;padding:10px;border-radius:12px;border:none;cursor:pointer;margin-bottom:6px;background:#0ea5e9;color:#fff}'
      + '#loginBellPanel .lwr{border:1px solid #eef2f7;border-radius:14px;padding:9px 10px;margin-bottom:8px;background:#fbfdff}'
      + '#loginBellPanel .lwr.flag{background:#fff7ed;border-color:#fed7aa}'
      + '#loginBellPanel .lwr.hi{box-shadow:0 0 0 3px #f59e0b}'
      + '#loginBellPanel .lwr-h{display:flex;justify-content:space-between;gap:6px;font-size:.82rem;color:#111827}'
      + '#loginBellPanel .lwr-h b{font-weight:900}'
      + '#loginBellPanel .lwr-h span{color:#6b7280;font-weight:800;font-size:.76rem;direction:ltr}'
      + '#loginBellPanel .lwr-m{font-size:.7rem;color:#6b7280;margin:3px 0 7px}'
      + '#loginBellPanel .lwr-a{display:flex;gap:6px}'
      + '#loginBellPanel .lwr-a button{flex:1;font-family:inherit;font-weight:900;font-size:.76rem;padding:8px;border-radius:10px;border:none;cursor:pointer}'
      + '#loginBellPanel .lwr-a .ok{background:#16a34a;color:#fff}'
      + '#loginBellPanel .lwr-a .no{background:#fee2e2;color:#b91c1c}'
      + '#loginBellPanel .lwr-a .un{background:#e0f2fe;color:#075985}';
    var st = document.createElement('style');
    st.id = 'loginBellCss';
    st.appendChild(document.createTextNode(css));
    document.head.appendChild(st);
  }

  /* الجرس اتشال من فوق الشمال خالص: الرقم بقى على زرار المنيو (☰)،
     وأول ما المنيو تفتح بيلاقي قدامه الطلبة اللي مستنيين بقبول أو رفض. */
  function ensureBell(){
    if(!isAdmin()) return;
    injectCss();
    if(!badgeEl){
      var btn = document.getElementById('sqBtn');
      if(btn){
        badgeEl = document.createElement('span');
        badgeEl.className = 'lw-badge';
        badgeEl.id = 'lwBadge';
        badgeEl.setAttribute('aria-label', 'طلبة مستنيين');
        btn.appendChild(badgeEl);
      }
    }
    if(!panelEl){
      panelEl = document.createElement('div');
      panelEl.id = 'loginBellPanel';
    }
    wrapMenu();
  }
  function menuOpen(){
    var m = document.getElementById('sqPanel');
    return !!(m && m.classList.contains('show'));
  }
  function wrapMenu(){
    if(window.__lwMenuWrapped) return;
    var orig = window.sqToggle;
    if(typeof orig !== 'function') return;
    window.__lwMenuWrapped = true;
    window.sqToggle = function(){
      var r = orig.apply(this, arguments);
      try{ mountInMenu(); }catch(e){}
      return r;
    };
  }
  function mountInMenu(){
    if(!isAdmin() || !panelEl) return;
    var menu = document.getElementById('sqPanel');
    if(!menu || !menu.classList.contains('show')) return;
    if(panelEl.parentNode !== menu) menu.insertBefore(panelEl, menu.firstChild);
    panelEl.classList.add('show');
    refreshPanel();
  }
  function openMenu(){
    if(!menuOpen()){ try{ window.sqToggle(); }catch(e){} }
    mountInMenu();
  }

  async function refreshBadge(){
    if(!isAdmin() || !badgeEl) return;
    lastBadgeAt = Date.now();
    try{
      var rows = await listEntries();
      var n = rows.length;
      badgeEl.textContent = n > 99 ? '99+' : String(n);
      if(n > 0) badgeEl.classList.add('show'); else badgeEl.classList.remove('show');
    }catch(e){}
  }

  async function refreshPanel(){
    if(!panelEl) return;
    var entries = [], banned = [];
    try{ entries = await listEntries(); }catch(e){ entries = []; }
    try{ banned = await listBanned(); }catch(e){ banned = []; }
    var perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    var html = '<div class="lbp-t"><span>🔔 سجل الدخول</span><button class="lbp-x" onclick="__lwAct(\'close\',this)">✕</button></div>';
    if(perm === 'default'){
      html += '<div class="lbp-n">فعّل الإشعارات عشان يوصلك تنبيه على الموبايل أول ما طالب يدخل.</div>'
        + '<button class="lbp-btn" onclick="__lwAct(\'perm\',this)">تفعيل الإشعارات على الجهاز ده</button>';
    } else if(perm === 'denied'){
      html += '<div class="lbp-n">الإشعارات مرفوضة من إعدادات المتصفح. الجرس والقائمة شغالين عادي.</div>';
    } else if(perm === 'unsupported'){
      html += '<div class="lbp-n">المتصفح ده مش بيدعم الإشعارات. الجرس والقائمة شغالين عادي.</div>';
    }
    if(!entries.length){
      html += '<div class="lbp-n" style="text-align:center;padding:14px 0">مفيش دخول جديد لسه ✅</div>';
    }
    entries.forEach(function(r){
      var flagged = r.request_type === ENTRY_BLOCKED;
      html += '<div class="lwr' + (flagged ? ' flag' : '') + '" data-req="' + esc(r.id) + '">'
        + '<div class="lwr-h"><b>' + esc(r.full_name || '(بدون اسم)') + '</b><span>' + esc(r.student_code) + '</span></div>'
        + '<div class="lwr-m">' + (flagged ? '🚫 كان محظور وبيحاول يدخل تاني' : 'دخل المنصة') + ' · ' + relTime(r.created_at) + '</div>'
        + '<div class="lwr-a"><button class="ok" data-code="' + esc(r.student_code) + '" data-name="' + esc(r.full_name) + '" data-flag="' + (flagged ? '1' : '') + '" onclick="__lwAct(\'ok\',this)">' + (flagged ? 'قبول وفك الحظر' : 'قبول') + '</button>'
        + '<button class="no" data-code="' + esc(r.student_code) + '" data-name="' + esc(r.full_name) + '" onclick="__lwAct(\'no\',this)">رفض وحظر</button></div></div>';
    });
    html += '<div class="lbp-s">🚫 قائمة الحظر (' + banned.length + ')</div>';
    if(!banned.length){
      html += '<div class="lbp-n" style="margin:0">مفيش حد محظور.</div>';
    }
    banned.forEach(function(b){
      html += '<div class="lwr"><div class="lwr-h"><b>' + esc(b.full_name || '(بدون اسم)') + '</b><span>' + esc(b.student_code) + '</span></div>'
        + '<div class="lwr-a"><button class="un" data-code="' + esc(b.student_code) + '" data-name="' + esc(b.full_name) + '" onclick="__lwAct(\'un\',this)">فك الحظر</button></div></div>';
    });
    panelEl.innerHTML = html;
    refreshBadge();
  }

  async function togglePanel(){
    if(!panelEl) return;
    if(menuOpen()){ try{ window.sqToggle(); }catch(e){} return; }
    openMenu();
    await refreshPanel();
  }

  window.__lwAct = function(act, el){
    try{
      if(act === 'close'){ try{ if(menuOpen()) window.sqToggle(); }catch(e){} return; }
      if(act === 'perm'){ try{ Notification.requestPermission().then(function(){ refreshPanel(); }, function(){ refreshPanel(); }); }catch(e){} return; }
      var code = el ? String(el.getAttribute('data-code') || '') : '';
      var name = el ? String(el.getAttribute('data-name') || '') : '';
      var flagged = el ? el.getAttribute('data-flag') === '1' : false;
      if(!code) return;
      if(act === 'ok') acceptEntry(code, flagged);
      else if(act === 'no') rejectEntry(code, name);
      else if(act === 'un') unblock(code);
    }catch(e){ console.error(e); }
  };

  /* ---------- قرارات المستر (بالرقم — مفيش اعتماد على صف معيّن) ---------- */
  async function acceptEntry(code, flagged){
    var s = sb(); if(!s) return;
    try{
      if(flagged) await setBan(code, false);
      var r = await s.from(T).delete().eq('student_code', code).in('request_type', ENTRY_TYPES);
      if(r && r.error) throw r.error;
      toast(flagged ? '✅ اتفك الحظر والطالب يقدر يدخل' : '✅ تم قبول الطالب — سايبه يدخل عادي');
    }catch(e){ console.error(e); toast('⚠️ حصل خطأ، جرب تاني'); }
    await refreshPanel();
  }

  async function rejectEntry(code, name){
    var s = sb(); if(!s) return;
    try{
      await setBan(code, true);
      var r = await s.from(T).delete().eq('student_code', code).in('request_type', ENTRY_TYPES);
      if(r && r.error) throw r.error;
      toast('🚫 اتحظر ' + (name || '') + ' — ' + code + '، وتقدر تفك الحظر من قائمة الحظر');
    }catch(e){ console.error(e); toast('⚠️ حصل خطأ في الحظر، جرب تاني'); }
    await refreshPanel();
    try{ if(typeof loadPendingStudentsList === 'function') loadPendingStudentsList(); }catch(e){}
  }

  async function setBan(code, on){
    var s = sb(); if(!s) return;
    var r = await s.from('students').update({ status: on ? 'banned' : 'active' }).eq('student_code', code);
    if(r && r.error) throw r.error;
    banCache = { at: 0, rows: [] };
  }

  async function unblock(code){
    var s = sb(); if(!s) return;
    try{
      await setBan(code, false);
      var d = await s.from(T).delete().eq('student_code', code).in('request_type', ENTRY_TYPES);
      if(d && d.error) throw d.error;
      toast('✅ اتفك الحظر عن ' + code + ' — يقدر يدخل تاني');
    }catch(e){ console.error(e); toast('⚠️ حصل خطأ، جرب تاني'); }
    await refreshPanel();
  }

  /* ---------- فتح طلب معيّن من الإشعار ---------- */
  async function openRequest(id){
    try{
      if(!isAdmin()){ await openAdminModal(); }
      if(!isAdmin()) return;
      ensureBell();
      openMenu();
      await refreshPanel();
      if(!id || !panelEl) return;
      var el = panelEl.querySelector('.lwr[data-req="' + String(id).replace(/"/g, '') + '"]');
      if(el){
        el.classList.add('hi');
        try{ el.scrollIntoView({ block: 'center' }); }catch(e){}
        setTimeout(function(){ try{ el.classList.remove('hi'); }catch(e){} }, 3000);
      } else {
        toast('المحاولة دي اتقررت خلاص أو اتشالت من القائمة');
      }
    }catch(e){ console.error(e); }
  }
  window.openLoginRequest = openRequest;

  /* ---------- استقبال المحاولات ---------- */
  function handleAttempt(p){
    if(!p) return;
    if(isKingPhone(p.code)) return;
    if(!fresh(String(p.code || p.name || ''))) return;
    pushNotify('🔔 ' + (p.name || 'طالب'), (p.flagged ? '🚫 محظور سابقًا وبيحاول يدخل — ' : 'دخل المنصة — ') + String(p.code || ''), p.reqId || '');
    if(badgeEl){
      badgeEl.classList.add('pop');
      setTimeout(function(){ try{ badgeEl.classList.remove('pop'); }catch(e){} }, 700);
    }
    refreshBadge();
    if(menuOpen()) refreshPanel();
  }

  function watchRealtime(){
    var s = sb(); if(!s || !isAdmin()) return;
    if(!chAttempts){
      try{
        chAttempts = s.channel(BROADCAST_CH, { config: { broadcast: { self: false } } });
        chAttempts.on('broadcast', { event: 'attempt' }, function(m){ handleAttempt(m && m.payload); });
        chAttempts.subscribe();
      }catch(e){ chAttempts = null; }
    }
    if(!chInsert){
      try{
        chInsert = s.channel('login-req-insert')
          .on('postgres_changes', { event: '*', schema: 'public', table: T }, function(pl){
            var row = (pl && pl.new) || {};
            if(ENTRY_TYPES.indexOf(row.request_type) === -1) return;
            handleAttempt({ name: row.full_name, code: row.student_code, reqId: row.id, flagged: row.request_type === ENTRY_BLOCKED });
          })
          .subscribe();
      }catch(e){ chInsert = null; }
    }
  }

  /* ---------- تشغيل ---------- */
  function boot(){
    if(!isAdmin()) return;
    ensureBell();
    if(!booted){ booted = true; watchRealtime(); refreshBadge(); }
    if(Date.now() - lastBadgeAt > 20000) refreshBadge();
  }

  /* قائمة الانتظار الأصلية تفضل للطلبات القديمة (new / device_change) بس */
  if(typeof window.renderPendingStudentsList === 'function'){
    var origRender = window.renderPendingStudentsList;
    window.renderPendingStudentsList = function(){
      try{
        if(Object.prototype.toString.call(pendingStudentsCache) === '[object Array]'){
          pendingStudentsCache = pendingStudentsCache.filter(function(x){ return ENTRY_TYPES.indexOf(x.request_type) === -1; });
        }
      }catch(e){}
      return origRender.apply(this, arguments);
    };
  }

  try{
    if('serviceWorker' in navigator){
      navigator.serviceWorker.addEventListener('message', function(ev){
        var d = ev.data || {};
        if(d.type === 'mz-go' && d.go && d.go.req) openRequest(d.go.req);
      });
    }
  }catch(e){}

  try{
    var q = new URLSearchParams(location.search);
    var deep = q.get('req');
    if(!deep && q.get('go')){ try{ var g = JSON.parse(q.get('go')); if(g && g.req) deep = g.req; }catch(e){} }
    if(deep) pendingDeep = deep;
  }catch(e){}

  setInterval(function(){ try{ boot(); }catch(e){} }, 3000);
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 1200); });
  else setTimeout(boot, 1200);
  setTimeout(function(){ if(pendingDeep && isAdmin()){ openRequest(pendingDeep); pendingDeep = null; } }, 2600);

  /* ---------- اعتراض بوابة الدخول: تسجيل + فحص الحظر ---------- */
  function installGateHook(){
    if(typeof window.submitGateCode !== 'function'){ return setTimeout(installGateHook, 800); }
    if(window.submitGateCode.__lwWrapped) return;
    var orig = window.submitGateCode;
    var wrapped = async function(){
      var nm = '', cd = '';
      try{
        var nEl = document.getElementById('gateNameInput'), cEl = document.getElementById('gateCodeInput');
        nm = nEl ? String(nEl.value || '').trim().replace(/\s+/g, ' ') : '';
        cd = cEl ? digits(cEl.value) : '';
      }catch(e){}
      var shapeOk = nm.split(/\s+/).filter(Boolean).length >= 3 && cd.length >= 10 && cd.length <= 13;
      if(!shapeOk || isAdmin()) return orig.apply(this, arguments);

      var ban = null;
      try{ ban = await findBan(nm, cd); }catch(e){ ban = null; }

      // المحظور بيتبعت على طول. الطالب العادي: إشعار مرة واحدة بس،
      // ومش بيوصل للمستر تاني لو نفس الطالب داخل على نفس الجهاز.
      var notifyIt = true;
      if(!ban){ try{ notifyIt = await shouldNotifyTeacher(cd); }catch(e){ notifyIt = true; } }
      try{
        var id = notifyIt ? await logEntry(nm, cd, !!ban) : null;
        broadcastAttempt({ name: nm, code: cd, at: Date.now(), reqId: id || '', flagged: !!ban });
        if(notifyIt) callNotifyFn({ name: nm, code: cd, flagged: !!ban, at: new Date().toISOString() });
        fireHook({ name: nm, code: cd, at: Date.now(), flagged: !!ban });
      }catch(e){}

      if(ban){
        gateLoading(false);
        gateErr('🚫 دخولك موقوف لحد ما المستر يوافق. كلم المستر عبد الرحمن.');
        return;
      }
      return orig.apply(this, arguments);
    };
    wrapped.__lwWrapped = true;
    window.submitGateCode = wrapped;
  }
  installGateHook();
})();
