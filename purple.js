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
