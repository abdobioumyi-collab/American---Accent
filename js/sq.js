
(function(){
  var $=function(i){return document.getElementById(i)}, root=document.documentElement;
  function LS(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function SS(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function LJ(k,d){try{return JSON.parse(LS(k))||d}catch(e){return d}}
  function today(d){return (d||new Date()).toLocaleDateString('en-CA')}
  var PAL={sea:['محيط','#1E88C9','#17A2A2','#F2B84B','#E3F2FD','#E0F7FA','#EAF4FF'],rose:['ورد','#D6477A','#8E72C4','#E8A33D','#FDE7EF','#FFF1F6','#F6E8FF'],mint:['نعناع','#2E9C6A','#2E8CB0','#D2A23A','#E4F7EC','#F0FBF3','#E6F6F9'],sunset:['غروب','#E4572E','#8E44AD','#F2A93B','#FFE9D6','#FFF3E0','#FCE4EC'],royal:['ملكي','#6D3FD6','#2E9C93','#D2A23A','#EDE5FF','#F5EFFF','#E8EEFF']};
  var css='';for(var k in PAL){var p=PAL[k];css+='html[data-sth="'+k+'"]{--primary:'+p[1]+'!important;--secondary:'+p[2]+'!important;--accent:'+p[3]+'!important}html:not(.s-night)[data-sth="'+k+'"]{--bg-1:'+p[4]+'!important;--bg-2:'+p[5]+'!important;--bg-3:'+p[6]+'!important;--card-bg:#fff!important;--text-dark:#2b2430!important;--text-light:#7d7388!important}'}
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var origTheme=window.applyTheme;
  function restoreTheme(){try{origTheme(appSettings&&appSettings.theme_name||'classic')}catch(e){}}
  function sync(restore){
    var night=LS('sq_night')==='1', sth=LS('sq_sth')||'';
    root.classList.toggle('s-night',night);
    if(sth) root.setAttribute('data-sth',sth); else root.removeAttribute('data-sth');
    if(night) root.classList.add('dark-theme'); else if(sth) root.classList.remove('dark-theme'); else if(restore) restoreTheme();
    root.style.fontSize=(LS('sq_size')||'100')+'%';
    document.body.classList.toggle('s-focus',LS('sq_focus')==='1');
    $('sqBtn').classList.toggle('focus',LS('sq_focus')==='1');
  }
  if(origTheme) window.applyTheme=function(){origTheme.apply(this,arguments);sync(false)};
  var origMot=window.maybeShowMotivation;
  if(origMot) window.maybeShowMotivation=function(){if(LS('sq_focus')==='1')return;return origMot.apply(this,arguments)};
  var origTrack=window.trackHeardStat;
  window.trackHeardStat=function(kind){
    var s=LJ('sq_stats',{total:0,days:{},open:{}}),d=today();s.total++;s.days[d]=(s.days[d]||0)+1;SS('sq_stats',JSON.stringify(s));
    if(origTrack) return origTrack.apply(this,arguments);
  };
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('#unitsNav .unit-tab,#lessonsNav .lesson-tab');
    if(!t||t.classList.contains('locked'))return;
    var sp=t.querySelector('span'),txt=(sp?sp.innerText:t.innerText).trim(),l=LJ('sq_last',{});
    if(t.closest('#lessonsNav')) l.l=txt; else l={c:txt,l:''};
    SS('sq_last',JSON.stringify(l));
  },true);
  function tabByText(sel,txt){var a=document.querySelectorAll(sel);for(var i=0;i<a.length;i++){var sp=a[i].querySelector('span'),v=(sp?sp.innerText:a[i].innerText).trim();if(v===txt)return a[i]}return null}
  window.sqContinue=function(){
    sqClose();var l=LJ('sq_last',null);
    if(!l||!l.c){showToast('لسه مفيش حصة محفوظة، ابدأ مذاكرة وهفتكرها 📌');return}
    var c=tabByText('#unitsNav .unit-tab',l.c);if(c)c.click();
    if(l.l){var n=0,iv=setInterval(function(){var t=tabByText('#lessonsNav .lesson-tab',l.l);if(t){clearInterval(iv);t.click();window.scrollTo({top:0,behavior:'smooth'})}else if(++n>20)clearInterval(iv)},300)}
    showToast('📌 رجعتلك لآخر حصة كنت فيها');
  };
  var LV=[[0,'مبتدئ 🌱'],[50,'متحمّس 🔥'],[150,'مجتهد 💪'],[400,'متميّز ⭐'],[800,'نجم الكورس 🌟'],[1500,'أسطورة 👑']];
  function streak(){var s=LJ('sq_stats',{open:{}}),o=s.open||{},dt=new Date(),n=0;if(!o[today(dt)])dt.setDate(dt.getDate()-1);while(o[today(dt)]){n++;dt.setDate(dt.getDate()-1)}return n}
  window.sqProgress=function(){
    sqClose();var s=LJ('sq_stats',{total:0,days:{}}),tot=s.total||0,td=(s.days||{})[today()]||0,i=0;
    for(var j=0;j<LV.length;j++) if(tot>=LV[j][0]) i=j;
    var nx=LV[i+1],pct=nx?Math.round((tot-LV[i][0])/(nx[0]-LV[i][0])*100):100;
    sqModal('<h3><span>🚀 تقدّمي</span><button class="sq-x" onclick="sqCloseModal()"><i class="fa-solid fa-xmark"></i></button></h3><div class="sq-tiles"><div class="sq-tile"><b>'+streak()+'</b><small>🔥 أيام ورا بعض</small></div><div class="sq-tile"><b>'+td+'</b><small>🎧 سمعت النهاردة</small></div><div class="sq-tile"><b>'+((typeof favoriteWords!=='undefined'?favoriteWords.length:0))+'</b><small>⭐ مفضّلة</small></div></div><div class="sq-lvl"><div>لقبك: '+LV[i][1]+'</div><div class="sq-bar"><i style="width:'+pct+'%"></i></div><small>'+(nx?'فاضل '+(nx[0]-tot)+' سماع على لقب '+nx[1]:'وصلت لأعلى لقب! 👑')+' · إجمالي '+tot+'</small></div>');
  };
  window.sqFavs=function(){
    sqClose();var f=(typeof favoriteWords!=='undefined'?favoriteWords:[]);
    sqModal('<h3><span>⭐ كلماتي المفضّلة</span><button class="sq-x" onclick="sqCloseModal()"><i class="fa-solid fa-xmark"></i></button></h3>'+(f.length?f.map(function(w,i){return '<div class="sq-fav"><span>'+String(w).replace(/[<>&"]/g,'')+'</span><button onclick="sqSay('+i+')"><i class="fa-solid fa-volume-high"></i></button><button onclick="sqUnfav('+i+')"><i class="fa-solid fa-trash"></i></button></div>'}).join(''):'<div class="sq-empty">لسه مفيش كلمات مفضّلة. دوس على ⭐ في أي كلمة تحفظها هنا 🌟</div>'));
  };
  window.sqSay=function(i){try{speakText(favoriteWords[i],document.createElement('div'))}catch(e){}};
  window.sqUnfav=function(i){favoriteWords=favoriteWords.filter(function(_,j){return j!==i});SS('bayomyiFavWords',JSON.stringify(favoriteWords));document.querySelectorAll('.star-btn.starred').forEach(function(x){x.classList.remove('starred')});sqFavs();showToast('اتشالت من المفضّلة')};
  function sqModal(h){$('sqBox').innerHTML=h;$('sqModal').classList.add('show')}
  window.sqCloseModal=function(){$('sqModal').classList.remove('show')};
  window.sqClose=function(){$('sqPanel').classList.remove('show');$('sqBtn').classList.remove('open')};
  window.sqToggle=function(){var o=$('sqPanel').classList.toggle('show');$('sqBtn').classList.toggle('open',o);if(o)build()};
  window.sqNight=function(on){SS('sq_night',on?'1':'0');sync(true);showToast(on?'🌙 اتفعّل الوضع الليلي':'☀️ اتقفل الوضع الليلي')};
  window.sqFocus=function(on){SS('sq_focus',on?'1':'0');sync(false);showToast(on?'🎯 وضع التركيز: وقفت التنبيهات واللوحة عشان تذاكر':'🔔 رجعت التنبيهات تاني')};
  window.sqRemind=function(on){SS('sq_remind',on?'1':'0');showToast(on?'⏰ هفكّرك لو غبت عن المذاكرة':'⏰ اتقفل التذكير اليومي')};
  window.sqTheme=function(k){SS('sq_sth',k);sync(true);build()};
  window.sqSize=function(d){var v=Math.min(125,Math.max(88,(parseInt(LS('sq_size')||'100',10))+d));SS('sq_size',String(v));sync(false);build()};
  function sw(id,on,fn){return '<label class="sq-sw"><input type="checkbox" '+(on?'checked':'')+' onchange="'+fn+'(this.checked)"><span></span></label>'}
  function build(){
    var cur=LS('sq_sth')||'',dots='<div class="sq-dot def'+(cur===''?' on':'')+'" title="الافتراضي" onclick="sqTheme(\'\')"></div>';
    for(var k in PAL) dots+='<div class="sq-dot'+(cur===k?' on':'')+'" style="--c:linear-gradient(135deg,'+PAL[k][1]+','+PAL[k][3]+')" title="'+PAL[k][0]+'" onclick="sqTheme(\''+k+'\')">'+(cur===k?'✓':'')+'</div>';
    $('sqPanel').innerHTML='<div class="sq-h"><i class="fa-solid fa-sliders"></i> القائمة السريعة</div>'
    +'<button class="sq-row" id="sqAdmin" style="display:none" onclick="sqClose();openAdminModal()"><span class="sq-ic k"><i class="fa-solid fa-crown"></i></span><span class="sq-lb">لوحة الإدارة<small>الكينج بس 👑</small></span></button>'
    +'<button class="sq-row" onclick="sqContinue()"><span class="sq-ic"><i class="fa-solid fa-bookmark"></i></span><span class="sq-lb">كمل من هنا<small>ارجع لآخر حصة كنت فيها</small></span></button>'
    +'<button class="sq-row" onclick="sqProgress()"><span class="sq-ic g"><i class="fa-solid fa-rocket"></i></span><span class="sq-lb">تقدّمي<small>لقبك وأيام مذاكرتك</small></span></button>'
    +'<button class="sq-row" onclick="sqFavs()"><span class="sq-ic t"><i class="fa-solid fa-star"></i></span><span class="sq-lb">كلماتي المفضّلة<small>'+((typeof favoriteWords!=='undefined'?favoriteWords.length:0))+' كلمة</small></span></button>'
    +'<button class="sq-row" id="sqAudio" onclick="sqAudioTap()"><span class="sq-ic" id="sqAudioIc" style="background:#9a9a9a;color:#fff"><i class="fa-solid fa-volume-high"></i></span><span class="sq-lb">الصوت<small id="sqAudioTx">…</small></span></button>'
    +'<div class="sq-div"></div>'
    +'<div class="sq-row"><span class="sq-ic p"><i class="fa-solid fa-moon"></i></span><span class="sq-lb">الوضع الليلي<small>مريح للعين بالليل</small></span>'+sw('n',LS('sq_night')==='1','sqNight')+'</div>'
    +'<div class="sq-row" id="sqStudentView" style="display:none"><span class="sq-ic k"><i class="fa-solid fa-user-graduate"></i></span><span class="sq-lb">عرض كطالب<small>القفل والاختبارات زي الطلاب بالظبط 👑</small></span>'+sw('s',(typeof qgStudentView==='function'&&qgStudentView()),'qgSetStudentView')+'</div>'
    +((typeof qgStudentView==='function'&&qgStudentView())?'<button class="sq-row" id="sqStudentReset" style="display:none" onclick="sqClose();qgResetStudentView()"><span class="sq-ic g"><i class="fa-solid fa-rotate-left"></i></span><span class="sq-lb">ابدأ من الأول كطالب<small>بيمسح تقدم حسابك إنت بس</small></span></button>':'')
    +'<div class="sq-row"><span class="sq-ic t"><i class="fa-solid fa-bullseye"></i></span><span class="sq-lb">وضع التركيز<small>يوقف التنبيهات ولوحة الشرف</small></span>'+sw('f',LS('sq_focus')==='1','sqFocus')+'</div>'
    +'<div class="sq-row"><span class="sq-ic g"><i class="fa-solid fa-clock-rotate-left"></i></span><span class="sq-lb">تذكير المذاكرة<small>يفكّرك لو غبت يوم أو أكتر</small></span>'+sw('r',LS('sq_remind')==='1','sqRemind')+'</div>'
    +'<button class="sq-row" onclick="sqClose();accLogoutConfirm()"><span class="sq-ic k"><i class="fa-solid fa-right-from-bracket"></i></span><span class="sq-lb">خروج من الحساب<small>تقدمك محفوظ، وترجع تكتب اسمك ورقمك</small></span></button>'
    +'<div class="sq-h"><i class="fa-solid fa-palette"></i> الألوان (سيمز)</div><div class="sq-pal">'+dots+'</div>'
    +'<div class="sq-h"><i class="fa-solid fa-text-height"></i> حجم الخط</div><div class="sq-size"><button onclick="sqSize(-6)">A−</button><b>'+(LS('sq_size')||'100')+'%</b><button onclick="sqSize(6)">A+</button></div>'
    +'<div style="text-align:center;font-size:.7rem;opacity:.55;margin-top:10px">إصدار الاختبارات: QZ-5</div>';
    try{ if(window.sqAudioPaint) window.sqAudioPaint(); if(window.__sqAudioPoll) window.__sqAudioPoll(); }catch(e){}
  }
  document.addEventListener('click',function(e){if(!e.target.closest('#sqPanel,#sqBtn,#accSide,#accScrim'))sqClose()});
  window.addEventListener('scroll',function(){$('sqTop').classList.toggle('show',window.scrollY>500)},{passive:true});
  var s0=LJ('sq_stats',{total:0,days:{},open:{}});s0.open=s0.open||{};s0.open[today()]=1;SS('sq_stats',JSON.stringify(s0));
  var last=LS('sq_lastopen');
  if(LS('sq_remind')==='1'&&last){var dy=Math.floor((Date.now()-new Date(last).getTime())/864e5);if(dy>=1)setTimeout(function(){$('sqWelcomeTx').textContent=(dy===1?'وحشتنا! 🌸':'من زمان مبانلكش! 🌸')+' بقالك '+(dy===1?'يوم':dy+' يوم')+' ما ذاكرتش، يلا نرجع للمذاكرة 💪';$('sqWelcome').classList.add('show');setTimeout(function(){$('sqWelcome').classList.remove('show')},7000)},1500)}
  SS('sq_lastopen',new Date().toISOString());
  sync(false);
})();  function sqAudioStats(cb){ try{ var f=window.__accAudioStats; if(typeof f==='function'){ var r=f(); if(r&&typeof r.then==='function'){ r.then(cb,function(){cb(null)}); return; } cb(r); return; } }catch(e){} cb(null); }
  window.sqAudioPaint=function(){
    var row=document.getElementById('sqAudio'); if(!row) return;
    sqAudioStats(function(s){
      var tx=document.getElementById('sqAudioTx'), ic=document.getElementById('sqAudioIc');
      if(!s || !s.total){
        /* the manifest has not arrived yet: say so, never show 0 of 0 */
        row.dataset.st='wait';
        if(tx) tx.textContent='بيتحقق…';
        if(ic){ ic.style.background='#9a9a9a'; ic.style.color='#fff'; }
        return;
      }
      var st = s.complete ? 'ok' : ((s.done>0 || s.phase==='downloading') ? 'mid' : 'none');
      row.dataset.st=st;
      if(tx) tx.textContent = st==='ok' ? ('متكامل · '+s.total+' ملف')
                              : (st==='mid' ? ((s.pct||0)+'% من '+s.total)
                                            : ('0 من '+s.total));
      if(ic){ ic.style.background = st==='ok' ? '#2E9C6A' : (st==='mid' ? '#E8A33D' : '#9a9a9a'); ic.style.color='#fff'; }
    });
  };
  window.__sqAudioPoll=function(){
    try{ clearInterval(window.__sqAudioTimer); }catch(e){}
    window.sqAudioTimer=setInterval(function(){
      var p=document.getElementById('sqPanel');
      if(!p||!p.offsetParent){ clearInterval(window.sqAudioTimer); return; }
      window.sqAudioPaint();
    },1500);
  };
  window.sqAudioTap=function(){ var row=document.getElementById('sqAudio'), tx=document.getElementById('sqAudioTx'); if(!row) return; if(row.dataset.open==='1'){ row.dataset.open='0'; window.sqAudioPaint(); return; } sqAudioStats(function(s){ if(!s){ if(tx)tx.textContent='مشغّل الصوت مش جاهز'; return; } row.dataset.open='1'; function show(mb){ if(tx) tx.textContent = s.total+' ملف · فاضل '+s.remaining+' · '+(mb!=null?(mb+' ميجا'):((s.pct||0)+'%')); } try{ if(navigator.storage&&navigator.storage.estimate){ navigator.storage.estimate().then(function(e){ show(e&&e.usage?Math.round(e.usage/1048576):null); },function(){ show(null); }); return; } }catch(e){} show(null); }); };

