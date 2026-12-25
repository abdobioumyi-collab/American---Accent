/* ===== أول رسم (bootstrap) =====
   بيرسم شريط الكورسات والدروس وكروت الدرس من البيانات المدمجة في الصفحة،
   قبل ما كود التطبيق الكبير يوصل. التطبيق بعد كده بيرسم نفس الحاجة بنفس الكود
   فيبقى مفيش أي فرق أو حركة على الشاشة.

   ⚠️ الدوال اللي تحت (getVisibleCategories / renderCategoryNav / renderLessonsNav /
   getVisibleWords / curLessonEnglishOnly / eyeHintSeen / eyeHintDone / makeEyeHold /
   exClean / exColoredHTML / renderWordsGrid) منسوخة حرفيًا من index.html.
   لو اتغيّر شكل الكارت أو الشريط في index.html، لازم تتنقل نفس التغييرات هنا
   في نفس الكوميت، وإلا أول رسمة هتظهر بالشكل القديم لثانية.
   مصدر النسخ: index.html — الدوال بنفس الأسماء. */
(function(){
  var selectedLevel = parseInt(localStorage.getItem('bayomyiSelectedLevel'), 10) || null;
  var categories = [], lessons = [], currentCategoryId = null, currentLessonId = null, currentWordsList = [];
  var favoriteWords = [];
  var isTestMode = false;
  var QG = { locked: new Set() };

  var DC = {
    ready:false, cats:[], lessonsByCat:{}, wordsByLesson:{}, videosByLesson:{},
    lessonsFor:function(cid){ return (this.lessonsByCat[cid] || []).slice(); },
    wordsFor:function(lid){ return (this.wordsByLesson[lid] || []).slice(); },
    levelRows:function(ids){ var o=[]; ids.forEach(function(id){ (this.wordsByLesson[id]||[]).forEach(function(w){ o.push({lesson_id:id, level:w.level}); }); }, this); return o; }
  };

  /* الأسماء اللي بتتنادى من ضغط المستخدم بس — مش محتاجينها في أول رسم */
  function speakWord(){}
  function toggleStar(){}
  function openImageLightbox(){}
  function warmWordImages(){}
  function pauseSpeaking(){}
  function rememberLesson(){}
  function fetchWordsFromSupabase(){}
  function qgLockedClick(){}
  function renderLockedView(){}
  function populateCategorySelects(){}
  function hideViewNav(){}
  function isLevelLocked(){ return false; }
  function getLevelLockMessage(){ return ''; }
  function qgOn(){ return false; }
  function qgIsAdminView(){ return false; }
  function qgPassed(){ return false; }
  function qgNeed(){ return 0; }
  function qgCount(){ return 0; }
  try{ window.gxNav = function(){ return false; }; }catch(e){}

function getVisibleCategories(){
  const lvl = selectedLevel || 1;
  // 0 = "عام" (اتحددت صراحةً إنها لكل المستويات) => تظهر دايمًا
  // 1/2/3 = مستوى محدد => تظهر لهذا المستوى بس
  // مفيش قيمة خالص (null/undefined) = كورس لسه ما اتحددش له مستوى => بيتحسب مستوى أول تلقائيًا (زي الكلمات بالظبط)
  //   بدل ما كان بيظهر لكل المستويات غلط، عشان محدش يظهر في مستوى مش بتاعه.
  return categories.filter(cat => {
    if(cat.level === 0) return true;
    const effectiveLevel = (cat.level === 1 || cat.level === 2 || cat.level === 3) ? cat.level : 1;
    return effectiveLevel === lvl;
  });
}

function renderCategoryNav(){
  const nav = document.getElementById('unitsNav');
  nav.innerHTML = '';

  getVisibleCategories().forEach(cat => {
    const isLocked = cat.is_active === false;
    const btn = document.createElement('div');
    btn.className = `unit-tab ${cat.id === currentCategoryId ? 'active' : ''} ${isLocked ? 'locked' : ''}`;
    btn.innerHTML = (window.__accCatCard ? window.__accCatCard(cat.id, cat.name) : `<span class="acc-cat-name">${cat.name}</span>`) + (isLocked ? `<i class="fa-solid fa-lock"></i>` : (cat.badge ? `<div class="cat-badge-student">${cat.badge}</div>` : ''));
    btn.onclick = () => {
      currentCategoryId = cat.id;
      document.querySelectorAll('#unitsNav .unit-tab').forEach(el => el.classList.remove('active'));
      btn.classList.add('active');
      pauseSpeaking();
      hideViewNav();
      if(isLevelLocked(selectedLevel || 1)){
        document.getElementById('lessonsNav').innerHTML = '';
        renderLockedView(document.getElementById('wordsContainer'), 'level', getLevelLockMessage(selectedLevel || 1),
        '<button type="button" class="qz-go" onclick="__goMyLevel()">🎯 ودّيني على دروسي</button>');
        return;
      }
      if(isLocked){
        document.getElementById('lessonsNav').innerHTML = '';
        renderLockedView(document.getElementById('wordsContainer'), 'course', cat.name);
      } else {
        loadLessonsForCategory(cat.id);
      }
    };
    nav.appendChild(btn);
  });

  populateCategorySelects();
}

function renderLessonsNav(){
  if(typeof window.gxNav === 'function' && window.gxNav()) return;
  const nav = document.getElementById('lessonsNav');
  nav.innerHTML = '';
  lessons.forEach(lesson => {
    const isLocked = lesson.is_active === false;
    const quizLocked = !isLocked && QG.locked.has(lesson.id);
    const passedMark = !isLocked && !quizLocked && qgOn() && !qgIsAdminView() && qgPassed(lesson);
    const btn = document.createElement('div');
    btn.className = `unit-tab lesson-tab ${lesson.id === currentLessonId ? 'active' : ''} ${(isLocked || quizLocked) ? 'locked' : ''}`;
    btn.innerHTML = (isLocked || quizLocked)
      ? `<span>${lesson.name}</span> <i class="fa-solid fa-lock" style="margin-right:5px;"></i>`
      : lesson.name + (passedMark ? ' <i class="fa-solid fa-circle-check" style="margin-right:5px;color:#2ecc71;"></i>' : '');
    btn.onclick = () => {
      try{
        currentLessonId = lesson.id;
        try{ rememberLesson(lesson.id); }catch(e){}
        document.querySelectorAll('.lesson-tab').forEach(el => el.classList.remove('active'));
        btn.classList.add('active');
        try{ pauseSpeaking(); }catch(e){}
        if(isLocked){
          renderLockedView(document.getElementById('wordsContainer'), 'lesson', lesson.name);
          return;
        }
        if(quizLocked){ qgLockedClick(lesson); return; }
        const cached = (typeof DC !== 'undefined' && DC && DC.ready) ? DC.wordsFor(lesson.id) : null;
        if(cached && cached.length){ currentWordsList = cached; renderWordsGrid(); }
        else { fetchWordsFromSupabase(); }
      }catch(err){ console.error('lesson switch failed', err); }
    };
    nav.appendChild(btn);
  });
  try{ qgSyncRibbon(); }catch(e){ console.error(e); }
}

function getVisibleWords(){
  const lvl = selectedLevel || 1;
  const sqStory = [20,21,22,23,24,25,32,33,34,35,36,38,39,40,41].indexOf(Number(currentLessonId)) !== -1;
  return currentWordsList.filter(w => (sqStory || (w.level || 1) === lvl) && !w.video_url);
}

function curLessonEnglishOnly(){ const l = lessons.find(x => x.id === currentLessonId); return !!(l && l.english_only === true); }

function eyeHintSeen(){ try{ return localStorage.getItem('eyeHintSeen') === '1'; }catch(e){ return false; } }

function eyeHintDone(){
  try{ localStorage.setItem('eyeHintSeen', '1'); }catch(e){}
  document.querySelectorAll('.eo-hint').forEach(h => h.remove());
}

function makeEyeHold(card, slots){
  const eye = document.createElement('span');
  eye.className = 'eye-hold';
  eye.setAttribute('role', 'button');
  eye.setAttribute('aria-label', 'اضغط واستمر لإظهار الترجمة');
  eye.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
  const icon = eye.firstChild;
  const on = e => {
    e.preventDefault(); e.stopPropagation();
    try{ eye.setPointerCapture(e.pointerId); }catch(_){}
    eyeHintDone();
    eye.classList.add('held'); card.classList.add('revealing');
    slots.forEach((sl, k) => { sl.style.transitionDelay = (k * 90) + 'ms'; sl.classList.add('show'); });
    icon.className = 'fa-solid fa-eye';
  };
  const off = e => {
    if(e) e.stopPropagation();
    eye.classList.remove('held'); card.classList.remove('revealing');
    slots.forEach(sl => { sl.style.transitionDelay = '0ms'; sl.classList.remove('show'); });
    icon.className = 'fa-solid fa-eye-slash';
  };
  eye.addEventListener('pointerdown', on);
  ['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(t => eye.addEventListener(t, off));
  eye.addEventListener('click', e => e.stopPropagation());
  eye.addEventListener('contextmenu', e => e.preventDefault());
  return eye;
}

function exClean(t){ return String(t == null ? '' : t).replace(/\[\[|\]\]/g, ''); }

function exColoredHTML(t){
  const esc = v => String(v).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  return esc(t).replace(/\[\[(.+?)\]\]/g, '<span class="ex-sound">$1</span>');
}

function renderWordsGrid(){
  if(typeof window.gxLesson === 'function' && window.gxLesson()) return;
  warmWordImages();
  const container = document.getElementById('wordsContainer');
  container.innerHTML = '';

  if(currentWordsList.length === 0){
    container.innerHTML = '<div class="status-message">هذا الدرس فارغ حالياً! 🎯<br>انتظر مستر عبد الرحمن هيضيف المحتوى قريبًا!</div>';
    return;
  }

  const visibleWords = getVisibleWords();
  if(visibleWords.length === 0){
    const names = {1:'الأول', 2:'الثاني', 3:'الثالث'};
    container.innerHTML = `<div class="status-message">لسه معندناش كلمات في المستوى ${names[selectedLevel || 1] || ''} لهذا الدرس. 🎯<br>جرّب تختار مستوى تاني من لوحة التحكم فوق!</div>`;
    return;
  }

  const eoLesson = curLessonEnglishOnly();
  const hideAr = isTestMode;                       // وضع الاختبار: مفيش ترجمة خالص
  const eyeMode = eoLesson && !isTestMode;         // درس «إنجليزي فقط»: عين ضغط مطوّل جنب كل كلمة ومثال
  if(eyeMode && !eyeHintSeen()){
    const hint = document.createElement('div');
    hint.className = 'eo-hint';
    hint.innerHTML = '👁️ محتاج ترجمة؟ اضغط واستمر على العين في ركن الكارت';
    container.appendChild(hint);
    setTimeout(eyeHintDone, 12000);   // التلميح بيظهر أول مرة بس وبعدها بيتشال نهائيًا
  }

  visibleWords.forEach((w, index) => {
    if(!w.word_en) return;
    
    const card = document.createElement('div');
    card.className = 'word-card';
    card.id = `wordCard-${index}`;
    
    const isFav = favoriteWords.includes(w.word_en);
    
    // Star button
    const starBtn = document.createElement('i');
    starBtn.className = `fas fa-star star-btn ${isFav ? 'starred' : ''}`;
    starBtn.onclick = (e) => {
      e.stopPropagation();
      toggleStar(null, w.word_en, starBtn);
    };
    card.appendChild(starBtn);

    // Rule/word image (optional, uploaded by the teacher)
    if(w.image_url){
      const imgWrap = document.createElement('div');
      imgWrap.className = 'word-image-wrap';
      const img = document.createElement('img');
      img.className = 'word-rule-image';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onload = () => img.classList.add('img-ready');
      img.src = w.image_url;
      if(img.complete) img.classList.add('img-ready');
      img.alt = w.word_en;
      img.onclick = (e) => { e.stopPropagation(); openImageLightbox(w.image_url); };
      imgWrap.appendChild(img);
      card.appendChild(imgWrap);
    }
    
    // Word block
    const trSlots = [];
    const wordBlock = document.createElement('div');
    wordBlock.className = 'word-block';
    wordBlock.onclick = () => speakWord(null, w.word_en, card, 'word');
    
    const speakIcon1 = document.createElement('div');
    speakIcon1.className = 'speak-icon';
    speakIcon1.textContent = '🔊 الكلمة';
    const head1 = document.createElement('div');
    head1.className = 'blk-head';
    head1.appendChild(speakIcon1);
    wordBlock.appendChild(head1);
    
    const wordEn = document.createElement('div');
    wordEn.className = 'word-en';
    let glossText = '';
    let wordLine = String(w.word_en == null ? '' : w.word_en);
    const wParts = wordLine.split(/\s*\/\s*/).map(x => x.trim()).filter(Boolean);
    if(wParts.length === 2){
      const hasAr = t => /[\u0600-\u06FF]/.test(t);
      const a0 = hasAr(wParts[0]), a1 = hasAr(wParts[1]);
      if(a1 && !a0){ wordLine = wParts[0]; glossText = wParts[1]; }
      else if(a0 && !a1){ wordLine = wParts[1]; glossText = wParts[0]; }
    }
    wordEn.textContent = wordLine;
    wordBlock.appendChild(wordEn);

    if(glossText){
      const wordGloss = document.createElement('div');
      wordGloss.className = 'word-gloss';
      wordGloss.textContent = glossText;
      wordBlock.appendChild(wordGloss);
    }
    
    if(!hideAr && w.word_ar){
      const wordAr = document.createElement('div');
      wordAr.className = 'word-ar';
      wordAr.textContent = w.word_ar;
      if(eyeMode){
        const slot = document.createElement('div');
        slot.className = 'tr-slot';
        const inner = document.createElement('div');
        inner.appendChild(wordAr);
        slot.appendChild(inner);
        wordBlock.appendChild(slot);
        trSlots.push(slot);
      } else wordBlock.appendChild(wordAr);
    }
    card.appendChild(wordBlock);
    
    // Example block
    if(w.example_en){
      const exampleBlock = document.createElement('div');
      exampleBlock.className = 'example-block';
      exampleBlock.onclick = () => speakWord(null, exClean(w.example_en), card, 'sentence');
      
      const speakIcon2 = document.createElement('div');
      speakIcon2.className = 'speak-icon';
      speakIcon2.textContent = '🔊 المثال';
      const head2 = document.createElement('div');
      head2.className = 'blk-head';
      head2.appendChild(speakIcon2);
      exampleBlock.appendChild(head2);
      
      const exampleEn = document.createElement('div');
      const parts = String(w.example_en).split(/\s*\/\s*/).map(s => s.trim()).filter(Boolean);
      if(parts.length > 1){
        exampleEn.className = 'example-lines';
        /* كل مثال لوحده: الدوسة على السطر بتشغّل المثال ده بس من أوله، ومفيش تشغيل للمجموعة كلها */
        exampleBlock.onclick = null;
        parts.forEach(part => {
          const line = document.createElement('div');
          line.className = 'example-line';
          if(part.indexOf('[[') > -1) line.innerHTML = exColoredHTML(part);
          else line.textContent = part;
          line.style.cursor = 'pointer';
          line.onclick = (ev) => { if(ev) ev.stopPropagation(); speakWord(null, exClean(part), card, 'sentence'); };
          exampleEn.appendChild(line);
        });
      } else {
        exampleEn.className = 'example-en';
        if(String(w.example_en).indexOf('[[') > -1) exampleEn.innerHTML = exColoredHTML(w.example_en);
        else exampleEn.textContent = w.example_en;
      }
      /* في كورس القصص النص العربي متخزن في خانة المثال نفسه — نخليه يمين و RTL */
      if(/[\u0600-\u06FF]/.test(String(w.example_en || '')) && !/[A-Za-z]{2,}/.test(String(w.example_en || ''))){
        exampleEn.classList.add('example-ar-open');
        exampleEn.setAttribute('dir', 'rtl');
      }
      exampleBlock.appendChild(exampleEn);
      
      if(!hideAr && w.example_ar){
        /* ترجمة الجملة بقت ظاهرة تحت الإنجليزي على طول، مش مستخبية ورا العين */
        const exampleAr = document.createElement('div');
        exampleAr.className = 'example-ar example-ar-open';
        exampleAr.setAttribute('dir', 'rtl');
        exampleAr.textContent = w.example_ar;
        exampleBlock.appendChild(exampleAr);
      }
      card.appendChild(exampleBlock);
    }
    
    if(eyeMode && trSlots.length){ card.classList.add('has-eye'); card.appendChild(makeEyeHold(card, trSlots)); }
    container.appendChild(card);
  });
  qgAppendStart(container);
}

  function decode(d){
    function rows(keys, arr){
      var out = [];
      for(var i=0;i<arr.length;i++){
        var r = arr[i], o = {};
        for(var j=0;j<keys.length;j++){ if(r[j] !== null && r[j] !== undefined) o[keys[j]] = r[j]; }
        out.push(o);
      }
      return out;
    }
    var res = { cats: rows(d.ck, d.c), l:{}, w:{}, v:{} };
    Object.keys(d.l || {}).forEach(function(k){ res.l[k] = rows(d.lk, d.l[k]); });
    Object.keys(d.w || {}).forEach(function(k){ res.w[k] = rows(d.wk, d.w[k]); });
    Object.keys(d.v || {}).forEach(function(k){ res.v[k] = rows(d.vk, d.v[k]); });
    return res;
  }

  function boot(){
    try{
      var el = document.getElementById('accSeed');
      if(!el) return false;
      var d = JSON.parse(el.textContent);
      var seed = decode(d);
      DC.cats = seed.cats; DC.lessonsByCat = seed.l; DC.wordsByLesson = seed.w; DC.videosByLesson = seed.v; DC.ready = true;
      categories = DC.cats.slice();
      var vis = getVisibleCategories();
      if(!vis.length) return false;
      var saved = parseInt(localStorage.getItem('acc_last_lesson'), 10) || 0;
      var cat = null;
      if(saved){
        cat = vis.filter(function(c){
          return c.is_active !== false && DC.lessonsFor(c.id).some(function(l){ return l.id === saved && l.is_active !== false; });
        })[0] || null;
      }
      if(!cat) cat = vis.filter(function(c){ return c.is_active !== false; })[0] || vis[0];
      currentCategoryId = cat.id;
      var lvl = selectedLevel || 1;
      var all = DC.lessonsFor(cat.id);
      if(!all.length) return false;
      var has = {};
      DC.levelRows(all.map(function(l){ return l.id; })).forEach(function(r){ if((r.level || 1) === lvl) has[r.lesson_id] = 1; });
      lessons = all.filter(function(l){ return has[l.id]; });
      if(!lessons.length) return false;
      var pick = lessons.filter(function(l){ return l.id === saved && l.is_active !== false; })[0]
              || lessons.filter(function(l){ return l.is_active !== false; })[0] || lessons[0];
      currentLessonId = pick.id;
      renderCategoryNav();
      renderLessonsNav();
      currentWordsList = DC.wordsFor(pick.id);
      renderWordsGrid();
      window.__accFirstPaint = true;
      return true;
    }catch(e){ return false; }
  }

  window.__accFirstPaintRun = boot;
  /* ٢٥ ديسمبر (شكوى المستر: التابات بتظهر متأخرة أو بعد ريفريش):
     boot ممكن يفشل لو بيانات الفصل/المستوى لسه مش جاهزة، وكان بيستسلم على طول.
     دلوقتي بيعيد المحاولة بسرعة لحد ما ينجح، فالصف بيرسم من غير ما حد يعمل ريفريش. */
  var tries = 0;
  function tryBoot(){
    var ok = false;
    try{ ok = boot(); }catch(e){ ok = false; }
    if(ok) return;
    if(tries++ < 25) setTimeout(tryBoot, 120);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tryBoot);
  else tryBoot();
  window.addEventListener('load', function(){ if(!window.__accFirstPaint) tryBoot(); });
})();
