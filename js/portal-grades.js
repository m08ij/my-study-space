/* ============================================================
   portal-grades.js — جدول علامات البوابة (194): ع1، ع2، أخرى، الترتيب، ومعدل العلامة
   بيتعبّى بثلاث طرق: لصق نص الجدول، صورة (ExamImport)، أو باليد. ولا إشي بينحفظ قبل «حفظ» (وفي تراجع).
   التخزين: العلامات بنود عادية بـspace.grades[].items (فيها p = a/b/c)، والباقي بـgrades[].cls:
     { avg, rank, n, got, of, m:[عظمى ع1، ع2، أخرى], at } — avg = معدل كل الطلاب من نفس اللي انرصد (of).
   ============================================================ */
(function(W){
  'use strict';
  var PARTS = [{ k: 'a', l: 'ع1', kind: 'first', re: /^ع ?1$|اول|first/i }, { k: 'b', l: 'ع2', kind: 'second', re: /^ع ?2$|ثاني|second/i }, { k: 'c', l: 'أخرى', kind: '', re: /^اخر[يى]$/ }];
  function digits(v){ return String(v == null ? '' : v).replace(/[٠-٩]/g, function(x){ return '٠١٢٣٤٥٦٧٨٩'.indexOf(x); }).replace(/[٫,]/g, '.').replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g, '').replace(/[⁄∕\\]/g, '/'); }
  function num(v){ var s = digits(v).trim(); return /^\d+(\.\d+)?$|^\.\d+$/.test(s) ? parseFloat(s) : null; }
  function r1(n){ return Math.round(n * 10) / 10; }
  function norm(s){ return digits(s).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim(); }
  function clone(x){ return JSON.parse(JSON.stringify(x)); }

  /* خلية «27/30». البوابة بتكتب اللي لسا ما انرصد «/30» (وبتبيّن بالصورة «30/»)، واللي مش موجود أصلاً «/0». */
  function cell(v){
    var m = /^(\d*\.?\d*)\/(\d*\.?\d*)$/.exec(digits(v).replace(/\s+/g, '')); if(!m) return null; var a = num(m[1]), b = num(m[2]);
    if(a === null && b === null) return null; if(a !== null && b !== null) return b > 0 ? { s: a, m: b } : null;
    var one = a === null ? b : a; return one > 0 ? { s: null, m: one } : null;
  }
  function row(name, c){ return { name: String(name || '').replace(/\s+/g, ' ').trim(), a: cell(c[0]), b: cell(c[1]), c: cell(c[2]), tot: cell(c[3]), rank: cell(c[4]), avg: num(c[5]) }; }
  function useful(r){ return !!r.name && !!(r.a || r.b || r.c || r.tot || r.rank || r.avg !== null); }
  /* نص منسوخ من صفحة البوابة: أعمدة مفصولة بـTab، أو (من التلفون) كل خلية بسطر/بمسافات */
  function parseText(t){
    var s = digits(t).replace(/\r/g, '').slice(0, 20000), out = [], F = '((?:\\d+(?:\\.\\d+)?)\\/(?:\\d+(?:\\.\\d+)?)?|\\/\\d+(?:\\.\\d+)?)';
    s.split('\n').forEach(function(l){
      var c = l.split('\t').map(function(x){ return x.trim(); }); if(c.length < 6) return;
      var n = -1, j = -1; c.forEach(function(x, i){ if(n < 0 && /[A-Za-z\u0621-\u064a]{2}/.test(x)) n = i; else if(n >= 0 && j < 0 && /^[\d.\s]*\/[\d.\s]*$/.test(x) && /\d/.test(x)) j = i; });
      if(n < 0 || j < 0) return; var r = row(c[n], c.slice(j)); if(useful(r)) out.push(r);
    });
    if(!out.length){
      var re = new RegExp('([^\\d\\/\\s][^\\n\\t]*?)\\s+' + [F, F, F, F, F].join('\\s+') + '\\s+(\\d+(?:\\.\\d+)?)(?![\\d\\/])', 'g'), m, q = s.replace(/(\d) \/ (\d)/g, '$1/$2');
      while((m = re.exec(q))) if(/[A-Za-z\u0621-\u064a]{2}/.test(m[1])) out.push(row(m[1], m.slice(2)));
    }
    return out;
  }
  function fromPhoto(list){ return (list || []).map(function(x){ return row(x && x.course, x ? [x.first, x.second, x.other, x.total, x.rank, x.avg] : []); }).filter(useful); }

  /* أي بند موجود هو ع1/ع2/أخرى؟ (المعلّم p، بعدين النوع، بعدين الاسم) */
  function mapItems(g){
    var L = (g && g.items) || [], map = {}, used = [];
    function take(k, f){ if(map[k]) return; var x = L.filter(function(it){ return it && used.indexOf(it) < 0 && f(it); })[0]; if(x){ map[k] = x; used.push(x); } }
    PARTS.forEach(function(p){ take(p.k, function(it){ return it.p === p.k; }); });
    PARTS.forEach(function(p){ take(p.k, function(it){ return !it.p && p.kind && it.kind === p.kind; }); });
    PARTS.forEach(function(p){ take(p.k, function(it){ return !it.p && !it.kind && p.re.test(norm(it.name)); }); });
    return { map: map, rest: L.filter(function(it){ return it && used.indexOf(it) < 0; }) };
  }
  function fields(g){
    var x = mapItems(g), cl = (g && g.cls) || {}, f = { avg: num(cl.avg), rank: num(cl.rank), n: num(cl.n) };
    PARTS.forEach(function(p, i){ var it = x.map[p.k], m = cl.m ? num(cl.m[i]) : null; f[p.k] = it ? { s: num(it.score), m: num(it.weight) } : { s: null, m: m || null }; });
    return f;
  }
  /* الجاي من البوابة بيكمّل على الموجود: الخلية الفاضية ما بتمسح إشي */
  function merge(f, r){ var o = clone(f); PARTS.forEach(function(p){ var c = r[p.k]; if(!c) return; o[p.k].m = c.m; if(c.s !== null) o[p.k].s = c.s; }); if(r.rank && r.rank.s !== null){ o.rank = r.rank.s; o.n = r.rank.m; } if(r.avg !== null) o.avg = r.avg; return o; }
  function sum(f){ var got = 0, of = 0, k = 0; PARTS.forEach(function(p){ var c = f[p.k]; if(c && c.s !== null && c.m > 0){ got += c.s; of += c.m; k++; } }); return { got: r1(got), of: r1(of), k: k }; }
  /* [حقل، رسالة] لأول غلط، أو null */
  function check(f){
    for(var i = 0; i < PARTS.length; i++){ var p = PARTS[i], c = f[p.k]; if(c.s === null) continue; if(!(c.m > 0)) return [p.k + 'm', p.l + ': اكتب العلامة من كم']; if(c.s > c.m) return [p.k + 's', p.l + ': العلامة أكبر من ' + c.m]; }
    if(f.rank !== null && !(f.n > 0)) return ['n', 'الترتيب: اكتب من كم طالب']; if(f.rank !== null && (f.rank < 1 || f.rank > f.n)) return ['rank', 'الترتيب لازم يكون بين 1 و' + f.n];
    var t = sum(f); if(f.avg !== null && t.of && f.avg > t.of) return ['avg', 'معدل العلامة أكبر من المجموع (' + t.of + ')']; return null;
  }
  /* الكتابة: list = [{ name, f, drop }] — drop: شيل البنود القديمة اللي مش من الجدول */
  function apply(list, sp, today){
    if(!Array.isArray(sp.grades)) sp.grades = [];
    list.forEach(function(x){
      var g = sp.grades.filter(function(y){ return y && y.name === x.name; })[0]; if(!g){ g = { name: x.name, items: [] }; sp.grades.push(g); } if(!Array.isArray(g.items)) g.items = [];
      var mp = mapItems(g), f = x.f, t = sum(f);
      PARTS.forEach(function(p){
        var c = f[p.k], it = mp.map[p.k];
        if(c.s === null || !(c.m > 0)){ if(it) g.items.splice(g.items.indexOf(it), 1); return; }
        /* نفس العلامة ونفس الوزن تحت اسم ثاني (مثل «منتصف») = نفس البند، مش تكرار */
        if(!it){ it = mp.rest.filter(function(y){ return num(y.score) === c.s && num(y.weight) === c.m; })[0]; if(it) mp.rest.splice(mp.rest.indexOf(it), 1); }
        if(!it){ it = { name: p.l }; if(p.kind) it.kind = p.kind; g.items.push(it); }
        it.p = p.k; it.score = c.s; it.weight = c.m; if(it.avg > c.m) delete it.avg;
        if(t.k === 1 && f.avg !== null) it.avg = f.avg;   /* انرصد جزء واحد ← معدل البوابة هو معدل هالجزء بالزبط */
        if(p.kind) (sp.exams || []).forEach(function(e){ if(e && e.course === x.name && e.kind === p.kind){ e.score = c.s; e.max = c.m; } });
      });
      if(x.drop) g.items = g.items.filter(function(y){ return mp.rest.indexOf(y) < 0; });
      if(f.avg === null && f.rank === null) delete g.cls;
      else { if(!t.k) g.items.forEach(function(y){ var s = num(y.score), w = num(y.weight); if(s !== null && w > 0){ t.got = r1(t.got + s); t.of = r1(t.of + w); } });
        g.cls = { avg: f.avg, rank: f.rank, n: f.rank === null ? null : f.n, got: t.got, of: t.of, m: PARTS.map(function(p){ return f[p.k].m || 0; }), at: today }; }
    });
    return list.length;
  }
  function standing(g){
    var c = g && g.cls; if(!c) return null; var avg = num(c.avg), rk = num(c.rank), n = num(c.n), got = num(c.got) || 0, of = num(c.of) || 0;
    if(avg === null && !(rk && n)) return null;
    return { avg: avg, got: got, of: of, diff: avg !== null && of ? r1(got - avg) : null, rank: rk && n ? rk : null, n: n, above: rk && n ? Math.floor((n - rk) / n * 100) : null, at: String(c.at || '') };
  }
  var api = { cell: cell, parseText: parseText, fromPhoto: fromPhoto, fields: fields, merge: merge, sum: sum, check: check, apply: apply, standing: standing, mapItems: mapItems };
  if(typeof module === 'object' && module.exports){ module.exports = api; return; }

  /* ---------- الموقع ---------- */
  var d = W.document, ed = null;
  function esc(s){ return W.esc ? W.esc(s) : String(s == null ? '' : s); }
  function sp(){ return W.space || {}; }
  function toast(m, t, ms){ if(W.toast) W.toast(m, t || 'info', ms || 3000); }
  function gOf(name){ return (sp().grades || []).filter(function(x){ return x && x.name === name; })[0]; }
  function L(s){ return '<bdi dir="ltr">' + s + '</bdi>'; }
  function rankTxt(s){ return s.rank ? 'ترتيبك ' + s.rank + ' من ' + s.n : ''; }
  function diffTxt(s){ return s.diff === null ? '' : s.diff > 0 ? 'أعلى بـ' + s.diff : s.diff < 0 ? 'أقل بـ' + (-s.diff) : 'زيّه'; }

  /* سطر بكرت المادة */
  api.line = function(name){ var s = standing(gOf(name)); return s ? '<small>' + [rankTxt(s), s.avg !== null ? 'معدل الطلاب ' + r1(s.avg) : ''].filter(Boolean).join(' · ') + '</small>' : ''; };
  /* ورقة المادة: وين إنت بين الطلاب */
  api.html = function(name){
    var s = standing(gOf(name)); if(!s) return ''; var bar = '';
    if(s.diff !== null){ var pos = function(v){ return Math.max(0, Math.min(100, v / s.of * 100)); }, at = function(v){ return Math.max(12, Math.min(88, pos(v))).toFixed(1); };
      bar = '<div class="ptl-bar" role="img" aria-label="' + esc('علامتك ' + s.got + ' من ' + s.of + '، ومعدل الطلاب ' + s.avg) + '"><b style="inset-inline-start:' + at(s.got) + '%">إنت ' + s.got + '</b><div><i style="width:' + pos(s.got).toFixed(1) + '%"></i><u style="inset-inline-start:' + pos(s.avg).toFixed(1) + '%"></u></div><small style="inset-inline-start:' + at(s.avg) + '%">معدل الطلاب ' + r1(s.avg) + '</small></div>'; }
    var t = [s.diff !== null ? 'علامتك ' + s.got + ' من ' + s.of + (s.diff ? '، ' + diffTxt(s) + ' من معدل الطلاب' : '، نفس معدل الطلاب') : s.avg !== null ? 'معدل الطلاب ' + r1(s.avg) : '', s.rank ? rankTxt(s) + (s.above >= 50 ? '، يعني أعلى من ' + L(s.above + '%') + ' من الطلاب تقريباً' : '') : ''].filter(Boolean);
    return '<div class="gt">' + bar + t.map(function(x){ return '<p>' + x + '</p>'; }).join('') + '</div>';
  };
  /* صفحة العلامات: نفس جدول البوابة */
  api.table = function(){
    var rows = (sp().courses || []).filter(function(c){ return c && c.name && !c.completed && standing(gOf(c.name)); }); if(!rows.length) return '';
    var fr = function(c){ return c.s !== null ? L(c.s + '/' + c.m) : c.m ? 'لسا' : '—'; }, at = '';
    var h = rows.map(function(c){ var g = gOf(c.name), f = fields(g), s = standing(g); if(s.at > at) at = s.at;
      return '<tr><th scope="row">' + esc(c.name) + '</th>' + [['ع1', fr(f.a)], ['ع2', fr(f.b)], ['أخرى', fr(f.c)], ['المجموع', s.of ? L(s.got + '/' + s.of) : '—'], ['الترتيب', s.rank ? L(s.rank + '/' + s.n) : '—'], ['معدل الطلاب', s.avg !== null ? L(s.avg) + (s.diff ? ' <em class="' + (s.diff > 0 ? 'good' : 'low') + '">' + diffTxt(s) + '</em>' : '') : '—']].map(function(x){ return '<td data-l="' + x[0] + '">' + x[1] + '</td>'; }).join('') + '</tr>'; }).join('');
    var p = at.split('-');
    return '<section class="fx-glass ptl-t"><h3>جدول البوابة' + (p.length === 3 ? ' <small>آخر تعبئة ' + L(+p[2] + '/' + +p[1]) + '</small>' : '') + '</h3><table><thead><tr><th scope="col">المادة</th><th scope="col">ع1</th><th scope="col">ع2</th><th scope="col">أخرى</th><th scope="col">المجموع</th><th scope="col">الترتيب</th><th scope="col">معدل الطلاب</th></tr></thead><tbody>' + h + '</tbody></table></section>';
  };

  /* ---------- نافذة التعبئة ---------- */
  function inp(i, k, v, lab, w){ return '<input type="text" inputmode="decimal" autocomplete="off" maxlength="6" data-i="' + i + '" data-k="' + k + '" value="' + (v === null || v === undefined ? '' : v) + '" aria-label="' + esc(lab) + '"' + (w ? ' placeholder="من"' : '') + '>'; }
  function pair(i, k1, v1, k2, v2, lab){ return '<span class="ptl-c"><small>' + lab + '</small><span dir="ltr">' + inp(i, k1, v1, lab) + '/' + inp(i, k2, v2, lab + ' من كم', 1) + '</span></span>'; }
  function foot(x){
    var t = sum(x.f), e = check(x.f), rest = mapItems(gOf(x.name)).rest, w = t.of, o = [];
    if(e) o.push('<small class="bad">' + esc(e[1]) + '</small>'); else if(t.k) o.push('<small>المجموع ' + L(t.got + '/' + t.of) + '</small>');
    if(!e && x.tot && x.tot.s !== null && Math.abs(x.tot.s - t.got) > 0.05) o.push('<small class="bad">المجموع بالبوابة ' + L(x.tot.s) + '، راجع الأرقام</small>');
    rest = rest.filter(function(y){ return !PARTS.some(function(p){ var c = x.f[p.k]; return c.s !== null && c.s === num(y.score) && c.m === num(y.weight); }); });
    if(rest.length && t.k){ rest.forEach(function(y){ w += num(y.weight) || 0; }); o.push('<label class="ns-skeep"><input type="checkbox" data-drop="' + x.i + '"' + (x.drop ? ' checked' : '') + '> <span>عندك كمان: ' + rest.map(function(y){ return esc(y.name) + ' ' + L((num(y.score) || 0) + '/' + (num(y.weight) || 0)); }).join('، ') + '. علّم هون إذا هي مكررة وبنشيلها' + (w > 100 ? ' (المجموع هيك أكثر من 100)' : '') + '</span></label>'); }
    return o.join('');
  }
  function card(x){ var i = x.i, f = x.f; return '<div class="ns-so"><b>' + esc(x.name) + '</b><div class="ptl-g">' + PARTS.map(function(p){ return pair(i, p.k + 's', f[p.k].s, p.k + 'm', f[p.k].m, p.l); }).join('') + pair(i, 'rank', f.rank, 'n', f.n, 'الترتيب') + '<span class="ptl-c"><small>معدل العلامة</small><span dir="ltr">' + inp(i, 'avg', f.avg, 'معدل العلامة') + '</span></span></div><div data-foot="' + i + '">' + foot(x) + '</div></div>'; }
  function paint(msg, bad){ ed.list.innerHTML = (msg ? '<p class="ns-scount' + (bad ? ' bad' : '') + '" role="status">' + msg + '</p>' : '') + ed.rows.map(card).join(''); }
  function fill(rows){
    var hit = 0, miss = [];
    rows.forEach(function(r){ var m = W.ExamImport.matchCourse(r.name, '', ed.rows), x = m && ed.rows.filter(function(y){ return y.name === m.name; })[0]; if(!x){ miss.push(r.name); return; } x.f = merge(x.f, r); x.tot = r.tot; x.seen = 1; hit++; });
    ed.dirty = ed.dirty || hit > 0; ed.rows.sort(function(a, b){ return (b.seen || 0) - (a.seen || 0) || a.i - b.i; }); ed.rows.forEach(function(x, i){ x.i = i; });
    paint((hit ? 'قرأت ' + W.nw(hit, 'course') + '. راجع الأرقام وبعدها اضغط حفظ.' : 'ما لقيت ولا مادة من موادك.') + (miss.length ? ' مش من موادك هالفصل: ' + esc(miss.join('، ')) + '.' : ''), !hit); ed.list.scrollTop = 0;
  }
  function open(rows){
    if(!ed || !ed.bd.isConnected){
      var cs = (sp().courses || []).filter(function(c){ return c && c.name && !c.completed; }); if(!cs.length){ toast('أضف مواد هالفصل أول'); return; }
      var bd = d.createElement('div'); bd.className = 'modal-backdrop show ptl';
      bd.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="جدول البوابة"><h3>جدول البوابة</h3><p class="ns-ssub">عبّي الأرقام مثل ما هي بالبوابة، أو الصق الجدول هون، أو اقرأه من صورة.</p>' +
        '<div class="ptl-in"><textarea rows="1" placeholder="الصق الجدول هون" aria-label="الصق جدول البوابة هون"></textarea>' + (W.ExamImport && W.OcrImport ? '<button type="button" class="btn btn-sm btn-ghost" data-ptl="img">من صورة</button>' : '') + '</div>' +
        '<div class="ns-slist"></div><div class="modal-actions"><button type="button" class="btn btn-sm btn-ghost" data-x>إلغاء</button><button type="button" class="btn btn-sm" data-ptl="save">حفظ</button></div></div>';
      ed = { bd: bd, list: bd.querySelector('.ns-slist'), dirty: false, rows: cs.map(function(c, i){ var f = fields(gOf(c.name)); return { i: i, name: c.name, code: c.code, f: f, f0: JSON.stringify(f), drop: false }; }) };
      d.body.appendChild(bd); bind(ed); paint('');
    }
    if(rows && rows.length) fill(rows);
  }
  function shut(){ if(!ed) return; var bd = ed.bd; ed = null; if(W.dismissOverlay) W.dismissOverlay(bd); else bd.remove(); }
  function bind(me){
    me.bd.addEventListener('click', function(e){
      if(e.target === me.bd){ if(!me.dirty) shut(); return; } var b = e.target.closest('[data-x],[data-ptl]'); if(!b) return;
      if(b.hasAttribute('data-x')) shut(); else if(b.getAttribute('data-ptl') === 'img') W.ExamImport.start(); else save();
    });
    me.bd.addEventListener('change', function(e){ var i = e.target.getAttribute('data-drop'); if(i !== null){ me.rows[+i].drop = e.target.checked; me.dirty = true; } });
    me.bd.addEventListener('input', function(e){
      var t = e.target; if(t.tagName === 'TEXTAREA'){ var R = parseText(t.value); if(R.length){ t.value = ''; fill(R); } else if(t.value.length > 30) paint('ما لقيت علامات بهالنص. انسخ الجدول نفسه من صفحة البوابة، من اسم أول مادة لآخر رقم.', true); return; }
      var k = t.getAttribute('data-k'); if(!k) return; var x = me.rows[+t.getAttribute('data-i')], v = num(t.value); me.dirty = true;
      if(/^[abc][sm]$/.test(k)) x.f[k[0]][k[1]] = v; else x.f[k] = v; t.setAttribute('aria-invalid', String(t.value.trim() !== '' && v === null)); me.list.querySelector('[data-foot="' + x.i + '"]').innerHTML = foot(x);
    });
  }
  function save(){
    var odd = ed.list.querySelector('[aria-invalid="true"]'); if(odd){ toast('في خانة مش رقم', 'warn'); odd.focus(); return; }
    var ch = ed.rows.filter(function(x){ return x.drop || JSON.stringify(x.f) !== x.f0; });
    for(var i = 0; i < ch.length; i++){ var e = check(ch[i].f); if(e){ toast(ch[i].name + ' — ' + e[1], 'warn', 4000); var el = ed.list.querySelector('[data-i="' + ch[i].i + '"][data-k="' + e[0] + '"]'); if(el){ el.setAttribute('aria-invalid', 'true'); el.focus(); el.setAttribute('aria-invalid', 'false'); } return; } }
    if(!ch.length){ shut(); toast('ما تغيّر إشي'); return; }
    var was = { g: clone(sp().grades || []), e: clone(sp().exams || []) }, t = new Date();
    apply(ch, sp(), t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2)); done(); shut();
    if(W.toastUndo) W.toastUndo('انحفظت علامات ' + W.nw(ch.length, 'course'), function(){ W.space.grades = was.g; W.space.exams = was.e; done(); }, 8000);
  }
  function done(){ if(W.saveSpace) W.saveSpace(); if(W.renderGradeCalc) W.renderGradeCalc(); if(W.Hub && W.Hub.refreshActive) W.Hub.refreshActive(); if(W.FocusUI && W.FocusUI.render) W.FocusUI.render(false); }
  d.addEventListener('click', function(e){ var b = e.target && e.target.closest ? e.target.closest('[data-ptl="open"]') : null; if(b) open(); });
  api.open = open; W.PortalGrades = api;
})(typeof window !== 'undefined' ? window : this);
