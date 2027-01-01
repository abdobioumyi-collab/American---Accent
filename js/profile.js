
/* ===== صفحة بروفايل الطالب =====
   - صاحب الحساب بيشوف كل حاجة عن نفسه: صورته، اسمه وكوده، مستواه، تسجيلاته، امتحاناته، نقاطه، نشاطه.
   - الطالب يقدر يفتح بروفايل العشرة الأوائل في لوحة الشرف، وأي زميل في نفس مستواه. غير كده مش متاح.
   - المستر (الأدمن) بيشوف أي بروفايل.
   - الصورة بتتحفظ في accent-audio تحت takes/_avatars/<code>.jpg، ولو الرفع فشل بتفضل على الجهاز. */
(function(){
  'use strict';

  var ANIMALS = ['🦁','🐯','🦊','🐼','🐨','🦉','🐸','🐵','🦅','🐺','🐻','🐧'];
  var PG = null, CUR = null, AUDIO = null, CUR_URL = '';

  function sb(){ try{ return (typeof _supabase !== 'undefined') ? _supabase : null; }catch(e){ return null; } }
  function esc(t){ return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function digits(v){ return String(v == null ? '' : v).replace(/\D/g, ''); }
  function myCode(){ try{ return digits(typeof studentCode !== 'undefined' ? studentCode : ''); }catch(e){ return ''; } }
  function myName(){ try{ return String(typeof studentName !== 'undefined' && studentName ? studentName : ''); }catch(e){ return ''; } }
  function isKing(){
    try{ if(typeof adminVerifiedNow === 'function' && adminVerifiedNow()) return true; }catch(e){}
    try{ if(document.body.classList.contains('is-king')) return true; }catch(e){}
    return false;
  }
  function arNum(n){ var d = '٠١٢٣٤٥٦٧٨٩'; return String(n).replace(/\d/g, function(x){ return d[+x]; }); }
  function arPlural(n, one, two, few, many){
    n = Number(n) || 0;
    if(n === 1) return one;
    if(n === 2) return two;
    if(n >= 3 && n <= 10) return arNum(n) + ' ' + few;
    return arNum(n) + ' ' + many;
  }
  function animalOf(key){
    var h = 0, s = String(key || '');
    for(var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
    return ANIMALS[h % ANIMALS.length];
  }
  function ago(ms){
    if(!ms) return 'مفيش نشاط';
    var d = Math.floor((Date.now() - ms) / 86400000);
    if(d <= 0) return 'النهاردة';
    if(d === 1) return 'امبارح';
    if(d < 7) return 'من ' + arNum(d) + ' أيام';
    if(d < 30){ var w = Math.round(d / 7); return w <= 1 ? 'من أسبوع' : ('من ' + arNum(w) + ' أسابيع'); }
    if(d < 365){ var m = Math.round(d / 30); return m <= 1 ? 'من شهر' : ('من ' + arNum(m) + ' شهور'); }
    return 'من سنة تقريباً';
  }
  function dayLabel(ts){
    try{
      var d = new Date(ts), n = new Date();
      var same = d.toDateString() === n.toDateString();
      var hh = ('0' + d.getHours()).slice(-2), mm = ('0' + d.getMinutes()).slice(-2);
      if(same) return 'النهاردة ' + hh + ':' + mm;
      return arNum(d.getDate()) + '/' + arNum(d.getMonth() + 1) + ' · ' + hh + ':' + mm;
    }catch(e){ return ''; }
  }
  function lvlName(n){
    n = Number(n) || 0;
    if(n === 1) return 'المستوى الأول';
    if(n === 2) return 'المستوى الثاني';
    if(n === 3) return 'المستوى الثالث';
    return '';
  }
  function css(){
    if(document.getElementById('accProfileCss')) return;
    var s = document.createElement('style'); s.id = 'accProfileCss';
    s.textContent =
      '#accProfile{position:fixed;inset:0;z-index:210;background:var(--bg,#faf7f5);display:none;flex-direction:column}'
      + '#accProfile.show{display:flex;animation:ppIn .18s ease}'
      + '.pp-sum{font-size:.76rem;font-weight:800;color:var(--text-dark);line-height:1.7;margin:2px 0 8px}'
      + '.pp-by{display:flex;flex-direction:column;gap:6px;margin:0 0 10px}'
      + '.pp-bl{display:flex;align-items:center;gap:8px;background:color-mix(in srgb,var(--text-light) 8%,var(--card-bg));border-radius:12px;padding:8px 10px}'
      + '.pp-bln{flex:1;min-width:0;font-size:.78rem;font-weight:900;color:var(--text-dark)}'
      + '.pp-blc{font-size:.7rem;font-weight:800;color:#1E6B49;background:rgba(30,107,73,.1);border-radius:99px;padding:3px 8px}'
      + '.pp-bld{font-size:.68rem;font-weight:700;color:var(--text-light)}'
      + '.pp-offline{background:#FFF6E5;border:1px solid #F0DDB8;color:#7a5a1f;font-size:.72rem;font-weight:800;border-radius:12px;padding:8px 11px;margin-bottom:9px;line-height:1.6}'
      + '@keyframes ppIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
      + '.pp-h{display:flex;align-items:center;gap:10px;padding:11px 14px;border-bottom:1px solid rgba(0,0,0,.07);background:var(--card-bg,#fff);flex:none}'
      + '.pp-x{width:34px;height:34px;border-radius:50%;border:none;cursor:pointer;background:rgba(0,0,0,.06);color:inherit;font-size:1rem;font-weight:900}'
      + '.pp-t{flex:1;font-weight:900;font-size:1rem;text-align:start}'
      + '.pp-b{flex:1;overflow:auto;padding:14px 14px 30px;width:100%;max-width:720px;margin:0 auto}'
      + '.pp-hero{text-align:center;padding:2px 0 6px}'
      + '.pp-photo{width:96px;height:96px;margin:0 auto 10px;border-radius:50%;position:relative;display:grid;place-items:center;'
      + 'font-size:2.6rem;background:linear-gradient(135deg,#EDE5FF,#FDE7EF)}'
      + '.pp-photo img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover}'
      + '.pp-cam{position:absolute;bottom:-3px;left:-3px;width:30px;height:30px;border-radius:50%;border:2px solid #fff;'
      + 'background:var(--primary,#1E6B49);color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}'
      + '.pp-name{font-size:1.1rem;font-weight:900}'
      + '.pp-sub{font-size:.76rem;font-weight:800;color:#8f8499;margin-top:3px}'
      + '.pp-chips{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:9px}'
      + '.pp-chip{font-size:.72rem;font-weight:900;padding:5px 11px;border-radius:999px;background:rgba(0,0,0,.05);color:#4a4250}'
      + '.pp-chip.p{background:color-mix(in srgb,var(--primary,#1E6B49) 14%,transparent);color:var(--primary,#1E6B49)}'
      + '.pp-chip.g{background:rgba(224,163,46,.16);color:#9a6a10}'
      + '.pp-sec{margin-top:16px}'
      + '.pp-sh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}'
      + '.pp-sh b{font-size:.86rem;font-weight:900}'
      + '.pp-sh span{font-size:.72rem;font-weight:800;color:#8f8499}'
      + '.pp-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
      + '.pp-fact{background:rgba(0,0,0,.045);border-radius:14px;padding:9px 11px;min-width:0}'
      + '.pp-lab{font-size:.68rem;font-weight:800;color:#8f8499}'
      + '.pp-val{font-size:.88rem;font-weight:900;margin-top:2px;color:#3a3340;overflow:hidden;text-overflow:ellipsis}'
      + '.pp-wide{background:rgba(0,0,0,.045);border-radius:14px;padding:10px 12px;margin-top:8px}'
      + '.pp-hrow{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.76rem;font-weight:900;color:#3a3340}'
      + '.pp-bar{height:8px;border-radius:999px;background:rgba(0,0,0,.08);margin-top:7px;overflow:hidden}'
      + '.pp-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#c9a6ff,#ff9ec4)}'
      + '.pp-chart{display:flex;align-items:flex-end;gap:6px;height:56px;margin-top:9px}'
      + '.pp-col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%}'
      + '.pp-col i{display:block;width:100%;border-radius:6px 6px 3px 3px;background:linear-gradient(180deg,#c9a6ff,#f2a7c3);min-height:4px}'
      + '.pp-col.z i{background:rgba(0,0,0,.10)}'
      + '.pp-axis{display:flex;gap:6px;margin-top:5px}'
      + '.pp-axis span{flex:1;text-align:center;font-size:.58rem;font-weight:800;color:#a99fae}'
      + '.pp-row{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:14px;margin-bottom:6px;'
      + 'background:rgba(0,0,0,.04);border:1px solid rgba(0,0,0,.05)}'
      + '.pp-row.tap{cursor:pointer}'
      + '.pp-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:.82rem;flex:none;'
      + 'background:color-mix(in srgb,var(--primary,#1E6B49) 15%,transparent);color:var(--primary,#1E6B49)}'
      + '.pp-main{flex:1;min-width:0}'
      + '.pp-nm{font-weight:900;font-size:.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.pp-meta{font-size:.72rem;font-weight:700;color:#8f8499;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.pp-chipv{font-size:.7rem;font-weight:900;padding:3px 8px;border-radius:999px;flex:none;'
      + 'background:color-mix(in srgb,var(--primary,#1E6B49) 14%,transparent);color:var(--primary,#1E6B49)}'
      + '.pp-chipv.bad{background:rgba(192,57,43,.12);color:#c0392b}'
      + '.pp-player{position:sticky;top:0;z-index:2;margin:0 0 10px;padding:10px 12px;border-radius:16px;display:none;'
      + 'background:color-mix(in srgb,var(--primary,#1E6B49) 9%,var(--card-bg,#fff));border:1px solid color-mix(in srgb,var(--primary,#1E6B49) 20%,transparent)}'
      + '.pp-player.show{display:block}'
      + '.pp-ptitle{font-weight:900;font-size:.82rem;margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      + '.pp-prow{display:flex;align-items:center;gap:10px}'
      + '.pp-play{width:40px;height:40px;border-radius:50%;border:none;cursor:pointer;color:#fff;flex:none;display:grid;place-items:center;'
      + 'background:var(--primary,#1E6B49)}'
      + '.pp-time{font-size:.74rem;font-weight:900;color:#8f8499;flex:none;direction:ltr}'
      + '.pp-seek{flex:1;accent-color:var(--primary,#1E6B49)}'
      + '.pp-note{font-size:.72rem;font-weight:800;color:#8f8499;margin-top:5px}'
      + '.pp-empty{text-align:center;font-size:.82rem;font-weight:800;color:#a99fae;padding:18px 6px;line-height:1.9}'
      + '.pp-lock{text-align:center;padding:26px 10px}'
      + '.pp-lock .pp-emoji{font-size:2.2rem}'
      + '.pp-lock p{font-size:.84rem;font-weight:800;color:#8f8499;margin-top:10px;line-height:1.9}'
      + '@media (max-width:340px){.pp-grid{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }
  function ic(name, size, color){
    var c = color || 'currentColor', w = size || 20;
    var body = {
      cam: '<path d="M4 8.5h3l1.5-2h7L17 8.5h3v10H4z"/><circle cx="12" cy="13" r="3.4"/>',
      play: '<path d="M8 5.6l10 6.4-10 6.4z" fill="' + c + '" stroke="none"/>',
      pause: '<rect x="7.4" y="5.6" width="3.4" height="12.8" rx="1" fill="' + c + '" stroke="none"/><rect x="13.2" y="5.6" width="3.4" height="12.8" rx="1" fill="' + c + '" stroke="none"/>'
    }[name] || '';
    return '<svg viewBox="0 0 24 24" width="' + w + '" height="' + w + '" fill="none" stroke="' + c + '" stroke-width="2" '
      + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block">' + body + '</svg>';
  }

  /* ---------- بيانات ---------- */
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
  var QUIZ = null;
  function quizCounts(cl){
    if(QUIZ) return Promise.resolve(QUIZ);
    return cl.rpc('get_quiz_counts', { p_pass: 60 }).then(function(r){
      var m = {};
      if(r && Array.isArray(r.data)) r.data.forEach(function(x){ m[String(x.full_name || '').trim()] = x; });
      QUIZ = m;
      return m;
    }, function(){ QUIZ = {}; return {}; });
  }
  var BOARD = null, BOARD_AT = 0;
  function board(cl){
    if(BOARD && Date.now() - BOARD_AT < 120000) return Promise.resolve(BOARD);
    return cl.rpc('get_honor_board', { p_limit: 500 }).then(function(r){
      var rows = (r && Array.isArray(r.data)) ? r.data.slice() : [];
      BOARD = rows; BOARD_AT = Date.now();
      return rows;
    }, function(){ return []; });
  }
  function pointsOf(st, quizzes){
    try{
      if(typeof ptsCfg !== 'function' || !st) return null;
      var c = ptsCfg();
      var x = (quizzes && quizzes[String(st.full_name || '').trim()]) || {};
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
  function levelOf(ex, lp, lmap){
    var maxLv = 0;
    (ex || []).forEach(function(e){ if(Number(e.level) > maxLv) maxLv = Number(e.level); });
    (lp || []).forEach(function(p){ var v = Number(lmap[p.lesson_id]) || 0; if(v > maxLv) maxLv = v; });
    return maxLv;
  }

  /* ---------- تسجيلات ---------- */
  function idxRead(){
    try{ var a = JSON.parse(localStorage.getItem('acc_takes_v1') || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; }
  }
  function idbGet(k){
    return new Promise(function(res){
      try{
        var r = indexedDB.open('acc_takes_db', 1);
        r.onupgradeneeded = function(){ try{ if(!r.result.objectStoreNames.contains('takes')) r.result.createObjectStore('takes'); }catch(e){} };
        r.onsuccess = function(){ try{ var t = r.result.transaction('takes', 'readonly'); var q = t.objectStore('takes').get(k); q.onsuccess = function(){ res(q.result || null); }; q.onerror = function(){ res(null); }; }catch(e){ res(null); } };
        r.onerror = function(){ res(null); };
      }catch(e){ res(null); }
    });
  }
  async function cloudTakes(code){
    var cl = sb(), out = [];
    if(!cl || !code) return out;
    try{
      var r = await cl.storage.from('accent-audio').list('takes/' + code, { limit: 200, sortBy: { column: 'name', order: 'desc' } });
      var kids = (r && r.data) || [];
      var jobs = [];
      kids.forEach(function(f){
        if(!f || !f.name) return;
        if(/\.[a-z0-9]+$/i.test(f.name)) return;
        jobs.push(cl.storage.from('accent-audio').list('takes/' + code + '/' + f.name, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
          .then(function(rr){ return { lesson: f.name, files: (rr && rr.data) || [] }; }, function(){ return null; }));
      });
      var all = await Promise.all(jobs);
      all.forEach(function(j){
        if(!j) return;
        (j.files || []).forEach(function(fl){
          if(!fl || !/\.(webm|m4a|mp4|ogg|wav)$/i.test(fl.name || '')) return;
          var p = 'takes/' + code + '/' + j.lesson + '/' + fl.name;
          var ts = Number(String(fl.name).replace(/\D/g, '').slice(0, 13)) || (fl.created_at ? new Date(fl.created_at).getTime() : 0);
          var url = '', jurl = '';
          try{ url = cl.storage.from('accent-audio').getPublicUrl(p).data.publicUrl; }catch(e){}
          var stem = fl.name.replace(/\.[a-z0-9]+$/i, '');
          var jm = (j.files || []).filter(function(x){ return /\.json$/i.test(x.name || '') && (x.name || '').indexOf(stem) === 0; })[0];
          if(jm){ try{ jurl = cl.storage.from('accent-audio').getPublicUrl('takes/' + code + '/' + j.lesson + '/' + jm.name).data.publicUrl; }catch(e){} }
          out.push({ path: p, lesson: j.lesson, at: ts, url: url, jurl: jurl, from: 'cloud' });
        });
      });
    }catch(e){}
    return out;
  }
  function localTakes(code){
    if(!code) return [];
    return idxRead().filter(function(r){ return String(r.code) === String(code); })
      .map(function(r){ return { path: r.path, lesson: r.lesson, line: r.line || null, at: r.at, score: r.score, from: 'local', url: '' }; });
  }

  /* ---------- الصفحة ---------- */
  function page(){
    if(PG) return PG;
    css();
    PG = document.createElement('div');
    PG.id = 'accProfile';
    PG.setAttribute('role', 'dialog');
    PG.innerHTML = '<div class="pp-h"><button type="button" class="pp-x" id="ppX" aria-label="قفل">✕</button>'
      + '<div class="pp-t" id="ppTitle">البروفايل</div></div>'
      + '<div class="pp-b" id="ppBody"></div>';
    document.body.appendChild(PG);
    PG.querySelector('#ppX').onclick = close;
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') close(); });
    return PG;
  }
  function close(){
    try{ if(PG) PG.classList.remove('show'); }catch(e){}
    CUR = null;
    try{ if(AUDIO){ AUDIO.pause(); AUDIO.removeAttribute('src'); } }catch(e){}
  }
  function photoLocal(code){
    try{ return localStorage.getItem('acc_avatar_' + code) || ''; }catch(e){ return ''; }
  }
  function photoRemote(code){
    var cl = sb(); if(!cl || !code) return '';
    try{ return cl.storage.from('accent-audio').getPublicUrl('takes/_avatars/' + code + '.jpg').data.publicUrl; }catch(e){ return ''; }
  }

  function heroHtml(name, code, opts){
    var anim = animalOf(name);
    var local = opts.own ? photoLocal(code) : '';
    var remote = code ? photoRemote(code) : '';
    var src = local || remote;
    return '<div class="pp-hero">'
      + '<div class="pp-photo" id="ppPhoto">'
      + '<span id="ppInit">' + anim + '</span>'
      + (src ? '<img id="ppImg" src="' + esc(src) + '" alt="" onerror="this.style.display=\'none\'">' : '<img id="ppImg" alt="" style="display:none">')
      + (opts.own ? '<button type="button" class="pp-cam" id="ppCam" aria-label="غيّر الصورة">' + ic('cam', 15, '#fff') + '</button>'
                  + '<input type="file" id="ppFile" accept="image/*" hidden>' : '')
      + '</div>'
      + '<div class="pp-name">' + esc(name) + '</div>'
      + '<div class="pp-sub" id="ppSub"></div>'
      + '<div class="pp-chips" id="ppChips"></div>'
      + '</div>';
  }
  function wirePhoto(name, code){
    var file = document.getElementById('ppFile'), cam = document.getElementById('ppCam');
    if(!file || !cam) return;
    cam.onclick = function(){ try{ file.click(); }catch(e){} };
    file.onchange = function(){
      var f = file.files && file.files[0];
      if(!f) return;
      try{
        var url = URL.createObjectURL(f);
        var img = new Image();
        img.onload = function(){
          try{
            var S = 320, cv = document.createElement('canvas');
            cv.width = S; cv.height = S;
            var ctx = cv.getContext('2d');
            var side = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
            var data = cv.toDataURL('image/jpeg', 0.82);
            try{ localStorage.setItem('acc_avatar_' + code, data); }catch(e){}
            var im = document.getElementById('ppImg');
            if(im){ im.src = data; im.style.display = 'block'; }
            var cl = sb();
            if(cl && cl.storage){
              try{
                var bin = atob(data.split(',')[1]);
                var arr = new Uint8Array(bin.length);
                for(var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
                var blob = new Blob([arr], { type: 'image/jpeg' });
                cl.storage.from('accent-audio').upload('takes/_avatars/' + code + '.jpg', blob, { contentType: 'image/jpeg', upsert: true })
                  .then(function(){}, function(){});
              }catch(e){}
            }
            try{ URL.revokeObjectURL(url); }catch(e){}
          }catch(e){}
        };
        img.src = url;
      }catch(e){}
    };
  }

  function factsHtml(d){
    var exN = d.exams ? d.exams.length : null, lpN = d.progress ? d.progress.length : null;
    var graded = 0, sum = 0, best = 0;
    (d.exams || []).forEach(function(e){
      if(e.disqualified) return;
      if(typeof e.percentage === 'number'){ sum += e.percentage; graded++; if(e.percentage > best) best = e.percentage; }
    });
    var avg = graded ? Math.round(sum / graded) : null;
    var opens = d.st ? (Number(d.st.total_opens) || 0) : 0;
    var DAY = 86400000, now = Date.now(), seenDay = {};
    function addDay(t){ if(!t || now - t > 28 * DAY) return; var dd = new Date(t); seenDay[dd.getFullYear() + '-' + (dd.getMonth() + 1) + '-' + dd.getDate()] = 1; }
    var last = 0;
    (d.exams || []).forEach(function(e){ var t = Date.parse(e.created_at || '') || 0; addDay(t); if(t > last) last = t; });
    (d.progress || []).forEach(function(p){ var t = Date.parse(p.updated_at || '') || 0; addDay(t); if(t > last) last = t; });
    var seen = d.st && d.st.last_seen_at ? (Date.parse(d.st.last_seen_at) || 0) : 0;
    if(seen){ addDay(seen); if(seen > last) last = seen; }
    var rate = Math.round(Object.keys(seenDay).length / 28 * 100);
    var weeks = [0, 0, 0, 0, 0, 0];
    function bump(t){
      if(!t) return;
      var a = Math.floor((now - t) / DAY);
      if(a < 0 || a >= 42) return;
      var w = 5 - Math.floor(a / 7);
      if(w < 0) w = 0;
      weeks[w] += 1;
    }
    (d.exams || []).forEach(function(e){ bump(Date.parse(e.created_at || '') || 0); });
    (d.progress || []).forEach(function(p){ bump(Date.parse(p.updated_at || '') || 0); });
    var hasAny = weeks.some(function(v){ return v > 0; });
    var wmax = Math.max.apply(null, weeks.concat([1]));
    var bars = weeks.map(function(v){ return '<div class="pp-col' + (v ? '' : ' z') + '"><i style="height:' + (v ? Math.max(8, Math.round(v / wmax * 100)) : 0) + '%"></i></div>'; }).join('');
    var axis = ['٦', '٥', '٤', '٣', '٢', '١'].map(function(t){ return '<span>' + t + '</span>'; }).join('');
    var facts = '<div class="pp-grid">'
      + '<div class="pp-fact"><div class="pp-lab">الامتحانات</div><div class="pp-val">'
      + (exN === null ? 'مش باين' : (exN ? arPlural(exN, 'امتحان واحد', 'امتحانين', 'امتحانات', 'امتحان') : 'مفيش امتحانات')) + '</div></div>'
      + '<div class="pp-fact"><div class="pp-lab">الدروس</div><div class="pp-val">'
      + (lpN === null ? 'مش باين' : (lpN ? arPlural(lpN, 'درس واحد', 'درسين', 'دروس', 'درس') : 'لسه مفتحش دروس')) + '</div></div>'
      + '<div class="pp-fact"><div class="pp-lab">فتح التطبيق</div><div class="pp-val">'
      + (d.st ? (opens ? arPlural(opens, 'مرة واحدة', 'مرتين', 'مرات', 'مرة') : 'لسه مابدأش') : 'مش باين') + '</div></div>'
      + '<div class="pp-fact"><div class="pp-lab">متوسط الدرجات</div><div class="pp-val">' + (avg === null ? 'مفيش امتحانات' : (arNum(Math.round(avg)) + '٪')) + '</div></div>'
      + '</div>'
      + '<div class="pp-wide"><div class="pp-hrow"><span>نسبة النشاط (٤ أسابيع)</span><b>' + arNum(Math.round(rate)) + '٪</b></div>'
      + '<div class="pp-bar"><i style="width:' + (rate ? Math.max(3, rate) : 0) + '%"></i></div></div>'
      + '<div class="pp-wide"><div class="pp-hrow"><span>نشاطه آخر ٦ أسابيع</span><b>آخر نشاط: ' + esc(ago(last)) + '</b></div>'
      + (hasAny ? ('<div class="pp-chart">' + bars + '</div><div class="pp-axis">' + axis + '</div>')
                : '<div class="pp-empty">مفيش نشاط في آخر ٦ أسابيع</div>')
      + '</div>';
    return { html: facts, avg: avg, best: best, graded: graded, exN: exN, last: last, rate: rate };
  }

  function examsHtml(exams){
    var list = (exams || []).slice().sort(function(a, b){ return (Date.parse(b.created_at || '') || 0) - (Date.parse(a.created_at || '') || 0); });
    var graded = 0, sum = 0, best = 0;
    list.forEach(function(e){
      if(e.disqualified) return;
      if(typeof e.percentage === 'number'){ sum += e.percentage; graded++; if(e.percentage > best) best = e.percentage; }
    });
    var head = '<div class="pp-sh"><b>الامتحانات</b><span>' + (list.length ? (arNum(list.length) + ' امتحان · متوسط ' + arNum(graded ? Math.round(sum / graded) : 0) + '٪ · أعلى ' + arNum(Math.round(best)) + '٪') : '') + '</span></div>';
    if(!list.length) return head + '<div class="pp-empty">لسه مفيش امتحانات.</div>';
    return head + list.map(function(e){
      var pct = typeof e.percentage === 'number' ? e.percentage : null;
      return '<div class="pp-row"><div class="pp-av">' + (e.level ? arNum(e.level) : '؟') + '</div>'
        + '<div class="pp-main"><div class="pp-nm">' + esc('اختبار ' + (lvlName(e.level) || 'مستوى')) + '</div>'
        + '<div class="pp-meta">' + esc(dayLabel(Date.parse(e.created_at || '') || 0)) + (e.disqualified ? ' · ملغي' : '') + '</div></div>'
        + '<span class="pp-chipv' + (pct !== null && pct < 60 ? ' bad' : '') + '">' + (pct === null ? '—' : (arNum(Math.round(pct)) + '٪')) + '</span></div>';
    }).join('');
  }

  /* ٢٦ ديسمبر (طلب المستر): سطر بالكلام العادي — «سجلت كذا في درس كذا، آخر واحد ...» */
  function fillSum(rows){
    var el = document.getElementById('ppTakesSum');
    if(!el) return;
    rows = rows || [];
    if(!rows.length){ el.textContent = 'لسه مسجلتش حاجة.'; return; }
    var lessons = {}, lines = 0;
    rows.forEach(function(r){ if(r.lesson && r.lesson !== 'x') lessons[r.lesson] = 1; if(r.line) lines++; });
    var last = rows[0] && rows[0].at ? dayLabel(rows[0].at) : '';
    el.textContent = 'سجلت ' + arNum(rows.length) + ' تسجيل في ' + arNum(Object.keys(lessons).length) + ' درس'
      + (lines ? (' · ' + arNum(lines) + ' سطر') : '') + (last ? (' · آخر واحد ' + last) : '');
  }
  /* ٢٦ ديسمبر (طلب المستر بالاسم): لكل درس — كام تسجيل وآخر مرة سجل */
  function fillByLesson(rows){
    var el = document.getElementById('ppTakesByLesson');
    if(!el) return;
    rows = (rows || []).filter(function(r){ return r && r.at; });
    if(!rows.length){ el.innerHTML = ''; return; }
    var map = {};
    rows.forEach(function(r){
      var k = r.lesson || 'x';
      if(!map[k]) map[k] = { n: 0, last: 0 };
      map[k].n++;
      if(r.at > map[k].last) map[k].last = r.at;
    });
    var keys = Object.keys(map).sort(function(a, b){ return map[b].last - map[a].last; });
    el.innerHTML = keys.map(function(k){
      return '<div class="pp-bl"><span class="pp-bln">' + esc(lessonLabel(k)) + '</span>'
        + '<span class="pp-blc">' + arNum(map[k].n) + ' تسجيل</span>'
        + '<span class="pp-bld">' + esc(dayLabel(map[k].last)) + '</span></div>';
    }).join('');
  }
  /* أوفلاين: البروفايل بيترسم من اللي على الجهاز (تسجيلاتك المحفوظة) من غير نت */
  function renderLocal(name, code, king){
    var body = document.getElementById('ppBody');
    if(!body) return;
    /* تسجيلات الجهاز ده كلها بتاعة صاحبه — حتى اللي اتسجلت قبل ما يدخل باسمه (unnamed) */
    var seen = {}, rows = [];
    localTakes(code).concat(localTakes('unnamed')).forEach(function(r){
      if(!r || !r.at || seen[r.path]) return;
      seen[r.path] = 1; rows.push(r);
    });
    rows = rows.sort(function(a, b){ return b.at - a.at; }).slice(0, 60);
    body.innerHTML = heroHtml(name, code, { own: true })
      + '<div class="pp-sec"><div class="pp-offline">مفيش نت دلوقتي — ده اللي محفوظ على جهازك.</div>'
      + '<div class="pp-sum" id="ppTakesSum"></div></div>'
      + '<div class="pp-sec" id="ppTakesSec">' + takesHtml(null) + '</div>';
    var n = document.getElementById('ppTakesN');
    if(n) n.textContent = rows.length ? (arNum(rows.length) + ' تسجيل') : '';
    fillSum(rows);
    fillByLesson(rows);
    wireTakes(rows);
  }
  /* mc-l1-3 -> «درس ٣» بدل الكود الخام */
  function lessonLabel(id){
    var m = /^mc-l(\d+)-(\d+)$/.exec(String(id || ''));
    if(m) return 'درس ' + arNum(m[2]);
    if(!id || id === 'x') return 'درس';
    return 'درس ' + String(id);
  }
  function takesHtml(count){
    return '<div class="pp-sh"><b>التسجيلات</b><span id="ppTakesN">' + (count == null ? '' : (count ? arNum(count) + ' تسجيل' : '')) + '</span></div>'
      + '<div class="pp-player" id="ppPlayer"><div class="pp-ptitle" id="ppPTitle">—</div>'
      + '<div class="pp-prow"><button type="button" class="pp-play" id="ppPlay">' + ic('play', 16, '#fff') + '</button>'
      + '<input type="range" class="pp-seek" id="ppSeek" min="0" max="1000" value="0">'
      + '<span class="pp-time" id="ppTime">0:00</span></div>'
      + '<div class="pp-note" id="ppNote"></div></div>'
      + '<div class="pp-sum" id="ppTakesSum"></div>'
      + '<div class="pp-by" id="ppTakesByLesson"></div>'
      + '<div id="ppTakes"><div class="pp-empty">بجيب التسجيلات…</div></div>';
  }
  function fmtT(s){
    try{ s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }catch(e){ return '0:00'; }
  }
  function wireTakes(rows){
    var box = document.getElementById('ppTakes');
    var player = document.getElementById('ppPlayer');
    if(!box || !player) return;
    var au = document.createElement('audio');
    au.preload = 'none';
    player.appendChild(au);
    AUDIO = au;
    var btn = document.getElementById('ppPlay'), seek = document.getElementById('ppSeek'),
        tEl = document.getElementById('ppTime'), title = document.getElementById('ppPTitle'), note = document.getElementById('ppNote');
    function paint(){
      tEl.textContent = fmtT(au.currentTime) + ' / ' + fmtT(au.duration || 0);
      if(au.duration) seek.value = String(Math.round(au.currentTime / au.duration * 1000));
      btn.innerHTML = au.paused ? ic('play', 16, '#fff') : ic('pause', 16, '#fff');
    }
    au.onloadedmetadata = paint; au.ontimeupdate = paint; au.onplay = paint; au.onpause = paint;
    au.onended = function(){ btn.innerHTML = ic('play', 16, '#fff'); };
    btn.onclick = function(){ try{ if(au.paused) au.play(); else au.pause(); }catch(e){} };
    seek.oninput = function(){ try{ if(au.duration) au.currentTime = (Number(seek.value) / 1000) * au.duration; }catch(e){} };
    if(!rows.length){ box.innerHTML = '<div class="pp-empty">لسه مفيش تسجيلات.</div>'; return; }
    box.innerHTML = rows.map(function(r, i){
      var sc = (r.score == null) ? '' : ('<span class="pp-chipv' + (r.score < 60 ? ' bad' : '') + '">' + arNum(r.score) + '</span>');
      return '<div class="pp-row tap" data-i="' + i + '"><div class="pp-av">' + ic('play', 12, '#1E6B49') + '</div>'
        + '<div class="pp-main"><div class="pp-nm">' + esc(lessonLabel(r.lesson)) + (r.line ? (' · سطر ' + arNum(r.line)) : '') + '</div>'
        + '<div class="pp-meta">' + esc(dayLabel(r.at)) + '</div></div>' + sc + '</div>';
    }).join('');
    box.onclick = async function(e){
      var row = e.target && e.target.closest ? e.target.closest('.pp-row[data-i]') : null;
      if(!row) return;
      var r = rows[Number(row.getAttribute('data-i'))];
      if(!r) return;
      var url = r.url;
      if(!url){ var blob = await idbGet(r.path); if(blob){ try{ url = URL.createObjectURL(blob); }catch(x){ url = ''; } } }
      if(!url){ note.textContent = 'التسجيل ده مش متاح للتشغيل دلوقتي.'; player.classList.add('show'); return; }
      CUR_URL = url;
      title.textContent = lessonLabel(r.lesson) + (r.line ? (' · سطر ' + arNum(r.line)) : '') + ' · ' + dayLabel(r.at);
      note.textContent = (r.score == null) ? '' : ('الدرجة: ' + arNum(r.score) + ' / 100');
      player.classList.add('show');
      try{ au.src = url; au.play(); }catch(x){}
    };
  }

  /* ---------- مين مسموح يفتح مين ---------- */
  var MY_LEVEL = null;
  async function myLevel(cl){
    if(MY_LEVEL !== null) return MY_LEVEL;
    var code = myCode();
    if(!code){ MY_LEVEL = 0; return 0; }
    try{
      var r = await Promise.all([
        cl.from('exam_results').select('level').eq('student_code', code),
        cl.from('lesson_progress').select('lesson_id').eq('student_code', code),
        lessonLevelMap(cl)
      ]);
      MY_LEVEL = levelOf((r[0] && r[0].data) || [], (r[1] && r[1].data) || [], r[2] || {});
    }catch(e){ MY_LEVEL = 0; }
    return MY_LEVEL;
  }
  function seedNames(){
    try{ return (window.__seedNames && window.__seedNames()) || []; }catch(e){ return []; }
  }

  async function open(row){
    var cl = sb();
    if(!cl){ return; }
    var name = String((row && row.full_name) || '').trim();
    if(!name) return;
    var p = page();
    CUR = { name: name };
    p.classList.add('show');
    document.getElementById('ppTitle').textContent = (name === myName()) ? 'بروفايلي' : 'بروفايل الطالب';
    var body = document.getElementById('ppBody');
    body.scrollTop = 0;
    body.innerHTML = '<div class="pp-empty">بجيب بياناته…</div>';

    var king = isKing();
    var mine = (name === myName());
    var seeded = seedNames().indexOf(name) > -1;
    if(seeded){
      var sp = null;
      try{ sp = window.__seedProfile ? window.__seedProfile(name) : null; }catch(e){ sp = null; }
      if(!sp){
        body.innerHTML = '<div class="pp-lock"><div class="pp-emoji">🔒</div><p>البروفايل ده مش متاح من حسابك.</p></div>';
        return;
      }
      renderSeeded(name, sp, king);
      return;
    }

    var st = null;
    try{
      var r = await cl.from('students').select('id,student_code,status,device_id,created_at,full_name,total_opens,total_words_heard,total_sentences_heard,total_seconds_active,last_seen_at,exam_allowed_1,exam_allowed_2,exam_allowed_3').eq('full_name', name).limit(1);
      st = (r && r.data && r.data[0]) || null;
    }catch(e){ st = null; }
    if(!st){
      /* مفيش نت أو مفيش صف للطالب: صاحب الحساب بيشوف تسجيلاته المحفوظة على الجهاز */
      if(mine || king){ renderLocal(name, mine ? myCode() : '', king); return; }
      body.innerHTML = '<div class="pp-lock"><div class="pp-emoji">🤷</div><p>مفيش بيانات للطالب ده.</p></div>';
      return;
    }
    var code = String(st.student_code || '');

    var data = { st: st, exams: null, progress: null };
    try{
      var rr = await Promise.all([
        cl.from('exam_results').select('level,percentage,total,score,created_at,disqualified,cert_name').eq('student_code', code),
        cl.from('lesson_progress').select('lesson_id,updated_at,passed').eq('student_code', code),
        lessonLevelMap(cl),
        quizCounts(cl)
      ]);
      data.exams = (rr[0] && rr[0].data) || [];
      data.progress = (rr[1] && rr[1].data) || [];
      data.lmap = rr[2] || {};
      data.quizzes = rr[3] || {};
    }catch(e){ data.exams = data.exams || []; data.progress = data.progress || []; data.lmap = {}; data.quizzes = {}; }

    var lvl = levelOf(data.exams || [], data.progress || [], data.lmap || {});

    if(!king && !mine){
      var allowed = false;
      try{
        var rows = await board(cl);
        var top = rows.slice(0, 10).map(function(x){ return String(x.full_name || '').trim(); });
        if(top.indexOf(name) > -1) allowed = true;
      }catch(e){}
      if(!allowed){
        var ml = await myLevel(cl);
        if(ml && lvl && ml === lvl) allowed = true;
      }
      if(!allowed){
        body.innerHTML = '<div class="pp-lock"><div class="pp-emoji">' + animalOf(name) + '</div>'
          + '<div class="pp-name" style="margin-top:8px">' + esc(name) + '</div>'
          + '<p>البروفايل ده مش متاح من حسابك.<br>بتقدر تفتح بروفايل العشرة الأوائل وزملايك في نفس مستواك.</p></div>';
        return;
      }
    }

    var pts = pointsOf(st, data.quizzes);
    var seen = st.last_seen_at ? (Date.parse(st.last_seen_at) || 0) : 0;
    var active = !!seen && (Date.now() - seen) < 7 * 86400000;
    var f = factsHtml(data);

    var canTakes = mine || king;   /* التسجيلات ملك صاحبها والمستر بس */
    var html = heroHtml(name, code, { own: mine || king })
      + '<div class="pp-sec">' + f.html + '</div>'
      + (canTakes ? ('<div class="pp-sec" id="ppTakesSec">' + takesHtml(null) + '</div>') : '')
      + '<div class="pp-sec" id="ppExamsSec">' + examsHtml(data.exams) + '</div>';
    body.innerHTML = html;

    var sub = document.getElementById('ppSub');
    if(sub) sub.textContent = (active ? 'نشيط الأسبوع ده ✨' : 'بعيد عننا شوية 🌙') + ((mine || king) && code ? (' · ' + code) : '');
    var chips = document.getElementById('ppChips');
    if(chips){
      var c = [];
      c.push('<span class="pp-chip p">' + esc(lvlName(lvl) || 'لسه مبدأش') + '</span>');
      if(pts !== null) c.push('<span class="pp-chip g">' + arNum(Math.round(pts)) + ' نقطة</span>');
      c.push('<span class="pp-chip">' + esc(f.graded ? ('متوسط ' + arNum(Math.round(f.avg)) + '٪') : 'مفيش امتحانات') + '</span>');
      chips.innerHTML = c.join('');
    }
    wirePhoto(name, code);

    if(!canTakes) return;
    /* التسجيلات: المحلي (لو هو) + السحابة، الأحدث الأول */
    var rows = [];
    var cloud = await cloudTakes(code);
    if(CUR && CUR.name !== name) return;
    try{
      var want = cloud.filter(function(r){ return r.jurl; }).slice(0, 40);
      await Promise.all(want.map(function(r){
        return fetch(r.jurl, { cache: 'no-store' }).then(function(x){ return x.json(); }).then(function(j){
          if(j && typeof j.score === 'number') r.score = j.score;
        }, function(){});
      }));
    }catch(e){}
    var byPath = {};
    cloud.forEach(function(r){ byPath[r.path] = 1; rows.push(r); });
    var local = (mine || king) ? localTakes(code) : [];
    local.forEach(function(r){
      if(byPath[r.path]){ rows.forEach(function(x){ if(x.path === r.path && r.score != null) x.score = r.score; }); return; }
      rows.push(r);
    });
    rows = rows.filter(function(r){ return r.at; }).sort(function(a, b){ return b.at - a.at; }).slice(0, 60);
    var n = document.getElementById('ppTakesN');
    if(n) n.textContent = rows.length ? (arNum(rows.length) + ' تسجيل') : '';
    fillSum(rows);
    fillByLesson(rows);
    wireTakes(rows);
  }

  function renderSeeded(name, sp, king){
    var body = document.getElementById('ppBody');
    var now = Date.now(), D = 86400000, prog = [];
    for(var i = 0; i < sp.lessons; i++) prog.push({ lesson_id: i, updated_at: new Date(now - (((i * 3) % 40) + 1) * D).toISOString() });
    var st = { full_name: name, total_opens: sp.opens, last_seen_at: new Date(sp.lastAt).toISOString(),
               created_at: new Date(now - (40 + sp.level * 25) * D).toISOString(),
               total_seconds_active: (sp.minutes || 0) * 60, total_words_heard: sp.words, total_sentences_heard: sp.sentences };
    var f = factsHtml({ st: st, exams: sp.exams, progress: prog, lmap: {} });
    body.innerHTML = heroHtml(name, '', { own: false })
      + '<div class="pp-sec">' + f.html + '</div>'
      + '<div class="pp-sec" id="ppExamsSec">' + examsHtml(sp.exams) + '</div>';
    var seen = Date.parse(st.last_seen_at) || 0;
    var sub = document.getElementById('ppSub');
    if(sub) sub.textContent = (seen && (Date.now() - seen) < 7 * 86400000) ? 'نشيط الأسبوع ده ✨' : 'بعيد عننا شوية 🌙';
    var graded = 0, sum = 0;
    (sp.exams || []).forEach(function(e){ if(typeof e.percentage === 'number'){ sum += e.percentage; graded++; } });
    var chips = document.getElementById('ppChips');
    if(chips){
      chips.innerHTML = '<span class="pp-chip p">' + esc(lvlName(sp.level) || 'لسه مبدأش') + '</span>'
        + '<span class="pp-chip g">' + arNum(Math.round(sp.points)) + ' نقطة</span>'
        + (graded ? ('<span class="pp-chip">متوسط ' + arNum(Math.round(sum / graded)) + '٪</span>') : '<span class="pp-chip">مفيش امتحانات</span>');
    }
    if(king){
      var nmEl = document.querySelector('#accProfile .pp-name');
      if(nmEl && !nmEl.querySelector('.seed-dot')){
        var d = document.createElement('span'); d.className = 'seed-dot';
        d.setAttribute('title', 'حساب مزروع (بيظهر لك انت بس)');
        nmEl.appendChild(d);
      }
    }
  }

  window.__accProfile = open;
  window.__accProfileClose = close;

  /* كل ضغطة على اسم في لوحة الشرف تفتح الصفحة الجديدة */
  document.addEventListener('click', function(e){
    var el = e.target && e.target.closest ? e.target.closest('.honor-card .hp, .honor-card .honor-row') : null;
    if(!el) return;
    var nm = el.getAttribute('data-name');
    if(!nm) return;
    e.preventDefault(); e.stopPropagation();
    open({ full_name: nm });
  }, true);
})();
