/* ============================================================
   text-dates.js — «الصق إعلان»: كل المواعيد من نص واحد (195)
   رسالة الدكتور، إعلان مودل، أو خطة المادة ← امتحانات وواجبات بتواريخها، بدون إنترنت وبدون ذكاء اصطناعي.
   ما بينحفظ إشي قبل المراجعة. parse/apply نقيّين (بيستعملوا ExamImport لأنواع الامتحانات).
   ============================================================ */
(function(W){
  'use strict';
  var DAY = 864e5, DN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], AR = '\u0621-\u064a';
  function X(){ return W.ExamImport; }
  function p2(n){ return ('0' + n).slice(-2); }
  function ymd(d){ return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function plus(d, n){ return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function clean(s){ return String(s == null ? '' : s).replace(/[\u064b-\u0652\u200b-\u200f\u061c\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/[\u00a0\t]/g, ' ').replace(/\r/g, '').slice(0, 20000); }
  /* نفس الطول بالزبط، عشان المواقع بتضل صحيحة على النص الأصلي */
  function fold(s){ return s.toLowerCase().replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, function(c){ return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/٫/g, '.'); }
  function blank(q, i, n){ return q.slice(0, i) + new Array(n + 1).join(' ') + q.slice(i + n); }

  /* ---------- التواريخ ---------- */
  var MON = [['كانون الثاني|يناير|january|jan', 1], ['شباط|فبراير|february|feb', 2], ['اذار|مارس|march|mar', 3], ['نيسان|ابريل|april|apr', 4], ['ايار|مايو|may', 5], ['حزيران|يونيو|june|jun', 6], ['تموز|يوليو|july|jul', 7], ['اغسطس|august|aug|اب', 8], ['ايلول|سبتمبر|september|sept|sep', 9], ['تشرين الاول|اكتوبر|october|oct', 10], ['تشرين الثاني|نوفمبر|november|nov', 11], ['كانون الاول|ديسمبر|december|dec', 12]];
  var MRE = MON.map(function(m){ return m[0]; }).join('|'), WD = [['احد|sunday'], ['اثنين|monday'], ['ثلاثاء|ثلاثا|tuesday'], ['اربعاء|اربعا|wednesday'], ['خميس|thursday'], ['جمعه|friday'], ['سبت|saturday']];
  var ORD = ['اول', 'ثاني', 'ثالث', 'رابع', 'خامس', 'سادس', 'سابع', 'ثامن', 'تاسع', 'عاشر', 'حادي عشر', 'ثاني عشر', 'ثالث عشر', 'رابع عشر', 'خامس عشر', 'سادس عشر'];
  function monOf(s){ for(var i = 0; i < MON.length; i++) if(MON[i][0].split('|').indexOf(s) > -1) return MON[i][1]; return 0; }
  function valid(y, m, d){ var x = new Date(y, m - 1, d); return x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d ? x : null; }
  /* بدون سنة: أقرب مرة جاية (وبنسمح بلحد 45 يوم فاتوا) */
  function near(m, d, now){ for(var y = now.getFullYear() - 1; y <= now.getFullYear() + 1; y++){ var x = valid(y, m, d); if(x && x >= plus(now, -45)) return x; } return null; }
  function mk(y, m, d, now){ if(!y) return near(m, d, now); y = +y; if(y < 100) y += 2000; return valid(y, m, d); }
  function each(re, q, f){ var m; re.lastIndex = 0; while((m = re.exec(q))){ if(!m[0]){ re.lastIndex++; continue; } f(m); } }
  function dates(q, now, start){
    var out = [], wds = [], s = q;
    function add(i, n, d, x){ if(!d) return; out.push(Object.assign({ i: i, n: n, d: d }, x || {})); s = blank(s, i, n); }
    each(/(^|[^\d])(20\d\d)[\/\-.](\d{1,2})[\/\-.](\d{1,2})(?!\d)/g, s, function(m){ add(m.index + m[1].length, m[0].length - m[1].length, valid(+m[2], +m[3], +m[4])); });
    each(/(^|[^\d\/.])(\d{1,2}) ?([\/\-.]) ?(\d{1,2}) ?\3 ?(20\d\d|\d\d)(?![\d%])/g, s, function(m){ add(m.index + m[1].length, m[0].length - m[1].length, mk(m[5], +m[4], +m[2], now) || mk(m[5], +m[2], +m[4], now), { a: +m[2], b: +m[4], y: m[5] }); });
    each(new RegExp('(^|[^\\d])(\\d{1,2})(?:st|nd|rd|th)? ?(?:of |من |شهر |-)?(' + MRE + ')(?![' + AR + 'a-z])[ ,،]*(20\\d\\d)?', 'g'), s, function(m){ add(m.index + m[1].length, m[0].replace(/[ ,،]+$/, '').length - m[1].length, mk(m[4], monOf(m[3]), +m[2], now)); });
    each(/(^|[^a-z])(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec)\.? (\d{1,2})(?:st|nd|rd|th)?(?!\d|:)(?:,? (20\d\d))?/g, s, function(m){ add(m.index + m[1].length, m[0].length - m[1].length, mk(m[4], monOf(m[2]), +m[3], now)); });
    each(/(^|[^\d\/.])(\d{1,2}) ?(\/|شهر) ?(\d{1,2})(?![\d\/%.]\d|\d)/g, s, function(m){
      var i = m.index + m[1].length, a = +m[2], b = +m[4]; if(/(علامه|علامات|علامتك|درجه|من اصل|score|mark)\s*:?\s*$/.test(s.slice(0, i).slice(-14)) || /^\s*(علام|درج|mark|point)/.test(s.slice(i + m[0].length - m[1].length))) return;
      add(i, m[0].length - m[1].length, near(b, a, now) || near(a, b, now), { a: a, b: b });
    });
    each(/(تاريخ|الموافق|يوم) (\d{1,2})-(\d{1,2})(?![\d:])/g, s, function(m){ add(m.index, m[0].length, near(+m[3], +m[2], now)); });
    WD.forEach(function(w, k){ var p = w[0].split('|'), en = p.pop(); each(new RegExp('(^|[^' + AR + 'a-z])((?:يوم )?(?:[وبف]?ال|لل)(?:' + p.join('|') + ')|يوم (?:' + p.join('|') + ')|' + en + ')(?![' + AR + 'a-z])( بعد (?:القادم|الجاي|المقبل)| (?:القادم|الجاي|المقبل|الجايه))?', 'g'), s, function(m){ wds.push({ i: m.index + m[1].length, n: m[0].length - m[1].length, k: k, x: m[3] || '' }); }); });
    /* اليوم جنب التاريخ الرقمي: بيأكده، أو بيكشف إن اليوم والشهر مقلوبين، أو بنبّه */
    wds = wds.filter(function(w){
      var c = out.filter(function(o){ return !o.wd && (w.i < o.i ? o.i - (w.i + w.n) : w.i - (o.i + o.n)) <= 14; })[0]; if(!c) return true; c.wd = 1;
      if(c.d.getDay() !== w.k){ var sw = c.a && c.b && c.a <= 12 && c.b <= 12 ? mk(c.y, c.a, c.b, now) : null; if(sw && sw.getDay() === w.k){ c.d = sw; c.note = 'قرأناها ' + sw.getDate() + '/' + (sw.getMonth() + 1) + ' لأنه ' + DN[w.k]; } else c.note = c.d.getDate() + '/' + (c.d.getMonth() + 1) + ' بيطلع ' + DN[c.d.getDay()] + '، مش ' + DN[w.k] + '. تأكد من الموعد', c.bad = 1; }
      var a = Math.min(c.i, w.i); c.n = Math.max(c.i + c.n, w.i + w.n) - a; c.i = a; return false;
    });
    wds.forEach(function(w){ s = blank(s, w.i, w.n); });
    var nw = /(?:ال)?اسبوع (?:القادم|الجاي|المقبل)|next week/.exec(s), sun = plus(now, 7 - now.getDay());
    if(nw) s = blank(s, nw.index, nw[0].length);
    wds.forEach(function(w){ var f = (w.k - now.getDay() + 7) % 7 || 7; out.push({ i: w.i, n: w.n, d: nw ? plus(sun, w.k) : plus(now, f + (/بعد/.test(w.x) ? 7 : 0)) }); });
    if(nw && !wds.length) add(nw.index, nw[0].length, sun, { note: 'مكتوب «الأسبوع الجاي» بدون يوم. حطّينا الأحد، عدّله إذا بتعرفه', bad: 1 });
    [[/(?:بعد بكر[ها]|بعد غد)(?!اء)/g, 2], [/بعد يومين/g, 2], [/(?:بعد|خلال) اسبوعين/g, 14], [/(?:بعد|خلال) اسبوع(?!ين)/g, 7], [/بكر[هاي](?![\u0621-\u064a])|(?:^| )غدا?(?= |$|[،,.])|tomorrow/g, 1]].forEach(function(r){ each(r[0], s, function(m){ add(m.index, m[0].length, plus(now, r[1])); }); });
    each(/(?:بعد|خلال|in) (\d{1,2}) (?:ايام|يوم|days?)/g, s, function(m){ add(m.index, m[0].length, plus(now, +m[1])); });
    each(new RegExp('(^|[^' + AR + 'a-z])(اليوم|الليله|today|tonight)(?= |$|[،,.!:])(?! ال(?:' + ORD.slice(0, 10).join('|') + '))', 'g'), s, function(m){ add(m.index + m[1].length, m[2].length, plus(now, 0)); });
    /* «الأسبوع 7» بخطة المادة: من بداية الفصل */
    each(new RegExp('(?:ال)?اسبوع (?:رقم )?(?:(\\d{1,2})|ال(' + ORD.slice().reverse().join('|') + '))(?![\\d' + AR + '])|week (\\d{1,2})', 'g'), s, function(m){
      var k = +(m[1] || m[3]) || ORD.indexOf(m[2]) + 1, b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(start || ''); if(!k || k > 20) return; if(!b){ out.noStart = 1; return; }
      var d0 = new Date(+b[1], +b[2] - 1, +b[3]); add(m.index, m[0].length, plus(d0, -d0.getDay() + (k - 1) * 7), { note: 'مكتوب «الأسبوع ' + k + '» بدون يوم. حطّينا أول يوم فيه، عدّله لما ينعلن', bad: 1, guess: 1 });
    });
    out.sort(function(a, b){ return a.i - b.i; }); return out;
  }

  /* ---------- الوقت والقاعة ---------- */
  var AM = '(ص(?:باحا)?|الصبح|a\\.?m|م(?:ساء)?|المسا|ظهرا|الظهر|عصرا|العصر|ليلا|p\\.?m)(?![' + AR + 'a-z]|\\. ?[' + AR + '])';
  function clock(h, m, ap){ h = +h; m = +m || 0; if(h > 23 || m > 59) return ''; var am = /^(ص|الصبح|a)/.test(ap || ''); if(ap && !am && h === 12 && ap === 'ليلا') return '23:59'; if(am) h = h % 12; else if(ap) h = h < 12 ? h + 12 : h; else if(h >= 1 && h <= 7) h += 12; return p2(h) + ':' + p2(m); }
  function time(q){
    var m, r = function(m, t){ return t ? { i: m.index, n: m[0].length, t: t } : null; };
    if((m = /(?:الساعه )?(?:12 )?(?:منتصف الليل|midnight)/.exec(q))) return r(m, '23:59');
    if((m = new RegExp('(?:الساعه |at )?(\\d{1,2}):(\\d{2})(?: ?' + AM + ')?(?: ?(?:-|–|الي|حتي|to) ?(\\d{1,2}):(\\d{2})(?: ?' + AM + ')?)?').exec(q))){ var t = clock(m[1], m[2], m[3] || (m[6] && +m[4] >= +m[1] ? m[6] : '')), e = m[4] ? clock(m[4], m[5], m[6]) : '', o = r(m, t); if(o && e){ var du = (+e.slice(0, 2) * 60 + +e.slice(3)) - (+t.slice(0, 2) * 60 + +t.slice(3)); if(du >= 15 && du <= 300) o.du = du; } return o; }
    if((m = new RegExp('(?:الساعه|at) (\\d{1,2})\\.(\\d{2})(?: ?' + AM + ')?').exec(q))) return r(m, clock(m[1], m[2], m[3]));
    if((m = new RegExp('(?:الساعه|at) (\\d{1,2})(?![\\d:.]\\d)( ?ونص(?:ف)?| ?وربع)?(?: ?' + AM + ')?').exec(q))) return r(m, clock(m[1], /ربع/.test(m[2] || '') ? 15 : m[2] ? 30 : 0, m[3]));
    if((m = new RegExp('(^|[^\\d.:\\/])(\\d{1,2}) ?' + AM).exec(q)) && +m[2] >= 1 && +m[2] <= 12) return { i: m.index + m[1].length, n: m[0].length - m[1].length, t: clock(m[2], 0, m[3]) };
    return null;
  }
  function room(o){
    var m = /(?:ال)?(?:قاعة|قاعه|مدرج|مختبر|room|hall) ?:? ?(?:رقم )?([^\s،,؛]{0,8} ?\d{1,4})(?!\d)/i.exec(o) || /(?:^|[\s(])((?:هـ|م ?\. ?ش|م ?\. ?غ|ح ?\. ?ب|ح ?\. ?ر|تك) ?\.? ?\d{2,4})(?!\d)/.exec(o); if(!m) return null;
    return { i: m.index, n: m[0].length, r: m[1].trim() };
  }

  /* ---------- النوع والمادة ---------- */
  var DUE = /تسليم|(?:^|[^ا-ي])(?:سلم|نسلم)|واجب|assignment|homework|(?:^|[^a-z])hw|هومورك|deadline|(?:^| )due|submi|اخر موعد|الموعد النهائي/, EXAM = /امتحان|اختبار|كويز|quiz|exam|mid ?-?term|(?:^|[^a-z])mid(?![a-z])|(?:^|[^ا-ي])(?:ال)?ميد(?![ا-ي])|منتصف|نصفي|فاينل|(?:^|[^a-z])final|نهائي/, SOFT = /مشروع|project|تقرير|report|بحث|عرض|presentation|مناقشه|حل |اقرا|قراءه|تحضير/, MOVE = /تاجل|تاجيل|نقل|انتقل|تغير|تغيير|تقديم موعد|postpone|moved|reschedul/;
  function kindOf(q){ q = q.replace(/منتصف الليل/g, ' '); return DUE.test(q) ? 'task' : EXAM.test(q) ? 'exam' : SOFT.test(q) ? 'task' : ''; }
  var NICK = { calculus: 'تفاضل', 'كالكولس': 'تفاضل', 'كالك': 'تفاضل', physics: 'فيزياء', chemistry: 'كيمياء', english: 'انجليزيه', arabic: 'عربيه', discrete: 'متقطعه', programming: 'برمجه', networks: 'شبكات', circuits: 'دوائر', statistics: 'احصاء', drawing: 'رسم', database: 'بيانات', logic: 'منطق' }, WEAK = /^(عامه|مقدمه|مبادئ|اساسيات|مهارات|باللغه|لغه|هندسه|هندسي|عمليه|عملي|مختبر|تصميم|نظم|انظمه|علم|حاسوب|تطبيقات)$/;
  function words(s){ return fold(s).split(/[^\u0621-\u064aa-z0-9]+/).map(function(w){ w = w.replace(/^(?:[وبفك]?ال|لل)(?=.{3})/, ''); return NICK[w] || w; }).filter(Boolean); }
  function same(a, b){ if(a === b) return true; var s = a.length < b.length ? a : b, l = s === a ? b : a; return s.length >= 4 && l.indexOf(s) === 0 && l.length - s.length <= 3; }
  function courseOf(text, courses){
    var q = fold(text), T = words(text), best = null, tie = false;
    (courses || []).forEach(function(c){
      if(!c || !c.name) return; var n = fold(c.name).trim(), code = String(c.code || '').replace(/^0+/, ''), sc = 0;
      if(code.length >= 6 && q.indexOf(code) > -1) sc = 200; else if(q.indexOf(n) > -1) sc = 100 + n.length;
      else { var N = words(c.name), hit = 0, strong = 0; N.forEach(function(w){ if(/^\d$/.test(w)) return; if(w.length < 3) return; var at = -1; T.forEach(function(t, i){ if(at < 0 && same(t, w)) at = i; }); if(at < 0) return; hit++; if(!WEAK.test(w)) strong++; var num = N.filter(function(z){ return /^\d$/.test(z); })[0], nx = T[at + 1]; if(num && /^[1-4]$/.test(nx || '')) strong += nx === num ? 1 : -2; }); if(strong > 0) sc = strong * 10 + hit - (/مختبر/.test(n) && !/مختبر|lab/.test(q) ? 5 : 0); }
      if(!sc) return; if(!best || sc > best.sc){ best = { c: c, sc: sc }; tie = false; } else if(sc === best.sc) tie = true;
    });
    return best && !tie ? best.c.name : '';
  }

  /* ---------- النص كامل ---------- */
  function cut(q, ds, k){   /* وين بيخلص الموعد k وبيبدأ اللي بعده */
    var a = ds[k].i + ds[k].n, b = ds[k + 1].i, mid = q.slice(a, b), seps = [], good = -1;
    each(/[،,]|\sو(?=[\u0621-\u064a])|\sand\s/g, mid, function(m){ seps.push(m.index); if(good < 0 && /^[\s،,]*(?:و|and )?\s*(?:ال)?(?:امتحان|اختبار|كويز|واجب|تسليم|مشروع|تقرير|ميد|فاينل|نهائي|اول|ثاني|ثالث|رابع|quiz|exam|mid|final|homework|assignment|project|first|second)/.test(mid.slice(m.index))) good = m.index; });
    if(good >= 0) return a + good; if(seps.length) return a + seps[seps.length - 1]; return q.slice(0, ds[0].i).trim() ? a : b;
  }
  function title(o, q, spans, course){
    var t = o; spans.forEach(function(s){ if(s) t = blank(t, s.i, s.n); }); if(course) t = t.split(course).join(' ');
    t = t.replace(/^[\s\d.)\-–•*▪●:،,]+(?=[^\d])/, '').replace(/\s+/g, ' ').replace(/(?:^| )(?:يوم|بتاريخ|تاريخ|الموافق|الساعة|الساعه|موعده|موعدها|قبل|في|الى|إلى|لـ?|on|at|by|due|deadline|ديدلاين|و)(?= *$| *[،,.:])/g, ' ').replace(/[\s،,:.\-–()]+$/, '').replace(/^[\s،,:.\-–]+/, '').replace(/^و(?=ال)/, '').replace(/\s+/g, ' ').trim();
    return t.length > 90 ? t.slice(0, 88).replace(/\s\S*$/, '') + '…' : t;
  }
  function parse(text, opt){
    opt = opt || {}; var now = opt.now || new Date(); now = new Date(now.getFullYear(), now.getMonth(), now.getDate()); var o0 = clean(text), out = [], ctx = '', pend = '', lastKind = '', all = {}, noStart = false, today = ymd(now);
    var units = o0.replace(/([\u0621-\u064aA-Za-z0-9)]{2})\.(?=\s|$)/g, '$1\n').split(/[\n•▪●؛;!؟]+/).map(function(u){ return u.trim(); }).filter(Boolean).slice(0, 400);
    units.forEach(function(u){
      var q = fold(u), ds = dates(q, now, opt.start), c = courseOf(u, opt.courses); if(ds.noStart) noStart = true; if(c){ all[c] = 1; ctx = c; }
      if(!ds.length){
        var L = out[out.length - 1], tm = time(q), rm = room(u), kd = kindOf(q);
        if(L && L.unit && !kd && (tm || rm)){ if(tm && !L.time) L.time = tm.t; if(rm && !L.room && L.kind === 'exam') L.room = rm.r; }   /* «الساعة 11» أو «قاعة كذا» بسطر لحالها */
        pend = kd ? u : ''; if(kd) lastKind = kd; return;
      }
      if(pend && !kindOf(q)){ u = pend + ' ' + u; q = fold(u); ds = dates(q, now, opt.start); } pend = '';
      var mv = MOVE.test(q), was = ''; var old = ds.filter(function(x){ return /(?:بدل[ا-ي]*|عوضا|instead)(?: (?:من|عن|of))?(?: (?:يوم|موعد[ا-ي]*|تاريخ))*\s*$|(?:^|\s)(?:كان|كانت|was)(?: [ا-ي]+)?\s*$/.test(q.slice(0, x.i)); })[0];
      if(ds.length > 1 && (mv || old)){ old = old || ds[0]; mv = true; was = ymd(old.d); ds = ds.filter(function(x){ return x !== old; }).slice(-1); }
      else if(ds.length > 1 && /(?:^|\s)(?:من|from)\s*$/.test(q.slice(0, ds[0].i)) && /^\s*(?:الي|حتي|ل|-|–|to|until)\s*$/.test(q.slice(ds[0].i + ds[0].n, ds[1].i))){ ds[0].note = ds[0].note || 'الفترة لحد ' + ds[1].d.getDate() + '/' + (ds[1].d.getMonth() + 1); ds[0].n = ds[1].i + ds[1].n - ds[0].i; ds.splice(1, 1); }
      var from = 0, prev = null;
      ds.forEach(function(x, k){
        var to = k < ds.length - 1 ? cut(q, ds, k) : q.length, so = u.slice(from, to), sq = q.slice(from, to), D = { i: x.i - from, n: x.n }, q2 = blank(sq, D.i, D.n), o2 = blank(so, D.i, D.n), tm = time(q2), rm = room(o2), kd = kindOf(sq), ord = /(?:^|[^ا-ي])و?(?:ال)?(اول|ثاني)(?![ا-ي])|first|second/.test(sq);
        if(!kd && prev && prev.kind && (ord || !prev.after)) kd = prev.kind; if(!kd && !k && /^[\s\d.)\-–•*]*(?:ال)?(?:اول|ثاني|ثالث|first|second)(?![ا-ي])/.test(sq) && lastKind === 'exam') kd = 'exam'; if(kd) lastKind = kd; from = to;
        var cs = courseOf(so, opt.courses) || c || ctx, t = kd === 'exam' && X() ? X().examType(so.replace(/منتصف الليل/g, ' ').replace(/(^|\s)(?:ال)?ميد(?![\u0621-\u064a])/g, '$1نصفي')) : '', it = { kind: kd, on: !!kd, course: cs, date: ymd(x.d), time: tm ? tm.t : '', room: rm && kd !== 'task' ? rm.r : '', note: x.note || '', bad: !!x.bad, src: so.replace(/\s+/g, ' ').trim(), unit: 1, after: !sq.slice(0, D.i).trim() };
        if(tm && tm.du) it.duration = tm.du; if(mv && k === ds.length - 1){ it.moved = 1; it.now = today; if(was) it.was = was; }
        if(kd === 'exam'){ it.type = t || 'other'; var qn = it.type === 'quiz' ? /(?:كويز|quiz|قصير) ?#?(\d{1,2})(?!\d)/.exec(q2) : null; it.no = qn ? qn[1] : ''; }
        it.raw = title(so, sq, [D, tm, rm], cs); if(x.guess) it.on = false; if(it.date < today){ it.on = false; it.past = 1; } out.push(it); prev = it;
      });
    });
    var only = Object.keys(all); out.forEach(function(x){ if(!x.course && only.length === 1) x.course = only[0]; x.title = nameOf(x); delete x.unit; delete x.after; });
    /* نفس الموعد مكرر بالنص */
    var seen = {}; out = out.filter(function(x){ var k = [x.kind, x.type, x.no, x.course, x.date, x.kind === 'exam' ? '' : x.title].join('|'); if(seen[k]) return false; seen[k] = 1; return true; });
    out.noStart = noStart; return out;
  }
  function nameOf(x){ if(x.kind !== 'exam') return x.raw || (x.kind ? 'واجب' : 'موعد'); var l = X() ? X().typeLabel(x.type, 'امتحان') : 'امتحان'; return l + (x.no ? ' ' + x.no : '') + (x.course ? ' – ' + x.course : ''); }
  function taskType(x){ var q = fold(x.title + ' ' + (x.src || '')); return /مشروع|project/.test(q) ? 'project' : /واجب|assignment|homework|هومورك|تسليم/.test(q) ? 'assignment' : 'task'; }
  /* الموجود من قبل: 'same' = نفسه بالزبط، أو الامتحان اللي رح يتحدّث */
  function existing(x, sp){
    if(x.kind === 'exam'){ var E = (sp.exams || []).filter(function(e){ return e && (e.course || '') === (x.course || ''); }), one = /^(first|second|mid|final)$/.test(x.type || ''), e = E.filter(function(y){ return y.date === x.date && (y.kind === x.type || y.name === x.title); })[0] || (x.was ? E.filter(function(y){ return y.date === x.was; })[0] : null) || (one && x.course ? E.filter(function(y){ return y.kind === x.type && y.score == null; })[0] : null);
      if(!e && x.moved && x.course){ var up = E.filter(function(y){ return y.score == null && y.date >= (x.now || ''); }); if(up.length === 1) e = up[0]; } return e ? { it: e, same: e.date === x.date && (!x.time || e.time === x.time) && (!x.room || e.room === x.room) } : null; }
    var t = (sp.tasks || []).filter(function(y){ return y && y.due === x.date && String(y.title).indexOf(x.title.slice(0, 100)) === 0; })[0]; return t ? { it: t, same: true } : null;
  }
  function apply(list, sp, uid){
    var n = { exams: 0, tasks: 0, updated: 0, same: 0 }; if(!Array.isArray(sp.exams)) sp.exams = []; if(!Array.isArray(sp.tasks)) sp.tasks = [];
    list.forEach(function(x){
      if(!x.on || !x.date) return; var ex = existing(x, sp); if(ex && ex.same){ n.same++; return; }
      if(x.kind === 'exam'){
        if(ex){ ex.it.date = x.date; if(x.time) ex.it.time = x.time; if(x.room) ex.it.room = x.room; n.updated++; return; }
        var e = { id: uid(), name: x.title, course: x.course || '', date: x.date, time: x.time || '', room: x.room || '', kind: x.type || 'other' }; if(x.duration) e.duration = x.duration; sp.exams.push(e); n.exams++;
      } else { sp.tasks.push({ id: uid(), title: (x.title.slice(0, 100) + (x.time ? ' (لحد ' + x.time + ')' : '')), type: taskType(x), course: x.course || '', due: x.date, done: false, priority: 'normal' }); n.tasks++; }
    });
    return n;
  }
  var api = { parse: parse, apply: apply, existing: existing, courseOf: courseOf, nameOf: nameOf };
  W.TextDates = api; if(typeof module === 'object' && module.exports){ module.exports = api; return; }

  /* ---------- النافذة ---------- */
  var d = W.document, me = null, KINDS = [['', 'اختار النوع'], ['task', 'واجب أو مهمة'], ['first', 'الامتحان الأول'], ['second', 'الامتحان الثاني'], ['mid', 'امتحان نصفي'], ['final', 'امتحان نهائي'], ['quiz', 'امتحان قصير'], ['other', 'امتحان ثاني غير هدول']];
  function esc(s){ return W.esc(s); }
  function sp(){ return W.space || {}; }
  function courses(){ return (sp().courses || []).filter(function(c){ return c && c.name && !c.completed; }); }
  function day(s){ var x = new Date(s + 'T00:00:00'); return isNaN(x) ? 'بدون تاريخ' : DN[x.getDay()] + ' ' + x.getDate() + '/' + (x.getMonth() + 1); }
  function opts(list, v){ return list.map(function(o){ return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function head(x){
    var ex = x.kind && x.date ? existing(x, sp()) : null, s = [day(x.date), x.time, x.kind === 'exam' ? x.room : x.course].filter(Boolean).join(' · ');
    return '<b>' + esc(x.title) + '</b><small>' + esc(s) + '</small>' + (ex ? '<small>' + (ex.same ? 'موجود عندك من قبل، ما رح يتكرر' : 'موجود عندك يوم ' + day(ex.it.date) + '، ورح يتغيّر موعده') + '</small>' : '') + (x.past ? '<small>موعد فات</small>' : '') + (x.note ? '<small class="bad">' + esc(x.note) + '</small>' : '');
  }
  function fld(l, h){ return '<label><small>' + l + '</small>' + h + '</label>'; }
  function row(x, i){
    var at = 'data-i="' + i + '" data-k="', k = x.kind === 'exam' ? x.type : x.kind;
    return '<div class="ns-so' + (x.on ? ' on' : '') + '" data-row="' + i + '"><div class="td-h"><label><input type="checkbox" ' + at + 'on"' + (x.on ? ' checked' : '') + '><span>' + head(x) + '</span></label><button type="button" class="btn btn-sm btn-ghost" data-ed="' + i + '" aria-label="تعديل" aria-expanded="' + !!x.open + '">✎</button></div>' +
      (x.open ? '<div class="td-g">' + fld('النوع', '<select ' + at + 'kind">' + opts(KINDS, k) + '</select>') + fld('المادة', '<select ' + at + 'course">' + opts([['', 'بلا مادة']].concat(courses().map(function(c){ return [c.name, c.name]; })), x.course) + '</select>') +
        fld('التاريخ', '<input type="date" ' + at + 'date" value="' + esc(x.date) + '">') + fld('الساعة', '<input type="time" ' + at + 'time" value="' + esc(x.time) + '">') +
        (x.kind === 'exam' ? fld('القاعة', '<input type="text" maxlength="40" ' + at + 'room" value="' + esc(x.room) + '">') : fld('العنوان', '<input type="text" maxlength="100" ' + at + 'title" value="' + esc(x.title) + '">')) + '</div>' : '') + '</div>';
  }
  function count(){ var n = me.rows.filter(function(x){ return x.on; }).length, b = me.bd.querySelector('[data-td="save"]'); b.textContent = n ? 'إضافة ' + n : 'إضافة'; b.disabled = !n; }
  function read(){
    var v = me.bd.querySelector('textarea').value; if(X() && X().parseText && X().parseText(v)){ shut(); X().openText(v); return; }   /* (198) جدول الامتحانات من البوابة */
    me.rows = parse(v, { courses: courses(), start: sp().semesterStart });
    me.rows.forEach(function(x){ var ex = x.kind ? existing(x, sp()) : null; if(ex && ex.same) x.on = false; x.open = x.on && x.bad; });
    var n = me.rows.length; me.msg.textContent = n ? (n === 1 ? 'لقيت موعد واحد.' : n === 2 ? 'لقيت موعدين.' : 'لقيت ' + n + (n <= 10 ? ' مواعيد.' : ' موعد.')) + ' راجعهم قبل الإضافة.' : me.rows.noStart ? 'مكتوب رقم أسبوع بس، وبداية الفصل مش محددة عندك. حددها من الإعدادات وبنحسب التاريخ.' : v.trim().length > 8 ? 'ما لقيت موعد بهالنص. لازم يكون فيه تاريخ أو يوم، مثل «الأحد 10/1».' : '';
    me.list.innerHTML = me.rows.map(row).join(''); count();
  }
  function open(text){
    if(me && me.bd.isConnected){ if(text){ me.bd.querySelector('textarea').value = text; read(); } return; }
    var bd = d.createElement('div'); bd.className = 'modal-backdrop show td'; bd._trap = true;
    bd.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="الصق إعلان"><h3>الصق إعلان</h3><p class="ns-ssub">رسالة الدكتور أو إعلان المودل أو خطة المادة. بنطلّع الامتحانات والواجبات بمواعيدها. وبتقدر تلصق جدول الامتحانات من البوابة، نص أو صورة.</p>' +
      '<textarea rows="4" placeholder="مثال: امتحان الفيزياء الأول الأحد 10/1 الساعة 11، وتسليم الواجب بعد أسبوع" aria-label="نص الإعلان"></textarea><p class="ns-scount" aria-live="polite"></p><div class="ns-slist"></div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-sm btn-ghost" data-x>إلغاء</button><button type="button" class="btn btn-sm" data-td="save" disabled>إضافة</button></div></div>';
    me = { bd: bd, list: bd.querySelector('.ns-slist'), msg: bd.querySelector('.ns-scount'), rows: [] }; d.body.appendChild(bd); var ta = bd.querySelector('textarea'), tm = 0;
    bd.addEventListener('click', function(e){
      if(e.target === bd){ if(!ta.value.trim()) shut(); return; } var b = e.target.closest('[data-x],[data-ed],[data-td]'); if(!b) return; if(b.hasAttribute('data-x')) shut(); else if(b.getAttribute('data-td') === 'save') save();
      else { var i = +b.getAttribute('data-ed'), x = me.rows[i]; x.open = !x.open; redo(i); me.list.querySelector('[data-ed="' + i + '"]').focus(); }
    });
    /* (197) صورة بدل النص: كانت تنتجاهل بلا أي رد */
    function photo(e, dt){ var L = [].filter.call((dt && dt.files) || [], function(f){ return /^image\//.test(f.type); }); if(!L.length || !X() || !X().fromFiles || (e.type === 'paste' && dt.getData('text'))) return; e.preventDefault(); e.stopPropagation(); shut(); X().fromFiles(L); }
    bd.addEventListener('paste', function(e){ photo(e, e.clipboardData); }); bd.addEventListener('drop', function(e){ photo(e, e.dataTransfer); });
    ta.addEventListener('input', function(){ clearTimeout(tm); tm = setTimeout(function(){ if(me && me.bd === bd) read(); }, 250); });
    me.list.addEventListener('change', edit); me.list.addEventListener('input', function(e){ if(e.target.type === 'text') edit(e); });
    if(text){ ta.value = text; read(); } else ta.focus();
  }
  function redo(i){ me.list.querySelector('[data-row="' + i + '"]').outerHTML = row(me.rows[i], i); count(); }
  function edit(e){
    var t = e.target, k = t.getAttribute('data-k'), i = +t.getAttribute('data-i'), x = me.rows[i]; if(!k || !x) return;
    if(k === 'on'){ x.on = t.checked; if(x.on && !x.kind){ x.kind = 'task'; redo(i); return; } }
    else if(k === 'kind'){ var was = x.kind; x.kind = t.value === 'task' ? 'task' : t.value ? 'exam' : ''; x.type = x.kind === 'exam' ? t.value : ''; if(x.type !== 'quiz') x.no = ''; x.on = !!x.kind; x.title = nameOf(x); if(was !== x.kind){ redo(i); me.list.querySelector('[data-i="' + i + '"][data-k="kind"]').focus(); return; } }
    else { x[k] = t.value.trim(); if(k === 'date'){ x.note = ''; x.past = x.date && x.date < ymd(new Date()) ? 1 : 0; } if(k === 'title') x.raw = x.title; else if(k === 'course') x.title = nameOf(x); }
    var r = me.list.querySelector('[data-row="' + i + '"]'); r.classList.toggle('on', !!x.on); r.querySelector('.td-h input').checked = !!x.on; r.querySelector('.td-h span').innerHTML = head(x); count();
  }
  function shut(){ if(!me) return; var bd = me.bd; me = null; if(W.dismissOverlay) W.dismissOverlay(bd); else bd.remove(); }
  function done(){ if(W.saveSpace) W.saveSpace(); if(W.Hub && W.Hub.refreshActive) W.Hub.refreshActive(); if(W.FocusUI && W.FocusUI.render) W.FocusUI.render(false); }
  function save(){
    var L = me.rows.filter(function(x){ return x.on; }), odd = L.filter(function(x){ return !/^\d{4}-\d\d-\d\d$/.test(x.date) || !x.title; })[0];
    if(odd){ odd.open = true; redo(me.rows.indexOf(odd)); W.toast(odd.title ? 'حدد تاريخ «' + odd.title + '»' : 'اكتب عنوان المهمة', 'warn'); return; }
    var was = JSON.stringify([sp().exams || [], sp().tasks || []]), n = apply(L, W.space, W.uid || function(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }); shut();
    if(!(n.exams + n.tasks + n.updated)){ W.toast('كلهم موجودين عندك من قبل'); return; } done();
    var msg = [n.exams ? 'انضاف ' + W.nw(n.exams, 'exam') : '', n.tasks ? 'انضاف ' + W.nw(n.tasks, 'task') : '', n.updated ? 'تغيّر موعد ' + W.nw(n.updated, 'exam') : ''].filter(Boolean).join('، ');
    if(W.toastUndo) W.toastUndo(msg, function(){ var o = JSON.parse(was); W.space.exams = o[0]; W.space.tasks = o[1]; done(); }, 8000);
  }
  d.addEventListener('click', function(e){ var b = e.target && e.target.closest ? e.target.closest('[data-td="open"]') : null; if(b) open(); });
  /* لصق رسالة كاملة بخانة «مهمة جديدة» (سطر واحد وبتقص عند 120 حرف): بنفتح النافذة بدل ما نضيّع الباقي */
  d.addEventListener('paste', function(e){
    var t = e.target; if(!t || !t.closest || !t.closest('form[data-fx="quickadd"]') || !e.clipboardData) return; var v = e.clipboardData.getData('text') || '';
    if((v.trim().indexOf('\n') < 0 && v.length <= 120) || !parse(v, { courses: courses(), start: sp().semesterStart }).length) return; e.preventDefault(); open(v);
  });
  api.open = open; api.find = function(v){ return parse(v, { courses: courses(), start: sp().semesterStart }).filter(function(x){ return x.kind && !x.past; }); };
})(typeof window !== 'undefined' ? window : this);
