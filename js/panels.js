
(function(){
  'use strict';
  function sb(){ try{ return (typeof _supabase !== 'undefined') ? _supabase : null; }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function isAdmin(){ try{ return (typeof adminVerifiedNow === 'function') && adminVerifiedNow(); }catch(e){ return false; } }
  function myCode(){
    var c = '';
    try{ c = String(typeof studentCode !== 'undefined' && studentCode ? studentCode : '').replace(/\D/g,''); }catch(e){ c = ''; }
    if(c && c.length >= 10) return c;
    /* جلسة المالك: هويته معروفة من كلمة سر الإدارة */
    try{
      if(typeof adminVerifiedNow === 'function' && adminVerifiedNow()){
        var o = '';
        try{ o = localStorage.getItem('bayomyiVerifiedCode') || ''; }catch(e){}
        if(!o){ try{ o = (typeof KING_PHONES !== 'undefined' && KING_PHONES[0]) || ''; }catch(e){} }
        o = String(o).replace(/\D/g,'');
        if(o.length >= 10) return o;
      }
    }catch(e){}
    return '';
  }
  function myName(){ try{ return String(typeof studentName !== 'undefined' && studentName ? studentName : ''); }catch(e){ return ''; } }
  function arNum(n){ var d='٠١٢٣٤٥٦٧٨٩'; return String(n).replace(/\d/g,function(x){ return d[+x]; }); }
  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function hhmm(t){ try{ var d=new Date(t); return arNum(pad2(d.getHours()) + ':' + pad2(d.getMinutes())); }catch(e){ return ''; } }
  function dayLabel(t){
    try{
      var d=new Date(t), now=new Date();
      var a=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
      var b=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();
      var diff=Math.round((a-b)/86400000);
      if(diff===0) return 'النهاردة ' + hhmm(t);
      if(diff===1) return 'امبارح ' + hhmm(t);
      return arNum(pad2(d.getDate()) + '/' + pad2(d.getMonth()+1)) + ' ' + hhmm(t);
    }catch(e){ return ''; }
  }

  function ic(name, size, color){
    var c = color || 'currentColor';
    var w = size || 20;
    var body = {
      clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4v4.9l3.1 1.9"/>',
      ban:   '<circle cx="12" cy="12" r="8.6"/><path d="M5.9 5.9l12.2 12.2"/>',
      mic:   '<rect x="9.2" y="2.8" width="5.6" height="10.6" rx="2.8"/><path d="M5.4 11.2a6.6 6.6 0 0 0 13.2 0M12 17.8v3.4"/>',
      check: '<path d="M4.2 12.6l4.9 4.9L19.8 6.8"/>',
      user:  '<circle cx="12" cy="8.4" r="3.6"/><path d="M4.6 20c0-3.7 3.3-5.6 7.4-5.6s7.4 1.9 7.4 5.6"/>',
      play:  '<path d="M8 5.6l10 6.4-10 6.4z" fill="'+c+'" stroke="none"/>',
      pause: '<rect x="7.4" y="5.6" width="3.4" height="12.8" rx="1" fill="'+c+'" stroke="none"/><rect x="13.2" y="5.6" width="3.4" height="12.8" rx="1" fill="'+c+'" stroke="none"/>'
    }[name] || '';
    return '<svg viewBox="0 0 24 24" width="'+w+'" height="'+w+'" fill="none" stroke="'+c+'" stroke-width="2" '
      + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block">' + body + '</svg>';
  }

  var CSS = ''
    + '#accSide{position:fixed;top:66px;right:326px;z-index:152;width:352px;max-width:calc(100vw - 24px);'
    + 'max-height:calc(100vh - 92px);display:none;flex-direction:column;border-radius:22px;overflow:hidden;'
    + 'background:var(--card-bg);color:var(--text-dark);border:1px solid color-mix(in srgb,var(--text-light) 22%,transparent);'
    + 'box-shadow:0 18px 44px rgba(0,0,0,.30)}'
    + '#accSide.show{display:flex;animation:apIn .2s ease}'
    + '@keyframes apIn{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}'
    + '#accScrim{position:fixed;inset:0;z-index:151;background:rgba(20,10,18,.42);display:none;backdrop-filter:blur(1.5px)}'
    + '#accScrim.show{display:block}'
    + '@media (min-width:761px){#accScrim.show{display:none}}'
    + '@media (max-width:760px){#accSide{left:10px;right:10px;width:auto;top:10px;max-height:calc(100vh - 20px);z-index:153}}'
    + '.ap-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:6px;vertical-align:1px}'
    + '.ap-h{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid color-mix(in srgb,var(--text-light) 18%,transparent)}'
    + '.ap-t{flex:1;font-weight:900;font-size:.98rem}'
    + '.ap-x{width:32px;height:32px;border-radius:50%;border:none;cursor:pointer;font-size:1rem;font-weight:900;'
    + 'background:color-mix(in srgb,var(--text-light) 16%,transparent);color:inherit}'
    + '.ap-b{padding:12px 14px 16px;overflow:auto}'
    + '.ap-sum{width:100%;display:flex;align-items:center;gap:10px;padding:13px 14px;border-radius:16px;border:none;cursor:pointer;'
    + 'font-family:inherit;font-weight:900;font-size:.95rem;color:#fff;background:linear-gradient(135deg,var(--primary,#1E6B49),color-mix(in srgb,var(--primary,#1E6B49) 70%,#000));'
    + 'box-shadow:0 8px 20px rgba(0,0,0,.16)}'
    + '.ap-sum .ap-c{display:flex;gap:6px;margin-inline-start:auto;font-size:.82rem;font-weight:800;opacity:.95}'
    + '.ap-sum .ap-c b{font-size:.95rem}'
    + '.ap-grp{margin:14px 0 6px;font-size:.78rem;font-weight:900;color:#8C7B8A;letter-spacing:.2px}'
    + '.ap-row{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:14px;margin-bottom:6px;'
    + 'background:color-mix(in srgb,var(--text-light) 7%,transparent);border:1px solid color-mix(in srgb,var(--text-light) 14%,transparent)}'
    + '.ap-row.tap{cursor:pointer}'
    + '.ap-row.tap:active{transform:scale(.995)}'
    + '.ap-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:.82rem;'
    + 'background:color-mix(in srgb,var(--primary,#1E6B49) 16%,transparent);color:var(--primary,#1E6B49);flex:none}'
    + '.ap-main{flex:1;min-width:0}'
    + '.ap-name{font-weight:900;font-size:.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ap-meta{font-size:.72rem;font-weight:700;color:#8C7B8A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ap-chip{font-size:.7rem;font-weight:900;padding:3px 8px;border-radius:999px;flex:none;'
    + 'background:color-mix(in srgb,var(--primary,#1E6B49) 14%,transparent);color:var(--primary,#1E6B49)}'
    + '.ap-chip.bad{background:color-mix(in srgb,#c0392b 14%,transparent);color:#c0392b}'
    + '.ap-empty{text-align:center;font-size:.84rem;font-weight:800;color:#8C7B8A;padding:22px 6px;line-height:1.9}'
    + '.ap-btn{border:none;cursor:pointer;font-family:inherit;font-weight:900;font-size:.76rem;padding:6px 10px;border-radius:10px;'
    + 'background:color-mix(in srgb,#c0392b 12%,transparent);color:#c0392b}'
    + '.ap-player{position:sticky;top:0;z-index:2;margin:0 0 10px;padding:10px 12px;border-radius:16px;'
    + 'background:color-mix(in srgb,var(--primary,#1E6B49) 10%,var(--card-bg));border:1px solid color-mix(in srgb,var(--primary,#1E6B49) 22%,transparent);display:none}'
    + '.ap-player.show{display:block}'
    + '.ap-ptitle{font-weight:900;font-size:.82rem;margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ap-prow{display:flex;align-items:center;gap:10px}'
    + '.ap-play{width:40px;height:40px;border-radius:50%;border:none;cursor:pointer;font-size:1rem;color:#fff;flex:none;'
    + 'background:var(--primary,#1E6B49)}'
    + '.ap-time{font-size:.74rem;font-weight:900;color:#8C7B8A;flex:none;direction:ltr}'
    + '.ap-seek{flex:1;accent-color:var(--primary,#1E6B49)}'
    + '.ap-note{font-size:.72rem;font-weight:800;color:#8C7B8A;margin-top:5px;min-height:0}'
    + '.ap-note{font-size:.72rem;font-weight:800;color:#8C7B8A;margin-top:6px}';
  function css(){
    if(document.getElementById('accSideCss')) return;
    var s = document.createElement('style'); s.id = 'accSideCss'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  var SIDE = null, CUR = '';
  function panel(){
    if(SIDE) return SIDE;
    css();
    SIDE = document.createElement('div');
    SIDE.id = 'accSide';
    SIDE.setAttribute('role','dialog');
    SIDE.innerHTML = '<div class="ap-h"><div class="ap-t" id="apTitle"></div>'
      + '<button type="button" class="ap-x" id="apClose" aria-label="قفل">✕</button></div>'
      + '<div class="ap-b" id="apBody"></div>';
    document.body.appendChild(SIDE);
    var SC = document.createElement('div');
    SC.id = 'accScrim';
    document.body.appendChild(SC);
    SC.onclick = closeSide;
    SIDE.querySelector('#apClose').onclick = closeSide;
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeSide(); });
    return SIDE;
  }
  function closeSide(){ try{ if(SIDE) SIDE.classList.remove('show'); }catch(e){} var sc=document.getElementById('accScrim'); if(sc) sc.classList.remove('show'); CUR = ''; stopAudio(); }
  function openSide(kind){
    var p = panel();
    CUR = kind;
    p.classList.add('show');
    var sc = document.getElementById('accScrim'); if(sc) sc.classList.add('show');
    var title = kind === 'att' ? 'سجل الدخول' : (kind === 'ban' ? 'قائمة الحظر' : 'تسجيلات الطلبة');
    var ticon = kind === 'att' ? 'clock' : (kind === 'ban' ? 'ban' : 'mic');
    p.querySelector('#apTitle').innerHTML = '<span style="display:inline-flex;align-items:center;gap:7px">'
      + ic(ticon, 18, 'var(--primary,#1E6B49)') + '<span>' + esc(title) + '</span></span>';
    var body = p.querySelector('#apBody');
    body.innerHTML = '<div class="ap-empty">بجيب البيانات…</div>';
    if(kind === 'att') viewAttendance(body);
    else if(kind === 'ban') viewBans(body);
    else viewTakes(body);
  }

  function todayISO(){ var d = new Date(); d.setHours(0,0,0,0); return d.toISOString(); }
  /* قرارات المستر على طلبات الدخول: بتتسجل في نفس الجدول وتظهر في السجل */
  var DEC_OK = 'decision_ok', DEC_BAN = 'decision_ban';
  function localDecisions(){
    try{
      var a = JSON.parse(localStorage.getItem('acc_decisions_v1') || '[]');
      return Array.isArray(a) ? a : [];
    }catch(e){ return []; }
  }
  async function loadAttendance(){
    var s = sb(), out = { students: [], entries: [], decisions: [] };
    if(!s) return out;
    var p1 = s.from('students').select('student_code,full_name,status').limit(1000).then(function(r){ return (r && r.data) || []; }, function(){ return []; });
    var p2 = s.from('pending_students').select('student_code,full_name,request_type,created_at')
      .in('request_type', ['entry','entry_blocked']).gte('created_at', todayISO())
      .order('created_at', { ascending: false }).limit(400).then(function(r){ return (r && r.data) || []; }, function(){ return []; });
    var p3 = s.from('pending_students').select('student_code,full_name,request_type,created_at')
      .in('request_type', [DEC_OK, DEC_BAN]).gte('created_at', todayISO())
      .order('created_at', { ascending: false }).limit(300).then(function(r){ return (r && r.data) || []; }, function(){ return []; });
    var res = await Promise.all([p1, p2, p3]);
    out.students = res[0] || []; out.entries = res[1] || []; out.decisions = res[2] || [];
    return out;
  }
  function decisionsList(d){
    var out = [], seen = {};
    ((d && d.decisions) || []).forEach(function(r){
      var code = String(r.student_code || '').replace(/^dec:/, '');
      var ok = String(r.request_type || '') === DEC_OK;
      var at = r.created_at;
      var k = code + '|' + (ok ? 1 : 0) + '|' + String(at || '').slice(0, 16);
      if(seen[k]) return; seen[k] = 1;
      out.push({ code: code, name: r.full_name || '', ok: ok, at: at });
    });
    localDecisions().forEach(function(r){
      var code = String(r.code || ''), at = r.at;
      var k = code + '|' + (r.ok ? 1 : 0) + '|' + String(at || '').slice(0, 16);
      if(seen[k]) return; seen[k] = 1;
      out.push({ code: code, name: r.name || '', ok: !!r.ok, at: at });
    });
    return out.sort(function(a, b){ return (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0); });
  }
  async function viewAttendance(body){
    var d = await loadAttendance();
    if(CUR !== 'att') return;
    var came = {}, blocked = {};
    (d.entries || []).forEach(function(r){
      var c = String(r.student_code || '');
      if(!c) return;
      var tp = String(r.request_type || '');
      if(tp === 'entry_blocked'){ blocked[c] = r; return; }
      if(tp !== 'entry') return;
      if(!came[c]) came[c] = r;
    });
    var students = (d.students || []).filter(function(s){ return String(s.status || '') !== 'banned'; });
    var known = {};
    students.forEach(function(s){ known[String(s.student_code || '')] = s; });
    var present = Object.keys(came).map(function(c){
      var s = known[c] || {};
      return { code: c, name: (s.full_name || came[c].full_name || '—'), at: came[c].created_at };
    }).sort(function(a,b){ return new Date(b.at) - new Date(a.at); });
    var presentSet = {}; present.forEach(function(p){ presentSet[p.code] = 1; });
    var absent = students.filter(function(s){ return !presentSet[String(s.student_code || '')]; })
      .map(function(s){ return { code: String(s.student_code || ''), name: s.full_name || '—' }; })
      .sort(function(a,b){ return String(a.name).localeCompare(String(b.name), 'ar'); });
    var html = '<button type="button" class="ap-sum" id="apSum">'
      + '<span>حضر النهاردة</span>'
      + '<span class="ap-c"><b>' + arNum(present.length) + '</b> · غايب <b>' + arNum(absent.length) + '</b></span>'
      + '<span id="apChev" style="font-size:1rem">▾</span></button>'
      + '<div id="apLists" style="display:none">';
    html += '<div class="ap-grp"><span class="ap-dot" style="background:#1E6B49"></span>حضروا (' + arNum(present.length) + ')</div>';
    html += present.length ? present.map(function(p){
      return '<div class="ap-row"><div class="ap-av">' + esc(String(p.name).trim().charAt(0) || '؟') + '</div>'
        + '<div class="ap-main"><div class="ap-name">' + esc(p.name) + '</div>'
        + '<div class="ap-meta">' + esc(p.code) + ' · ' + dayLabel(p.at) + '</div></div></div>';
    }).join('') : '<div class="ap-empty">لسه محدش دخل النهاردة.</div>';
    html += '<div class="ap-grp"><span class="ap-dot" style="background:#E0A32E"></span>ما حضروش (' + arNum(absent.length) + ')</div>';
    html += absent.length ? absent.map(function(p){
      return '<div class="ap-row"><div class="ap-av" style="opacity:.6">' + esc(String(p.name).trim().charAt(0) || '؟') + '</div>'
        + '<div class="ap-main"><div class="ap-name">' + esc(p.name) + '</div>'
        + '<div class="ap-meta">' + esc(p.code) + '</div></div></div>';
    }).join('') : '<div class="ap-empty">كل الطلبة حضروا.</div>';
    var decs = decisionsList(d);
    if(decs.length){
      html += '<div class="ap-grp"><span class="ap-dot" style="background:#1E6B49"></span>قرارات النهاردة (' + arNum(decs.length) + ')</div>';
      html += decs.map(function(x){
        var when = x.at ? dayLabel(x.at) : '';
        return '<div class="ap-row"><div class="ap-av" style="' + (x.ok ? '' : 'background:color-mix(in srgb,#c0392b 14%,transparent);color:#c0392b') + '">'
          + (x.ok ? ic('check', 15, '#1E6B49') : ic('ban', 15, '#c0392b')) + '</div>'
          + '<div class="ap-main"><div class="ap-name">' + esc(x.name || '—') + '</div>'
          + '<div class="ap-meta">' + esc(x.code) + ' · ' + (x.ok ? 'اتقبل' : 'اتحظر') + (when ? (' · ' + when) : '') + '</div></div></div>';
      }).join('');
    }
    if(Object.keys(blocked).length){
      html += '<div class="ap-grp"><span class="ap-dot" style="background:#c0392b"></span>محظورين حاولوا يدخلوا (' + arNum(Object.keys(blocked).length) + ')</div>';
      html += Object.keys(blocked).map(function(c){
        var r = blocked[c];
        return '<div class="ap-row"><div class="ap-av" style="background:color-mix(in srgb,#c0392b 14%,transparent);color:#c0392b">!</div>'
          + '<div class="ap-main"><div class="ap-name">' + esc(r.full_name || '—') + '</div>'
          + '<div class="ap-meta">' + esc(c) + ' · ' + dayLabel(r.created_at) + '</div></div></div>';
      }).join('');
    }
    html += '</div>';
    body.innerHTML = html;
    body.querySelector('#apSum').onclick = function(){
      var box = body.querySelector('#apLists');
      var isOpen = box.style.display !== 'none';
      box.style.display = isOpen ? 'none' : 'block';
      var ch = body.querySelector('#apChev'); if(ch) ch.textContent = isOpen ? '▾' : '▴';
    };
  }

  async function viewBans(body){
    var s = sb(), rows = [];
    if(s){
      try{ var r = await s.from('students').select('student_code,full_name,status').eq('status','banned').order('full_name',{ascending:true}).limit(300); rows = (r && r.data) || []; }catch(e){ rows = []; }
    }
    if(CUR !== 'ban') return;
    if(!rows.length){ body.innerHTML = '<div class="ap-empty"><span style="display:inline-flex;color:#1E6B49;margin-bottom:8px">' + ic('check',26) + '</span><br>مفيش حد محظور.<br>القائمة نضيفة.</div>'; return; }
    body.innerHTML = '<div class="ap-grp">محظورين (' + arNum(rows.length) + ')</div>' + rows.map(function(b){
      return '<div class="ap-row"><div class="ap-av" style="background:color-mix(in srgb,#c0392b 14%,transparent);color:#c0392b">!</div>'
        + '<div class="ap-main"><div class="ap-name">' + esc(b.full_name || '(بدون اسم)') + '</div>'
        + '<div class="ap-meta">' + esc(b.student_code) + '</div></div>'
        + '<button type="button" class="ap-btn" data-code="' + esc(b.student_code) + '" data-name="' + esc(b.full_name || '') + '">فك الحظر</button></div>';
    }).join('');
    Array.prototype.forEach.call(body.querySelectorAll('.ap-btn'), function(btn){
      btn.onclick = function(){
        try{ if(window.__lwAct) window.__lwAct('un', btn); }catch(e){}
        setTimeout(function(){ if(CUR === 'ban') viewBans(body); }, 1100);
      };
    });
  }

  var IDB_DB = 'acc_takes_db', IDB_ST = 'takes', IDX_KEY = 'acc_takes_v1';
  function idb(){
    return new Promise(function(res, rej){
      try{
        var r = indexedDB.open(IDB_DB, 1);
        r.onupgradeneeded = function(){ try{ if(!r.result.objectStoreNames.contains(IDB_ST)) r.result.createObjectStore(IDB_ST); }catch(e){} };
        r.onsuccess = function(){ res(r.result); };
        r.onerror = function(){ rej(r.error); };
      }catch(e){ rej(e); }
    });
  }
  function idbPut(k, v){
    return idb().then(function(d){ return new Promise(function(res){ try{ var t=d.transaction(IDB_ST,'readwrite'); t.objectStore(IDB_ST).put(v,k); t.oncomplete=function(){res(1);}; t.onerror=function(){res(0);}; }catch(e){ res(0); } }); }, function(){ return 0; });
  }
  function idbGet(k){
    return idb().then(function(d){ return new Promise(function(res){ try{ var t=d.transaction(IDB_ST,'readonly'); var q=t.objectStore(IDB_ST).get(k); q.onsuccess=function(){res(q.result||null);}; q.onerror=function(){res(null);}; }catch(e){ res(null); } }); }, function(){ return null; });
  }
  function idxRead(){
    try{ var a = JSON.parse(localStorage.getItem(IDX_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; }
  }
  function idxWrite(a){
    try{ localStorage.setItem(IDX_KEY, JSON.stringify(a.slice(0, 300))); }catch(e){}
  }
  var LAST_PATH = '';
  /* v675 (طلب المستر): التسجيل بيتحوّل WAV قبل الرفع، لأن webm مش بيتشغّل على الآيفون.
     التحويل بيحصل وقت الرفع مش وقت التشغيل، فالتسجيل اللي على السيرفر بيتشغّل على أي جهاز،
     ولو التحويل فشل بنرفع الأصل زي ما هو — التسجيل ما بيضيعش أبدًا. */
  function wavEncode(blob){
    return new Promise(function(resolve){
      try{
        var AC = window.AudioContext || window.webkitAudioContext;
        if(!AC || !blob || !blob.size) return resolve(null);
        var fr = new FileReader();
        fr.onerror = function(){ resolve(null); };
        fr.onload = function(){
          var ac;
          try{ ac = new AC(); }catch(e){ return resolve(null); }
          var done = function(buf){
            try{
              if(!buf || !buf.length) return resolve(null);
              var rate = 16000, n = Math.max(1, Math.round(buf.duration * rate));
              var src = buf.getChannelData(0);
              var pcm = new Int16Array(n);
              for(var i = 0; i < n; i++){
                var t = i / rate * buf.sampleRate, i0 = Math.floor(t), f = t - i0;
                var a = src[i0] || 0, b2 = src[i0 + 1] || 0;
                var v = a * (1 - f) + b2 * f;
                if(v > 1) v = 1; else if(v < -1) v = -1;
                pcm[i] = v < 0 ? v * 0x8000 : v * 0x7FFF;
              }
              var head = new ArrayBuffer(44), dv = new DataView(head);
              var wr = function(off, str){ for(var k = 0; k < str.length; k++) dv.setUint8(off + k, str.charCodeAt(k)); };
              wr(0,'RIFF'); dv.setUint32(4, 36 + pcm.byteLength, true); wr(8,'WAVE');
              wr(12,'fmt '); dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,1,true);
              dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32,2,true); dv.setUint16(34,16,true);
              wr(36,'data'); dv.setUint32(40, pcm.byteLength, true);
              resolve(new Blob([head, pcm], { type: 'audio/wav' }));
            }catch(e){ resolve(null); }
            try{ ac.close && ac.close(); }catch(e){}
          };
          try{ ac.decodeAudioData(fr.result.slice(0), done, function(){ resolve(null); }); }
          catch(e){ resolve(null); }
        };
        fr.readAsArrayBuffer(blob);
      }catch(e){ resolve(null); }
    });
  }
  window.__accSaveTake = function(blob, mime, secs, ctx){
    try{
      if(!blob || !blob.size) return;
      var code = myCode();
      if(!code){
        /* مفيش هوية: بنحفظ على الجهاز بس باسم «غير مسمى»، ومفيش رفع للسيرفر */
        code = 'unnamed';
      }
      var lesson = (ctx && (ctx.lesson != null)) ? String(ctx.lesson) : 'x';
      var at = Date.now();
      var mt = String(mime || '').split(';')[0].toLowerCase();
      var universal = /^audio\/(wav|x-wav|mp4|aac|mpeg|mp3)$/.test(mt);
      var ext = mt === 'audio/mp4' ? 'm4a' : (mt === 'audio/aac' ? 'aac' : (mt === 'audio/mpeg' ? 'mp3' : 'wav'));
      var finishSave = function(sendBlob, sendMime, sendExt){
        try{
          var path = 'takes/' + code + '/' + lesson + '/' + at + '.' + sendExt;
          LAST_PATH = path;
          var row = { path: path, code: code, name: myName(), lesson: lesson, line: (ctx && ctx.line != null) ? ctx.line : null, at: at, secs: secs || 0, score: null, mime: sendMime };
          var idx = idxRead(); idx.unshift(row); idxWrite(idx);
          idbPut(path, sendBlob);
          var s = sb();
          if(s && s.storage && code !== 'unnamed'){
            try{ s.storage.from('accent-audio').upload(path, sendBlob, { contentType: sendMime, upsert: false }).then(function(){}, function(){}); }catch(e){}
          }
        }catch(e){}
      };
      if(universal){ finishSave(blob, mt, ext); return; }
      wavEncode(blob).then(function(w){
        if(w && w.size) finishSave(w, 'audio/wav', 'wav');
        else finishSave(blob, mt || 'audio/webm', 'webm');
      }, function(){ finishSave(blob, mt || 'audio/webm', 'webm'); });
    }catch(e){}
  };
  window.__accTakeScore = function(pct){
    try{
      if(!LAST_PATH) return;
      var idx = idxRead(), hit = null;
      for(var i = 0; i < idx.length; i++){ if(idx[i].path === LAST_PATH){ hit = idx[i]; break; } }
      if(!hit) return;
      hit.score = Math.round(pct);
      idxWrite(idx);
      var s = sb();
      if(s && s.storage){
        try{
          var meta = new Blob([JSON.stringify({ name: hit.name, code: hit.code, lesson: hit.lesson, at: hit.at, score: hit.score })], { type: 'application/json' });
          s.storage.from('accent-audio').upload(LAST_PATH.replace(/\.webm$/, '.json'), meta, { contentType: 'application/json', upsert: true }).then(function(){}, function(){});
        }catch(e){}
      }
    }catch(e){}
  };
  async function cloudTakes(){
    var s = sb(); if(!s || !s.storage) return [];
    var out = [];
    try{
      var root = await s.storage.from('accent-audio').list('takes', { limit: 1000 });
      var folders = ((root && root.data) || []).filter(function(x){ return x && x.name && !/^_/.test(x.name); }).slice(0, 200);
      var perFolder = await Promise.all(folders.map(function(f){
        return s.storage.from('accent-audio').list('takes/' + f.name, { limit: 40 })
          .then(function(r){ return { code: f.name, lessons: ((r && r.data) || []).filter(function(x){ return x && x.name; }).slice(0, 40) }; },
                function(){ return { code: f.name, lessons: [] }; });
      }));
      var jobs = [];
      perFolder.forEach(function(f){
        f.lessons.forEach(function(l){
          jobs.push(s.storage.from('accent-audio').list('takes/' + f.code + '/' + l.name, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
            .then(function(r){ return { code: f.code, lesson: l.name, files: (r && r.data) || [] }; }, function(){ return null; }));
        });
      });
      var all = await Promise.all(jobs);
      all.forEach(function(j){
        if(!j) return;
        (j.files || []).forEach(function(fl){
          if(!fl || !/\.(webm|m4a|mp4|ogg|wav)$/i.test(fl.name || '')) return;
          var p = 'takes/' + j.code + '/' + j.lesson + '/' + fl.name;
          var ts = Number(String(fl.name).replace(/\D/g, '').slice(0, 13)) || (fl.created_at ? new Date(fl.created_at).getTime() : 0);
          var url = '';
          try{ url = s.storage.from('accent-audio').getPublicUrl(p).data.publicUrl; }catch(e){}
          var jm = (j.files || []).filter(function(x){ return /\.json$/i.test(x.name || '') && (x.name || '').indexOf(fl.name.replace(/\.[a-z0-9]+$/i, '')) === 0; })[0];
          var jurl = '';
          if(jm){ try{ jurl = s.storage.from('accent-audio').getPublicUrl('takes/' + j.code + '/' + j.lesson + '/' + jm.name).data.publicUrl; }catch(e){} }
          out.push({ path: p, code: j.code, lesson: j.lesson, at: ts, url: url, jurl: jurl, from: 'cloud' });
        });
      });
    }catch(e){}

    return out;
  }
  var AUDIO = null, CUR_URL = '';
  function stopAudio(){ try{ if(AUDIO){ AUDIO.pause(); } }catch(e){} }
  function fmtT(s){
    try{ s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + pad2(s % 60); }catch(e){ return '0:00'; }
  }
  async function viewTakes(body){
    var mine = !isAdmin();
    var local = idxRead().filter(function(r){ return !mine || String(r.code) === myCode(); });
    body.innerHTML = '<div class="ap-player" id="apPlayer">'
      + '<div class="ap-ptitle" id="apPTitle">—</div>'
      + '<div class="ap-prow"><button type="button" class="ap-play" id="apPlay">' + ic('play',16,'#fff') + '</button>'
      + '<input type="range" class="ap-seek" id="apSeek" min="0" max="1000" value="0">'
      + '<span class="ap-time" id="apTime">0:00</span></div>'
      + '<div class="ap-note" id="apNote"></div></div>'
      + '<div id="apList"><div class="ap-empty">بجيب التسجيلات…</div></div>';
    var cloud = mine ? [] : await cloudTakes();
    if(CUR !== 'takes') return;
    try{
      var want = cloud.filter(function(r){ return r.jurl; }).slice(0, 40);
      await Promise.all(want.map(function(r){
        return fetch(r.jurl, { cache: 'no-store' }).then(function(x){ return x.json(); }).then(function(j){
          if(j && typeof j.score === 'number') r.score = j.score;
          if(j && j.name) r.name = j.name;
        }, function(){});
      }));
    }catch(e){}
    if(CUR !== 'takes') return;
    var seen = {}, rows = [];
    cloud.forEach(function(r){ seen[r.path] = 1; rows.push(r); });
    local.forEach(function(r){
      if(seen[r.path]){ var c = rows.filter(function(x){ return x.path === r.path; })[0]; if(c){ c.score = r.score; c.name = r.name; } return; }
      rows.push({ path: r.path, code: r.code, name: r.name, lesson: r.lesson, at: r.at, score: r.score, from: 'local', url: '' });
    });
    rows = rows.filter(function(r){ return r.at; }).sort(function(a, b){ return b.at - a.at; });
    /* الأحدث الأول، بس بحد أقصى ٦ تسجيلات لكل طالب عشان القايمة تبيّن كل الطلبة مش طالب واحد */
    (function(){
      var per = {}, picked = [];
      rows.forEach(function(r){
        var k = String(r.code || '');
        per[k] = (per[k] || 0) + 1;
        if(per[k] <= 6) picked.push(r);
      });
      rows = picked.slice(0, 60);
    })();
    /* أسماء الطلبة الحقيقية بدل الأرقام: نجيبها مرة واحدة من جدول الطلاب */
    try{
      var needName = rows.filter(function(r){ return !r.name && r.code; }).map(function(r){ return String(r.code); });
      if(needName.length){
        var s2 = sb();
        if(s2){
          var sr = await s2.from('students').select('student_code,full_name').in('student_code', needName.slice(0, 100));
          var nmMap = {};
          ((sr && sr.data) || []).forEach(function(x){ if(x && x.student_code) nmMap[String(x.student_code)] = x.full_name || ''; });
          /* الاسم الحالي من جدول الطلاب هو المرجع، حتى لو التسجيل محفوظ باسم قديم */
          rows.forEach(function(r){ if(r.code && nmMap[String(r.code)]) r.name = nmMap[String(r.code)]; });
        }
      }
    }catch(e){}
    var listEl = body.querySelector('#apList');
    if(!rows.length){
      listEl.innerHTML = '<div class="ap-empty">لسه مفيش تسجيلات.<br>أول ما طالب يسجل فقرة هتلاقيها هنا.</div>';
      return;
    }
    listEl.innerHTML = '<div class="ap-grp">الأحدث الأول (' + arNum(rows.length) + ')</div>' + rows.map(function(r, i){
      var nm = r.name || ((r.code === 'anon' || r.code === 'unnamed') ? 'غير مسمى' : ('طالب ' + r.code));
      var sc = (r.score == null) ? '' : ('<span class="ap-chip' + (r.score < 60 ? ' bad' : '') + '">' + arNum(r.score) + '</span>');
      return '<div class="ap-row tap" data-i="' + i + '"><div class="ap-av">' + esc(String(nm).trim().charAt(0) || '؟') + '</div>'
        + '<div class="ap-main"><div class="ap-name">' + esc(nm) + '</div>'
        + '<div class="ap-meta">درس ' + esc(r.lesson) + ' · ' + dayLabel(r.at) + '</div></div>' + sc
        + '<span style="opacity:.55;display:flex">' + ic('play',12,'#8C7B8A') + '</span></div>';
    }).join('');
    var player = body.querySelector('#apPlayer'), au = document.createElement('audio');
    au.preload = 'none'; player.appendChild(au); AUDIO = au;
    var btn = body.querySelector('#apPlay'), seek = body.querySelector('#apSeek'), tEl = body.querySelector('#apTime'), title = body.querySelector('#apPTitle'), note = body.querySelector('#apNote');
    function paint(){ tEl.textContent = fmtT(au.currentTime) + ' / ' + fmtT(au.duration || 0); if(au.duration) seek.value = String(Math.round(au.currentTime / au.duration * 1000)); btn.innerHTML = au.paused ? ic('play',16,'#fff') : ic('pause',16,'#fff'); }
    au.onloadedmetadata = paint; au.ontimeupdate = paint; au.onplay = paint; au.onpause = paint; au.onended = function(){ btn.innerHTML = ic('play',16,'#fff'); };
    btn.onclick = function(){ try{ if(au.paused) au.play(); else au.pause(); }catch(e){} };
    seek.oninput = function(){ try{ if(au.duration) au.currentTime = (Number(seek.value) / 1000) * au.duration; }catch(e){} };
    listEl.onclick = async function(e){
      var row = e.target && e.target.closest ? e.target.closest('.ap-row[data-i]') : null;
      if(!row) return;
      var r = rows[Number(row.getAttribute('data-i'))]; if(!r) return;
      var url = r.url;
      if(!url){ var blob = await idbGet(r.path); if(blob){ try{ url = URL.createObjectURL(blob); }catch(x){ url = ''; } } }
      if(!url){ note.textContent = 'التسجيل ده مش متاح للتشغيل دلوقتي.'; player.classList.add('show'); return; }
      CUR_URL = url;
      title.textContent = (r.name || ('طالب ' + r.code)) + ' — درس ' + r.lesson + ' · ' + dayLabel(r.at);
      note.textContent = (r.score == null) ? '' : ('الدرجة: ' + arNum(r.score) + ' / 100');
      player.classList.add('show');
      try{ au.src = url; au.play(); }catch(x){}
    };
  }

  function rowsInto(menu){
    if(!menu || !menu.classList.contains('show')) return;
    var old = document.getElementById('loginBellPanel');
    if(old && old.parentNode) old.parentNode.removeChild(old);
    var oldVt = document.getElementById('vtRows');
    if(oldVt && oldVt.parentNode) oldVt.parentNode.removeChild(oldVt);
    if(document.getElementById('accMenuRows')) return;
    var wrap = document.createElement('div');
    wrap.id = 'accMenuRows';
    var rows = '';
    if(isAdmin()){
      rows += '<div class="sq-div"></div>'
        + '<button type="button" class="sq-row" id="apRowMe"><span class="sq-ic p" style="color:#fff">' + ic('user',19,'#fff') + '</span><span class="sq-lb">بروفايلي<small>صورتك وتسجيلاتك وامتحاناتك</small></span></button>'
        + '<button type="button" class="sq-row" id="apRowAtt"><span class="sq-ic p" style="color:#fff">' + ic('clock',19,'#fff') + '</span><span class="sq-lb">سجل الدخول<small>مين حضر ومين لأ</small></span></button>'
        + '<button type="button" class="sq-row" id="apRowBan"><span class="sq-ic p" style="color:#fff">' + ic('ban',19,'#fff') + '</span><span class="sq-lb">قائمة الحظر<small>الطلبة الممنوعين</small></span></button>'
        + '<button type="button" class="sq-row" id="apRowTakes"><span class="sq-ic p" style="color:#fff">' + ic('mic',19,'#fff') + '</span><span class="sq-lb">تسجيلات الطلبة<small>اسمع اللي الطلبة سجلوه</small></span></button>';
    } else {
      rows += '<div class="sq-div"></div>'
        + '<button type="button" class="sq-row" id="apRowMe"><span class="sq-ic p" style="color:#fff">' + ic('user',19,'#fff') + '</span><span class="sq-lb">بروفايلي<small>صورتك وتسجيلاتك وامتحاناتك</small></span></button>'
        + '<button type="button" class="sq-row" id="apRowTakes"><span class="sq-ic p" style="color:#fff">' + ic('mic',19,'#fff') + '</span><span class="sq-lb">تسجيلاتي<small>اسمع صوتك</small></span></button>';
    }
    wrap.innerHTML = rows;
    menu.appendChild(wrap);
    var me = document.getElementById('apRowMe');
    if(me) me.onclick = function(){ try{ if(window.__accProfile) window.__accProfile({ full_name: myName() }); }catch(e){} };
    var a = document.getElementById('apRowAtt'); if(a) a.onclick = function(){ openSide('att'); };
    var b = document.getElementById('apRowBan'); if(b) b.onclick = function(){ openSide('ban'); };
    var t = document.getElementById('apRowTakes'); if(t) t.onclick = function(){ openSide('takes'); };
  }
  function hookMenu(){
    if(window.__accMenuHooked) return;
    var orig = window.sqToggle;
    if(typeof orig !== 'function'){ setTimeout(hookMenu, 700); return; }
    window.__accMenuHooked = true;
    window.sqToggle = function(){
      var r = orig.apply(this, arguments);
      try{ rowsInto(document.getElementById('sqPanel')); }catch(e){}
      return r;
    };
  }
  hookMenu();
  window.__accOpenSide = openSide;
})();
