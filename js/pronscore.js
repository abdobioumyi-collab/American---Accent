
/* ===== PronScore: client-side phonetic scorer for read-aloud answers =====
   Compares sound to sound instead of letters to letters, so a student who
   pronounces correctly in his own accent is not marked wrong by the browser's
   speech recognition. No network, no key, works offline. */
(function(root){
  'use strict';
  var VOW = 'A';
  var LET = {
    a:VOW, e:VOW, i:VOW, o:VOW, u:VOW, y:'I',
    b:'P', p:'P', v:'F', f:'F', t:'T', d:'T',
    k:'K', c:'K', q:'K', g:'G', j:'G', s:'S', z:'S',
    m:'M', n:'N', l:'L', r:'R', w:'W', h:'', x:'KS'
  };
  var DIG = [
    ['tion','SN'], ['sion','SN'], ['ough','O'], ['augh','O'],
    ['th','T'], ['sh','S'], ['ch','S'], ['ph','F'], ['ck','K'],
    ['ng','N'], ['qu','KW'], ['wh','W'], ['gh',''],
    ['kn','N'], ['wr','R'], ['mb','M'], ['mn','M'], ['ps','S']
  ];
  function soundKey(raw){
    var w = String(raw == null ? '' : raw).toLowerCase().replace(/[\u2019']/g,'').replace(/[^a-z]/g,'');
    if(!w) return '';
    if(w.length > 4 && /(sses|shes|ches|xes)$/.test(w)) w = w.slice(0,-2);
    var out = '', i = 0, hit, k, d, nxt;
    while(i < w.length){
      hit = null;
      for(k = 0; k < DIG.length; k++){
        d = DIG[k];
        if(w.substr(i, d[0].length) === d[0]){
          if((d[0] === 'mb' || d[0] === 'mn') && i + 2 !== w.length) continue;
          if((d[0] === 'kn' || d[0] === 'wr' || d[0] === 'ps') && i !== 0) continue;
          hit = d; break;
        }
      }
      if(hit){ out += hit[1]; i += hit[0].length; continue; }
      var ch = w.charAt(i);
      if(ch === 'c'){ nxt = w.charAt(i + 1); out += ('eiy'.indexOf(nxt) >= 0) ? 'S' : 'K'; i++; continue; }
      out += (LET[ch] !== undefined ? LET[ch] : '');
      i++;
    }
    out = out.replace(/(.)\1+/g, '$1');
    if(out.length > 2 && out.charAt(out.length - 1) === 'S' && out.charAt(out.length - 2) !== 'S'){
      out = out.slice(0, -1);
    }
    return out || 'A';
  }
  function lev(a, b){
    if(a === b) return 0;
    var n = a.length, m = b.length, i, j, prev, cur, t, cost;
    if(!n) return m;
    if(!m) return n;
    prev = []; cur = [];
    for(j = 0; j <= m; j++) prev[j] = j;
    for(i = 1; i <= n; i++){
      cur[0] = i;
      for(j = 1; j <= m; j++){
        cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      t = prev; prev = cur; cur = t;
    }
    return prev[m];
  }
  function wordSim(target, heard){
    var kt = soundKey(target), kh = soundKey(heard);
    if(!kt || !kh){
      // كلمة مفيهاش حروف (زي 2019): نقارن الأرقام زي ما هي بدل ما نرجّع صفر
      var rt = String(target == null ? '' : target).toLowerCase().replace(/[^a-z0-9]/g, '');
      var rh = String(heard == null ? '' : heard).toLowerCase().replace(/[^a-z0-9]/g, '');
      if(!rt && !rh) return 1;
      if(!rt || !rh) return 0;
      return Math.max(0, 1 - lev(rt, rh) / Math.max(rt.length, rh.length));
    }
    if(kt === kh) return 1;
    var d = lev(kt, kh), longest = Math.max(kt.length, kh.length);
    var sim = 1 - d / longest;
    if(longest <= 2 && d > 0) sim = Math.min(sim, 0.45);
    if(kh.length > kt.length && kh.indexOf(kt) === 0 && kt.length >= 3) sim = Math.max(sim, 0.8);
    if(kt.length > kh.length && kt.indexOf(kh) === 0 && kh.length >= 3) sim = Math.max(sim, 0.8);
    return Math.max(0, Math.min(1, sim));
  }
  var NUM = {0:'zero',1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight',9:'nine',
    10:'ten',11:'eleven',12:'twelve',13:'thirteen',14:'fourteen',15:'fifteen',16:'sixteen',17:'seventeen',
    18:'eighteen',19:'nineteen',20:'twenty',30:'thirty',40:'forty',50:'fifty',60:'sixty',70:'seventy',
    80:'eighty',90:'ninety',100:'hundred'};
  var CONTRACT = {
    "i'm":'i am', im:'i am', "i'ma":'i am going to', "i'mma":'i am going to', ima:'i am going to', imma:'i am going to',
    "you're":'you are', youre:'you are', "he's":'he is', "she's":'she is', "it's":'it is', its:'it is',
    "we're":'we are', "they're":'they are', "i've":'i have', "you've":'you have', "we've":'we have', "they've":'they have',
    "i'll":'i will', "you'll":'you will', "he'll":'he will', "she'll":'she will', "we'll":'we will', "they'll":'they will',
    "i'd":'i would', "don't":'do not', dont:'do not', "doesn't":'does not', "didn't":'did not',
    "can't":'can not', cant:'can not', cannot:'can not', "won't":'will not', "isn't":'is not', "aren't":'are not',
    "wasn't":'was not', "weren't":'were not', "haven't":'have not', "hasn't":'has not', "hadn't":'had not',
    "wouldn't":'would not', "shouldn't":'should not', "couldn't":'could not',
    gonna:'going to', wanna:'want to', gotta:'got to', kinda:'kind of', sorta:'sort of', dunno:'do not know',
    lemme:'let me', gimme:'give me', outta:'out of', "c'mon":'come on', "y'all":'you all',
    "that's":'that is', "there's":'there is', "what's":'what is', "let's":'let us', "who's":'who is',
    "here's":'here is', "how's":'how is', "where's":'where is'
  };
  var FILLER = {uh:1, um:1, erm:1, er:1, ah:1, hmm:1, mm:1, eh:1, oh:1};
  var GLUE = ' a an the of to in on at is am are was were be been i you he she it we they me him her us them my your his its our their and or but so as that this with for from do does did not can could will would shall should may might must have has had there here just '.split(' ');
  var HALF = ' going want got kind sort '.split(' ');
  function weightOf(w){
    if(GLUE.indexOf(w) >= 0) return 0.35;
    if(HALF.indexOf(w) >= 0) return 0.5;
    return 1;
  }
  function spellNum(n){
    if(!(n >= 0) || n > 9999) return '';
    if(NUM[n]) return NUM[n];
    if(n < 100) return ((NUM[Math.floor(n / 10) * 10] || '') + ' ' + (NUM[n % 10] || '')).trim();
    if(n < 1000){
      var h = Math.floor(n / 100), r = n % 100;
      return (NUM[h] + ' hundred' + (r ? ' ' + spellNum(r) : '')).trim();
    }
    var th = Math.floor(n / 1000), rest = n % 1000;
    if(th === 1 || th === 2){
      var pre = (th === 1) ? NUM[19] : NUM[th * 10];
      if(pre && rest >= 10 && rest <= 99) return (pre + ' ' + spellNum(rest)).trim();   // 2019 = twenty nineteen
    }
    return (spellNum(th) + ' thousand' + (rest ? ' ' + spellNum(rest) : '')).trim();
  }
  function normalize(text){
    var s = String(text == null ? '' : text).toLowerCase()
      .replace(/[\u2018\u2019\u02bc]/g, "'")
      .replace(/[^a-z0-9'\s-]/g, ' ')
      .replace(/-/g, ' ');
    s = s.replace(/\b\d+\b/g, function(d){
      var n = parseInt(d, 10);
      if(NUM[n]) return NUM[n];
      if(n > 20 && n < 100) return ((NUM[Math.floor(n / 10) * 10] || '') + ' ' + (NUM[n % 10] || '')).trim();
      if(n >= 100 && n <= 9999){ var sp = spellNum(n); if(sp) return sp; }
      return d;
    });
    var toks = s.split(/\s+/), out = [], i, t;
    for(i = 0; i < toks.length; i++){
      t = toks[i];
      if(!t) continue;
      if(CONTRACT[t]){ out = out.concat(CONTRACT[t].split(' ')); continue; }
      if(FILLER[t]) continue;
      out.push(t);
    }
    return out;
  }
  // align spoken words to target words; allows one heard word to cover two
  // target words ("seashells" = "sea shells") and two heard words to cover one
  // ("going to" = "gonna"), so word counts never have to match.
  function align(tgt, heard){
    var n = tgt.length, m = heard.length, i, j, sim;
    var SUB = 1.0, INS = 0.7, DEL = 0.9, WIDE = 1.15;
    var dp = [], back = [], row, brow;
    for(i = 0; i <= n; i++){
      row = []; brow = [];
      for(j = 0; j <= m; j++){ row.push(Infinity); brow.push(null); }
      dp.push(row); back.push(brow);
    }
    dp[0][0] = 0;
    for(j = 1; j <= m; j++){ dp[0][j] = dp[0][j-1] + INS; back[0][j] = 'ins'; }
    for(i = 1; i <= n; i++){ dp[i][0] = dp[i-1][0] + DEL; back[i][0] = 'del'; }
    for(i = 1; i <= n; i++){
      for(j = 1; j <= m; j++){
        sim = wordSim(tgt[i-1], heard[j-1]);
        var cSub = dp[i-1][j-1] + SUB * (1 - sim);
        if(cSub < dp[i][j]){ dp[i][j] = cSub; back[i][j] = ['sub', sim]; }
        var cDel = dp[i-1][j] + DEL;
        if(cDel < dp[i][j]){ dp[i][j] = cDel; back[i][j] = ['del', 0]; }
        var cIns = dp[i][j-1] + INS;
        if(cIns < dp[i][j]){ dp[i][j] = cIns; back[i][j] = ['ins', 0]; }
        if(i >= 2 && soundKey(heard[j-1]).length >= 3){
          sim = wordSim(tgt[i-2] + tgt[i-1], heard[j-1]);
          var cMrg = dp[i-2][j-1] + SUB * (1 - sim) * WIDE;
          if(cMrg < dp[i][j]){ dp[i][j] = cMrg; back[i][j] = ['merge', sim]; }
        }
        if(j >= 2 && soundKey(tgt[i-1]).length >= 3){
          sim = wordSim(tgt[i-1], heard[j-2] + heard[j-1]);
          var cSpl = dp[i-1][j-2] + SUB * (1 - sim) * WIDE;
          if(cSpl < dp[i][j]){ dp[i][j] = cSpl; back[i][j] = ['split', sim]; }
        }
      }
    }
    var marks = [], i2 = n, j2 = m, step;
    for(i = 0; i < n; i++) marks.push({score: 0, heard: ''});
    while(i2 > 0 || j2 > 0){
      step = back[i2][j2];
      if(!step) break;
      if(step[0] === 'sub'){
        marks[i2-1] = {score: step[1], heard: heard[j2-1]};
        i2--; j2--;
      } else if(step[0] === 'merge'){
        marks[i2-1] = {score: step[1], heard: heard[j2-1]};
        marks[i2-2] = {score: step[1], heard: heard[j2-1]};
        i2 -= 2; j2--;
      } else if(step[0] === 'split'){
        marks[i2-1] = {score: step[1], heard: heard[j2-2] + ' ' + heard[j2-1]};
        i2--; j2 -= 2;
      } else if(step[0] === 'del'){
        i2--;
      } else {
        j2--;
      }
    }
    return marks;
  }
  function score(targetText, heardText, opts){
    opts = opts || {};
    var passWord = opts.wordPass != null ? opts.wordPass : 0.7;
    var tgt = normalize(targetText);
    var heard = normalize(heardText);
    var empty = {score: 0, pass: false, words: [], heard: heard, bad: 0, hardBad: 0, softBad: 0,
                 allowance: 0, coverage: 0, failWord: null};
    if(!tgt.length){ empty.emptyTarget = true; return empty; }
    if(!heard.length){ empty.heardNothing = true; empty.words = tgt.map(function(w){ return {word: w, heard: '', score: 0, ok: false}; }); return empty; }
    var marks = align(tgt, heard);
    var words = [], totalW = 0, weighted = 0, hardBad = 0, softBad = 0, matched = 0, i, w, sc, wt, ok, saidOther, worst = null;
    for(i = 0; i < tgt.length; i++){
      w = tgt[i];
      sc = Math.round(marks[i].score * 100);
      ok = sc >= Math.round(passWord * 100);
      wt = weightOf(w);
      // a very short word that came out different is a different word, not an accent
      saidOther = !!marks[i].heard && (sc < 40 || (soundKey(w).length <= 2 && sc < 55));
      if(marks[i].score >= 0.5) matched++;
      words.push({word: w, heard: marks[i].heard, score: sc, ok: ok, weight: wt, saidOther: saidOther});
      totalW += wt;
      weighted += sc * wt;
      if(!ok && wt > 0.5){ if(saidOther) hardBad++; else softBad++; }
      if(!ok && wt > 0.5 && (!worst || sc < worst.score)) worst = {word: w, score: sc};
    }
    var avg = Math.round(weighted / (totalW || 1));
    var allowance = tgt.length <= 2 ? 0 : Math.max(1, Math.floor(tgt.length * 0.25));
    var coverage = matched / tgt.length;
    var pass = hardBad === 0 && softBad <= allowance &&
               avg >= (opts.sentencePass != null ? opts.sentencePass : 68) && coverage >= 0.5;
    return {
      score: avg, pass: pass, words: words, heard: heard, heardText: String(heardText == null ? '' : heardText),
      bad: hardBad + softBad, hardBad: hardBad, softBad: softBad, allowance: allowance,
      coverage: Math.round(coverage * 100), failWord: worst
    };
  }
  root.PronScore = {score: score, soundKey: soundKey, wordSim: wordSim, normalize: normalize};
})(typeof window !== 'undefined' ? window : this);
/* ===== واجهة تقييم النطق: البطاقة، الكلمة الغلط، إعادة السماع ===== */
(function(){
  'use strict';
  function esc(t){
    return String(t == null ? '' : t)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function pretty(w, i){
    if(w === 'i') return 'I';
    if(i === 0 && w) return w.charAt(0).toUpperCase() + w.slice(1);
    return w;
  }
  function isBad(w, res, markFail){
    if(!res || res.pass) return false;
    if(w.ok) return false;
    if(w.saidOther || w.score < 40) return true;
    return !!markFail && markFail.word === w.word && markFail.score === w.score;
  }
  function card(res, msg, target, heardTxt){
    var words = (res && res.words) || [];
    var score = res && res.score != null ? res.score : null;
    var markFail = res && !res.pass ? res.failWord : null;
    var i, w, bad, anyBad = false;
    for(i = 0; i < words.length; i++){ if(isBad(words[i], res, markFail)){ anyBad = true; break; } }
    var html = '<div class="pron-card">';
    html += '<div class="pron-top">';
    html += '<div class="pron-score' + (score !== null && score < 70 ? ' weak' : '') + '">' + (score === null ? '—' : score) + '<small>/100</small></div>';
    html += '<div class="pron-msg">' + esc(msg || '') + '</div>';
    html += '</div>';
    if(words.length){
      html += '<div class="pron-sentence" dir="ltr">';
      for(i = 0; i < words.length; i++){
        w = words[i];
        bad = anyBad ? isBad(w, res, markFail) : false;
        html += '<span class="pron-w' + (bad ? ' bad' : '') + '"' + (bad ? ' data-score="' + w.score + '"' : '') + '>' + esc(pretty(w.word, i)) + '</span> ';
      }
      html += '</div>';
    } else if(target){
      html += '<div class="pron-sentence" dir="ltr">' + esc(target) + '</div>';
    }
    var heard = (res && res.heardText) ? res.heardText : heardTxt;
    if(heard) html += '<div class="pron-heard">سمعتك: <b dir="ltr">' + esc(heard) + '</b></div>';
    html += '<div class="pron-actions">';
    if(target) html += '<button type="button" class="pron-say" data-t="' + esc(target) + '" onclick="pronSay(this.getAttribute(\'data-t\'))">🔊 اسمعها تاني</button>';
    html += '</div>';
    html += '</div>';
    return html;
  }
  function retryMsg(res){
    if(res && res.failWord) return 'قريب 💪 ركّز على كلمة «' + res.failWord.word + '» وجرّب تاني';
    return 'قريب.. جرّب تاني 💪';
  }
  window.pronCard = card;
  window.pronRetryMsg = retryMsg;
  window.pronSay = function(text){
    try{ if(typeof examStopRec === 'function') examStopRec(); }catch(e){}
    try{ if(typeof qgStopRec === 'function') qgStopRec(); }catch(e){}
    try{
      var syn = window.speechSynthesis;
      if(!syn || !text) return;
      syn.cancel();
      var u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.rate = 0.85;
      try{ if(typeof preferredVoice !== 'undefined' && preferredVoice) u.voice = preferredVoice; }catch(e){}
      syn.speak(u);
    }catch(e){}
  };
})();
/* ===== PronScore installer: no edits to the base file, one block at the end of <body> ===== */
(function(){
  'use strict';
  var status = {scorer: !!window.PronScore, examEval: false, examDone: false, quiz: false, sim: false, watch: false, log: true};
  window.__pronScoreStatus = status;

  var FULL_PASS = 60;      /* 60 وفوق = درجة كاملة، والطالب ميشوفش أي رقم */
  var SURE_CONF = 0.45;    /* أقل من كده: مش متأكدين إنه اتكلم أصلاً */
  var WATCH_MS  = 12000;    /* لو مفيش أي نتيجة في المدة دي: مسمعناش حاجة */
  var ATT = {}, LOG = [], watch = null;

  /* اتجاه النص: العربي والإنجليزي كل واحد في بلوك لوحده */
  function bidiDir(s){ return /[\u0600-\u06FF]/.test(String(s == null ? '' : s)) ? 'rtl' : 'ltr'; }
  window.bidiDir = bidiDir;

  try{
    var css = ''
      + '.mic-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;margin:16px 0 8px}'
      + '.mic-btn{width:74px;height:74px;border-radius:50%;border:none;cursor:pointer;color:#fff;font-size:1.5rem;'
      + 'display:flex;align-items:center;justify-content:center;position:relative;font-family:inherit;'
      + 'background:linear-gradient(135deg,#e74c3c,#c0392b);box-shadow:0 10px 24px rgba(231,76,60,.38);'
      + 'transition:transform .12s ease,box-shadow .12s ease,background .25s ease;-webkit-tap-highlight-color:transparent}'
      + '.mic-btn:active{transform:scale(.93);box-shadow:0 4px 12px rgba(231,76,60,.55)}'
      + '.mic-btn.rec{background:linear-gradient(135deg,#e74c3c,#a93226);animation:micPulse 1.15s ease-in-out infinite}'
      + '.mic-btn.rec::after{content:"";position:absolute;inset:-7px;border-radius:50%;border:3px solid rgba(231,76,60,.5);animation:micRing 1.15s ease-out infinite}'
      + '.mic-btn.correct-answer{background:linear-gradient(135deg,#27ae60,#1e8449);box-shadow:0 10px 24px rgba(39,174,96,.36)}'
      + '.mic-btn.wrong-answer{background:linear-gradient(135deg,#7f8c8d,#5d6d7e);box-shadow:0 10px 24px rgba(127,140,141,.3)}'
      + '.mic-bars{display:flex;align-items:flex-end;justify-content:center;gap:4px;height:26px}'
      + '.mic-bars i{display:block;width:5px;height:6px;border-radius:3px;background:var(--secondary,#16a085);opacity:.35;transition:height .09s linear,opacity .12s linear}'
      + '.mic-cap{font-size:.8rem;font-weight:800;color:var(--text-light);text-align:center;min-height:20px;line-height:1.6}'
      + '.example-en{direction:ltr;unicode-bidi:isolate;text-align:center}'
      + '.example-ar{direction:rtl;unicode-bidi:isolate;text-align:right}'
      + '.exam-option-btn[dir="ltr"]{direction:ltr;unicode-bidi:isolate;text-align:center}'
      + '.qz-opt,.qz-prompt,.pron-sentence{unicode-bidi:isolate}'
      + '.word-en,.example-en,.acc-line,.qz-prompt,.qz-sub,.qz-opt,.pron-sentence,.exam-option-btn,.lesson-tab,.unit-tab{text-align:center!important}'
      + '.mic-btn.hearing{background:linear-gradient(135deg,#27ae60,#1e8449)!important;box-shadow:0 10px 24px rgba(39,174,96,.45)!important}'
      + '.mic-btn.hearing::after{border-color:rgba(39,174,96,.6)!important}'
      + '.mic-cap.ok{color:#1e8449!important}'
      + '.mic-cap.wait{color:#8E1F3C!important;animation:micwait 1s ease-in-out infinite}@keyframes micwait{0%,100%{opacity:.45}50%{opacity:1}}'
      + '.mic-wrap .mic-btn{width:92px;height:92px;font-size:1.85rem;border:3px solid rgba(255,255,255,.9);'
      + 'box-shadow:0 16px 34px rgba(231,76,60,.4),inset 0 -4px 12px rgba(0,0,0,.18),0 0 0 8px rgba(231,76,60,.08)}'
      + '.mic-wrap .mic-btn.rec{box-shadow:0 16px 38px rgba(231,76,60,.55),inset 0 -4px 12px rgba(0,0,0,.2),0 0 0 10px rgba(231,76,60,.12)}'
      + '.mic-wrap .mic-btn.rec::after{inset:-12px;border-width:4px}'
      + '.mic-wrap .mic-btn.hearing{transform:scale(1.05)}'
      + '.mic-wrap .mic-bars{height:30px;gap:5px;margin-top:4px}'
      + '.mic-wrap .mic-bars i{width:6px;border-radius:4px;background:linear-gradient(180deg,#4FA69A,#C2577A)}'
      + '.mic-wrap .mic-cap{min-height:46px;font-size:.88rem;font-weight:900;padding:0 10px}'
      + '.alt-ans{width:100%;max-width:420px;margin:12px auto 0}'
      + '.alt-open{display:block;width:100%;box-sizing:border-box;padding:13px 16px;border-radius:16px;cursor:pointer;'
      + 'border:1.5px solid #E6D9DF;background:#fff;color:#8E3856;font-family:Cairo,sans-serif;font-weight:900;font-size:.92rem}'
      + '.alt-open:active{transform:scale(.98)}'
      + '.alt-row{display:flex;gap:8px;margin-top:8px}'
      + '.alt-row[hidden]{display:none!important}'
      + '.rw-card{text-align:center;padding:24px 2px 0}'
      + '.rw-para{direction:ltr;unicode-bidi:isolate;font-family:Poppins,Cairo,sans-serif;font-size:1.08rem;line-height:2.1;font-weight:900;margin:6px 0 10px}'
      + '.rw{display:inline-block;margin:0 2px}'
      + '.rw.ok{color:#1e8449}'
      + '.rw.warn{color:#b8860b}'
      + '.rw.no{color:#c0392b;text-decoration:underline wavy #c0392b;text-underline-offset:4px}'
      + '.rw-score{font-size:1.5rem;font-weight:900;color:var(--primary,#8E3856);line-height:1.4}'
      + '.rw-praise{font-size:.95rem;font-weight:900;color:#2E6B62;margin:4px 0 12px}'
      + '.rw-hear{display:inline-flex;align-items:center;gap:8px;padding:11px 22px;border-radius:999px;border:none;cursor:pointer;'
      + 'font-family:Cairo,sans-serif;font-weight:900;font-size:.9rem;color:#fff;background:linear-gradient(135deg,#4FA69A,#2E6B62);'
      + 'box-shadow:0 8px 20px rgba(46,107,98,.28)}'
      + '.rw-hear:active{transform:scale(.97)}'
      + '.rw-tail{font-size:.82rem;font-weight:800;color:#8C7B8A;margin:12px 0 4px}'
      + '.pron-card .rw-hear{margin-top:8px}'
      + '.pron-marks{direction:ltr;unicode-bidi:isolate;text-align:center;font-size:1.06rem;line-height:2;font-weight:900;margin:6px 0 4px;font-family:Poppins,Cairo,sans-serif}'
      + '.pron-marks .pm{margin:0 2px}'
      + '.pm.ok{color:#1e8449}'
      + '.pm.no{color:#c0392b;text-decoration:underline wavy #c0392b;text-underline-offset:4px}'
      + '.pm.miss{color:#c77c02;border-bottom:2px dotted #c77c02}'
      + '.pm.warn{color:#b8860b;border-bottom:2px dotted #b8860b}'
      + '.pm-legend{display:flex;gap:10px;justify-content:center;font-size:.72rem;font-weight:900;margin:2px 0 6px}'
      + '.pm-legend .pm{text-decoration:none;border:0}'
      + '.pm-focus{font-size:.82rem;font-weight:900;color:#8C7B8A;text-align:center;line-height:1.8;margin-bottom:6px}'
      + '.pm-focus b{color:#c0392b}'
      + '.pm-focus.ok{color:#1e8449}'
      + '.alt-in{flex:1 1 auto;min-width:0;padding:12px 14px;border-radius:16px;border:1.5px solid #E6D9DF;'
      + 'font-family:Cairo,sans-serif;font-size:.95rem;text-align:left;background:#fff}'
      + '.alt-go{flex:0 0 auto;padding:12px 16px;border:0;border-radius:16px;cursor:pointer;color:#fff;'
      + 'font-family:Cairo,sans-serif;font-weight:900;font-size:.9rem;background:linear-gradient(135deg,#4FA69A,#2E6B62)}'

      + '@keyframes micPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}'
      + '@keyframes micRing{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.42);opacity:0}}';
    var st = document.getElementById('pronScoreStyle');
    if(!st){ st = document.createElement('style'); st.id = 'pronScoreStyle'; document.head.appendChild(st); }
    st.appendChild(document.createTextNode(css));
  }catch(e){}

  window.__pronLog = LOG;                        /* للمستر بس، مش بيتخزن ومش بيوصله للطالب */
  window.pronTeacherReport = function(){ return LOG.slice(); };

  function esc(t){
    try{ return window.escapeHtml(t); }catch(e){ return String(t == null ? '' : t).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  }
  function targetExam(){
    try{
      if(!currentExam) return '';
      var q = currentExam.questions[currentExam.index];
      return (q && q.type === 'speak') ? (q.text || '') : '';
    }catch(e){ return ''; }
  }
  function targetQuiz(){
    try{
      var r = QG.run, q = r && r.qs[r.i];
      return (q && q.type === 'speak') ? (q.text || '') : '';
    }catch(e){ return ''; }
  }
  function keyExam(q){
    try{ return 'e:' + (currentExam ? currentExam.level + ':' + currentExam.index : '') + ':' + ((q && q.text) || ''); }
    catch(e){ return 'e:'; }
  }
  function keyQuiz(q){
    try{ var r = QG.run; return 'q:' + (r ? r.i : '') + ':' + ((q && q.text) || ''); }
    catch(e){ return 'q:'; }
  }
  function clearWatch(){ if(watch){ try{ clearTimeout(watch); }catch(e){} watch = null; } }
  function startWatch(where){
    clearWatch();
    watch = setTimeout(function(){
      watch = null;
      var heard = document.getElementById(where === 'exam' ? 'examHeard' : 'qzHeard');
      if(!heard) return;
      var tgt = where === 'exam' ? targetExam() : targetQuiz();
      if(!tgt) return;
      if(heardSomething() || spokeByDuration()){ creditMeasured(where); return; }
      heard.innerHTML = card('Speak up please — raise your voice. متسمعناش صوت واضح 🎤', tgt, '', where === 'exam' ? 'examRecord()' : 'qgRecord()');
    }, WATCH_MS);
  }
  /* تعليم الكلام كلمة كلمة: أخضر = نطقها صح، أحمر = نطق كلمة تانية، برتقالي = ما قالهاش.
     الحكم هو نفس محاذاة PronScore، مفيش مُقيّم جديد. */
  function prettyWord(w, i){
    w = String(w || '');
    if(w === 'i') return 'I';
    if(i === 0 && w) return w.charAt(0).toUpperCase() + w.slice(1);
    return w;
  }
  function marksHtml(res){
    var words = (res && res.words) || [];
    if(!words.length) return '';
    var out = '', bad = [], i, w, cls;
    for(i = 0; i < words.length; i++){
      w = words[i];
      cls = w.ok ? 'ok' : (w.heard ? 'no' : 'miss');
      try{
        if(window.SqJudge){
          var jj = SqJudge.word(w.word, w.heard);
          cls = (jj.cls === 'ok') ? 'ok' : (jj.cls === 'warn' ? 'warn' : (w.heard ? 'no' : 'miss'));
        }
      }catch(e){}
      out += '<span class="pm ' + cls + '">' + esc(prettyWord(w.word, i)) + '</span> ';
      if(cls !== 'ok') bad.push({ word: w.word, heard: w.heard, cls: cls });
    }
    var legend = '<div class="pm-legend"><span class="pm ok">صح</span><span class="pm no">غلط</span><span class="pm miss">ما قلتهاش</span><span class="pm warn">قريب</span></div>';
    var focus;
    if(bad.length){
      focus = '<div class="pm-focus">ركّز على: ' + bad.slice(0, 4).map(function(b){
        return '<b dir="ltr">' + esc(prettyWord(b.word, 0)) + '</b>' + (b.heard ? ' <span dir="ltr">(سمعتك: ' + esc(b.heard) + ')</span>' : ' <span>(ما قلتهاش)</span>');
      }).join(' · ') + '</div>';
    } else {
      focus = '<div class="pm-focus ok">كل الكلام صح 👏</div>';
    }
    return '<div class="pron-marks" dir="ltr">' + out + '</div>' + legend + focus;
  }
  /* العنوان لازم يطابق الألوان: مينفعش «نطقك صح» وفي كلمة مش خضراء */
  function okHeader(res, base){
    var w = (res && res.words) || [], i;
    for(i = 0; i < w.length; i++){ if(!w[i].ok) return 'قريب من الصح، بصّ على الكلمات المعلّمة 👇'; }
    return base;
  }
  /* بطاقة الطالب: مفيش أي رقم فيها أبدًا */
  function card(msg, target, heardTxt, retry, marks){
    var html = '<div class="pron-card">';
    html += '<div class="pron-top"><div class="pron-msg">' + esc(msg || '') + '</div></div>';
    if(marks) html += marks;
    else if(target) html += '<div class="pron-sentence" dir="ltr">' + esc(target) + '</div>';
    if(heardTxt) html += '<div class="pron-heard">سمعتك: <b dir="ltr">' + esc(heardTxt) + '</b></div>';
    html += '<div style="text-align:center;margin:6px 0 2px"><button type="button" class="rw-hear" onclick="try{window.__vtHear&&window.__vtHear()}catch(e){}">🔊 اسمع صوتك</button></div>';
    html += '<div class="pron-actions">';
    if(target) html += '<button type="button" class="pron-say" data-t="' + esc(target) + '" onclick="pronSay(this.getAttribute(\'data-t\'))">🔊 اسمعها تاني</button>';
    if(retry) html += '<button type="button" class="pron-say" onclick="' + retry + '">🎤 حاول تاني</button>';
    html += '</div></div>';
    return html;
  }
  /* التقييم: الترتيب الصح (target ثم heard)، والاعتراف باللي مسمعناهوش */
  function judge(target, txt, conf){
    var res;
    try{ res = window.PronScore.score(target, txt); }catch(e){ return null; }
    if(!res) return null;
    res.conf = (typeof conf === 'number' && isFinite(conf)) ? conf : null;
    var words = res.words || [], content = 0, i;
    for(i = 0; i < words.length; i++){ if(words[i].weight > 0.5) content++; }
    var heardWords = (res.heard || []).length;
    var need = content >= 4 ? Math.max(2, Math.ceil(content * 0.4)) : 0;
    res.unheard = !!res.heardNothing || heardWords === 0 || (need > 0 && heardWords < need);
    res.unsure = (res.conf !== null && res.conf > 0 && res.conf < SURE_CONF);
    /* قرار المستر: أي كلام مسموع = عدّى. الصمت بس هو اللي يسقط.
       وأقل درجة تظهر للطالب 60. */
    var anyHeard = !res.heardNothing && heardWords > 0;
    res.ok = anyHeard;
    if(anyHeard && (res.score || 0) < FULL_PASS) res.score = FULL_PASS;
    var hardMiss = 0;
    for(i = 0; i < words.length; i++){
      if(words[i].weight > 0.5 && !words[i].ok && (!words[i].heard || words[i].saidOther)) hardMiss++;
    }
    res.hardMiss = hardMiss;
    res.anyHeard = anyHeard;
    return res;
  }
  function note(where, target, txt, res){
    LOG.push({where: where, target: target, heard: txt, score: res.score, pass: !!res.pass, conf: res.conf, at: new Date().toISOString()});
    if(LOG.length > 500) LOG.shift();
  }
  function attempt(key, res, txt){
    var a = ATT[key] || (ATT[key] = {n:0, best:null, bestTxt:''});
    if(!res.ok) a.n++;
    if(!a.best || (res.score || 0) > (a.best.score || 0)){ a.best = res; a.bestTxt = txt; }
    return a;
  }

  /* ===== التعرف على الكلام: نراقبه بدل ما نصدّقه =====
     على iOS في وضع الأيقونة (standalone) webkitSpeechRecognition بيرجع صمت من غير أي خطأ،
     فالطالب بيتقال له «مسمعتش حاجة» وهو بيتكلم صح. هنا بنسجّل بنفسنا: موجود ولا لأ،
     inerror إيه، رجع كلام ولا لأ، ونحكم على التسجيل من صوت الميك المقاس مش من التعرف. */
  var SRINFO = {
    available: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
    mode: ((typeof navigator !== 'undefined' && navigator.standalone === true) ||
           (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)) ? 'standalone' : 'browser',
    starts: 0, results: 0, lastError: '', dead: false, strikes: 0, lastAt: 0, gotThisTake: false
  };
  try{ if(localStorage.getItem('sq_sr_dead') === '1') SRINFO.dead = true; }catch(e){}
  function srDead(){ return !SRINFO.available || SRINFO.dead; }
  function markSrDead(why){
    SRINFO.dead = true;
    if(why) SRINFO.lastError = why;
    try{ localStorage.setItem('sq_sr_dead', '1'); }catch(e){}
  }
  function liveHeard(t){
    LASTEVID.heardText = t;
    MM.liveText = t;
    var cap = document.getElementById(MM.where === 'exam' ? 'examMicCap' : 'qzMicCap');
    if(cap){ cap.textContent = 'سمعتك: «' + t.slice(-70) + '»'; cap.className = 'mic-cap ok'; }
  }
  (function spySR(){
    var SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SRc || SRc.__spied) return;
    function Wrapped(){
      var inst = new SRc();
      try{
        inst.addEventListener('start', function(){ SRINFO.starts++; SRINFO.lastAt = Date.now(); SRINFO.gotThisTake = false; });
        inst.addEventListener('result', function(ev){
          SRINFO.results++;
          var t = '', i;
          try{ for(i = ev.resultIndex || 0; i < ev.results.length; i++){ var r = ev.results[i]; if(r && r[0] && r[0].transcript) t += ' ' + r[0].transcript; } }catch(e){}
          t = (t || '').trim();
          if(t){ SRINFO.gotThisTake = true; try{ liveHeard(t); }catch(e){} }
        });
        inst.addEventListener('error', function(ev){
          SRINFO.lastError = (ev && ev.error) || 'error';
          if(/not-allowed|service-not-allowed|audio-capture|network|language-not-supported|bad-grammar/i.test(SRINFO.lastError)) markSrDead(SRINFO.lastError);
        });
        inst.addEventListener('end', function(){
          if(!SRINFO.gotThisTake){ SRINFO.strikes++; if(SRINFO.strikes >= 2) markSrDead(SRINFO.lastError || 'silent'); }
          else SRINFO.strikes = 0;
        });
      }catch(e){}
      /* التعرف الميّت بيتقفل خالص: الميك يفضل حر للمقياس الحقيقي */
      try{
        var ostart = inst.start;
        inst.start = function(){ if(srDead()) return; try{ return ostart.apply(inst, arguments); }catch(e){} };
      }catch(e){}
      return inst;
    }
    Wrapped.__spied = true;
    try{ Wrapped.prototype = SRc.prototype; }catch(e){}
    try{ window.SpeechRecognition = Wrapped; window.webkitSpeechRecognition = Wrapped; }catch(e){}
  })();
  function srNote(){
    var insecure = (typeof location !== 'undefined' && (location.protocol === 'file:' || window.isSecureContext === false));
    if(insecure)
      return 'الملف مفتوح من جهازك مش من لينك https: على iPhone الميك والتعرف على الكلام مش بيشتغلوا كده. ارفع البيلد على الاستضافة وافتحه من اللينك، وبعدها الاختبار هيصحح صوتك.';
    if(SRINFO.mode === 'standalone')
      return 'التعرف على الكلام مش شغال جوه وضع الأيقونة، فبنقيس صوتك بالميك ونقبل قراءتك. لو عايز التصحيح الآلي افتح الموقع من Safari.';
    return 'التعرف على الكلام مش راجع كلام هنا، فبنقيس صوتك بالميك ونقبل قراءتك.';
  }
  function evidenceMsg(){
    var e = LASTEVID, sec = Math.round(e.tookMs / 100) / 10;
    var base = e.measured
      ? ('سمعت صوتك 👏 (' + sec + ' ث · مستوى ' + Math.round(e.peak * 100) + '%) — اتقبلت')
      : ('سجلت ' + sec + ' ث بصوتك 👏 — اتقبلت');
    if(srDead()) base += ' · ' + srNote();
    return base;
  }
  function showDiag(){
    var e = LASTEVID;
    var lines = [
      'url: ' + String(location.protocol) + '  secure context: ' + String(window.isSecureContext),
      'mode: ' + SRINFO.mode + '  (navigator.standalone=' + (typeof navigator !== 'undefined' ? String(navigator.standalone) : '?') + ')',
      'display-mode standalone: ' + (window.matchMedia ? String(window.matchMedia('(display-mode: standalone)').matches) : '?'),
      'SpeechRecognition available: ' + SRINFO.available,
      'recognition dead: ' + SRINFO.dead + '  lastError: ' + (SRINFO.lastError || '-'),
      'recognition starts/results: ' + SRINFO.starts + '/' + SRINFO.results,
      'meter measured: ' + e.measured + '  peak: ' + Math.round(e.peak * 100) + '%  loud: ' + Math.round(e.loudMs) + 'ms  take: ' + Math.round(e.tookMs) + 'ms',
      'AudioContext: ' + (MM.shared ? MM.shared.state : (MM.actx ? MM.actx.state : 'none')),
      'getUserMedia: ' + !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
      'UA: ' + String(navigator.userAgent || '').slice(0, 90)
    ];
    var html = '<div class="pron-card"><div class="pron-top"><div class="pron-msg">🔧 تشخيص الميك — صوّر الشاشة دي وابعتها</div></div>'
      + '<pre style="white-space:pre-wrap;direction:ltr;text-align:left;font-size:.72rem;line-height:1.5;margin:8px 0">' + esc(lines.join('\n')) + '</pre>'
      + '<div class="pron-actions"><button type="button" class="pron-say" onclick="window.__micRetry()">🔄 جرّب التعرف تاني</button></div></div>';
    var host = document.getElementById('examHeard') || document.getElementById('qzHeard');
    if(host) host.innerHTML = html;
  }
  window.__micDiag = function(){ return {protocol:location.protocol, secure:window.isSecureContext, mode:SRINFO.mode, standalone:(typeof navigator !== 'undefined' ? navigator.standalone : null),
    srAvailable:SRINFO.available, srDead:SRINFO.dead, lastError:SRINFO.lastError, starts:SRINFO.starts, results:SRINFO.results,
    evidence:LASTEVID, actx:(MM.shared ? MM.shared.state : null)}; };
  window.__micRetry = function(){ SRINFO.dead = false; SRINFO.strikes = 0; SRINFO.lastError = ''; try{ localStorage.removeItem('sq_sr_dead'); }catch(e){} showToast('🔄 هنحاول التعرف تاني'); };
  window.__micShowDiag = showDiag;
  function diagButton(host){
    if(!host || !srDead()) return;
    try{
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'pron-say'; b.textContent = '🔧 ليه؟ اعرض التشخيص';
      b.onclick = function(){ showDiag(); };
      host.appendChild(b);
    }catch(e){}
  }
  function creditMeasured(where){
    try{
      if(where === 'exam'){
        var q = currentExam && currentExam.questions[currentExam.index];
        if(!q || q.type !== 'speak') return false;
        window.examSpeakEval(q, 1, '', 1);
        return true;
      }
      var r = QG.run, qq = r && r.qs[r.i];
      if(!qq || qq.type !== 'speak') return false;
      window.qgSpeakResult(1, '', 1);
      return true;
    }catch(e){ return false; }
  }
  /* مسار تاني للإجابة على نفس الشاشة: إجابة مكتوبة. مفيش أي كلام عن الكيبورد،
     وبنفس وزن الزرار الأساسي، والتصحيح بيمشي على نفس الحكم */
  function altAnswer(where){
    var btn = document.getElementById(where === 'exam' ? 'examMicBtn' : 'qzMic');
    if(!btn) return;
    var wrap = (btn.closest ? btn.closest('.mic-wrap') : null) || btn.parentNode;
    if(!wrap || !wrap.parentNode) return;
    if(wrap.parentNode.querySelector('.alt-ans')) return;
    var box = document.createElement('div');
    box.className = 'alt-ans';
    box.innerHTML = '<button type="button" class="alt-open">✍️ إجابة مكتوبة</button>'
      + '<div class="alt-row" hidden><input type="text" class="alt-in" dir="ltr" autocomplete="off" '
      + 'autocapitalize="sentences" placeholder="اكتب الجملة هنا" />'
      + '<button type="button" class="alt-go">تحقّق ✅</button></div>';
    wrap.parentNode.insertBefore(box, wrap.nextSibling);
    var row = box.querySelector('.alt-row'), inp = box.querySelector('.alt-in');
    box.querySelector('.alt-open').onclick = function(){
      var open = row.hasAttribute('hidden');
      if(open){ row.removeAttribute('hidden'); inp.focus(); } else { row.setAttribute('hidden', ''); }
    };
    var send = function(){
      var t = (inp.value || '').trim();
      if(!t){ try{ if(typeof showToast === 'function') showToast('اكتب الجملة الأول'); }catch(e){} return; }
      try{
        if(where === 'exam'){ var q = currentExam && currentExam.questions[currentExam.index]; if(q) window.examSpeakEval(q, 1, t, 1); }
        else window.qgSpeakResult(1, t, 1);
      }catch(e){}
    };
    box.querySelector('.alt-go').onclick = send;
    inp.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); send(); } });
  }
  function takeEnd(where){
    if(!srDead()) return;
    setTimeout(function(){ try{ creditMeasured(where); }catch(e){} }, 90);
  }

  /* ===== مقياس الصوت: الطالب بيشوف إن الميك سامعه فعلا ===== */
  var MM = {stream:null, actx:null, src:null, an:null, buf:null, raf:0, where:'', loudAt:0, startedAt:0, shared:null, blind:false,
            peak:0, loudMs:0, hearing:false, lastFrame:0};
  /* آخر تسجيل: الدليل اللي بيتحاسب عليه القبول بدل «ما سمعتش حاجة» */
  var LASTEVID = { measured:false, peak:0, loudMs:0, tookMs:0, at:0, heardText:'' };
  function snapshotEvidence(){
    var now = Date.now();
    LASTEVID = { measured: !MM.blind && !!MM.an, peak: MM.peak || 0, loudMs: Math.round(MM.loudMs || 0),
                 tookMs: MM.startedAt ? (now - MM.startedAt) : 0, at: now, heardText: LASTEVID.heardText || '' };
    return LASTEVID;
  }
  function heardSomething(){ return !!(LASTEVID.measured && LASTEVID.peak >= 0.12 && LASTEVID.loudMs >= 200); }
  function spokeByDuration(){ return !!(!LASTEVID.measured && LASTEVID.tookMs >= 1500); }
  function meterStop(){
    try{ if(MM.where) snapshotEvidence(); }catch(e){}
    MM.hearing = false;
    var hb = document.getElementById(MM.where === 'exam' ? 'examMicBtn' : 'qzMic');
    if(hb) hb.classList.remove('hearing');
    if(MM.raf){ try{ cancelAnimationFrame(MM.raf); }catch(e){} MM.raf = 0; }
    if(MM.src){ try{ MM.src.disconnect(); }catch(e){} MM.src = null; }
    if(MM.an){ try{ MM.an.disconnect(); }catch(e){} MM.an = null; }
    if(MM.stream){ try{ MM.stream.getTracks().forEach(function(t){ try{ t.stop(); }catch(e){} }); }catch(e){} MM.stream = null; }
    if(MM.actx){ try{ if(MM.actx !== MM.shared && MM.actx.state !== 'closed') MM.actx.close(); }catch(e){} MM.actx = null; }
    MM.blind = false;
    var w = MM.where; MM.where = '';
    if(!w) return;
    var bars = document.getElementById(w === 'exam' ? 'examMicBars' : 'qzMicBars');
    if(bars){ for(var i = 0; i < bars.children.length; i++){ bars.children[i].style.height = '6px'; bars.children[i].style.opacity = '.35'; } }
    var cap = document.getElementById(w === 'exam' ? 'examMicCap' : 'qzMicCap');
    if(cap) cap.textContent = (w === 'exam' ? 'دوس على الميك واقرأها بصوتك 👇' : 'دوس على الميك واقرأها 👇');
  }

  /* تسخين الميك قبل الدوسة: أول دوسة بتفتح الميك وتاخد وقت، فالطالب بيبدأ يقرا والتسجيل لسه بيجهز.
     بنفتح الميك مرة واحدة من أول لمسة على الصفحة وبنحتفظ بالستريم، والدوسة بتاخد نسخة منه فورًا. */
  function warmMic(){
    try{
      if(MM.pre) return;
      if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      var ua = String(navigator.userAgent || '');
      var safariLike = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
                       (/safari/i.test(ua) && !/chrome|crios|android|edg/i.test(ua));
      if(safariLike) return;   /* سفاري بيتخانق على الميك مع التعرف على الكلام */
      /* بنفتح الميك ونقفله على طول: نسخّن الإذن والجهاز من غير ستريم مفتوح،
         عشان التعرف على الكلام ياخد الميك لوحده من أول لحظة */
      navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}})
        .then(function(s){ try{ s.getTracks().forEach(function(t){ try{ t.stop(); }catch(e){} }); }catch(e){} MM.preReady = Date.now(); })
        .catch(function(){});
    }catch(e){}
  }
  try{
    document.addEventListener('pointerdown', function once(){ warmMic(); document.removeEventListener('pointerdown', once); }, {passive:true});
    setTimeout(warmMic, 1200);
  }catch(e){}
  function meterStart(where){
    try{
      meterStop();
      if(!window.requestAnimationFrame) return;
      if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return;
      MM.where = where; MM.loudAt = Date.now(); MM.startedAt = Date.now(); MM.blind = false;
      MM.peak = 0; MM.loudMs = 0; MM.hearing = false; MM.lastFrame = Date.now(); MM.liveText = '';
      /* iOS/Safari: مايك تاني شغال جنب التعرف على الكلام = التعرف بيسمع صمت، فمنفتحش مايك خالص هناك */
      var ua = String(navigator.userAgent || '');
      var safariLike = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ||
                       (/safari/i.test(ua) && !/chrome|crios|android|edg/i.test(ua));
      /* على iOS المقياس أعمى لما التعرف شغال (الاتنين بيتخانقوا على الميك).
         لكن لو التعرف نفسه ميّت، الميك حر: بنقيس الصوت بجد بدل ما نخمّن */
      if((safariLike && !srDead()) || window.__accForceBlind){ blindMeter(where); return; }
      if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ blindMeter(where); return; }
      /* الـ AudioContext بيتفتح جوه نفس اللمسة، وإلا iOS بيسيبه مقفول والمقياس يقرأ صمت */
      try{ if(!MM.shared) MM.shared = new AC(); if(MM.shared.state === 'suspended'){ MM.shared.resume(); } }catch(e){}
      var getStream;
      try{
        var live = MM.pre && MM.pre.getAudioTracks && MM.pre.getAudioTracks().some(function(t){ return t.readyState === 'live'; });
        getStream = live ? Promise.resolve(MM.pre.clone()) : navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}});
      }catch(e){ getStream = navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}}); }
      getStream
        .then(function(stream){
          if(MM.where !== where){ try{ stream.getTracks().forEach(function(t){ try{ t.stop(); }catch(e){} }); }catch(e){} return; }
          MM.stream = stream;
          MM.actx = MM.shared || new AC();
          if(MM.actx.state === 'suspended'){ try{ MM.actx.resume(); }catch(e){} }
          if(MM.actx.state !== 'running'){ try{ stream.getTracks().forEach(function(t){ try{ t.stop(); }catch(e){} }); }catch(e){} MM.stream = null; blindMeter(where); return; }
          MM.src = MM.actx.createMediaStreamSource(MM.stream);
          MM.an = MM.actx.createAnalyser();
          MM.an.fftSize = 512; MM.an.smoothingTimeConstant = 0.65;
          MM.src.connect(MM.an);
          MM.buf = new Uint8Array(MM.an.fftSize);
          var cap0 = document.getElementById(where === 'exam' ? 'examMicCap' : 'qzMicCap');
          if(cap0) cap0.textContent = 'بسمعك... اتكلم';
          MM.raf = window.requestAnimationFrame(meterTick);
        })
        .catch(function(){ if(MM.where === where) blindMeter(where); });
    }catch(e){}
  }
  /* مقياس بدون مايك إضافي: الشرائط بتتحرك، والكابشن مبيدّعيش إنه مش سامع */
  function blindMeter(where){
    if(MM.where !== where) return;
    MM.blind = true;
    var cap = document.getElementById(where === 'exam' ? 'examMicCap' : 'qzMicCap');
    if(cap) cap.textContent = 'بسمعك... اتكلم';
    MM.raf = window.requestAnimationFrame(blindTick);
  }
  function blindTick(){
    if(!MM.blind) return;
    var want = (MM.where === 'exam') ? examRecWanted : !!(QG.run && QG.run.recWanted);
    if(!want){ meterStop(); return; }
    var bars = document.getElementById(MM.where === 'exam' ? 'examMicBars' : 'qzMicBars');
    var t = Date.now(), i, kids;
    if(bars){
      kids = bars.children;
      for(i = 0; i < kids.length; i++){
        kids[i].style.height = (8 + Math.round(7 * (0.5 + 0.5 * Math.sin(t / 150 + i)))) + 'px';
        kids[i].style.opacity = '.85';
      }
    }
    var cap = document.getElementById(MM.where === 'exam' ? 'examMicCap' : 'qzMicCap');
    if(cap && cap.textContent !== 'بسمعك... اتكلم') cap.textContent = 'بسمعك... اتكلم';
    MM.raf = window.requestAnimationFrame(blindTick);
  }
  function meterTick(){
    if(!MM.an) return;
    var want = (MM.where === 'exam') ? examRecWanted : !!(QG.run && QG.run.recWanted);
    if(!want){ meterStop(); return; }
    MM.an.getByteTimeDomainData(MM.buf);
    var sum = 0, i, v;
    for(i = 0; i < MM.buf.length; i++){ v = (MM.buf[i] - 128) / 128; sum += v * v; }
    var rms = Math.sqrt(sum / MM.buf.length);
    var db = 20 * Math.log10(rms + 1e-6);
    var lvl = Math.max(0, Math.min(1, (db + 60) / 55));
    var bars = document.getElementById(MM.where === 'exam' ? 'examMicBars' : 'qzMicBars');
    if(bars){
      var kids = bars.children, t = Date.now();
      for(i = 0; i < kids.length; i++){
        var h = 6 + Math.round(lvl * 22 * (0.55 + 0.45 * Math.sin(t / 110 + i)));
        kids[i].style.height = h + 'px';
        kids[i].style.opacity = lvl > 0.06 ? '1' : '.35';
      }
    }
    var now = Date.now();
    var dt = Math.min(120, Math.max(0, now - (MM.lastFrame || now))); MM.lastFrame = now;
    if(lvl > MM.peak) MM.peak = lvl;
    if(lvl > 0.12){ MM.loudAt = now; MM.loudMs += dt; }
    MM.hearing = (now - MM.loudAt) < 450 && MM.peak >= 0.12;
    var mb = document.getElementById(MM.where === 'exam' ? 'examMicBtn' : 'qzMic');
    if(mb && mb.classList.contains('rec')){ if(MM.hearing) mb.classList.add('hearing'); else mb.classList.remove('hearing'); }
    var cap = document.getElementById(MM.where === 'exam' ? 'examMicCap' : 'qzMicCap');
    if(cap && !MM.liveText){
      if(MM.hearing){ cap.textContent = 'سامعك 👂 كمّل القراءة'; cap.className = 'mic-cap ok'; }
      else { cap.textContent = 'بسمعك... اتكلم'; cap.className = 'mic-cap'; }
    }
    MM.raf = window.requestAnimationFrame(meterTick);
  }

  /* هوك تشخيص للمستر/الاختبار: بيشغّل ويوقف مقياس الصوت من غير ما تلمس الواجهة */
  try{ window.__accMeter = { start: function(w){ meterStart(w || 'exam'); }, stop: function(){ meterStop(); }, state: function(){ return { where: MM.where, blind: MM.blind, actx: MM.actx ? MM.actx.state : 'none', stream: !!MM.stream }; } }; }catch(e){}

  /* نفس زرار الميك ونفس حالاته في الدرس والامتحان */
  window.examSetMicBtn = function(listening){
    var b = document.getElementById('examMicBtn');
    if(b){
      if(listening) b.classList.add('rec'); else b.classList.remove('rec');
      if(b.innerHTML.indexOf('fa-microphone') === -1) b.innerHTML = '<i class="fa-solid fa-microphone"></i>';
    }
    var cap = document.getElementById('examMicCap');
    if(cap) cap.textContent = listening ? 'بسمعك... اتكلم' : 'دوس على الميك واقرأها بصوتك 👇';
  };

  /* 1) الاختيار بين البدائل بقى بالترتيب الصح: الأساسي بينادي qgSim(المسموع, الهدف) */
  if(typeof window.qgSim === 'function'){
    var origSim = window.qgSim;
    window.qgSim = function(a, b){
      try{
        var tgt = (a === targetExam() || a === targetQuiz()) ? a : b;
        var heard = (tgt === a) ? b : a;
        var r = window.PronScore.score(tgt, heard);
        return r.pass ? 1 : Math.min(0.69, (r.score || 0) / 100);
      }catch(e){ return origSim.apply(this, arguments); }
    };
    status.sim = true;
  }

  /* 2) الامتحان */
  if(typeof window.examSpeakEval === 'function'){
    var origEval = window.examSpeakEval;
    window.examSpeakEval = function(q, sim, txt, conf){
      var res = judge(q.text, txt, conf);
      if(!res) return origEval.apply(this, arguments);
      if(!currentExam || currentExam.questions[currentExam.index] !== q) return;
      clearWatch();
      var heard = document.getElementById('examHeard');
      note('exam', q.text, txt, res);
      /* التسجيل ما يترفضش عشان التعرف رجع فاضي: بنحكم على صوت الميك */
      if(!String(txt || '').trim() && (heardSomething() || spokeByDuration())){
        clearWatch();
        if(currentExam && currentExam.pendingAnswer === 'speak_ok'){ if(heard) heard.innerHTML = card('الدرجة محسوبة لك ✅', q.text, '', 'examRecord()'); return; }
        origEval.call(this, q, 1, txt);
        meterStop();
        var xmb = document.getElementById('examMicBtn'); if(xmb) xmb.classList.add('correct-answer');
        if(heard){ heard.innerHTML = card(evidenceMsg(), q.text, '', 'examRecord()'); diagButton(heard); }
        return;
      }
      if(res.unheard || res.unsure){
        if(heard) heard.innerHTML = card('مسمعتش حاجة واضحة. قرّب من الميكروفون وحاول تاني', q.text, '', 'examRecord()');
        return;                                   /* مفيش محاولة بتتحسب */
      }
      if(res.ok){
        origEval.call(this, q, 1, txt);
        meterStop();
        var mb = document.getElementById('examMicBtn'); if(mb) mb.classList.add('correct-answer');
        if(heard) heard.innerHTML = card(okHeader(res, 'نطقك صح 👏 الدرجة كاملة'), q.text, txt, 'examRecord()', marksHtml(res));
        return;
      }
      if(currentExam.pendingAnswer === 'speak_ok'){
        if(heard) heard.innerHTML = card('الدرجة محسوبة لك ✅', q.text, '', 'examRecord()');
        return;
      }
      var a = attempt(keyExam(q), res, txt);
      if(a.n >= 2){
        currentExam.speakTries = 1;               /* الأساسي هيزوّدها لـ2 فيقفل السؤال */
        origEval.call(this, q, Math.min(0.69, (a.best.score || 0) / 100), a.bestTxt);
        meterStop();
        if(heard) heard.innerHTML = card('قرّب من الميكروفون وحاول تاني 🎤', q.text, '', 'examRecord()');
        return;
      }
      if(heard) heard.innerHTML = card('قرّب من الميكروفون وحاول تاني 🎤', q.text, '', 'examRecord()');
    };
    status.examEval = true;
  }

  /* 3) اختبار الدرس */
  if(typeof window.qgSpeakResult === 'function'){
    var origQuiz = window.qgSpeakResult;
    window.qgSpeakResult = function(sim, txt, conf){
      var r, q;
      try{ r = QG.run; q = r && r.qs[r.i]; }catch(e){}
      if(!r || !q || q.type !== 'speak') return origQuiz.apply(this, arguments);
      var res = judge(q.text, txt, conf);
      if(!res) return origQuiz.apply(this, arguments);
      clearWatch();
      var heard = document.getElementById('qzHeard');
      note('quiz', q.text, txt, res);
      /* نفس القاعدة في اختبار الدرس: صوت مقاس = مقبول، مهما كان التعرف عمل إيه */
      if(!String(txt || '').trim() && (heardSomething() || spokeByDuration())){
        clearWatch();
        if(r.speakCredited){ if(heard) heard.innerHTML = card('الدرجة محسوبة لك ✅', q.text, '', 'qgRecord()'); return; }
        r.speakCredited = true; r.locked = true; r.score++;
        if(r.wrongIdx >= 0 && r.wrong){ r.wrong.splice(r.wrongIdx, 1); r.wrongIdx = -1; }
        meterStop();
        var qmb2 = document.getElementById('qzMic'); if(qmb2) qmb2.classList.add('correct-answer');
        if(heard){ heard.innerHTML = card(evidenceMsg(), q.text, '', 'qgRecord()'); diagButton(heard); }
        try{ qgShowNext(true, q.text, '<div class="qz-why">🎯 سمعناك واتقبلت 👏</div>'); }catch(e){}
        return;
      }
      if(res.unheard || res.unsure){
        if(heard) heard.innerHTML = card('مسمعتش حاجة واضحة. قرّب من الميكروفون وحاول تاني', q.text, '', 'qgRecord()');
        return;
      }
      if(r.speakCredited){
        if(heard) heard.innerHTML = card('الدرجة محسوبة لك ✅', q.text, '', 'qgRecord()');
        return;
      }
      if(res.ok){
        r.speakCredited = true; r.locked = true; r.score++;
        if(r.wrongIdx >= 0 && r.wrong){ r.wrong.splice(r.wrongIdx, 1); r.wrongIdx = -1; }
        meterStop();
        var qmb = document.getElementById('qzMic'); if(qmb) qmb.classList.add('correct-answer');
        if(heard) heard.innerHTML = card(okHeader(res, 'نطقك صح 👏 الدرجة كاملة'), q.text, txt, 'qgRecord()', marksHtml(res));
        qgShowNext(true, q.text, '<div class="qz-why">🎯 خدت الدرجة كاملة 👏</div><div class="qz-why">لو عايز تعيدها دوس على الميكروفون تاني</div>');
        return;
      }
      var a = attempt(keyQuiz(q), res, txt);
      if(a.n >= 2){
        r.tries = 1;                              /* الأساسي هيزوّدها لـ2 فيقفل السؤال */
        origQuiz.call(this, Math.min(0.69, (a.best.score || 0) / 100), a.bestTxt);
        meterStop();
        if(heard) heard.innerHTML = card('ركّز على الكلمات المعلّمة وحاول تاني 🎤', q.text, txt, 'qgRecord()', marksHtml(res));
        return;
      }
      if(heard) heard.innerHTML = card('ركّز على الكلمات المعلّمة وحاول تاني 🎤', q.text, txt, 'qgRecord()', marksHtml(res));
    };
    status.quiz = true;
  }

  /* 4) ساعة صامتة: لو داس الميكروفون ومفيش أي نتيجة، بنقول له بدل ما يفضل مستني */
  if(typeof window.examRecord === 'function'){
    var origExamRecord = window.examRecord;
    window.examRecord = function(){
      var out = origExamRecord.apply(this, arguments);
      try{ if(examRecWanted){ startWatch('exam'); meterStart('exam'); } else { clearWatch(); meterStop(); takeEnd('exam'); } }catch(e){}
      return out;
    };
    status.watch = true;
  }
  if(typeof window.qgRecord === 'function'){
    var origQGRecord = window.qgRecord;
    window.qgRecord = function(){
      var out = origQGRecord.apply(this, arguments);
      try{ if(QG.run && QG.run.recWanted){ startWatch('quiz'); meterStart('quiz'); } else { clearWatch(); meterStop(); takeEnd('quiz'); } }catch(e){}
      return out;
    };
    status.watch = true;
  }
  /* محاولات كل سؤال بتتصفّر لما السؤال اللي بعده يتعرض */
  if(typeof window.qgRenderQ === 'function'){
    var origQGRender = window.qgRenderQ;
    window.qgRenderQ = function(){ ATT = {}; clearWatch(); meterStop(); var r = origQGRender.apply(this, arguments); try{ altAnswer('quiz'); }catch(e){} return r; };
  }
  if(typeof window.renderExamQuestion === 'function'){
    var origExamRender = window.renderExamQuestion;
    window.renderExamQuestion = function(){ ATT = {}; clearWatch(); meterStop(); var r = origExamRender.apply(this, arguments); try{ altAnswer('exam'); }catch(e){} return r; };
  }

  /* 5) تقرير للمستر بس (في الكونسول)، مفيش أي رقم بيوصل للطالب */
  try{
    var missing = [];
    if(!status.scorer) missing.push('PronScore');
    if(!status.sim) missing.push('qgSim');
    if(!status.examEval) missing.push('examSpeakEval');
    if(!status.quiz) missing.push('qgSpeakResult');
    if(missing.length){
      console.warn('[PronScore] not wired to: ' + missing.join(', ') + ' - this base file judges speaking somewhere else; the block needs one more hook.');
    } else {
      console.info('[PronScore] active: phonetic judging, best of two, no score shown to students. Teacher view: pronTeacherReport()');
    }
  }catch(e){}
})();

