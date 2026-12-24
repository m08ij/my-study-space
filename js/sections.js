/* ============================================================
   sections.js — شُعب الفصل الجاي من جدول الجامعة الرسمي (193)
   البيانات: data/sections.json (بيولّدها tools/hu-sections.js من hu.edu.jo) = { name, at, c: { رقم_المادة: [[شعبة، نظري، مدرّس، [[أيام، من، إلى، مكان، نوع]]]] } }
     - نظري = 0: شعبة عادية. غير هيك: هاي شعبة عملي تابعة لشعبة النظري هاي.
     - أيام: أرقام 0–6 من الأحد، نوع: 0 وجاهي، 1 مدمج، 2 عن بعد.
   بيكتب بس عن طريق NextSem.pick (بعد ضغطة المستخدم)، وبيتحمّل عند الحاجة (LAZY_MODULES).
   ============================================================ */
(function(W){
  'use strict';
  var EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DA = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'], MODE = ['', 'مدمج', 'عن بعد'];
  var EARLY = 600;   /* قبل 10:00 = بكير */
  function pm(t){ var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : 0; }
  function hm(m){ return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
  function strip(c){ return String(c || '').replace(/\D/g, '').replace(/^0+/, ''); }
  function room(p, mode){ return mode === 2 ? 'عن بعد' : String(p || '').replace(/\)\s*(\d)/, ' $1').replace(/^(مجمع قاعات ابن (رشد|خلدون)|الهندسة|الحسين الباني|الحارث الرابع|الرياضيات|تكنولوجيا المعلومات|التمريض)\s+(?=\S*\s*\S*\d)/, '').trim(); }

  /* أرقام المادة الممكنة: المكتوب عندك، رقم التسجيل الحالي، رقم الخطة، والأرقام البديلة */
  function codesOf(code, info){ var o = [], add = function(c){ c = strip(c); if(c && o.indexOf(c) < 0) o.push(c); }; add(code); info = info || {}; add(info.now); add(info.code); (info.aliases || []).forEach(function(a){ if(/^\d+$/.test(a)) add(a); }); return o; }
  /* خيارات التسجيل لمادة: كل شعبة نظري لحالها، أو مع كل شعبة عملي تابعة إلها */
  function options(data, codes){
    var out = [];
    (codes || []).forEach(function(code){
      var L = data && data.c && data.c[code]; if(!L) return;
      function slots(r, lab){ var o = []; (r[3] || []).forEach(function(t){ String(t[0]).split('').forEach(function(x){ var s = pm(t[1]), e = pm(t[2]); if(e > s) o.push({ d: +x, s: s, e: e, room: room(t[3], t[4]), mode: t[4], lab: lab }); }); }); return o; }
      function make(th, lab){ var t = (th ? slots(th, 0) : []).concat(lab ? slots(lab, 1) : []).sort(function(a, b){ return a.d - b.d || a.s - b.s; }), sec = th ? th[0] : lab[1];
        out.push({ id: code + ':' + sec + (lab ? '/' + lab[0] : ''), code: code, sec: sec, lab: lab ? lab[0] : 0, prof: (th && th[2]) || '', labProf: lab && lab[2] !== (th && th[2]) ? lab[2] : '', t: t, mode: t.length && t.every(function(x){ return x.mode === 2; }) ? 2 : t.some(function(x){ return x.mode; }) ? 1 : 0 }); }
      var used = {};
      L.filter(function(r){ return !r[1]; }).forEach(function(th){ var labs = L.filter(function(r){ return r[1] === th[0]; }); used[th[0]] = 1; if(labs.length) labs.forEach(function(l){ make(th, l); }); else make(th, null); });
      L.forEach(function(r){ if(r[1] && !used[r[1]]) make(null, r); });
    });
    return out;
  }
  function hit(a, b){ for(var i = 0; i < a.length; i++) for(var j = 0; j < b.length; j++) if(a[i].d === b[j].d && a[i].s < b[j].e && b[j].s < a[i].e) return true; return false; }

  /* قياس جدول: أيام الدوام والفراغات بالجامعة بس (اللي عن بعد ما بدها طلعة)، والبكير لكل المحاضرات */
  function measure(list){
    var by = {}, days = 0, gap = 0, early = 0, first = null, mins = 0;
    list.forEach(function(t){ early += Math.max(0, EARLY - t.s); if(first === null || t.s < first) first = t.s; mins += t.e - t.s; if(t.mode !== 2) (by[t.d] = by[t.d] || []).push(t); });
    Object.keys(by).forEach(function(k){ days++; var L = by[k].sort(function(a, b){ return a.s - b.s; }); for(var i = 1; i < L.length; i++) gap += Math.max(0, L[i].s - L[i - 1].e); });
    return { days: days, gap: gap, early: early, first: first, mins: mins, set: Object.keys(by).sort().join('') };
  }
  var W8 = { days: [600, 1, 1], late: [90, 6, 1], gaps: [120, 1, 6] };   /* [يوم، دقيقة بكير، دقيقة فراغ] */
  function score(m, pref){ var w = W8[pref] || W8.days; return m.days * w[0] + m.early * w[1] + m.gap * w[2]; }
  /* items: [{name, opts:[option]}] ← أفضل 3 ترتيبات بدون تعارض. عدد التجارب محدود عشان ما يعلّق التلفون. */
  function arrange(items, pref, limit){
    var w = W8[pref] || W8.days, best = [], nodes = 0, max = limit || 250000;
    var L = items.map(function(it, i){ var g = {}, o = [];
      it.opts.forEach(function(x){ var k = x.t.map(function(t){ return [t.d, t.s, t.e, t.mode === 2 ? 2 : 0]; }).join('|'); if(!g[k]){ g[k] = { o: x, alt: 0, c: score(measure(x.t), pref) }; o.push(g[k]); } else g[k].alt++; });
      return { i: i, name: it.name, o: o.sort(function(a, b){ return a.c - b.c; }) }; }).sort(function(a, b){ return a.o.length - b.o.length; });
    if(!L.length || L.some(function(x){ return !x.o.length; })) return { list: [], full: true };
    function floor(ts){ var m = measure(ts); return m.days * w[0] + m.early * w[1]; }   /* الأيام والبكير بيزيدوا بس، فاللي أسوأ من الثالث مستحيل يتحسّن */
    (function go(k, ts, pick){
      if(nodes > max) return;
      if(k === L.length){ var m = measure(ts), s = score(m, pref), key = [m.days, m.first, m.gap, m.set].join('|'), was = best.filter(function(b){ return b.k === key; })[0];   /* الخيارات الثلاثة لازم يكونوا مختلفين فعلاً (أيام/بداية/فراغ)، مش نفس الجدول بمدرّس ثاني */
        if(was){ if(was.s <= s) return; best.splice(best.indexOf(was), 1); }
        best.push({ s: s, k: key, m: m, pick: pick.slice() }); best.sort(function(a, b){ return a.s - b.s; }); if(best.length > 3) best.pop(); return; }
      for(var j = 0; j < L[k].o.length; j++){ nodes++; var c = L[k].o[j]; if(hit(c.o.t, ts)) continue; var nt = ts.concat(c.o.t); if(best.length === 3 && floor(nt) >= best[2].s) continue; go(k + 1, nt, pick.concat({ i: L[k].i, name: L[k].name, o: c.o, alt: c.alt })); }
    })(0, [], []);
    return { list: best.map(function(b){ b.pick.sort(function(a, c){ return a.i - c.i; }); return b; }), full: nodes <= max };
  }
  /* ما في ترتيب؟ أي مادة لو انشالت بيزبط */
  function blockers(items, pref){ return items.filter(function(x, i){ return arrange(items.filter(function(y, j){ return j !== i; }), pref, 20000).list.length; }).map(function(x){ return x.name; }); }

  function when(t){ var g = {}, o = []; t.forEach(function(x){ var k = hm(x.s) + '–' + hm(x.e) + '|' + x.room + '|' + x.lab + '|' + x.mode; if(!g[k]){ g[k] = { t: hm(x.s) + '–' + hm(x.e), r: x.room, lab: x.lab, mode: x.mode, d: [] }; o.push(g[k]); } g[k].d.push(DA[x.d]); }); return o; }
  var pure = { options: options, codesOf: codesOf, hit: hit, measure: measure, arrange: arrange, blockers: blockers, when: when, room: room };
  if(typeof module === 'object' && module.exports){ module.exports = pure; return; }

  /* ---------- الموقع ---------- */
  var data = null, wait = null, d = W.document;
  function esc(s){ return W.esc ? W.esc(s) : String(s == null ? '' : s); }
  function toast(m, t, ms){ if(W.toast) W.toast(m, t || 'info', ms || 3000); }
  function load(){
    if(data) return Promise.resolve(data);
    if(!wait) wait = W.fetch('data/sections.json', { cache: 'no-cache' }).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(j){ if(!j || !j.c) throw new Error('bad'); data = j; return j; }).catch(function(e){ wait = null; throw e; });
    return wait;
  }
  function std(n){ return /^الفصل (الأول|الثاني|الصيفي) \d{4}\/\d{4}$/.test(String(n || '')); }
  /* الشُعب بتنفع بس لنفس الفصل (اسم كتبه المستخدم بإيده بنسمح فيه مع تنبيه) */
  function fits(n){ return !!data && (n.name === data.name || !std(n.name)); }
  function info(c){ return (W.COURSES_DB || {})[c.name] || {}; }
  function offers(c){ return data ? options(data, codesOf(c.code, info(c))) : []; }
  function timesOf(n, name){ return W.NextSem.entries(n).filter(function(e){ return e.name === name; }).map(function(e){ return { d: e.dayIdx, s: e.start, e: e.end, room: e.room, mode: /عن بعد/.test(e.room) ? 2 : 0, lab: 0 }; }); }
  function same(a, b){ var k = function(L){ return L.map(function(t){ return t.d + '-' + t.s + '-' + t.e; }).sort().join(); }; return k(a) === k(b); }
  /* ملاحظة لكل مادة بالصفحة: مش مطروحة، أو تغيّر موعد الشعبة اللي اخترتها، أو انلغت */
  function note(n, c){
    if(!data || !data.c || n.name !== data.name) return null; var L = offers(c);
    if(!L.length) return { lv: 'wait', t: 'مش موجودة بجدول الجامعة لهالفصل' };
    if(!c.sec) return null; var o = L.filter(function(x){ return x.id === c.sec; })[0];
    if(!o) return { lv: 'bad', t: 'شعبتك ما عادت بجدول الجامعة — اختار غيرها' };
    return o.t.length && !same(o.t, timesOf(n, c.name)) ? { lv: 'bad', t: 'موعد الشعبة عندك غير اللي بجدول الجامعة' } : null;
  }

  function sheet(title, sub){
    d.querySelectorAll('.modal-backdrop.ns-secs').forEach(function(m){ m.remove(); });
    var bd = d.createElement('div'); bd.className = 'modal-backdrop show ns-secs';
    bd.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><h3>' + esc(title) + '</h3><p class="ns-ssub">' + sub + '</p><div class="ns-slist"></div><div class="modal-actions"><button type="button" class="btn btn-sm btn-ghost" data-close>إغلاق</button></div></div>';
    d.body.appendChild(bd);
    function close(){ if(W.dismissOverlay) W.dismissOverlay(bd); else bd.remove(); }
    bd.addEventListener('click', function(e){ if(e.target === bd || (e.target.closest && e.target.closest('[data-close]'))) close(); });
    return { el: bd, list: bd.querySelector('.ns-slist'), close: close };
  }
  function stamp(n){ var p = String(data.at || '').split('-'); return esc(data.name) + ' · من جدول الجامعة بتاريخ <bdi dir="ltr">' + (+p[2]) + '/' + (+p[1]) + '</bdi>. تأكّد من بوابة التسجيل قبل ما تسجّل.' + (n.name !== data.name ? ' <b>انتبه: إنت مسمّي الفصل «' + esc(n.name) + '».</b>' : ''); }
  function line(o){ return when(o.t).map(function(g){ return '<small>' + (g.lab ? 'عملي: ' : '') + g.d.join('، ') + ' <bdi dir="ltr">' + g.t + '</bdi>' + (g.r ? ' · ' + esc(g.r) : '') + (g.mode === 1 ? ' · مدمج' : '') + '</small>'; }).join('') || '<small>بدون موعد معلن لسا</small>'; }
  function ready(fn){
    load().then(function(){ var n = W.NextSem.work(); if(!fits(n)){ toast('شُعب «' + n.name + '» لسا مش عنا. المتوفر: ' + data.name, 'info', 5000); return; } fn(n); }).catch(function(){ toast('ما قدرت أحمّل جدول الجامعة — تأكد من النت وجرّب كمان مرة', 'warn', 4000); });
  }

  /* اختيار شعبة لمادة */
  function open(name){ ready(function(n){
    var c = n.courses.filter(function(x){ return x.name === name; })[0]; if(!c) return; var L = offers(c);
    if(!L.length){ toast('«' + name + '» مش موجودة بجدول الجامعة لهالفصل', 'info', 4000); return; }
    var others = n.courses.filter(function(x){ return x.name !== name; }).map(function(x){ return { name: x.name, t: timesOf(n, x.name) }; });
    L.forEach(function(o){ var h = others.filter(function(x){ return hit(o.t, x.t); })[0]; o.bad = h ? h.name : ''; });
    L.sort(function(a, b){ return (b.id === c.sec) - (a.id === c.sec) || !!a.bad - !!b.bad; });
    var free = L.filter(function(o){ return !o.bad; }).length, s = sheet('شُعب ' + name, stamp(n));
    s.list.innerHTML = '<p class="ns-scount">' + (free === L.length ? 'كل الشُعب بتزبط مع جدولك (' + L.length + ')' : free ? free + ' من ' + L.length + ' بتزبط مع جدولك' : 'كل الشُعب بتتعارض مع جدولك. غيّر شعبة مادة ثانية، أو جرّب «رتّبلي الجدول»') + '</p>' + L.map(function(o, i){ var on = o.id === c.sec;
      return '<button type="button" class="ns-so' + (on ? ' on' : '') + '" data-i="' + i + '"' + (o.bad ? ' disabled' : '') + (on ? ' aria-pressed="true"' : '') + '><b>شعبة ' + o.sec + (o.lab ? ' · عملي ' + o.lab : '') + (MODE[o.mode] ? ' <em>' + MODE[o.mode] + '</em>' : '') + (on ? ' <em class="on">مختارة</em>' : '') + '</b><span>' + (esc(o.prof) || 'المدرّس مش معلن') + (o.labProf ? ' · العملي: ' + esc(o.labProf) : '') + '</span>' + line(o) + (o.bad ? '<small class="bad">بتتعارض مع ' + esc(o.bad) + '</small>' : '') + '</button>'; }).join('');
    s.list.addEventListener('click', function(e){ var b = e.target.closest('[data-i]'); if(!b || b.disabled) return; s.close(); W.NextSem.pick([{ name: name, o: L[+b.getAttribute('data-i')] }]); });
  }); }

  /* رتّبلي الجدول: بيثبّت الشُعب والمواعيد الموجودة عندك (إلا لو طلبت يغيّرها) وبيرتّب الباقي */
  function plan(){ ready(function(n){
    var pref = 'days', keep = n.courses.some(function(c){ return timesOf(n, c.name).length; }), any = keep, no = [];
    function items(){ no = []; return n.courses.map(function(c){ var L = offers(c).filter(function(o){ return o.t.length; }), t = timesOf(n, c.name);
      if(t.length && (keep || !L.length)) return { name: c.name, opts: [{ id: '=' + c.name, keep: 1, t: t }] };
      if(!L.length){ no.push(c.name); return null; } return { name: c.name, opts: L }; }).filter(Boolean); }
    if(!n.courses.length){ toast('ضيف مواد الفصل الجاي أول', 'info'); return; }
    var s = sheet('رتّبلي الجدول', stamp(n)), res = [];
    function gapTxt(m){ return !m ? 'بدون فراغات' : 'فراغات ' + (m < 60 ? m + ' د' : (Math.round(m / 30) / 2) + ' س'); }
    function paint(){
      var it = items(), r = it.length ? arrange(it, pref) : { list: [] }; res = r.list;
      var h = '<div class="ns-spref" role="group" aria-label="شو الأهم إلك؟">' + [['days', 'أقل أيام دوام'], ['late', 'بلا محاضرات بكير'], ['gaps', 'أقل فراغات']].map(function(x){ return '<button type="button" class="btn btn-sm ' + (x[0] === pref ? '' : 'btn-ghost') + '" data-p="' + x[0] + '" aria-pressed="' + (x[0] === pref) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        (any ? '<label class="ns-skeep"><input type="checkbox"' + (keep ? ' checked' : '') + '> ثبّت المواعيد اللي عندي ورتّب الباقي بس</label>' : '');
      if(no.length) h += '<p class="ns-scount">مش بجدول الجامعة بموعد: ' + esc(no.join('، ')) + '</p>';
      if(!res.length){ var bl = it.length > 1 ? blockers(it, pref) : []; h += '<p class="ns-scount bad">' + (it.length ? 'ما في ترتيب بدون تعارض لهالمواد.' + (bl.length ? ' بيزبط لو شلت: ' + esc(bl.slice(0, 3).join(' أو ')) : '') + (keep ? ' أو شيل التثبيت وخليني أغيّر المواعيد.' : '') : 'ما في مواد إلها مواعيد معلنة') + '</p>'; }
      h += res.map(function(x, i){ var m = x.m; return '<div class="ns-so ns-sp"><b>' + (i ? 'خيار ' + (i + 1) : 'الأنسب') + ' <em>' + (m.days ? W.nw(m.days, 'day') + ' دوام: ' + m.set.split('').map(function(x){ return DA[x]; }).join('، ') : 'كله عن بعد') + '</em> <em>أول محاضرة <bdi dir="ltr">' + hm(m.first) + '</bdi></em> <em>' + gapTxt(m.gap) + '</em></b>' +
        x.pick.map(function(p){ return '<span><strong>' + esc(p.name) + '</strong>' + (p.o.keep ? ' · مثبّتة' : ' · شعبة ' + p.o.sec + (p.o.lab ? '/' + p.o.lab : '') + (p.o.prof ? ' · ' + esc(p.o.prof) : '') + (p.alt ? ' (وفي ' + (p.alt === 1 ? 'شعبة ثانية' : p.alt === 2 ? 'شعبتين' : p.alt + (p.alt > 10 ? ' شعبة' : ' شُعب')) + ' بنفس الموعد)' : '')) + '</span>' + line(p.o); }).join('') + '<button type="button" class="btn btn-sm" data-use="' + i + '">اعتمد هالجدول</button></div>'; }).join('');
      s.list.innerHTML = h;
    }
    paint();
    s.list.addEventListener('change', function(e){ if(e.target.type === 'checkbox'){ keep = e.target.checked; paint(); } });
    s.list.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return;
      if(b.getAttribute('data-p')){ pref = b.getAttribute('data-p'); paint(); var f = s.list.querySelector('[data-p="' + pref + '"]'); if(f) f.focus(); return; }
      var x = res[+b.getAttribute('data-use')]; if(!x) return; s.close(); W.NextSem.pick(x.pick.filter(function(p){ return !p.o.keep; })); });
  }); }

  W.Sections = Object.assign(pure, { load: load, open: open, plan: plan, note: note, get: function(){ return data; }, set: function(j){ data = j; } });
})(typeof window !== 'undefined' ? window : this);
