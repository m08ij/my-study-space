/* ============================================================
   tablet-pages.js — صفحات «التابلت» (196): «اليوم» و«المادة» مع دفتر خط اليد، وشريط أيقونات بدل القائمة.
   بيتحمّل من tablet-look.js بس لما شاشة التابلت الرئيسية (tab.kufiya.home) موجودة، وبيشتغل بالعرض الكامل بس (نص الشاشة = الواجهة العادية).
   البيانات والأزرار نفسها (data-fx من focus.js). الدفتر: خطوط محفوظة بـIndexedDB عالجهاز، نقاطها كنسبة من عرض الورقة.
   ============================================================ */
(function(W){
  'use strict';
  var d = W.document, U = W.FocusUI, K = U && U.kit; if(!K || W.TabletPages) return;
  var esc = K.esc, ic = K.ic, hm = K.hm, dd = K.dayDiff, when = K.when, DA = K.DA;
  function sp(){ return W.space || {}; }
  function ls(k, v){ try{ if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }catch(e){} return null; }
  /* الصورة الفاتحة بتتعتّم أكثر، عشان النص يضل مقروء */
  function on(){ var l = W.TabletLook && W.TabletLook.get(); if(l) d.documentElement.style.setProperty('--tp-v', Math.max(.1, (l.veil - .5) * 2).toFixed(2)); var o = !!l && W.innerWidth >= 1000 && W.innerHeight >= 560; d.documentElement.classList.toggle('tp', o); if(!o && nb) nb.off(); return o; }
  var X = {
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1Z"/>', book: '<path d="M12 7C10 5 7 5 4 5.500V18c3-.5 6-.5 8 1.500 2-2 5-2 8-1.500V5.500C17 5 14 5 12 7ZM12 7v12.500"/>',
    pen: '<path d="M4 20l1-4L16 5l3 3L8 19ZM14 7l3 3"/>', rub: '<path d="M8 19h11M4.500 14.500 13 6l5 5-7.500 7.500H8Z"/>', undo: '<path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3"/>',
    big: '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>', save: '<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 20h14"/>'
  };
  function xi(n){ return '<svg class="fx-i" viewBox="0 0 24 24" aria-hidden="true">' + X[n] + '</svg>'; }
  function dot(n){ return '<i class="tp-dot" style="--h:' + K.hue(n) + '"></i>'; }
  function courses(){ return (sp().courses || []).filter(function(c){ return c && c.name && !c.completed; }); }
  function open(c){ return (sp().tasks || []).filter(function(t){ return t && t.title && !t.done && (!c || t.course === c); }).sort(function(a, b){ return (a.due || '9') < (b.due || '9') ? -1 : 1; }); }
  function examOf(n){ return K.exams().filter(function(e){ return e.course === n; })[0]; }
  function at(k){ var x = new Date(); x.setDate(x.getDate() + k); return x; }
  function dayName(k){ return k === 0 ? 'اليوم' : k === 1 ? 'بكرا' : DA[at(k).getDay()]; }
  /* المحاضرة الجاية (لكل المواد أو لمادة) خلال أسبوع */
  function nextLec(n){ var td = new Date().getDay(), m = K.nowMin(), b = null; K.entries().forEach(function(e){ if(n && e.name !== n) return; var k = (e.dayIdx - td + 7) % 7; if(!k && e.end <= m) k = 7; var s = k * 1440 + e.start; if(!b || s < b.s) b = { s: s, k: k, e: e }; }); return b; }
  function dueTxt(t){ return t.due ? when(dd(t.due)) : 'بلا موعد'; }
  function btn(cls, attrs, html){ return '<button type="button" class="tp-btn ' + cls + '" ' + attrs + '>' + html + '</button>'; }
  function row(done, attrs, title, sub, right, cls){ return '<div class="tp-task' + (done ? ' done' : '') + '"><button type="button" class="tp-ck" role="checkbox" aria-checked="' + !!done + '" aria-label="' + esc(title) + '" ' + attrs + '>' + ic('tick') + '</button><span><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + (right ? '<em class="' + (cls || '') + '">' + right + '</em>' : '') + '</div>'; }
  function taskRow(t, noCourse){ var n = t.due ? dd(t.due) : 9; return row(t.done, 'data-fx="tog" data-id="' + esc(t.id) + '"', t.title, noCourse ? '' : t.course, t.done ? '' : dueTxt(t), n < 0 ? 'late' : n === 0 ? 'now' : ''); }

  /* ---------- الشريط ---------- */
  function side(cur){
    var st = W.getSyncStatus ? W.getSyncStatus() : null, main = { today: 1, timetable: 1, next: 1, course: 1, courses: 1, tasks: 1, exams: 1, grades: 1, gpa: 1, timer: 1 };
    function b(v, icon, label, n, also){ var o = cur === v || (also && also.indexOf(cur) > -1) || (v === 'more' && !main[cur]); return '<button type="button" class="tp-nav' + (o ? ' on' : '') + '" data-fx="go" data-v="' + v + '"' + (o ? ' aria-current="page"' : '') + '>' + icon + '<span>' + label + '</span>' + (n ? '<i>' + n + '</i>' : '') + '</button>'; }
    return '<nav class="tp-rail" aria-label="القائمة">' + b('today', xi('home'), 'اليوم') + b('timetable', ic('timetable'), 'الجدول', 0, ['next']) + b(courses().length ? 'course' : 'courses', xi('book'), 'موادي', 0, ['course', 'courses']) + b('tasks', ic('tasks'), 'المهام', open().length) + b('exams', ic('exam'), 'الامتحانات', K.exams().length) + b('grades', ic('grades'), 'العلامات', 0, ['gpa']) + '<s></s>' +
      (st && st.level === 'warn' ? '<button type="button" class="tp-nav warn" data-fx="sync">' + ic('sync') + '<span>المزامنة</span></button>' : '') + b('timer', ic('clock'), 'التركيز') + b('more', ic('more'), 'المزيد') + '</nav>';
  }

  /* ---------- اليوم ---------- */
  function hero(now, v){
    var m = K.nowMin(), list = K.entries().filter(function(e){ return e.dayIdx === now.getDay(); }).sort(function(a, b){ return a.start - b.start; });
    var cur = list.filter(function(e){ return m >= e.start && m < e.end; })[0], nx = list.filter(function(e){ return e.start > m; })[0], ex = K.exams()[0], H;
    function box(k, big, sub, line, acts){ return '<section class="tp-g tp-hero"><div class="tp-k">' + k + '</div><h1>' + esc(big) + (sub ? '<br>' + esc(sub) : '') + '</h1><p>' + line + '</p><div class="tp-acts">' + acts + '</div></section>'; }
    function bookBtn(c){ return c && courses().some(function(x){ return x.name === c; }) ? btn('', 'data-fx="course" data-n="' + esc(c) + '"', xi('pen') + 'افتح الدفتر') : ''; }
    function go(c, k){ return btn('w', 'data-fx="study" data-k="' + esc(k || '') + '"' + (c ? ' data-c="' + esc(c) + '"' : ''), ic('play') + 'ابدأ ' + ((W.timerSettings && W.timerSettings.focus) || 25) + ' دقيقة'); }
    if(ex && dd(ex.date) === 0){ var ap = K.exMin(ex); if(ap === null || ap > m) return box('امتحانك اليوم', ex.name || 'امتحان', String(ex.name || '').indexOf(ex.course) < 0 ? ex.course : '', (ap !== null ? '<bdi dir="ltr">' + hm(ap) + '</bdi>، بعد ' + K.dur(ap - m) : 'الوقت مش محدد') + (ex.room ? '، قاعة ' + esc(ex.room) : ''), bookBtn(ex.course) + btn('', 'data-fx="go" data-v="campus"', ic('pin') + 'وين القاعة')); }
    if(cur || (nx && nx.start - m <= 45)){ var L = cur || nx, a = K.attend(L.name), pl = K.place(L);
      return box(cur ? 'محاضرتك هلأ، باقي ' + K.dur(cur.end - m) : 'محاضرتك بعد ' + K.dur(nx.start - m), L.name, '', '<bdi dir="ltr">' + hm(L.start) + ' – ' + hm(L.end) + '</bdi>' + (pl ? '، ' + esc(pl) : '') + (a && a.done ? '، حضورك مسجّل' : ''), (a && !a.done ? btn('w', 'data-fx="attnow" data-n="' + esc(a.name) + '" data-k="' + esc(a.key) + '"', ic('tick') + 'حضرت') : '') + bookBtn(L.name)); }
    var it = null; if(v) v.courses.some(function(c){ if((c.items || []).some(function(x){ return x.d; }) || !c.items[0]) return false; it = { c: c.name, t: c.items[0].t, k: c.items[0].k }; return true; });
    var gap = nx ? 'عندك ' + K.dur(nx.start - m) + ' قبل ' + esc(nx.name) : '';
    if(it){ H = examOf(it.c); return box('خطوتك الجاية', it.t, it.t.indexOf(it.c) < 0 ? it.c : '', (H ? 'الامتحان ' + when(dd(H.date)) : '') + (H && gap ? '، ' : '') + gap || 'خطوة صغيرة بتكفي', go(it.c, it.k) + bookBtn(it.c) + btn('', 'data-fx="dpt" data-k="' + esc(it.k) + '"', 'خلصت')); }
    var T = open().filter(function(t){ return t.due && dd(t.due) <= 0; })[0];
    if(T) return box('مهمة مستحقة', T.title, T.course, when(dd(T.due)) + (gap ? '، ' + gap : ''), go(T.course) + bookBtn(T.course) + btn('', 'data-fx="tog" data-id="' + esc(T.id) + '"', 'خلصت'));
    return box(v && v.n ? 'خلّصت يومك' : 'يوم هادي', v && v.n ? 'شغل ممتاز، ريّح بالك' : 'ما عليك إشي اليوم', '', ex ? 'أقرب امتحان ' + when(dd(ex.date)) + ': ' + esc(ex.name || ex.course || '') : 'استغلها براحة أو جلسة تركيز', go('') + btn('', 'data-fx="addtask"', ic('plus') + 'مهمة'));
  }
  function plan(now, v){
    var rows = [], done = 0, seen = {}, tm = K.ymd(at(1)), v2 = null;
    open().filter(function(t){ return t.due && dd(t.due) <= 0; }).forEach(function(t){ seen[t.title] = 1; rows.push(taskRow(t)); });
    var dn = (sp().tasks || []).filter(function(t){ return t && t.done && t.completedAt === K.ymd(now); }); dn.forEach(function(t){ seen[t.title] = 1; });
    if(v) v.courses.forEach(function(c){ var ok = (c.items || []).filter(function(x){ return x.d; }), L = ok.length ? ok : (c.items || []).slice(0, 1); L.forEach(function(x){ if(seen[x.t]) return; seen[x.t] = 1; if(x.d) done++; rows.push(row(x.d, 'data-fx="dpt" data-k="' + esc(x.k) + '"', x.t, x.t.indexOf(c.name) < 0 ? c.name : '')); }); });
    dn.forEach(function(t){ done++; rows.push(taskRow(t)); });
    try{ v2 = W.DayPlan.viewFor(tm, now); }catch(e){}
    var T2 = open().filter(function(t){ return t.due === tm; }).map(function(t){ return [t.title, t.course]; }), L2 = K.entries().filter(function(e){ return e.dayIdx === at(1).getDay(); }).sort(function(a, b){ return a.start - b.start; });
    if(v2) v2.courses.forEach(function(c){ var x = (c.items || [])[0]; if(x && !seen[x.t] && T2.length < 2 && !T2.some(function(y){ return y[0] === x.t; })) T2.push([x.t, c.name]); });
    return '<section class="tp-g tp-plan"><header><h2>خطتي اليوم</h2>' + (rows.length ? '<span>' + done + ' من ' + rows.length + '</span>' : '') + '<button type="button" class="tp-lnk" data-fx="dpopen">الكل</button></header><div class="tp-bar"><i style="width:' + (rows.length ? Math.round(done / rows.length * 100) : 0) + '%"></i></div><div class="tp-scroll">' +
      (rows.join('') || '<p class="tp-no">ما عليك إشي اليوم. ضيف مهمة إذا ببالك إشي.</p>') +
      (T2.length || L2.length ? '<h3>بكرا' + (L2.length ? '<small>أول محاضرة <bdi dir="ltr">' + hm(L2[0].start) + '</bdi></small>' : '') + '</h3>' + T2.slice(0, 3).map(function(x){ return '<p class="tp-tm"><b>' + esc(x[0]) + '</b>' + (x[1] && x[0].indexOf(x[1]) < 0 ? '<small>' + esc(x[1]) + '</small>' : '') + '</p>'; }).join('') : '') +
      '</div><button type="button" class="tp-lnk add" data-fx="addtask">' + ic('plus') + 'مهمة جديدة</button></section>';
  }
  /* الحلقة: جاهزيتك من مهام المادة؛ إذا ما في مهام بتعرض كم يوم ضايل */
  function ready(e, cls){ var p = K.readyPct(e), n = Math.max(0, dd(e.date)); return '<div class="tp-ring ' + (cls || '') + '" style="--v:' + (p === null ? Math.max(4, 100 - n * 5) : Math.round(p * 100)) + '"><b>' + (p === null ? n : '<bdi dir="ltr">' + Math.round(p * 100) + '%</bdi>') + '</b></div>'; }
  function today(){
    var now = new Date(), v = null; try{ W.DayPlan.cardHtml(now); v = W.DayPlan.viewFor(K.ymd(now), now); }catch(e){}
    var ex = K.exams()[0], nl = nextLec(), ask = K.lecAsk(), cs = courses();
    return '<div class="tp-today' + (ask ? ' ask' : '') + '">' + (ask ? '<div class="tp-ask">' + ask + '</div>' : '') + hero(now, v) + plan(now, v) + '<div class="tp-two">' +
      (ex ? '<button type="button" class="tp-g tp-card" data-fx="' + (ex.course ? 'course" data-n="' + esc(ex.course) : 'go" data-v="exams') + '">' + ready(ex) + '<span><b>' + (K.readyPct(ex) === null ? 'أيام للامتحان' : 'جاهزيتك') + '</b><small>' + esc(ex.course || ex.name || '') + '</small><small>الامتحان ' + when(dd(ex.date)) + '</small></span></button>' : '<button type="button" class="tp-g tp-card" data-fx="call" data-v="addExam"><span><b>ما في امتحانات جاية</b><small>ضيف امتحان لما ينزل موعده</small></span></button>') +
      (nl ? '<button type="button" class="tp-g tp-card col" data-fx="course" data-n="' + esc(nl.e.name) + '"><span><em>' + dayName(nl.k) + ' <bdi dir="ltr">' + hm(nl.e.start) + '</bdi></em><b>' + esc(nl.e.name) + '</b><small>' + esc(K.place(nl.e) || 'القاعة مش محددة') + '</small></span></button>' : '<button type="button" class="tp-g tp-card" data-fx="go" data-v="timetable"><span><b>الجدول فاضي</b><small>ضيف محاضراتك من هون</small></span></button>') + '</div>' +
      '<div class="tp-g tp-strip">' + (cs.length ? cs.slice(0, 6).map(function(c){ return '<button type="button" data-fx="course" data-n="' + esc(c.name) + '"><span>' + dot(c.name) + '<b>' + esc(c.name) + '</b></span><small>' + state(c.name) + '</small></button>'; }).join('') : '<button type="button" data-fx="call" data-v="addMyCourse"><span><b>ضيف أول مادة</b></span></button>') + '</div></div>';
  }
  function state(n){ var e = examOf(n), k = open(n).length, l = nextLec(n); return e && dd(e.date) <= 14 ? 'الامتحان ' + when(dd(e.date)) : k ? (k === 1 ? 'مهمة وحدة' : W.nw(k, 'task')) : l ? dayName(l.k) + ' <bdi dir="ltr">' + hm(l.e.start) + '</bdi>' : 'بدون مهام'; }

  /* ---------- المادة ---------- */
  var big = false;
  function current(){ var cs = courses(), id = ls('ss_tp_course'); return cs.filter(function(c){ return String(c.id) === id; })[0] || cs[0] || null; }
  function openCourse(name){ var c = (sp().courses || []).filter(function(x){ return x && x.name === name; })[0]; if(!c || c.completed) return false; ls('ss_tp_course', String(c.id)); if(U.view() === 'course') U.render(true); else U.go('course'); return true; }
  function course(){
    var c = current(); if(!c) return '';
    var e = examOf(c.name), T = open(c.name), id = esc(c.id), l = nextLec(c.name);
    return '<div class="tp-course' + (big ? ' big' : '') + '"><section class="tp-g tp-list"><h2>موادي</h2><div class="tp-scroll">' + courses().map(function(x){ return '<button type="button" class="' + (x === c ? 'on' : '') + '" data-fx="course" data-n="' + esc(x.name) + '">' + dot(x.name) + '<span><b>' + esc(x.name) + '</b><small>' + state(x.name) + '</small></span></button>'; }).join('') + '</div><button type="button" class="tp-lnk" data-fx="go" data-v="courses">كل المواد</button></section>' +
      '<div class="tp-mid"><section class="tp-g tp-top"><h2>' + esc(c.name) + '</h2><div>' + (e ? ready(e, 'sm') + '<span><b>' + esc(e.name || 'الامتحان') + '</b><small>' + when(dd(e.date)) + '</small></span>' : '<span><b>' + (l ? dayName(l.k) + ' <bdi dir="ltr">' + hm(l.e.start) + '</bdi>' : 'ما في امتحان جاي') + '</b><small>' + (l ? esc(K.place(l.e) || 'المحاضرة الجاية') : 'ولا محاضرة بالجدول') + '</small></span>') + '<button type="button" class="tp-lnk" data-tp="sheet" data-id="' + id + '">التفاصيل</button></div></section>' +
      '<section class="tp-g tp-work"><div class="tp-scroll"><h2>المهام</h2>' + (T.length ? T.map(function(t){ return taskRow(t, true); }).join('') : '<p class="tp-no">ما في مهام لهالمادة.</p>') +
      '<h2>الملفات</h2><div class="course-files-list" data-files-list="' + id + '"><p class="tp-no">بحمّل الملفات…</p></div><button type="button" class="tp-lnk add" data-upload-course="' + id + '">رفع ملف</button><input type="file" multiple hidden data-file-input="' + id + '"><div class="upload-progress-bar" data-upload-progress="' + id + '"><div class="inner"></div></div></div></section>' +
      btn('w wide', 'data-fx="study" data-c="' + esc(c.name) + '"', ic('play') + 'ابدأ ' + ((W.timerSettings && W.timerSettings.focus) || 25) + ' دقيقة عالمادة') + '</div><section class="tp-paper" id="tpPaper"></section></div>';
  }

  /* ---------- الدفتر ---------- */
  var INK = ['#26211c', '#8d1f33', '#1f4e8c'], DB = null;
  function db(){ return DB || (DB = new Promise(function(ok, no){ var r = W.indexedDB.open('ss_book', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('b'); }; r.onsuccess = function(){ ok(r.result); }; r.onerror = function(){ DB = null; no(r.error); }; })); }
  function dbDo(mode, fn){ return db().then(function(x){ return new Promise(function(ok, no){ var t = x.transaction('b', mode), q = fn(t.objectStore('b')); t.oncomplete = function(){ ok(q.result); }; t.onerror = t.onabort = function(){ no(t.error); }; }); }); }
  /* ورقة وحدة طويلة لكل مادة. s = الخطوط {c لون, p:[x,y,ضغط,…]} */
  function Notebook(){
    var el = d.createElement('div'), S = [], H = [], id = null, tool = 'pen', col = 0, top = 0, w = 0, h = 0, dpr = 1, cur = null, act = {}, pan = null, dirty = false, tmr = 0, name = '', loaded = false, G = .085;
    el.className = 'tp-nb';
    el.innerHTML = '<header><b></b><span role="toolbar" aria-label="أدوات الدفتر">' + INK.map(function(c, i){ return '<button type="button" data-nb="c' + i + '" aria-label="' + ['أسود', 'أحمر', 'أزرق'][i] + '"><i style="background:' + c + '"></i></button>'; }).join('') + '<button type="button" data-nb="rub" aria-label="ممحاة">' + xi('rub') + '</button><button type="button" data-nb="undo" aria-label="تراجع">' + xi('undo') + '</button><button type="button" data-nb="save" aria-label="احفظ صورة بملفات المادة">' + xi('save') + '</button><button type="button" data-nb="big" aria-label="كبّر الدفتر">' + xi('big') + '</button></span></header><div class="tp-sheet"><canvas></canvas><p>اكتب بإصبعك أو بالقلم، وحرّك الورقة بإصبعين. بينحفظ لحاله على هالجهاز.</p></div>';
    var cv = el.querySelector('canvas'), x = cv.getContext('2d'), tip = el.querySelector('p'), sheet = el.querySelector('.tp-sheet');
    function low(){ var m = 0; S.forEach(function(s){ for(var i = 1; i < s.p.length; i += 3) if(s.p[i] > m) m = s.p[i]; }); return m; }
    function maxTop(){ return Math.max(0, low() + .5 - h / w); }
    function lw(p){ return Math.max(1, w * (.0028 + .0042 * p)); }
    function seg(g, s, i, W0, off){ var p = s.p; g.lineWidth = Math.max(1, W0 * (.0028 + .0042 * p[i + 2])); g.beginPath(); if(i < 3){ g.moveTo(p[0] * W0, (p[1] - off) * W0); g.lineTo(p[0] * W0 + .1, (p[1] - off) * W0); } else { var ax = i >= 6 ? (p[i - 6] + p[i - 3]) / 2 : p[i - 3], ay = i >= 6 ? (p[i - 5] + p[i - 2]) / 2 : p[i - 2]; g.moveTo(ax * W0, (ay - off) * W0); g.quadraticCurveTo(p[i - 3] * W0, (p[i - 2] - off) * W0, (p[i - 3] + p[i]) / 2 * W0, ((p[i - 2] + p[i + 1]) / 2 - off) * W0); } g.stroke(); }
    function ink(g, s, W0, off){ g.strokeStyle = INK[s.c] || INK[0]; g.lineCap = g.lineJoin = 'round'; for(var i = 0; i < s.p.length; i += 3) seg(g, s, i, W0, off); }
    function lines(g, W0, H0, off){ g.strokeStyle = '#d9d0bd'; g.lineWidth = 1; for(var y = Math.ceil(off / G) * G; (y - off) * W0 < H0; y += G){ if(y <= 0) continue; g.beginPath(); g.moveTo(0, (y - off) * W0); g.lineTo(W0, (y - off) * W0); g.stroke(); } }
    function draw(){ if(!w) return; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#f6f1e6'; x.fillRect(0, 0, w, h); lines(x, w, h, top); var b = top + h / w; S.forEach(function(s){ if(s.a === undefined) box(s); if(s.b >= top - .02 && s.a <= b + .02) ink(x, s, w, top); }); tip.hidden = !loaded || !!S.length; }
    function box(s){ s.a = 1e9; s.b = -1; for(var i = 1; i < s.p.length; i += 3){ s.a = Math.min(s.a, s.p[i]); s.b = Math.max(s.b, s.p[i]); } }
    function size(){ var r = sheet.getBoundingClientRect(); if(!r.width || !r.height || r.width === w && r.height === h) return; w = r.width; h = r.height; dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); top = Math.min(top, maxTop()); draw(); }
    function pack(){ return { v: 1, s: S.map(function(s){ return { c: s.c, p: s.p }; }) }; }
    function save(){ clearTimeout(tmr); if(!dirty || !id) return Promise.resolve(); dirty = false; var k = id, v = pack(); return dbDo('readwrite', function(o){ return o.put(v, k); }).catch(function(){ if(k === id) dirty = true; if(W.toast) W.toast('الدفتر ما انحفظ، مساحة الجهاز ممكن مليانة', 'warn', 4000); }); }
    function later(){ dirty = true; clearTimeout(tmr); tmr = setTimeout(save, 500); }
    function rub(px, py){ var r = .022, gone = []; S = S.filter(function(s, n){ if(s.a === undefined) box(s); if(py < s.a - r || py > s.b + r) return true; for(var i = 0; i < s.p.length; i += 3){ var X1 = s.p[i] - px, Y1 = s.p[i + 1] - py, hit = X1 * X1 + Y1 * Y1 < r * r; if(!hit && i){ var ax = s.p[i - 3], ay = s.p[i - 2], bx = s.p[i] - ax, by = s.p[i + 1] - ay, q = bx * bx + by * by, t = q ? Math.max(0, Math.min(1, ((px - ax) * bx + (py - ay) * by) / q)) : 0, ux = ax + t * bx - px, uy = ay + t * by - py; hit = ux * ux + uy * uy < r * r; } if(hit){ gone.push([n, s]); return false; } } return true; }); if(gone.length){ cur.gone.push(gone); draw(); } }
    function pt(e){ var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * (w / r.width) / w, (e.clientY - r.top) * (h / r.height) / w + top, e.pointerType === 'pen' ? e.pressure || .3 : .4]; }
    function feed(e){ var L = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if(!L || !L.length) L = [e]; L.forEach(function(q){ var a = pt(q); if(cur.rub){ rub(a[0], a[1]); return; } var p = cur.s.p, n = p.length; if(n && Math.abs(a[0] - p[n - 3]) + Math.abs(a[1] - p[n - 2]) < .0012) return; p.push(+a[0].toFixed(4), +a[1].toFixed(4), +a[2].toFixed(2)); x.strokeStyle = INK[cur.s.c]; x.lineCap = x.lineJoin = 'round'; seg(x, cur.s, n, w, top); }); }
    function drop(){ if(cur && !cur.rub){ cur = null; draw(); } }
    cv.addEventListener('pointerdown', function(e){ if(!loaded || e.pointerType === 'mouse' && e.button) return; e.preventDefault();
      if(e.pointerType === 'touch'){ act[e.pointerId] = e.clientY; if(cur && cur.pen) return; if(Object.keys(act).length > 1){ drop(); pan = { id: e.pointerId, y: e.clientY, t: top }; try{ cv.setPointerCapture(e.pointerId); }catch(x1){} return; } }
      else { pan = null; drop(); }   /* القلم بيسبق لمسة الإيد */
      if(cur) return; cur = { id: e.pointerId, pen: e.pointerType === 'pen', rub: tool === 'rub' || !!(e.buttons & 32), gone: [], s: { c: col, p: [] } }; tip.hidden = true; try{ cv.setPointerCapture(e.pointerId); }catch(x2){} feed(e); });
    cv.addEventListener('pointermove', function(e){ if(cur && e.pointerId === cur.id) feed(e); else if(pan && e.pointerId === pan.id){ var t = Math.max(0, Math.min(maxTop(), pan.t - (e.clientY - pan.y) / w)); if(t !== top){ top = t; draw(); } } });
    function up(e){ delete act[e.pointerId]; if(pan && pan.id === e.pointerId) pan = null; if(!cur || cur.id !== e.pointerId) return; var c = cur; cur = null;
      if(c.rub){ if(c.gone.length){ H.push({ g: c.gone }); later(); } draw(); return; }
      if(c.s.p.length){ box(c.s); S.push(c.s); H.push({ s: c.s }); if(H.length > 60) H.shift(); later(); if(c.s.p.length < 6) draw(); } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function(e){ if(cur && cur.id === e.pointerId && !cur.pen) drop(); up(e); });
    cv.addEventListener('wheel', function(e){ e.preventDefault(); top = Math.max(0, Math.min(maxTop(), top + e.deltaY / w)); draw(); }, { passive: false });
    function undo(){ var o = H.pop(); if(!o) return; if(o.s) S = S.filter(function(s){ return s !== o.s; }); else o.g.reverse().forEach(function(g){ g.forEach(function(q){ S.splice(q[0], 0, q[1]); }); }); later(); draw(); }
    function marks(){ [].forEach.call(el.querySelectorAll('[data-nb]'), function(b){ var k = b.getAttribute('data-nb'), o = k === 'rub' ? tool === 'rub' : k === 'big' ? big : /^c\d/.test(k) ? tool === 'pen' && k === 'c' + col : false; b.setAttribute('aria-pressed', o); }); }
    /* صورة الورقة كلها بملفات المادة: هيك بتلاقيها عالتلفون واللابتوب كمان */
    function keep(){ if(!S.length){ if(W.toast) W.toast('الدفتر لسا فاضي', 'info', 2000); return; } var W0 = 1200, off = 0, all = low() + .06, c = d.createElement('canvas'), k = id, nm = 'دفتر ' + name.replace(/[\\\/]/g, ' '); c.width = W0; c.height = Math.min(16000, Math.round(all * W0)); off = Math.max(0, all - c.height / W0); var g = c.getContext('2d'); g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, W0, c.height); lines(g, W0, c.height, off); S.forEach(function(s){ ink(g, s, W0, off); });
      c.toBlob(function(b){ if(b && W.handleCourseFiles) W.handleCourseFiles(k, [new W.File([b], nm + ' ' + K.ymd(new Date()) + '.png', { type: 'image/png' })]); }, 'image/png'); }
    el.addEventListener('click', function(e){ var b = e.target.closest('[data-nb]'); if(!b) return; var k = b.getAttribute('data-nb'); if(k === 'rub') tool = tool === 'rub' ? 'pen' : 'rub'; else if(k === 'undo') undo(); else if(k === 'save') keep(); else if(k === 'big'){ big = !big; U.render(false); } else { tool = 'pen'; col = +k.slice(1); } marks(); });
    d.addEventListener('visibilitychange', function(){ if(d.hidden) save(); }); W.addEventListener('pagehide', save);
    return {
      put: function(slot, c){ if(slot.firstChild !== el){ slot.textContent = ''; slot.appendChild(el); } var k = String(c.id); el.querySelector('b').textContent = 'الدفتر'; name = c.name; marks();
        if(k !== id){ var was = save(); id = k; S = []; H = []; top = 0; loaded = false; draw(); was.then(function(){ return dbDo('readonly', function(o){ return o.get(k); }); }).then(function(v){ if(id !== k) return; S = v && Array.isArray(v.s) ? v.s.filter(function(s){ return s && Array.isArray(s.p); }) : []; loaded = true; draw(); }).catch(function(){ if(id === k){ id = null; tip.hidden = false; tip.textContent = 'الدفتر ما فتح. سكّر الصفحة وافتحها مرة ثانية.'; } }); }
        W.requestAnimationFrame(size); },
      size: size, busy: function(){ return !!cur; }, off: save
    };
  }
  var nb = null, late = 0;
  function mount(main, cur){
    if(cur !== 'course'){ if(nb) nb.off(); return; }
    var slot = d.getElementById('tpPaper'), c = current(); if(!slot || !c) return;
    if(!nb) nb = Notebook(); nb.put(slot, c);
    if(W.loadCourseFilesForCard) W.loadCourseFilesForCard(c.id); if(W.bindCourseUpload) W.bindCourseUpload(main, c.id, main.querySelector('.tp-work'));
  }
  d.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-tp=sheet]'); if(b && W.Hub && W.Hub.openCourse) W.Hub.openCourse(b.getAttribute('data-id')); });
  W.addEventListener('resize', function(){ clearTimeout(late); late = setTimeout(function(){ if(d.documentElement.classList.contains('tp') !== on()) U.render(false); if(nb) nb.size(); }, 120); });
  K.views.course = ['موادي', K.courses];   /* برّا التابلت (نص الشاشة): «موادي» العادية */
  W.TabletPages = { on: on, busy: function(){ return !!(nb && nb.busy()); }, side: side, view: function(v){ return v === 'today' ? today() : v === 'course' ? course() : ''; }, mount: mount, open: openCourse };
  if(U.view() === 'today' && (location.hash === '#course' || ls('ss_fx_view') === 'course') && on()) U.go('course', true); else U.render(false);   /* آخر صفحة كانت المادة */
})(window);
