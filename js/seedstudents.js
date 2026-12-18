
/* ===== طلبة مزروعين: بيظهروا في لوحة الشرف وقائمة الطلبة، عرض بس =====
   - مفيش أي صف في قاعدة البيانات، ومفيش أي حساب بيدخل.
   - المفتاح الوحيد: SEED_ON تحت. تقدر كمان تقفلهم من غير ما تعدّل الملف
     بـ window.__seedSet(false) — أو ترجّعهم بـ __seedSet(true).
   - نقطهم بتتحسب من أرقام اللوحة نفسها، فمش أرقام مخترعة من برة. */
(function(){
  'use strict';

  var SEED_ON = true;                 /* ← المفتاح الوحيد */
  var ROTATE_MS = 10 * 60 * 1000;     /* كل ١٠ دقايق يتغيّر مين ظاهر */
  var K_CYCLE = [5, 3, 1];            /* مرة ٥، مرة ٣، مرة ١ */

  var POOL = [
    { n: 'مريم عبد الرحمن', f: 1.05 },
    { n: 'يوسف شعبان',      f: 0.97 },
    { n: 'سلمى محمد علي',   f: 0.90 },
    { n: 'كريم مصطفى',      f: 0.84 },
    { n: 'نورهان سيد',      f: 0.78 },
    { n: 'أحمد جمال',       f: 0.72 },
    { n: 'هبة الله أشرف',   f: 0.67 },
    { n: 'مصطفى عادل',      f: 0.61 },
    { n: 'رنا إبراهيم',     f: 0.56 },
    { n: 'عمرو حسن',        f: 0.50 }
  ];

  function on(){
    if(!SEED_ON) return false;
    try{ if(localStorage.getItem('acc_seed_on') === '0') return false; }catch(e){}
    return true;
  }
  function isKing(){
    try{ if(typeof adminVerifiedNow === 'function' && adminVerifiedNow()) return true; }catch(e){}
    try{ if(document.body.classList.contains('is-king')) return true; }catch(e){}
    return false;
  }
  function esc(t){
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function css(){
    if(document.getElementById('accSeedCss')) return;
    var s = document.createElement('style'); s.id = 'accSeedCss';
    s.textContent = '.seed-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:#b98bff;'
      + 'margin-inline-start:5px;vertical-align:middle;opacity:.9;box-shadow:0 0 0 2px rgba(185,139,255,.18)}';
    document.head.appendChild(s);
  }

  /* ---------- مين ظاهر دلوقتي ---------- */
  function slot(){ return Math.floor(Date.now() / ROTATE_MS); }
  function visible(){
    if(!on()) return [];
    var s = slot();
    var k = K_CYCLE[s % K_CYCLE.length];
    var off = s % POOL.length;
    var out = [];
    for(var i = 0; i < k; i++) out.push(POOL[(off + i) % POOL.length]);
    return out;
  }

  /* ---------- تحويل نقطة مستهدفة لأرقام تشبه أرقام التطبيق ---------- */
  function cfgNow(){
    try{ if(typeof ptsCfg === 'function') return ptsCfg(); }catch(e){}
    return { open: 1, word: 0.2, sentence: 0.5, minute: 0, lesson: 5, quiz: 10, levelExam: 100 };
  }
  function fieldsFor(target){
    var c = cfgNow();
    var wO = Math.max(0, Number(c.open) || 0), wW = Math.max(0, Number(c.word) || 0),
        wS = Math.max(0, Number(c.sentence) || 0), wM = Math.max(0, Number(c.minute) || 0);
    var out = { opens: 0, words: 0, sentences: 0, minutes: 0 };
    out.opens = Math.min(140, Math.max(6, Math.round(target * 0.12 / (wO || 1))));
    var rest = Math.max(0, target - out.opens * wO);
    var tot = wW + wS + wM;
    if(tot > 0){
      if(wW) out.words = Math.max(1, Math.round(rest * 0.6 / wW));
      if(wS) out.sentences = Math.max(1, Math.round(rest * 0.3 / wS));
      if(wM) out.minutes = Math.max(1, Math.round(rest * 0.1 / wM));
    }
    return out;
  }
  function basePoints(real){
    var m = 0;
    (real || []).forEach(function(r){ var p = Number(r.points) || 0; if(p > m) m = p; });
    return m > 0 ? m : 600;
  }
  var LAST_BASE = 600;
  function seedRows(real){
    var base = basePoints(real);
    LAST_BASE = base;
    return visible().map(function(p, i){
      var target = Math.max(30, Math.round(base * p.f));
      var f = fieldsFor(target);
      return { full_name: p.n, opens: f.opens, words: f.words, sentences: f.sentences, minutes: f.minutes, points: target, __seed: true, __f: p.f, __i: i };
    });
  }

  /* ---------- دمجهم في لوحة الشرف (عرض بس، من غير أي لمس للـ RPC) ---------- */
  function wrapRpc(){
    var c = null;
    try{ c = (typeof _supabase !== 'undefined') ? _supabase : null; }catch(e){}
    if(!c || typeof c.rpc !== 'function' || c.rpc.__seedWrapped) return false;
    var orig = c.rpc.bind(c);
    var wrapped = function(fn, args){
      var p = orig(fn, args);
      if(String(fn) !== 'get_honor_board') return p;
      return p.then(function(res){
        try{
          if(!on() || !res || !Array.isArray(res.data)) return res;
          res.data = res.data.concat(seedRows(res.data));
        }catch(e){}
        return res;
      });
    };
    wrapped.__seedWrapped = true;
    c.rpc = wrapped;
    return true;
  }

  function paintDots(){
    if(!on() || !isKing()) return;
    css();
    var set = {};
    POOL.forEach(function(p){ set[p.n] = 1; });
    var nodes = document.querySelectorAll('#honorList [data-name], #honorMoreList [data-name], .honor-card [data-name]');
    Array.prototype.forEach.call(nodes, function(el){
      var nm = el.getAttribute('data-name') || '';
      if(!set[nm]) return;
      if(el.querySelector('.seed-dot')) return;
      var d = document.createElement('span');
      d.className = 'seed-dot';
      d.setAttribute('title', 'حساب مزروع (بيظهر لك انت بس)');
      var host = el;
      if(el.classList.contains('hp')){
        host = el.querySelector('.hp-name') || el;
        host.appendChild(d);
      } else if(el.classList.contains('honor-row')){
        host = el.querySelector('.honor-name') || el;
        host.insertBefore(d, host.firstChild);
      } else {
        el.appendChild(d);
      }
    });
  }
  function clearDots(){
    Array.prototype.forEach.call(document.querySelectorAll('.seed-dot'), function(d){ d.remove(); });
  }

  function wrapHonor(){
    if(typeof window.loadHonorBoard !== 'function' || window.loadHonorBoard.__seedWrapped) return false;
    var orig = window.loadHonorBoard;
    var w = async function(){
      var r = await orig.apply(this, arguments);
      try{ if(on()) paintDots(); else clearDots(); }catch(e){}
      return r;
    };
    w.__seedWrapped = true;
    window.loadHonorBoard = w;
    return true;
  }

  /* ---------- وقائمة الطلبة عند المستر: صفوف عرض بس، من غير أزرار ---------- */
  function rel(ts){
    var m = Math.floor((Date.now() - ts) / 60000);
    if(m < 2) return '🟢 متصل الآن';
    if(m < 60) return 'من ' + m + ' دقيقة';
    var h = Math.floor(m / 60);
    if(h < 24) return 'من ' + h + ' ساعة';
    return 'من ' + Math.floor(h / 24) + ' يوم';
  }
  function dur(sec){
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    if(h > 0) return h + ' س ' + m + ' د';
    if(m > 0) return m + ' دقيقة';
    return sec + ' ثانية';
  }
  function appendSeedRows(){
    if(!on() || !isKing()) return;
    var list = document.getElementById('studentsList');
    if(!list) return;
    Array.prototype.forEach.call(list.querySelectorAll('.student-row.seed-row'), function(x){ x.remove(); });
    var rows = visible();
    if(!rows.length) return;
    css();
    rows.forEach(function(p, i){
      var f = fieldsFor(Math.max(30, Math.round(600 * p.f)));
      var seen = Date.now() - (i < 2 ? (i + 1) * 60000 : (i + 1) * 5 * 3600000);
      var row = document.createElement('div');
      row.className = 'student-row seed-row';
      row.style.cssText = 'flex-direction:column;align-items:stretch;';
      row.innerHTML = '<div class="stu-top"><div><b>' + esc(p.n) + '<span class="seed-dot" title="حساب مزروع (بيظهر لك انت بس)"></span></b><br>'
        + '<span class="stu-phone">—</span></div>'
        + '<span class="student-status-pill ' + (i < 2 ? 'online' : 'offline') + '">' + (i < 2 ? '🟢 متصل الآن' : '⚪ غير متصل') + '</span></div>'
        + '<div class="stu-grid"><span>🕒 آخر ظهور: ' + rel(seen) + '</span>'
        + '<span>📅 أول دخول: ' + new Date(Date.now() - (30 + i * 9) * 86400000).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + '</span>'
        + '<span>🔁 مرات الدخول: ' + f.opens + '</span>'
        + '<span>⏱️ وقت المذاكرة: ' + dur((f.minutes || 0) * 60) + '</span>'
        + '<span>🔤 كلمات: ' + f.words + '</span>'
        + '<span>💬 جمل: ' + f.sentences + '</span></div>';
      list.appendChild(row);
    });
  }
  function wrapStudents(){
    if(typeof window.renderStudentsList !== 'function' || window.renderStudentsList.__seedWrapped) return false;
    var orig = window.renderStudentsList;
    var w = function(){
      var r = orig.apply(this, arguments);
      try{ appendSeedRows(); }catch(e){}
      return r;
    };
    w.__seedWrapped = true;
    window.renderStudentsList = w;
    return true;
  }

  /* ---------- تركيب + مفتاح سريع ---------- */
  function install(){
    var a = wrapRpc(), b = wrapHonor(), c = wrapStudents();
    return a || b || c;
  }
  install();
  var tries = 0;
  var t = setInterval(function(){
    tries++;
    var ok = install();
    if(ok || tries > 20) clearInterval(t);
  }, 700);

  window.__seedSet = function(v){
    try{ localStorage.setItem('acc_seed_on', v ? '1' : '0'); }catch(e){}
    clearDots();
    try{ if(typeof loadHonorBoard === 'function') loadHonorBoard(); }catch(e){}
    try{ if(typeof renderStudentsList === 'function') renderStudentsList(); }catch(e){}
    return on();
  };
  /* بروفايل كامل لأي اسم مزروع: نفس أرقام اللوحة + تفاصيل متسقة معاها */
  window.__seedProfile = function(name){
    var p = null;
    POOL.forEach(function(x){ if(x.n === name) p = x; });
    if(!p) return null;
    var target = Math.max(30, Math.round(LAST_BASE * p.f));
    var f = fieldsFor(target);
    var h = 0;
    for(var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 100000;
    var level = 1 + (h % 3);
    var nEx = 2 + (h % 5);
    var now = Date.now(), D = 86400000, exams = [];
    for(var j = 0; j < nEx; j++){
      var pct = 55 + ((h + j * 37) % 40);
      exams.push({ level: Math.min(level, 1 + (j % level)), percentage: pct, total: 40,
                   created_at: new Date(now - ((j + 1) * (3 + ((h + j) % 9))) * D).toISOString() });
    }
    return { name: name, points: target, level: level, exams: exams,
             lessons: 4 + (h % 22), opens: f.opens || (8 + h % 60),
             lastAt: now - ((h % 5) + 1) * D, rate: 12 + (h % 55),
             words: f.words, sentences: f.sentences, minutes: f.minutes };
  };
  window.__seedNames = function(){ return POOL.map(function(p){ return p.n; }); };
  window.__seedInfo = function(){
    return { on: on(), k: visible().length, names: visible().map(function(p){ return p.n; }), pool: POOL.length };
  };
})();
