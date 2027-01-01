
(function(){
  'use strict';
  function sb(){ try{ return (typeof _supabase !== 'undefined') ? _supabase : null; }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function arNum(n){ var d='٠١٢٣٤٥٦٧٨٩'; return String(n).replace(/\d/g,function(x){ return d[+x]; }); }
  function grp(n){ n = Number(n) || 0; return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function big(n){ return arNum(grp(n)); }
  function pad2(n){ return (n < 10 ? '0' : '') + n; }
  function num(n){ return arNum(Number(n) || 0); }
  function ago(iso){
    try{
      if(typeof formatRelativeTime === 'function') return formatRelativeTime(iso);
    }catch(e){}
    try{
      var d = Math.floor((Date.now() - Date.parse(iso)) / 86400000);
      if(d <= 0) return 'النهاردة';
      if(d === 1) return 'امبارح';
      return 'من ' + arNum(d) + ' يوم';
    }catch(e){ return ''; }
  }
  function hhmm(t){
    try{ var d = new Date(t); return arNum(pad2(d.getHours()) + ':' + pad2(d.getMinutes())); }catch(e){ return ''; }
  }
  function lvlName(n){
    n = Number(n) || 0;
    return n === 1 ? 'المستوى الأول' : n === 2 ? 'المستوى الثاني' : n === 3 ? 'المستوى الثالث' : '';
  }

  var IC = {
    crown:'<path d="M3 17.5l1.6-9.2 4.2 3.2L12 5.4l3.2 6.1 4.2-3.2 1.6 9.2z" fill="CUR" stroke="none"/><rect x="3.6" y="18.6" width="16.8" height="2.2" rx="1.1" fill="CUR" stroke="none"/>',
    grid:'<rect x="3.4" y="3.4" width="7.2" height="7.2" rx="2"/><rect x="13.4" y="3.4" width="7.2" height="7.2" rx="2"/><rect x="3.4" y="13.4" width="7.2" height="7.2" rx="2"/><rect x="13.4" y="13.4" width="7.2" height="7.2" rx="2"/>',
    users:'<circle cx="9" cy="8.4" r="3.2"/><path d="M2.8 19.4c0-3.2 2.9-4.9 6.2-4.9s6.2 1.7 6.2 4.9"/><path d="M16.2 5.6a3 3 0 0 1 0 5.8M17.4 14.9c2.3.5 3.8 2 3.8 4.5"/>',
    clock:'<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4v4.9l3.1 1.9"/>',
    check:'<path d="M4.2 12.6l4.9 4.9L19.8 6.8"/>',
    chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    gear:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a1.9 1.9 0 1 1-2.7 2.7l-.1-.1a1.6 1.6 0 0 0-2.7 1.1v.2a1.9 1.9 0 1 1-3.8 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a1.9 1.9 0 1 1-2.7-2.7l.1-.1A1.6 1.6 0 0 0 3.9 15H3.7a1.9 1.9 0 1 1 0-3.8h.2A1.6 1.6 0 0 0 5 8.4l-.1-.1a1.9 1.9 0 1 1 2.7-2.7l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V4a1.9 1.9 0 1 1 3.8 0v.2a1.6 1.6 0 0 0 2.7 1.1l.1-.1a1.9 1.9 0 1 1 2.7 2.7l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.2a1.9 1.9 0 1 1 0 3.8h-.2a1.6 1.6 0 0 0-1.5 1z"/>',
    mic:'<rect x="9.2" y="2.8" width="5.6" height="10.6" rx="2.8"/><path d="M5.4 11.2a6.6 6.6 0 0 0 13.2 0M12 17.8v3.4"/>',
    trophy:'<path d="M7.5 3.6h9v4.2a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 4.9H4.8a2.4 2.4 0 0 0 2.7 3.5M16.5 4.9h2.7a2.4 2.4 0 0 1-2.7 3.5"/><path d="M12 12.4v4.2M8.6 20.2h6.8"/>',
    file:'<path d="M13.4 3.2H7.6A2.4 2.4 0 0 0 5.2 5.6v12.8a2.4 2.4 0 0 0 2.4 2.4h8.8a2.4 2.4 0 0 0 2.4-2.4V8.6z"/><path d="M13.2 3.4v5.4h5.4M8.6 13h6.8M8.6 16.4h4.6"/>',
    pen:'<path d="M4 20l4.2-1 9.4-9.4a2.3 2.3 0 0 0-3.2-3.2L5 15.8z"/>',
    film:'<rect x="3" y="4.6" width="18" height="14.8" rx="2.6"/><path d="M8 4.8v14.4M16 4.8v14.4M3.2 12h17.6"/>',
    book:'<path d="M4 5.4a2.4 2.4 0 0 1 2.4-2.4H20v15.6H6.4A2.4 2.4 0 0 0 4 21z"/><path d="M4 18.6h16"/>',
    layers:'<path d="M12 3.4l8.4 4.3-8.4 4.3L3.6 7.7z"/><path d="M3.6 12.2L12 16.5l8.4-4.3M3.6 16.6L12 20.9l8.4-4.3"/>',
    sliders:'<path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M20 17h0"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="17" r="2"/>',
    target:'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.1" fill="CUR" stroke="none"/>',
    refresh:'<path d="M20.4 11.2A8.4 8.4 0 1 0 12 20.4a8.4 8.4 0 0 0 7.2-4.1"/><path d="M20.6 4.4v6.2h-6.2"/>',
    user:'<circle cx="12" cy="8.4" r="3.6"/><path d="M4.6 20c0-3.7 3.3-5.6 7.4-5.6s7.4 1.9 7.4 5.6"/>',
    ban:'<circle cx="12" cy="12" r="8.6"/><path d="M5.9 5.9l12.2 12.2"/>',
    play:'<path d="M8 5.6l10 6.4-10 6.4z" fill="CUR" stroke="none"/>'
  };
  function ic(name, size, color){
    var c = color || 'currentColor', w = size || 18;
    var body = String(IC[name] || '').split('CUR').join(c);
    return '<svg viewBox="0 0 24 24" width="' + w + '" height="' + w + '" fill="none" stroke="' + c + '" stroke-width="1.9" '
      + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block">' + body + '</svg>';
  }
  window.__admIc = ic;

  var TABS = {
    tabBtnDash:     { i:'grid',    t:'نظرة عامة' },
    tabBtnWords:    { i:'pen',     t:'الكلمات' },
    tabBtnVideos:   { i:'film',    t:'الفيديوهات' },
    tabBtnCats:     { i:'layers',  t:'الكورسات' },
    tabBtnLessons:  { i:'book',    t:'الدروس' },
    tabBtnLevels:   { i:'sliders', t:'المستويات' },
    tabBtnExamsQ:   { i:'file',    t:'بنك الأسئلة' },
    tabBtnExamsR:   { i:'trophy',  t:'نتائج الاختبارات' },
    tabBtnExamCtrl: { i:'target',  t:'التحكم في الامتحان' },
    tabBtnStudents: { i:'users',   t:'الطلاب' },
    tabBtnPending:  { i:'clock',   t:'قائمة الانتظار' },
    tabBtnStats:    { i:'chart',   t:'الإحصائيات' },
    tabBtnSettings: { i:'gear',    t:'الإعدادات' },
    tabBtnAccent:   { i:'mic',     t:'اللهجة للنتيف' }
  };

  function isAdmin(){ try{ return (typeof adminVerifiedNow === 'function') && adminVerifiedNow(); }catch(e){ return false; } }
  function meName(){ try{ return String(typeof studentName !== 'undefined' && studentName ? studentName : ''); }catch(e){ return ''; } }

  /* ---------- تجهيز شكل اللوحة: تبويب النظرة العامة + أيقونات التبويبات ---------- */
  function decorate(){
    var tabs = document.querySelector('#adminModal .admin-tabs');
    if(!tabs) return;
    if(!document.getElementById('tabBtnDash')){
      var g = document.createElement('div'); g.className = 'admin-tab-group';
      var row = document.createElement('div'); row.className = 'admin-tab-row';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'admin-tab-btn'; b.id = 'tabBtnDash';
      b.onclick = function(){ window.switchAdminSubTab('dash'); };
      row.appendChild(b); g.appendChild(row); tabs.insertBefore(g, tabs.firstChild);
    }
    var h2 = document.querySelector('#adminModal .admin-header h2');
    if(h2 && !document.getElementById('admSub')){
      var wrap = document.createElement('div');
      wrap.className = 'adm-ht';
      h2.parentNode.insertBefore(wrap, h2);
      wrap.appendChild(h2);
      var s = document.createElement('div'); s.id = 'admSub';
      s.textContent = 'الطلبة والحضور والامتحانات والمحتوى في مكان واحد';
      wrap.appendChild(s);
    }
    Array.prototype.forEach.call(document.querySelectorAll('#adminModal .admin-tab-group-title'), function(g){
      var txt = String(g.textContent || '').replace(/[\u2600-\u27BF\uD800-\uDFFF\uFE0F\u2190-\u21FF]/g, '').trim();
      if(txt) g.textContent = txt;
    });
    Object.keys(TABS).forEach(function(id){
      var el = document.getElementById(id);
      if(!el) return;
      var badge = el.querySelector('.pending-tab-badge');
      el.innerHTML = ic(TABS[id].i, 14) + '<span>' + TABS[id].t + '</span>';
      if(badge) el.appendChild(badge);
    });
  }

  /* ---------- النظرة العامة ---------- */
  var DASH = null, DASH_AT = 0, BUSY = false;

  function isEntry(r){ var t = String(r && r.request_type || ''); return t === 'entry' || t === 'entry_blocked'; }

  function todayStart(){ var d = new Date(); d.setHours(0,0,0,0); return d.getTime(); }

  function pointsOf(st, qz){
    try{
      if(typeof ptsCfg !== 'function' || !st) return null;
      var c = ptsCfg();
      var x = (qz && qz[String(st.full_name || '').trim()]) || {};
      var opens = Number(st.total_opens) || 0;
      if(st.created_at){
        var days = Math.max(1, Math.ceil((Date.now() - new Date(st.created_at).getTime()) / 86400000));
        if(opens > days) opens = days;   /* يوم دخول واحد بس، مفيش نقاط لتكرار الفتح */
      }
      if(opens > 40) opens = 40;         /* سقف الحضور: 40 يوم */
      var raw = opens * c.open + (Number(st.total_words_heard) || 0) * c.word
        + (x.lessons_done || 0) * c.lesson + (x.quizzes_passed || 0) * c.quiz + (x.levels_passed || 0) * c.levelExam;
      return Math.round(raw);   /* أرقام صحيحة: مفيش أنصاص */
    }catch(e){ return null; }
  }

  async function gather(){
    var cl = sb(), stu = [], ex = [], ent = [], pend = 0, qz = {};
    try{ if(typeof studentsCache !== 'undefined' && studentsCache && studentsCache.length) stu = studentsCache.slice(); }catch(e){}
    try{ if(typeof examResultsCache !== 'undefined' && examResultsCache && examResultsCache.length) ex = examResultsCache.slice(); }catch(e){}
    if(cl){
      if(!stu.length){
        try{ var r1 = await cl.from('students').select('id,student_code,status,device_id,created_at,full_name,total_opens,total_words_heard,total_sentences_heard,total_seconds_active,last_seen_at,exam_allowed_1,exam_allowed_2,exam_allowed_3').order('created_at', { ascending:false }).limit(1000); stu = (r1 && r1.data) || []; }catch(e){}
      }
      if(!ex.length){
        try{ var r2 = await cl.from('exam_results').select('id,student_code,student_name,level,score,total,percentage,created_at,cert_name,disqualified').order('created_at', { ascending:false }).limit(500); ex = (r2 && r2.data) || []; }catch(e){}
      }
      try{
        var r3 = await cl.from('pending_students').select('student_code,full_name,request_type,created_at')
          .gte('created_at', new Date(todayStart()).toISOString()).order('created_at', { ascending:false }).limit(800);
        var rows = (r3 && r3.data) || [];
        rows.forEach(function(x){ if(isEntry(x)) ent.push(x); });
        pend = rows.length - ent.length;
      }catch(e){}
      try{
        var r4 = await cl.rpc('get_quiz_counts', { p_pass: 60 });
        ((r4 && r4.data) || []).forEach(function(x){ qz[String(x.full_name || '').trim()] = x; });
      }catch(e){}
    }
    return { stu: stu, ex: ex, ent: ent, pend: pend, qz: qz, at: Date.now() };
  }

  function compute(d){
    var now = Date.now(), t0 = todayStart();
    var all = d.stu || [];
    var active = all.filter(function(s){ return String(s.status || '') !== 'banned'; });
    var banned = all.length - active.length;
    var codes = {}; active.forEach(function(s){ codes[String(s.student_code || '')] = s; });
    var came = {};
    (d.ent || []).forEach(function(e){
      if(String(e.request_type || '') !== 'entry') return;
      var c = String(e.student_code || ''); if(!c || came[c]) return;
      came[c] = { at: e.created_at, name: e.full_name || (codes[c] && codes[c].full_name) || '' };
    });
    active.forEach(function(s){
      var c = String(s.student_code || '');
      var ls = s.last_seen_at ? Date.parse(s.last_seen_at) : 0;
      if(c && !came[c] && ls >= t0) came[c] = { at: s.last_seen_at, name: s.full_name || '' };
    });
    var cameList = Object.keys(came).map(function(c){
      return { code: c, name: came[c].name || ('طالب ' + c), at: came[c].at };
    }).sort(function(a,b){ return (Date.parse(b.at)||0) - (Date.parse(a.at)||0); });
    var present = cameList.length;
    var absent = Math.max(0, active.length - present);
    var online = active.filter(function(s){
      var ls = s.last_seen_at ? Date.parse(s.last_seen_at) : 0;
      return ls && (now - ls) < 120000;
    }).length;
    var exToday = (d.ex || []).filter(function(e){ return (Date.parse(e.created_at || '') || 0) >= t0; });
    var graded = (d.ex || []).filter(function(e){ return !e.disqualified && typeof e.percentage === 'number'; });
    var sum = 0; graded.forEach(function(e){ sum += Number(e.percentage) || 0; });
    var avg = graded.length ? Math.round(sum / graded.length) : null;
    var best = graded.length ? Math.max.apply(null, graded.map(function(e){ return Number(e.percentage) || 0; })) : null;
    var lvOf = {};
    (d.ex || []).forEach(function(e){
      var c = String(e.student_code || ''), lv = Number(e.level) || 0;
      if(c && lv > (lvOf[c] || 0)) lvOf[c] = lv;
    });
    var words = 0, mins = 0, pts = 0, ptsN = 0;
    active.forEach(function(s){
      words += Number(s.total_words_heard) || 0;
      mins += (Number(s.total_seconds_active) || 0) / 60;
      var p = pointsOf(s, d.qz);
      if(p != null){ pts += p; ptsN++; }
    });
    var top = active.map(function(s){
      return { name: s.full_name || ('طالب ' + s.student_code), code: String(s.student_code || ''),
        pts: pointsOf(s, d.qz) || 0, words: Number(s.total_words_heard) || 0, lv: lvOf[String(s.student_code || '')] || 0 };
    }).sort(function(a,b){ return b.pts - a.pts; }).slice(0, 4);
    var exams = (d.ex || []).slice().sort(function(a,b){ return (Date.parse(b.created_at||'')||0) - (Date.parse(a.created_at||'')||0); }).slice(0, 4);
    return { total: all.length, active: active.length, banned: banned, present: present, absent: absent,
      online: online, came: cameList, exToday: exToday.length, avg: avg, best: best, top: top, exams: exams,
      words: words, mins: Math.round(mins), avgPts: ptsN ? Math.round(pts / ptsN) : null, pend: d.pend || 0, at: d.at || Date.now() };
  }

  function kpi(cls, icon, label, value, sub){
    return '<div class="ad-kpi ' + cls + '"><div class="ad-kt">' + ic(icon, 13) + '<span>' + label + '</span></div>'
      + '<div class="ad-kv">' + value + '</div><div class="ad-ks">' + sub + '</div></div>';
  }

  function paintDash(){
    var box = document.getElementById('adminSecDash');
    if(!box) return;
    if(!DASH){
      box.innerHTML = '<div class="ad-skel"></div><div class="ad-kpis" style="margin-top:11px">'
        + new Array(5).join('<div class="ad-skel" style="height:66px"></div>') + '</div>';
      return;
    }
    var c = DASH;
    var pct = c.active ? Math.round(c.present / c.active * 100) : 0;
    var d = new Date();
    var dayNames = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
    var monNames = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    var dateTxt = dayNames[d.getDay()] + ' ' + arNum(d.getDate()) + ' ' + monNames[d.getMonth()] + ' · ' + hhmm(d);

    var h = '<div class="ad-hero"><div class="ad-crown">' + ic('crown', 22, '#fff') + '</div>'
      + '<div><div class="ad-hi">أهلاً مستر عبد الرحمن</div><div class="ad-date" id="adDate">' + esc(dateTxt) + '</div></div>'
      + '<button type="button" class="ad-refresh" id="adRefresh" aria-label="تحديث">' + ic('refresh', 16, '#fff') + '</button></div>';

    h += '<div class="ad-kpis">'
      + kpi('', 'users', 'الطلبة المسجلين', big(c.total), c.banned ? ('منهم ' + arNum(c.banned) + ' محظور') : 'مفيش محظورين')
      + kpi('good', 'check', 'فتحوا النهاردة', big(c.present), 'من ' + arNum(c.active) + ' طالب شغّال')
      + kpi('', 'clock', 'ما فتحوش', big(c.absent), 'لسه ما دخلوش النهاردة')
      + kpi('teal', 'target', 'متصلين دلوقتي', big(c.online), 'آخر نشاط أقل من دقيقتين')
      + kpi('good', 'trophy', 'امتحانات النهاردة', big(c.exToday), c.avg == null ? 'مفيش نتائج لسه' : ('متوسط الكل ' + arNum(Math.round(c.avg)) + '٪'))
      + kpi('teal', 'chart', 'متوسط الدرجات', c.avg == null ? '—' : (arNum(Math.round(c.avg)) + '<small>٪</small>'),
            c.best == null ? 'مفيش امتحانات' : ('أعلى درجة ' + arNum(Math.round(c.best)) + '٪'))
      + '</div>';

    h += '<div class="ad-mini">'
      + '<div class="ad-mi"><b>' + big(c.words) + '</b><span>كلمة اتسمعت</span></div>'
      + '<div class="ad-mi"><b>' + big(c.mins) + '</b><span>دقيقة مذاكرة</span></div>'
      + '<div class="ad-mi"><b>' + (c.avgPts == null ? '—' : big(c.avgPts)) + '</b><span>متوسط النقط</span></div>'
      + '</div>';

    h += '<div class="ad-card"><div class="ad-ct"><span>' + ic('check', 14) + 'الحضور النهاردة</span>'
      + '<span class="ad-cn">' + arNum(Math.round(pct)) + '٪</span></div>'
      + '<div class="ad-bar"><i style="width:' + (pct ? Math.max(3, pct) : 0) + '%"></i></div>'
      + '<div class="ad-legend"><span><i class="in"></i>حضروا <b>' + arNum(c.present) + '</b></span>'
      + '<span><i class="out"></i>غايبين <b>' + arNum(c.absent) + '</b></span></div>'
      + '<button type="button" class="ad-link" id="adAttMore" style="margin-top:10px;width:100%">سجل الدخول كامل</button></div>';

    h += '<div class="ad-card"><div class="ad-ct"><span>' + ic('clock', 14) + 'مين دخل النهاردة</span>'
      + '<span class="ad-cn">' + arNum(c.present) + ' طالب</span></div>'
      + (c.came.length ? c.came.slice(0, 5).map(function(p){
          return '<div class="ad-row"><div class="ad-av">' + esc(String(p.name).trim().charAt(0) || '؟') + '</div>'
            + '<div class="ad-rmain"><div class="ad-rn">' + esc(p.name) + '</div>'
            + '<div class="ad-rs">' + esc(p.code) + '</div></div>'
            + '<span class="ad-chip">' + esc(hhmm(p.at)) + '</span></div>';
        }).join('') : '<div class="ad-empty">لسه محدش دخل النهاردة.</div>')
      + '</div>';

    h += '<div class="ad-card"><div class="ad-ct"><span>' + ic('trophy', 14) + 'أحدث الامتحانات</span>'
      + '<button type="button" class="ad-link" data-tab="examsR">الكل</button></div>'
      + (c.exams.length ? c.exams.map(function(e){
          var p = Number(e.percentage) || 0;
          return '<div class="ad-row"><div class="ad-av t">' + (e.level ? arNum(e.level) : '؟') + '</div>'
            + '<div class="ad-rmain"><div class="ad-rn">' + esc(e.student_name || ('طالب ' + (e.student_code || ''))) + '</div>'
            + '<div class="ad-rs">' + esc(lvlName(e.level) || 'امتحان') + ' · ' + esc(ago(e.created_at)) + '</div></div>'
            + '<span class="ad-chip' + (p < 60 ? ' bad' : '') + '">' + arNum(Math.round(p)) + '٪</span></div>';
        }).join('') : '<div class="ad-empty">مفيش نتائج امتحانات لسه.</div>')
      + '</div>';

    h += '<div class="ad-card"><div class="ad-ct"><span>' + ic('chart', 14) + 'الأكثر نشاطًا</span>'
      + '<button type="button" class="ad-link" data-tab="stats">الإحصائيات</button></div>'
      + (c.top.length ? c.top.map(function(s){
          return '<div class="ad-row"><div class="ad-av">' + esc(String(s.name).trim().charAt(0) || '؟') + '</div>'
            + '<div class="ad-rmain"><div class="ad-rn">' + esc(s.name) + '</div>'
            + '<div class="ad-rs">' + big(s.words) + ' كلمة' + (s.lv ? (' · ' + esc(lvlName(s.lv))) : '') + '</div></div>'
            + '<span class="ad-chip">' + big(s.pts) + ' نقطة</span></div>';
        }).join('') : '<div class="ad-empty">مفيش نشاط لسه.</div>')
      + '</div>';

    var tiles = [
      { i:'users',   t:'الطلاب',           tab:'students' },
      { i:'chart',   t:'الإحصائيات',        tab:'stats' },
      { i:'clock',   t:'الانتظار',          tab:'pending', n:(c.pend ? arNum(c.pend) : '') },
      { i:'trophy',  t:'نتائج الاختبارات',  tab:'examsR' },
      { i:'check',   t:'سجل الدخول',        side:'att' },
      { i:'mic',     t:'تسجيلات الطلبة',    side:'takes' },
      { i:'ban',     t:'قائمة الحظر',       side:'ban' },
      { i:'gear',    t:'الإعدادات',         tab:'settings' }
    ];
    h += '<div class="ad-card"><div class="ad-ct"><span>' + ic('grid', 14) + 'اختصارات</span></div><div class="ad-tiles">'
      + tiles.map(function(t){
          return '<button type="button" class="ad-tile" ' + (t.side ? ('data-side="' + t.side + '"') : ('data-tab="' + t.tab + '"')) + '>'
            + ic(t.i, 16) + '<span>' + t.t + '</span>' + (t.n ? ('<em>' + t.n + '</em>') : '') + '</button>';
        }).join('')
      + '</div></div>';

    h += '<div class="ad-foot">آخر تحديث ' + esc(hhmm(c.at)) + ' · البيانات مباشرة من قاعدة البيانات</div>';
    box.innerHTML = h;

    var rf = box.querySelector('#adRefresh');
    if(rf) rf.onclick = function(){ loadDash(true); };
    var am = box.querySelector('#adAttMore');
    if(am) am.onclick = function(){ try{ window.__accOpenSide('att'); }catch(e){} };
    Array.prototype.forEach.call(box.querySelectorAll('[data-tab]'), function(b){
      b.onclick = function(){ try{ window.switchAdminSubTab(b.getAttribute('data-tab')); }catch(e){} };
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-side]'), function(b){
      b.onclick = function(){ try{ window.__accOpenSide(b.getAttribute('data-side')); }catch(e){} };
    });
  }

  async function loadDash(force){
    if(BUSY) return;
    BUSY = true;
    var rf = document.getElementById('adRefresh');
    if(rf) rf.classList.add('spin');
    try{
      if(force || !DASH || Date.now() - DASH_AT > 60000){
        var d = await gather();
        try{ if(d.stu && d.stu.length && typeof studentsCache !== 'undefined' && (!studentsCache || !studentsCache.length)) studentsCache = d.stu; }catch(e){}
        DASH = compute(d); DASH_AT = Date.now();
      }
      paintDash();
    }catch(e){
      var box = document.getElementById('adminSecDash');
      if(box && !DASH) box.innerHTML = '<div class="ad-card"><div class="ad-empty">تعذر تحميل البيانات دلوقتي. جرّب تحديث.</div></div>';
    }
    BUSY = false;
    var rf2 = document.getElementById('adRefresh');
    if(rf2) rf2.classList.remove('spin');
  }
  window.__admDash = loadDash;

  /* ---------- القسم نفسه + ربط التبويبات ---------- */
  function ensureSection(){
    var box = document.querySelector('#adminModal .admin-box');
    if(!box || document.getElementById('adminSecDash')) return;
    var sec = document.createElement('div');
    sec.className = 'admin-panel-section';
    sec.id = 'adminSecDash';
    var first = document.getElementById('adminSecWords');
    box.insertBefore(sec, first || null);
    if(first) first.classList.remove('active');
  }

  function showDash(){
    Array.prototype.forEach.call(document.querySelectorAll('#adminModal .admin-panel-section'), function(s){ s.classList.remove('active'); });
    Array.prototype.forEach.call(document.querySelectorAll('#adminModal .admin-tab-btn'), function(b){ b.classList.remove('active'); });
    var sec = document.getElementById('adminSecDash'); if(sec) sec.classList.add('active');
    var tb = document.getElementById('tabBtnDash'); if(tb) tb.classList.add('active');
    paintDash();
    loadDash(false);
  }

  function hook(){
    decorate();
    ensureSection();
    var m = document.getElementById('adminModal');
    if(m && !m.__admHooked){
      m.__admHooked = true;
      m.addEventListener('scroll', function(){}, { passive:true });
    }
    if(!window.__admSwWrapped && typeof window.switchAdminSubTab === 'function'){
      window.__admSwWrapped = true;
      var orig = window.switchAdminSubTab;
      window.switchAdminSubTab = function(target){
        if(String(target) === 'dash'){ showDash(); return; }
        var r = orig.apply(this, arguments);
        try{
          var tb = document.getElementById('tabBtnDash'); if(tb) tb.classList.remove('active');
        }catch(e){}
        return r;
      };
    }
    if(!window.__admOpenWrapped && typeof window.openAdminModal === 'function'){
      window.__admOpenWrapped = true;
      var oo = window.openAdminModal;
      window.openAdminModal = function(){
        decorate(); ensureSection();
        var r = oo.apply(this, arguments);
        try{ setTimeout(function(){ if(document.getElementById('adminModal').style.display === 'block') showDash(); }, 120); }catch(e){}
        return r;
      };
    }
  }

  /* ---------- اللوحة الجانبية: تبويبات ---------- */
  function sideTabs(){
    var side = document.getElementById('accSide');
    if(!side || document.getElementById('apTabs')) return;
    var t = document.createElement('div');
    t.id = 'apTabs';
    t.innerHTML = '<button type="button" data-k="att">سجل الدخول</button>'
      + '<button type="button" data-k="ban">الحظر</button>'
      + '<button type="button" data-k="takes">التسجيلات</button>';
    var h = side.querySelector('.ap-h');
    if(h && h.nextSibling) side.insertBefore(t, h.nextSibling); else side.appendChild(t);
    Array.prototype.forEach.call(t.querySelectorAll('button'), function(b){
      b.onclick = function(){ try{ window.__accOpenSide(b.getAttribute('data-k')); }catch(e){} };
    });
  }
  function markSide(kind){
    var t = document.getElementById('apTabs');
    if(!t) return;
    Array.prototype.forEach.call(t.querySelectorAll('button'), function(b){
      b.classList.toggle('on', b.getAttribute('data-k') === String(kind));
    });
  }

  /* ---------- رأس القائمة السريعة للأدمن ---------- */
  function menuHead(){
    var p = document.getElementById('sqPanel');
    if(!p || document.getElementById('admMenuHead')) return;
    var adm = document.getElementById('sqAdmin');
    if(!adm) return;
    var st = 'كل الأدوات متاحة';
    try{
      if(typeof studentsCache !== 'undefined' && studentsCache && studentsCache.length){
        st = arNum(studentsCache.length) + ' طالب مسجل';
      }
    }catch(e){}
    var h = document.createElement('div');
    h.id = 'admMenuHead';
    h.innerHTML = '<div class="am-av">' + ic('crown', 20, '#fff') + '</div>'
      + '<div><div class="am-n">مستر عبد الرحمن</div>'
      + '<div class="am-s">' + esc(st) + '</div></div>'
      + '<div class="am-b">أدمن</div>';
    p.insertBefore(h, adm);
    /* أدوات المستر تطلع تحت «لوحة الإدارة» على طول */
    var wrap = document.getElementById('accMenuRows');
    var grpEl = document.getElementById('admGrp');
    if(!grpEl){
      grpEl = document.createElement('div');
      grpEl.className = 'adm-grp';
      grpEl.id = 'admGrp';
      grpEl.textContent = 'أدوات المستر';
    }
    var anchor = adm;
    if(grpEl.parentNode !== p){ anchor.parentNode.insertBefore(grpEl, anchor.nextSibling); }
    if(wrap && wrap.parentNode === p && wrap.previousSibling !== grpEl){
      p.insertBefore(wrap, grpEl.nextSibling);
    }
  }

  function boot(){
    hook();
    if(typeof window.sqToggle === 'function' && !window.__admMenuHooked){
      window.__admMenuHooked = true;
      var o = window.sqToggle;
      window.sqToggle = function(){
        var r = o.apply(this, arguments);
        try{ if(isAdmin()) menuHead(); }catch(e){}
        return r;
      };
    }
    if(typeof window.__accOpenSide === 'function' && !window.__admSideHooked){
      window.__admSideHooked = true;
      var os = window.__accOpenSide;
      window.__accOpenSide = function(kind){
        var r = os.apply(this, arguments);
        try{ sideTabs(); markSide(kind); }catch(e){}
        return r;
      };
    }
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 900);
  setTimeout(function(){ if(isAdmin()){ decorate(); ensureSection(); menuHead(); } }, 2200);
})();
