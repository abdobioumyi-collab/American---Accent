/* ===== PURPLE SYSTEM — build 535
   Only job here: put the section headings in English caps, and make sure they
   land even when a section is built after first paint. No feature is touched,
   nothing is hidden, nothing is removed. */
(function(){
  'use strict';
  var AR='\u0631\u064A\u0644\u0632';                 /* ريلز */
  var MAP=[
    ['.accr-head','REELS',[AR,'\u0627\u0644\u0631\u064A\u0644\u0632']],
    ['.accw-h','LEVEL VIDEOS',['\u0641\u064A\u062F\u064A\u0648 \u0645\u0633\u062A\u0648\u0627\u0643','\u0641\u064A\u062F\u064A\u0648\u0647\u0627\u062A \u0645\u0646 \u0645\u0633\u062A\u0648\u0627\u0643']],
    ['.accsh-h','SHADOWING',['\u0634\u0627\u062F\u0648\u0646\u062C \u0627\u0644\u064A\u0648\u0645','\u0634\u0627\u062F\u0648\u0646\u062C']],
    ['.honor-h','HONOUR BOARD',['\u0644\u0648\u062D\u0629 \u0627\u0644\u0634\u0631\u0641']]
  ];
  function isArabic(t){ return /[\u0600-\u06FF]/.test(t); }
  /* replace the text inside the deepest node that still carries the arabic label,
     so icons and the level badge stay exactly where they are */
  function setHead(el,txt,ar){
    if(!el || el.getAttribute('data-pill')===txt) return false;
    var changed=false, j, n;
    /* first: the heading's own text nodes; the level badge and icons are left alone */
    for(j=0;j<el.childNodes.length;j++){
      n=el.childNodes[j];
      if(n.nodeType===3 && isArabic(n.nodeValue||'')){ n.nodeValue=txt; changed=true; }
    }
    /* only if the label lives inside a wrapper element, and never inside em/i/b */
    if(!changed){
      var kids=el.querySelectorAll('b,strong,span,div,p,h2,h3,h4');
      for(var i=0;i<kids.length;i++){
        var k=kids[i];
        if(k.childElementCount===0 && isArabic(k.textContent||'')){ k.textContent=txt; changed=true; }
      }
    }
    if(changed) el.setAttribute('data-pill',txt);
    return changed;
  }
  function paint(){
    var i,j,els;
    for(i=0;i<MAP.length;i++){
      els=document.querySelectorAll(MAP[i][0]);
      for(j=0;j<els.length;j++) setHead(els[j],MAP[i][1],MAP[i][2]);
    }
    var lv=document.querySelector('.acc-lvl-group .lvl-head-t');
    if(lv) setHead(lv,'YOUR LEVEL');
    var vo=document.querySelector('.acc-voice-group .lvl-head-t');
    if(vo) setHead(vo,'VOICE');
  }
  function run(){
    paint();
    var n=0, iv=setInterval(function(){ paint(); if(++n>30) clearInterval(iv); },500);
    if(window.MutationObserver){
      try{
        var mo=new MutationObserver(function(){ paint(); });
        mo.observe(document.body,{childList:true,subtree:true,characterData:true});
        setTimeout(function(){ try{mo.disconnect();}catch(e){} },60000);
      }catch(e){}
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
})();

/* ===== reels, his mockups (31 Dec): full page reel, progress, first open guide ===== */
(function(){
  var GKEY='accrGuide1';
  function q(s,r){return (r||document).querySelector(s);}
  function buildTop(ov){
    if(!ov||q('#accrOvTop',ov)) return;
    var n=document.querySelectorAll('#accrWrap .accr-item').length||1;
    var segs=''; for(var i=0;i<n;i++) segs+='<i></i>';
    var top=document.createElement('div'); top.id='accrOvTop';
    top.innerHTML='<div id="accrOvBar"><button id="accrOvClose" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button></div>';
    ov.appendChild(top);
    q('#accrOvClose',top).addEventListener('click',function(e){e.stopPropagation();try{window.__accrOv.close();}catch(err){}});
    var g=document.createElement('div'); g.id='accrOvGuide';
    g.innerHTML='<div class="dim"></div><div class="arrow"></div><div class="line"></div>'+
      '<div class="hand"><i class="fa-solid fa-hand-pointer"></i></div>'+
      '<div class="tx">اسحب من تحت لفوق للريل التالي</div>'+
      '<div class="chip">ولتحت للريل السابق</div>'+
      '<div class="once">تظهر أول مرة بس</div>';
    ov.appendChild(g);
  }
  function killGuide(){
    var g=document.getElementById('accrOvGuide');
    if(!g||!g.classList.contains('on')) return;
    try{ localStorage.setItem(GKEY,'1'); }catch(e){}
    g.classList.remove('on');
  }
  window.addEventListener('message',function(e){
    try{
      var d=e.data; if(typeof d!=='string') return;
      if(d.indexOf('playerState')<0) return;
      if(!/"playerState":\s*1/.test(d)) return;
      var f=document.querySelector('#accrOvVbox iframe');
      if(!f) return;
      if(e.source && e.source!==f.contentWindow) return;
      f.style.opacity='1'; f.setAttribute('data-rev','1'); dropPoster();
    }catch(err){}
  });
  window.addEventListener('touchmove',killGuide,{passive:true,capture:true});
  window.addEventListener('wheel',killGuide,{passive:true,capture:true});
  window.addEventListener('touchstart',function(){ setTimeout(killGuide,260); },{passive:true,capture:true});
  function syncTop(ov){
    var top=q('#accrOvTop',ov); if(!top) return;
    if(!q('#accrOvSegs',top)) return;
    var items=document.querySelectorAll('#accrWrap .accr-item');
    var n=items.length||1, idx=0;
    for(var i=0;i<n;i++){ if(items[i].classList.contains('on')){ idx=i; break; } }
    var segs=top.querySelectorAll('#accrOvSegs i');
    for(var k=0;k<segs.length;k++) segs[k].className=(k===idx)?'on':'';
    var num=q('#accrOvNum',top); if(num) num.textContent=(idx+1)+'/'+n;
  }
  /* clean picture: never show YouTube's own start screen inside the reel */
  function posterFor(ov){
    var vb=document.getElementById('accrOvVbox'); if(!vb) return;
    var f=vb.querySelector('iframe');
    var src=f?f.getAttribute('src')||'':'';
    var m=src.match(/embed\/([A-Za-z0-9_-]{6,})/);
    var id=m?m[1]:'';
    var wrap=document.getElementById('accrOvPoster');
    if(!wrap){
      wrap=document.createElement('div'); wrap.id='accrOvPoster';
      wrap.style.cssText='position:absolute;left:50%;top:0;transform:translateX(-50%);height:100%;aspect-ratio:9/16;overflow:hidden;z-index:2;background:#000;';
      var im=document.createElement('img'); im.id='accrOvPosterImg'; im.alt='';
      im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
      wrap.appendChild(im); vb.appendChild(wrap);
    }
    var img=document.getElementById('accrOvPosterImg');
    /* v643 (بنده ١٥): لو الغلاف موجود من غير صورته، img بيبقى null وكل تغيير ريل
       بيرمي استثناء في طبقة البوستر. بنعملها لو مش موجودة. */
    if(!img){
      img=document.createElement('img'); img.id='accrOvPosterImg'; img.alt='';
      img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;';
      wrap.appendChild(img);
    }
    if(id){
      img.onerror=function(){ img.onerror=null; img.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'; };
      img.src='https://i.ytimg.com/vi/'+id+'/maxresdefault.jpg';
    }
    img.style.display='';
    if(f){ f.style.zIndex='1'; f.style.opacity='1'; }
    clearTimeout(window.__posterT); window.__posterT=setTimeout(dropPoster,3000);
  }
  function dropPoster(){
    var w=document.getElementById('accrOvPoster');
    if(w) w.style.display='none';
  }
  /* v656 (بنده ٢٢): الريل بيلف من غير انتقال — عند لحظة اللف بنعمل غطسة قصيرة
     للصورة فتبان كأنها قطعة جديدة، مش فريم بيرجع لنفسه */
  try{
    window.addEventListener('message', function(e){
      var o=String(e.origin||'').replace(/^https?:\/\//,'');
      if(!/youtube(-nocookie)?\.com$/.test(o)) return;
      var d=e.data; if(typeof d!=='string') return;
      var m=d.match(/"playerState"\s*:\s*(\d)/) || d.match(/"info"\s*:\s*(\d)/);
      if(!m) return;
      var st=+m[1];
      var vb=document.getElementById('accrOvVbox'); if(!vb) return;
      var f=vb.querySelector('iframe'); if(!f) return;
      if(st===0){
        f.style.transition='opacity .26s ease';
        f.style.opacity='0.12';
        setTimeout(function(){ f.style.opacity='1'; }, 130);
      }
    });
  }catch(e){}
  var tick=null;
  function attach(){
    var ov=document.getElementById('accrOv'); if(!ov) return;
    if(ov.getAttribute('data-v2')==='1') return;
    ov.setAttribute('data-v2','1');
    buildTop(ov); syncTop(ov);
    var seen=false, lastSrc='';
    function loop(){
      syncTop(ov);
      var vb=document.getElementById('accrOvVbox');
      var f=vb?vb.querySelector('iframe'):null;
      var cur=f?(f.getAttribute('src')||''):'';
      if(vb&&cur&&cur!==lastSrc){ lastSrc=cur; posterFor(ov); }
      var shown=ov.classList.contains('show')&&ov.style.display!=='none';
      var g=document.getElementById('accrOvGuide');
      if(shown&&g){
        var first=false; try{ first=!localStorage.getItem(GKEY); }catch(e){ first=true; }
        if(first&&!g.classList.contains('on')){ g.classList.add('on'); }
        if(!first&&g.classList.contains('on')) g.classList.remove('on');
      }
      if(!shown&&g&&g.classList.contains('on')) g.classList.remove('on');
    }
    tick=setInterval(loop,120);
  }
  function boot(){ attach(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  document.addEventListener('click',function(){ setTimeout(attach,60); },true);
  new MutationObserver(function(){ attach(); }).observe(document.body,{childList:true,subtree:false});
})();

/* toasts must not sit on a reel card (his note, 31 Dec) */
(function(){
  function reelsInView(){
    var w=document.getElementById('accrWrap');
    if(!w) return false;
    var r=w.getBoundingClientRect();
    return r.top < innerHeight && r.bottom > 0;
  }
var watched=[], mo=null, busy=false;
function observeAll(){
  if(!mo) return;
  mo.disconnect();
  for(var i=0;i<watched.length;i++){
    try{ mo.observe(watched[i],{attributes:true,attributeFilter:['class']}); }catch(e){}
  }
}
function fix(t){
  if(!t || busy) return;
  var want = t.classList.contains('show') && reelsInView();
  if(t.classList.contains('acc-toast-top') === want) return;
  busy = true;
  if(mo) mo.disconnect();
  try{ t.classList.toggle('acc-toast-top', want); }catch(e){}
  setTimeout(function(){ busy = false; observeAll(); }, 0);
}
mo = new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++){
    var t=muts[i].target;
    if(t && t.classList && t.classList.contains('toast')) fix(t);
  }
});
function boot(){
  var ts=document.querySelectorAll('.toast');
  for(var i=0;i<ts.length;i++){ if(watched.indexOf(ts[i]) < 0) watched.push(ts[i]); }
  observeAll();
}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  setTimeout(boot,1500);
})();

/* swipe safety net inside the opened reel: a vertical gesture anywhere pages the reel */
(function(){
  var sy=null, moved=false;
  function ovEl(){ var o=document.getElementById('accrOv'); return (o&&o.style.display!=='none')?o:null; }
  document.addEventListener('touchstart',function(e){
    var o=ovEl(); if(!o||!e.touches||!e.touches[0]) return;
    sy=e.touches[0].clientY; moved=true;
  },{passive:true,capture:true});
  document.addEventListener('touchend',function(e){
    var o=ovEl(); if(!o||sy===null||!moved) return;
    var t=e.changedTouches&&e.changedTouches[0];
    var dy=(t?t.clientY:sy)-sy; sy=null; moved=false;
    if(Math.abs(dy)<55) return;
    try{ window.__accrOv.step(dy<0?1:-1); }catch(err){}
  },{passive:true,capture:true});
})();

/* first paint of the fan: start on the second card so a neighbour shows on both sides */
(function(){
  var done=false;
  function go(){
    if(done) return;
    var rail=document.getElementById('accrRail');
    if(!rail) return;
    var items=rail.querySelectorAll('.accr-item');
    if(items.length<2) return;
    var second=items[1];
    var target=second.offsetLeft-(rail.clientWidth-second.offsetWidth)/2;
    rail.scrollLeft=Math.max(0,target);
    done=true;
  }
  function boot(){ go(); setTimeout(go,600); setTimeout(go,1600); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
  setTimeout(boot,2500);
})();

/* double tap on an open reel likes it (his note, 31 Dec) */
(function(){
  var lastTap=0, sx=0, sy=0;
  document.addEventListener('touchstart',function(e){
    var o=document.getElementById('accrOv');
    if(!o||o.style.display==='none'||!e.touches||!e.touches[0]) return;
    sx=e.touches[0].clientX; sy=e.touches[0].clientY;
  },{passive:true,capture:true});
  document.addEventListener('touchend',function(e){
    var o=document.getElementById('accrOv');
    if(!o||o.style.display==='none') return;
    var t=e.changedTouches&&e.changedTouches[0]; if(!t) return;
    if(Math.abs(t.clientX-sx)>12||Math.abs(t.clientY-sy)>12) return;
    var now=Date.now();
    if(now-lastTap<320){
      lastTap=0;
      try{
        var b=document.querySelector('#accrOvActs [data-like]');
        if(b && !b.classList.contains('on')) b.click();
      }catch(err){}
    } else lastTap=now;
  },{passive:true,capture:true});
})();
