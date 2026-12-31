/* ===== PURPLE SYSTEM — build 535
   Only two jobs here: put the section headings in English caps, and make sure
   they land even when a section is built after first paint. No feature is
   touched, nothing is hidden, nothing is removed. */
(function(){
  'use strict';
  var MAP=[
    ['.accr-head','REELS'],
    ['.accw-h','LEVEL VIDEOS'],
    ['.accsh-h','SHADOWING'],
    ['.honor-h','HONOUR BOARD']
  ];
  function setHead(el,txt){
    if(!el) return false;
    if(el.getAttribute('data-pill')===txt) return false;
    var hit=false;
    for(var i=0;i<el.childNodes.length;i++){
      var n=el.childNodes[i];
      if(n.nodeType===3 && n.nodeValue && n.nodeValue.replace(/\s+/g,'').length){
        n.nodeValue=txt; hit=true;
      }
    }
    if(!hit){ el.appendChild(document.createTextNode(txt)); }
    el.setAttribute('data-pill',txt);
    return true;
  }
  function paint(){
    var i,pair,els;
    for(i=0;i<MAP.length;i++){
      pair=MAP[i];
      els=document.querySelectorAll(pair[0]);
      for(var j=0;j<els.length;j++) setHead(els[j],pair[1]);
    }
    /* the two control-group headings keep their own text nodes */
    var lv=document.querySelector('.acc-lvl-group .lvl-head-t');
    if(lv) setHead(lv,'YOUR LEVEL');
    var vo=document.querySelector('.acc-voice-group .lvl-head-t');
    if(vo) setHead(vo,'VOICE');
  }
  function run(){
    paint();
    var n=0, iv=setInterval(function(){ paint(); if(++n>24) clearInterval(iv); },500);
    if(window.MutationObserver){
      try{
        var mo=new MutationObserver(function(){ paint(); });
        mo.observe(document.body,{childList:true,subtree:true});
        setTimeout(function(){ try{mo.disconnect();}catch(e){} },45000);
      }catch(e){}
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
})();
