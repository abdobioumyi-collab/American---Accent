/* ٢٦ ديسمبر: كورس المحادثات (المستوى الأول) جوه التطبيق — نفس بيانات الوكلاء اللي
   بنته: عشرة دروس، حوار شات، ترجمة تحت خط رفيع، ملاحظات مطوية، صور جوه الرسايل،
   وخمس أسئلة لكل درس. مفيش صوت ومفيش زرار تشغيل، والصفحة بتقول كده. */
(function(){
  'use strict';
  var D = window.CONV_COURSE || { lessons: [] };
  var LS = (D.lessons || []).slice();
  var CID = null;                 /* معرّف كورس المحادثة بتاعه — بيتلقط من القائمة نفسها */
  var CNAME = 'كورس المحادثة', CLVL = 1;
  var showAr = true;
  var openNotes = {};
  var answers = {};   /* "n:qi" -> {picked, right} */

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
      '.cc-wrap{direction:rtl;max-width:760px;margin:0 auto;padding:6px 4px 30px;font-family:Cairo,system-ui,sans-serif}',
      '.cc-head{display:flex;align-items:center;gap:10px;justify-content:space-between;margin:0 2px 14px}',
      '.cc-h1{font-size:1.05rem;font-weight:900;color:#1a1a1a;margin:0}',
      '.cc-sub{font-size:.72rem;color:#8b8b8b;font-weight:700;margin-top:2px}',
      '.cc-toggle{border:1px solid #e6e6e6;background:#fff;border-radius:999px;padding:6px 10px;font-family:inherit;font-size:.66rem;font-weight:800;color:#444;cursor:pointer;white-space:nowrap}',
      '.cc-toggle.on{background:#f3e8ff;border-color:#d8b4fe;color:#6b21a8}',
      '.cc-thread{direction:ltr;display:flex;flex-direction:column;gap:10px;margin-top:6px}',
      '.cc-row{display:flex;justify-content:flex-start}',
      '.cc-row.me{justify-content:flex-end}',
      '.cc-bub{max-width:78%;background:#fff;border:1px solid #ececec;border-radius:16px;padding:10px 13px 9px;box-shadow:0 2px 6px rgba(0,0,0,.03)}',
      '.cc-row.me .cc-bub{background:#6D28D9;border-color:#6D28D9}',
      '.cc-en{direction:ltr;text-align:left;font-size:17.5px;font-weight:600;line-height:1.45;color:#111}',
      '.cc-row.me .cc-en{color:#fff}',
      '.cc-ar{margin-top:7px;padding-top:7px;border-top:1px solid #efefef;direction:rtl;text-align:right;font-size:15px;font-weight:400;line-height:2.1;color:#6f6f6f;letter-spacing:normal}',
      '.cc-row.me .cc-ar{color:#e9dcff;border-top-color:rgba(255,255,255,.25)}',
      '.cc-wrap.no-ar .cc-ar{display:none}',
      '.cc-photo{margin-top:9px;border-radius:12px;overflow:hidden;border:1px solid #eee}',
      '.cc-photo img{display:block;width:100%;height:auto}',
      '.cc-cap{font-size:.68rem;color:#8a8a8a;font-weight:700;margin-top:4px;text-align:right;direction:rtl}',
      '.cc-note{margin-top:9px}',
      '.cc-note-tab{display:inline-flex;align-items:center;gap:6px;border:0;background:#f6f4ff;color:#5b21b6;border-radius:999px;padding:5px 10px;font-family:inherit;font-size:.68rem;font-weight:800;cursor:pointer}',
      '.cc-note-body{display:none;margin-top:7px;background:#faf8ff;border:1px dashed #ddd0f7;border-radius:12px;padding:9px 11px;font-size:.78rem;line-height:2;color:#3f3f46;direction:rtl;text-align:right}',
      '.cc-note.open .cc-note-body{display:block}',
      '.cc-note-t{font-weight:900;color:#4c1d95;margin-bottom:3px}',
      '.cc-q{margin-top:22px;background:#fff;border:1px solid #ececec;border-radius:16px;padding:14px}',
      '.cc-qh{font-size:.86rem;font-weight:900;color:#111;margin-bottom:4px}',
      '.cc-score{height:8px;background:#f1f1f1;border-radius:999px;overflow:hidden;margin:8px 0 4px}',
      '.cc-score i{display:block;height:100%;width:0;background:#6D28D9;transition:width .25s}',
      '.cc-score-t{font-size:.7rem;color:#777;font-weight:800}',
      '.cc-qi{margin-top:14px;padding-top:12px;border-top:1px solid #f1f1f1}',
      '.cc-prompt{font-size:.8rem;font-weight:800;color:#27272a;line-height:1.9;direction:rtl;text-align:right}',
      '.cc-gap{direction:ltr;text-align:left;font-size:.95rem;font-weight:700;color:#111;margin:6px 0}',
      '.cc-opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;direction:rtl}',
      '.cc-opt{border:1px solid #e4e4e7;background:#fff;border-radius:12px;padding:8px 12px;font-family:inherit;font-size:.8rem;font-weight:800;color:#3f3f46;cursor:pointer}',
      '.cc-opt.ok{background:#dcfce7;border-color:#86efac;color:#166534}',
      '.cc-opt.no{background:#fee2e2;border-color:#fca5a5;color:#991b1b}',
      '.cc-exp{display:none;margin-top:8px;font-size:.75rem;line-height:1.95;color:#52525b;background:#fafafa;border-radius:10px;padding:8px 10px;direction:rtl;text-align:right}',
      '.cc-exp.show{display:block}',
      '.cc-back{border:1px solid #e6e6e6;background:#fff;border-radius:999px;padding:6px 11px;font-family:inherit;font-size:.66rem;font-weight:800;color:#444;cursor:pointer;white-space:nowrap}',
      '@media (min-width:1024px){.cc-wrap{max-width:1000px}.cc-cols{display:grid;grid-template-columns:1.35fr .9fr;gap:22px;align-items:start}.cc-q{margin-top:0}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function lessonByN(n){ for(var i=0;i<LS.length;i++){ if(String(LS[i].n) === String(n)) return LS[i]; } return null; }

  function renderLesson(n){
    css();
    var les = lessonByN(n); var box = document.getElementById('wordsContainer');
    if(!les || !box) return;
    var h = '<div class="cc-wrap' + (showAr ? '' : ' no-ar') + '" data-cc="' + les.n + '">'
      + '<div class="cc-head"><div><div class="cc-h1">' + esc(les.title) + '</div>'
      + '<div class="cc-sub">اقرأ المحادثة · المستوى الأول · مفيش صوت في الدرس ده لسه</div></div>'
      + '<div style="display:flex;gap:8px"><button type="button" class="cc-toggle' + (showAr ? ' on' : '') + '" id="ccTr">' + (showAr ? 'الترجمة ظاهرة' : 'الترجمة مخفية') + '</button>'
      + '<button type="button" class="cc-back" id="ccBack">رجوع</button></div></div>'
      + '<div class="cc-cols"><div><div class="cc-thread">';
    les.lines.forEach(function(l, i){
      var mine = String(l.who) === 'me';
      h += '<div class="cc-row' + (mine ? ' me' : '') + '"><div class="cc-bub">'
        + '<div class="cc-en">' + esc(l.en) + '</div>'
        + '<div class="cc-ar">' + ar(l.ar) + '</div>';
      if(l.photo && (l.photo.uri || l.photo.file)){
        var src = l.photo.uri || ('photos/' + l.photo.file);
        h += '<div class="cc-photo"><img src="' + src + '" alt="' + esc(l.photo.alt || '') + '"></div>'
          + (l.photo.caption ? '<div class="cc-cap">' + ar(l.photo.caption) + '</div>' : '');
      }
      if(l.note && l.note.title){
        h += '<div class="cc-note" data-note="' + les.n + ':' + i + '">'
          + '<button type="button" class="cc-note-tab">ملاحظة</button>'
          + '<div class="cc-note-body"><div class="cc-note-t">' + ar(l.note.title) + '</div>' + ar(l.note.body || '') + '</div></div>';
      }
      h += '</div></div>';
    });
    h += '</div></div><div class="cc-q"><div class="cc-qh">أسئلة الدرس</div>'
      + '<div class="cc-score"><i id="ccScoreBar"></i></div><div class="cc-score-t" id="ccScoreT">0 من ' + (les.questions||[]).length + '</div>';
    (les.questions || []).forEach(function(q, qi){
      var key = les.n + ':' + qi;
      h += '<div class="cc-qi" data-q="' + key + '"><div class="cc-prompt">' + ar(q.prompt || '') + '</div>';
      if(q.kind === 'gap'){
        h += '<div class="cc-gap">' + esc(q.before || '') + ' ______ ' + esc(q.after || '') + '</div>';
      } else if(q.kind === 'jumble'){
        h += '<div class="cc-gap">' + (q.words || []).map(function(w){ return '<span class="cc-opt" style="cursor:default">' + esc(w) + '</span>'; }).join(' ') + '</div>';
      }
      h += '<div class="cc-opts">' + (q.options || []).map(function(o){
        return '<button type="button" class="cc-opt" data-a="' + esc(o) + '">' + esc(o) + '</button>';
      }).join('') + '</div>'
        + '<div class="cc-exp" id="ccexp-' + key + '">' + ar(q.explain || '') + '</div></div>';
    });
    h += '</div></div></div>';
    box.innerHTML = h;
    box.classList.add('mc-single');

    var tr = document.getElementById('ccTr');
    if(tr) tr.onclick = function(){ showAr = !showAr; renderLesson(n); };
    var bk = document.getElementById('ccBack');
    if(bk) bk.onclick = function(){ try{ window.loadLessonsForCategory && window.loadLessonsForCategory(CID); }catch(e){} };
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
    try{ box.scrollIntoView({ block: 'start' }); }catch(e){}
  }
  window.__ccRender = renderLesson;

  function lessonList(catId){
    if(catId !== CID) return false;
    try{
      lessons = LS.map(function(l){ return { id: 'cc-' + l.n, name: l.n + '. ' + l.title, is_active: true, __cc: true }; });
      var nav = document.getElementById('lessonsNav');
      if(nav){
        nav.style.display = '';
        nav.innerHTML = lessons.map(function(l){
          return '<button type="button" class="lesson-tab cc-lesson" data-ccn="' + l.id.replace('cc-','') + '">' + esc(l.name) + '</button>';
        }).join('');
        nav.querySelectorAll('.cc-lesson').forEach(function(b){
          b.onclick = function(){
            nav.querySelectorAll('.cc-lesson').forEach(function(x){ x.classList.remove('active'); });
            b.classList.add('active');
            currentLessonId = 'cc-' + b.getAttribute('data-ccn');
            renderLesson(b.getAttribute('data-ccn'));
          };
        });
      }
      /* ٢٦ ديسمبر (طلبه): الكورس بيفتح على أول درس مش على صفحة فاضية */
      try{
        if(LS.length){
          var first = nav && nav.querySelector('.cc-lesson');
          if(first) first.classList.add('active');
          currentLessonId = 'cc-' + LS[0].n;
          renderLesson(LS[0].n);
        }
      }catch(e){}
    }catch(e){}
    return true;
  }

  /* ٢٦ ديسمبر (طلبه: كورس واحد مش اتنين): مبنضيفش كورس جديد خالص.
     بنلقط كورس المحادثة اللي عنده أصلاً ونحط الدروس جواه. */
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
  function boot(){
    CID = findHisCourse();
    try{
      var ol = window.loadLessonsForCategory;
      if(typeof ol === 'function' && !ol.__ccWrapped){
        var lw = function(catId){
          if(catId === CID){ lessonList(catId); return Promise.resolve(); }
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
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 0); });
  else setTimeout(boot, 0);
})();
