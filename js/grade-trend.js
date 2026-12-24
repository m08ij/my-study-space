/* ============================================================
   grade-trend.js — تطوّر علامتك بالمادة (194)
   دوال نقية (بتنفحص بـNode) + رسم صغير بورقة المادة. ما بتكتب إشي بالبيانات.
   العلامة: { name, score, weight, kind?, avg? } — avg = معدل الطلاب من نفس الوزن (اختياري، انضاف بـ194).
   ============================================================ */
(function(W){
  'use strict';
  var STEP = 5;      /* أقل من 5 نقاط = ثابت */
  var SMALL = 10;    /* كويز صغير لحاله ما بيحكم: بنضمّ معه اللي قبله لحد ما يصير الوزن 10 */
  function num(v){ var n = parseFloat(v); return isFinite(n) ? n : null; }
  function norm(s){ return String(s || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim(); }
  function r1(n){ return Math.round(n * 10) / 10; }
  function pct(L){ var g = 0, w = 0; L.forEach(function(x){ g += x.score; w += x.weight; }); return w ? g / w * 100 : 0; }

  /* الترتيب: ترتيب الإدخال، إلا لو كل علامة إلها امتحان بتاريخ معروف ← بالتاريخ */
  function points(items, exams){
    var L = (items || []).map(function(x, i){
      var s = num(x && x.score), w = num(x && x.weight), a = num(x && x.avg); if(s === null || !(w > 0)) return null;
      var e = (exams || []).filter(function(y){ return y && y.date && (norm(y.name) === norm(x.name) || (x.kind && x.kind !== 'other' && y.kind === x.kind)); })[0];
      return { i: i, name: String(x.name || 'علامة'), score: s, weight: w, pct: s / w * 100, avg: a !== null && a >= 0 && a <= w ? a : null, date: e ? e.date : '' };
    }).filter(Boolean);
    if(L.length && L.every(function(x){ return x.date; })) L.sort(function(a, b){ return a.date < b.date ? -1 : a.date > b.date ? 1 : a.i - b.i; });
    return L;
  }
  /* الحكم: آخر علامة (أو آخر كم علامة صغيرة) مقابل معدلك الموزون قبلها */
  function verdict(L){
    if(L.length < 2) return null;
    var k = L.length - 1, w = L[k].weight; while(k > 1 && w < SMALL){ k--; w += L[k].weight; }
    var last = L.slice(k), was = pct(L.slice(0, k)), now = pct(last), d = Math.round(now) - Math.round(was), one = last.length === 1 ? last[0] : null;
    var hard = !!one && one.avg !== null && one.score >= one.avg;
    return { d: d, was: Math.round(was), now: Math.round(now), last: last, one: one, dir: d >= STEP ? 'up' : d <= -STEP ? (hard ? 'hard' : 'down') : 'flat' };
  }
  function ltr(s){ return '\u2066' + s + '\u2069'; }
  function sign(d){ return ltr((d > 0 ? '+' : d < 0 ? '\u2212' : '') + Math.abs(d)); }
  function text(v){
    if(!v) return ''; var who = v.one ? '«' + v.one.name + '»' : 'آخر ' + (W.nw ? W.nw(v.last.length, 'grade') : v.last.length + ' علامات'), a = ltr(v.now + '%'), b = ltr(v.was + '%');
    if(v.dir === 'up') return 'طالع: ' + who + ' ' + a + '، وقبلها كنت ' + b;
    if(v.dir === 'down') return 'نازل: ' + who + ' ' + a + '، وقبلها كنت ' + b;
    if(v.dir === 'hard') return who + ' ' + a + ' أقل من اللي قبلها (' + b + ')، بس إنت مش أقل من معدل الطلاب، فغالباً الامتحان كان صعب عالكل';
    return 'ثابت: ' + who + ' ' + a + '، وقبلها كنت ' + b;
  }
  /* مقارنة علامة وحدة بمعدل الطلاب */
  function versus(x){ if(!x || x.avg === null || x.avg === undefined) return ''; var d = r1(x.score - x.avg); return 'معدل الطلاب ' + r1(x.avg) + (d > 0 ? ' · أعلى بـ' + d : d < 0 ? ' · أقل بـ' + (-d) : ' · زيّه'); }
  var api = { points: points, verdict: verdict, text: text, versus: versus, sign: sign };
  if(typeof module === 'object' && module.exports){ module.exports = api; return; }

  function esc(s){ return W.esc ? W.esc(s) : String(s == null ? '' : s); }
  function sp(){ return W.space || {}; }
  api.of = function(name){
    var g = (sp().grades || []).filter(function(x){ return x && x.name === name; })[0], ex = (sp().exams || []).filter(function(e){ return e && e.course === name; }), L = points(g && g.items, ex);
    return { pts: L, v: verdict(L) };
  };
  /* رقم صغير لكرت المادة: بس لما يكون في تغيّر فعلي */
  api.chip = function(name){ var v = api.of(name).v; if(!v || (v.dir !== 'up' && v.dir !== 'down')) return ''; return ' · <b class="' + (v.dir === 'up' ? 'good' : 'low') + '">' + (v.dir === 'up' ? 'طالع ' : 'نازل ') + sign(v.d) + '</b>'; };
  /* الرسم: عمود لكل تقييم من 100%، وشرطة لمعدل الطلاب. الأرقام الكاملة بالقائمة تحته. */
  api.html = function(name){
    var o = api.of(name), L = o.pts, v = o.v; if(!v) return '';
    var S = L.slice(-8), hasAvg = S.some(function(x){ return x.avg !== null; }), h = function(p){ return Math.max(2, Math.min(100, p)).toFixed(1); };
    function top(x){ var a = x.avg === null ? 0 : x.avg / x.weight * 100; return a > x.pct && a - x.pct < 22 ? a : x.pct; }   /* الرقم فوق شرطة المعدل لو قريبة، عشان ما تقطعه */
    return '<div class="gt" data-dir="' + v.dir + '"><p>' + esc(text(v)) + '</p>' +
      '<div class="gt-b" role="img" aria-label="' + esc('علاماتك بالترتيب: ' + S.map(function(x){ return x.name + ' ' + Math.round(x.pct) + '%'; }).join('، ')) + '">' +
      S.map(function(x, i){ return '<span title="' + esc(x.name + ': ' + r1(x.score) + ' من ' + r1(x.weight) + (x.avg !== null ? ' · ' + versus(x) : '')) + '"><b style="bottom:' + h(top(x)) + '%">' + Math.round(x.pct) + '%</b><i' + (i === S.length - 1 ? ' class="now"' : '') + ' style="height:' + h(x.pct) + '%"></i>' + (x.avg !== null ? '<u style="bottom:' + h(x.avg / x.weight * 100) + '%"></u>' : '') + '<small>' + esc(x.name) + '</small></span>'; }).join('') + '</div>' +
      (hasAvg ? '<div class="gt-l"><u></u> معدل الطلاب</div>' : '') +
      (v.dir === 'down' ? '<button type="button" class="btn btn-sm" data-act="focus">ابدأ جلسة تركيز لهالمادة</button>' : '') + '</div>';
  };
  W.GradeTrend = api;
})(typeof window !== 'undefined' ? window : this);
