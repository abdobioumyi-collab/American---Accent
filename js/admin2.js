
/* v677: كل الكتابة هنا بقت على admin_write عن طريق aw اللي في الصفحة */
var aw = function(){ var f = window.__awImpl; return f ? f.apply(null, arguments) : Promise.resolve({ data:null, error:{ message:'aw missing' } }); };
(function(){
  'use strict';
  function sb(){ try{ return (typeof _supabase !== 'undefined') ? _supabase : null; }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function arNum(n){ var d='٠١٢٣٤٥٦٧٨٩'; return String(n).replace(/\d/g,function(x){ return d[+x]; }); }
  function rel(t){ try{ return formatRelativeTime(t); }catch(e){ return ''; } }
  function toast(m){ try{ showToast(m); }catch(e){} }
  function ic(n, s, c){
    try{ if(window.__admIc) return window.__admIc(n, s || 14, c); }catch(e){}
    return '';
  }
  function rows(){
    var a = [];
    try{ if(typeof pendingStudentsCache !== 'undefined' && pendingStudentsCache) a = pendingStudentsCache; }catch(e){}
    return a || [];
  }
  function isDecision(p){ var t = String((p && p.request_type) || ''); return t === 'decision_ok' || t === 'decision_ban'; }
  function realRows(){ return rows().filter(function(p){ return !isDecision(p); }); }

  /* ---------- سجل القرارات ---------- */
  var LS_KEY = 'acc_decisions_v1';
  function localPush(rec){
    try{
      var a = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
      if(!Array.isArray(a)) a = [];
      a.unshift(rec);
      localStorage.setItem(LS_KEY, JSON.stringify(a.slice(0, 200)));
    }catch(e){}
  }
  async function logDecision(kind, code, name){
    var at = new Date().toISOString();
    var rec = { code: String(code || ''), name: String(name || ''), ok: kind === 'ok', at: at };
    var cl = sb(), okDb = false;
    if(cl){
      try{
        var r = await claw('pending_students','insert',{
          full_name: rec.name,
          student_code: 'dec:' + rec.code,
          request_type: rec.ok ? 'decision_ok' : 'decision_ban',
          created_at: at
        },null);
        okDb = !(r && r.error);
      }catch(e){ okDb = false; }
    }
    if(!okDb) localPush(rec);
    return okDb;
  }

  /* ---------- رسم صفوف الطلبات ---------- */
  function paint(){
    var list = document.getElementById('pendingStudentsList');
    if(!list) return;
    var rs = realRows();
    var badge = document.getElementById('pendingCountBadge');
    if(badge) badge.innerText = arNum(rs.length) + ' طلب مستني';
    try{ if(typeof updatePendingTabBadge === 'function') updatePendingTabBadge(rs.length); }catch(e){}
    if(!rs.length){
      list.innerHTML = '<div style="color:#888;font-size:.9rem;text-align:center;padding:20px 0;">لا يوجد طلبات جديدة حاليًا.</div>';
      return;
    }
    list.innerHTML = '';
    rs.forEach(function(p){
      var isDeviceChange = p.request_type === 'device_change';
      var typeLabel = isDeviceChange ? '🔄 طلب دخول من جهاز جديد (متسجل عندك بالفعل)' : '🆕 طلب اشتراك جديد';
      var row = document.createElement('div');
      row.className = 'student-row';
      row.setAttribute('data-pid', String(p.id || ''));
      row.innerHTML = '<div class="student-row-top">'
        + '<div class="student-code-cell">'
        + '<b>' + (esc(p.full_name) || '(بدون اسم)') + ' <span style="color:var(--text-light);font-weight:700;">— ' + esc(p.student_code) + '</span></b>'
        + '<span class="pending-row-when">' + typeLabel + ' · ' + esc(rel(p.created_at)) + '</span>'
        + '</div>'
        + '<div class="actions adm2-acts">'
        + '<button type="button" class="adm2-btn adm2-ok" data-act="ok">' + ic('check',14,'#fff') + 'قبول</button>'
        + '<button type="button" class="adm2-btn adm2-ban" data-act="ban">' + ic('ban',14,'#fff') + 'حظر</button>'
        + '</div></div>';
      list.appendChild(row);
      var okB = row.querySelector('[data-act="ok"]');
      var banB = row.querySelector('[data-act="ban"]');
      okB.onclick = function(){ decide(row, p, 'ok', okB, banB); };
      banB.onclick = function(){ decide(row, p, 'ban', okB, banB); };
    });
  }

  function busy(row, on){
    Array.prototype.forEach.call(row.querySelectorAll('.adm2-btn'), function(b){ b.disabled = !!on; });
  }

  async function decide(row, p, kind, okB, banB){
    if(row.getAttribute('data-busy') === '1') return;
    row.setAttribute('data-busy', '1');
    busy(row, true);
    var code = String(p.student_code || ''), name = String(p.full_name || '');
    var done = false;
    if(kind === 'ok'){
      try{ await approvePendingRequest(p.id, p.student_code, name, p.request_type || 'new'); }catch(e){}
      done = rows().filter(function(x){ return String(x.id) === String(p.id); }).length === 0;
      if(done) toast('✅ اتقبل ' + name);
      else toast('تعذر القبول، جرّب تاني');
    } else {
      done = await banRequest(p, code, name);
    }
    if(done) await logDecision(kind, code, name);
    try{ await loadPendingStudentsList(); }catch(e){}
    try{ paint(); }catch(e){}
    row.removeAttribute('data-busy');
  }

  async function banRequest(p, code, name){
    var cl = sb();
    if(!cl) return false;
    try{
      var got = await cl.from('students').select('student_code').eq('student_code', code).limit(1);
      var exists = !!(got && got.data && got.data.length);
      if(exists){
        var up = await claw('students','update',{ status: 'banned', device_id: null },{student_code: code});
        if(up && up.error) throw up.error;
      } else {
        var ins = await cl.from('students').insert({ student_code: code, full_name: name, status: 'banned' });
        if(ins && ins.error) throw ins.error;
      }
      var del = await claw('pending_students','delete',null,{id: p.id});
      if(del && del.error) throw del.error;
      toast('🚫 ' + name + ' اتحظر');
      try{ if(document.getElementById('studentsList')) loadStudentsList(); }catch(e){}
      return true;
    }catch(e){
      toast('تعذر الحظر، جرّب تاني');
      return false;
    }
  }

  /* ---------- ربط الرسم الجديد ---------- */
  function hook(){
    if(!window.__adm2Render && typeof window.renderPendingStudentsList === 'function'){
      window.__adm2Render = true;
      window.renderPendingStudentsList = function(){ paint(); };
    }
    if(!window.__adm2Load && typeof window.loadPendingStudentsList === 'function'){
      window.__adm2Load = true;
      var o = window.loadPendingStudentsList;
      window.loadPendingStudentsList = async function(){
        var r = await o.apply(this, arguments);
        try{ paint(); }catch(e){}
        return r;
      };
    }
    if(!window.__adm2Notify){
      window.__adm2Notify = true;
      window.notifyPendingCountOnOpen = async function(){
        try{
          var cl = sb(); if(!cl) return;
          var r = await cl.from('pending_students').select('request_type').limit(1000);
          var n = ((r && r.data) || []).filter(function(x){ return !isDecision(x); }).length;
          if(typeof updatePendingTabBadge === 'function') updatePendingTabBadge(n);
          if(n > 0) toast('🔔 عندك ' + arNum(n) + ' طلب دخول جديد في قائمة الانتظار');
        }catch(e){}
      };
    }
  }
  hook();
  setTimeout(hook, 1200);
})();
