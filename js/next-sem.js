/* ============================================================
   next-sem.js — «الفصل الجاي» (189)
   بتجهّز مواد وجدول الفصل الجاي وإنت لسا بفصلك الحالي، وبس تخلّص بتنقل بكبسة.
   البيانات بحقل إضافي منفصل: space.nextSem = { name, start, courses:[{id,name,code,hours}], timetable:{'Sun-08:00':{name,room,instructor,end}}, at }
   → ما بيقرأه ولا كود ثاني (حضور/إشعارات/«اليوم»/العلامات)، فالفصل الحالي ما بيتأثر أبداً قبل النقل.
   النقل نفسه بـcourse-sync.js (closeSemester → doCloseSemester) لأنه نفس عملية إغلاق الفصل + تنزيل الجديد.
   ============================================================ */
(function(){
  'use strict';
  var W = window, d = document;
  var EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DA = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function sp(){ return W.space || {}; }
  function esc(s){ return W.esc ? W.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function toast(m, t, ms){ if(W.toast) W.toast(m, t || 'info', ms || 2400); }
  function clone(x){ return JSON.parse(JSON.stringify(x)); }
  function pm(t){ var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : null; }
  function normCode(c){ return String(c || '').replace(/^0+/, ''); }
  function draw(){ if(W.FocusUI && W.FocusUI.soon) W.FocusUI.soon(); }

  function get(){ var n = sp().nextSem; return n && typeof n === 'object' ? n : null; }
  function has(){ var n = get(); return !!(n && Array.isArray(n.courses) && n.courses.length); }
  function put(n){ n.at = Date.now(); sp().nextSem = n; if(W.saveSpace) W.saveSpace(); draw(); }

  /* اسم افتراضي حسب التقويم الجامعي: 9–1 = الأول، 2–6 = الثاني، 7–8 = الصيفي — ونرجّع اللي بعده */
  function guessName(now){
    now = now || new Date(); var m = now.getMonth() + 1, y = now.getFullYear(), ay = m >= 9 ? y : y - 1;
    if(m >= 9 || m === 1) return 'الفصل الثاني ' + ay + '/' + (ay + 1);
    return 'الفصل الأول ' + (ay + 1) + '/' + (ay + 2);
  }
  /* اسم الفصل اللي قبله: الثاني 26/27 ← الأول 26/27، الأول 27/28 ← الثاني 26/27 */
  function prevName(n){ var m = /^الفصل (الأول|الثاني) (\d{4})\/(\d{4})$/.exec(String(n || '')); return !m ? '' : m[1] === 'الثاني' ? 'الفصل الأول ' + m[2] + '/' + m[3] : 'الفصل الثاني ' + (m[2] - 1) + '/' + m[2]; }
  function blank(){ return { name: guessName(), start: '', courses: [], timetable: {} }; }
  function work(){ var n = get(); if(!n) return blank(); n = clone(n); if(!Array.isArray(n.courses)) n.courses = []; if(!n.timetable || typeof n.timetable !== 'object') n.timetable = {}; return n; }

  /* مادة من قاعدة الخطة: بالرقم أولاً ثم بالاسم الكامل */
  function dbOf(name, code){
    var r = code && W.findCourseByCode ? W.findCourseByCode(code) : null; if(r && r.name) return { name: r.name, info: r.info || (W.COURSES_DB || {})[r.name] || {} };
    var i = (W.COURSES_DB || {})[name]; return i ? { name: name, info: i } : null;
  }
  function addTo(n, name, code, hours){
    var m = dbOf(name, code), nm = m ? m.name : String(name || '').trim(); if(!nm) return null;
    var cd = String(code || (m && (m.info.now || m.info.code)) || ''), ex = n.courses.filter(function(c){ return c.name === nm || (normCode(cd) && normCode(c.code) === normCode(cd)); })[0];
    if(ex) return ex;
    var c = { id: W.uid ? W.uid() : 'n' + Date.now().toString(36) + n.courses.length, name: nm, code: cd, hours: parseInt(hours, 10) || (m && +m.info.h) || 3 };
    n.courses.push(c); return c;
  }

  function entries(n){
    n = n || get(); var tt = (n && n.timetable) || {}, out = [];
    Object.keys(tt).forEach(function(k){ var i = k.indexOf('-'), day = EN.indexOf(k.slice(0, i)), s = pm(k.slice(i + 1)), c = tt[k]; if(day < 0 || s === null || !c || !c.name) return;
      var e = pm(c.end); out.push({ key: k, dayIdx: day, start: s, end: e !== null && e > s ? e : s + 60, name: c.name, room: c.room || '' }); });
    return out.sort(function(a, b){ return a.dayIdx - b.dayIdx || a.start - b.start; });
  }

  /* ---------- صفوف نافذة الجدول ↔ بيانات الفصل الجاي ---------- */
  function toRows(){
    var n = work(), g = {}, order = [];
    entries(n).forEach(function(e){ var c = n.timetable[e.key], t0 = e.key.slice(4), k = [e.name, t0, c.end, c.room].join('|'); if(!g[k]){ g[k] = { name: e.name, days: [], timeFrom: t0, timeTo: c.end || '', room: c.room || '' }; order.push(k); } g[k].days.push(EN[e.dayIdx]); });
    var rows = order.map(function(k){ return g[k]; }), used = {}; rows.forEach(function(r){ used[r.name] = 1; });
    n.courses.forEach(function(c){ if(!used[c.name]) rows.push({ name: c.name, days: [], timeFrom: '', timeTo: '', room: '' }); });
    return rows.map(function(r){ var c = n.courses.filter(function(x){ return x.name === r.name; })[0]; r.code = c ? c.code : ''; r.matched = dbOf(r.name, r.code); return r; });
  }
  /* الحفظ = استبدال كامل (اللي انحذف من النافذة بينحذف). مادة بلا موعد بتنحفظ كمادة بس. */
  function sig(n, name){ return entries(n).filter(function(e){ return e.name === name; }).map(function(e){ return e.dayIdx + '-' + e.start + '-' + e.end; }).sort().join(); }
  function setRows(rows){
    var old = work(), n = { name: old.name, start: old.start, courses: [], timetable: {} }, clash = [];
    (rows || []).forEach(function(r){
      var nm = String((r.matched && r.matched.name) || r.name || '').trim(); if(!nm && !r.code) return;
      var prev = old.courses.filter(function(c){ return c.name === nm; })[0], c = addTo(n, nm, r.code, prev && prev.hours); if(!c) return; if(prev) c.id = prev.id;
      if(!r.timeFrom || !r.timeTo) return;
      (r.days || []).forEach(function(day){ var k = day + '-' + r.timeFrom; if(n.timetable[k] && n.timetable[k].name !== c.name){ clash.push(c.name + ' مع ' + n.timetable[k].name); return; }
        var was = old.timetable[k]; n.timetable[k] = { name: c.name, room: r.room || '', instructor: was && was.name === c.name && was.end === r.timeTo ? was.instructor || '' : '', end: r.timeTo }; });
    });
    /* (193) الشعبة بتضل بس لو مواعيدها ما تغيّرت بإيدك */
    n.courses.forEach(function(c){ var p = old.courses.filter(function(x){ return x.name === c.name; })[0]; if(p && p.sec && sig(n, c.name) && sig(n, c.name) === sig(old, c.name)) c.sec = p.sec; });
    put(n);
    if(clash.length) toast('نفس الموعد لمادتين: ' + clash[0] + ' — انحفظت الأولى بس', 'warn', 6000);
    else toast('جاهز: ' + W.nw(n.courses.length, 'course') + ' · ' + W.nw(Object.keys(n.timetable).length, 'lec') + ' للفصل الجاي', 'success', 3200);
    return n;
  }
  /* (193) اعتماد شُعب من جدول الجامعة (sections.js): مواعيد المادة بتنستبدل بمواعيد الشعبة، مع المدرّس والقاعة ورقم التسجيل */
  function pick(list){
    var n = work(), before = get() ? clone(get()) : null, k = 0;
    list = (list || []).map(function(x){ return { c: n.courses.filter(function(c){ return c.name === x.name; })[0], o: x.o }; }).filter(function(x){ return x.c && x.o; }); if(!list.length) return 0;
    list.forEach(function(x){ Object.keys(n.timetable).forEach(function(t){ if(n.timetable[t].name === x.c.name) delete n.timetable[t]; }); });
    list.forEach(function(x){ var c = x.c, o = x.o, i = (W.COURSES_DB || {})[c.name] || {}; c.sec = o.id; if(normCode(c.code) !== o.code) c.code = normCode(i.code) === o.code ? i.code : o.code;
      o.t.forEach(function(t){ var key = EN[t.d] + '-' + t2(t.s); if(n.timetable[key]) return; n.timetable[key] = { name: c.name, room: t.room || '', instructor: (t.lab && o.labProf) || o.prof || '', end: t2(t.e) }; }); k++; });
    put(n); if(W.toastUndo) W.toastUndo(k === 1 ? 'انحطت «' + list[0].c.name + '» ' + secName(list[0].c) : 'انرتّب جدول ' + W.nw(k, 'course'), function(){ if(before) put(before); }, 8000);
    return k;
  }
  function t2(m){ return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
  function secName(c){ var m = /:(\d+)(?:\/(\d+))?$/.exec(String((c && c.sec) || '')); return m ? 'شعبة ' + m[1] + (m[2] ? ' (عملي ' + m[2] + ')' : '') : ''; }
  function sections(fn){ if(W.withModule) W.withModule('Sections', 'sections.js', fn); }
  /* أرقام المواد والشُعب جاهزة ليوم التسجيل */
  function regText(){ var n = work(); return 'تسجيل ' + n.name + '\n' + n.courses.map(function(c){ return c.name + ' — ' + (c.code || 'بدون رقم') + (c.sec ? ' — ' + secName(c) : ' — ما اخترت شعبة'); }).join('\n'); }
  var asked = 0;   /* أول فتح للصفحة: بنحمّل جدول الجامعة بهدوء عشان ملاحظات «تغيّر موعد شعبتك» */
  function preload(){ if(asked || (W.navigator && W.navigator.onLine === false)) return; asked = 1; sections(function(S){ S.load().then(function(){ if(active()) draw(); }).catch(function(){}); }); }
  function edit(extra){
    if(!W.openSmartTimetable) return;
    var rows = toRows().concat(extra || []); while(rows.length < 4) rows.push({ code: '', name: '', matched: null, days: [], timeFrom: '', timeTo: '', room: '' });
    W.openSmartTimetable(rows, { title: '🗓️ جدول الفصل الجاي', onSave: setRows });
  }
  function importRows(rows, meta){ edit(rows); if(meta && W.OcrImport && W.OcrImport.summary) W.OcrImport.summary(meta); }
  function fromImage(){ if(W.OcrImport) W.OcrImport.pick(importRows); }
  function active(){ return !!(W.FocusUI && W.FocusUI.view && W.FocusUI.view() === 'next'); }

  function addNames(list){ var n = work(), k = 0; (list || []).forEach(function(x){ var l0 = n.courses.length; addTo(n, x.n || x, '', x.h); if(n.courses.length > l0) k++; }); if(k) put(n); toast(k ? 'انضافت ' + W.nw(k, 'course') + ' للفصل الجاي — ضايل مواعيدها' : 'كلهم موجودين أصلاً', k ? 'success' : 'info', 2800); return k; }
  function askCourse(){
    W.showModal('مادة للفصل الجاي', [{ key: 'q', label: 'اسم المادة أو رقمها' }, { key: 'h', label: 'الساعات', type: 'number' }], { q: '', h: '' }, function(v){
      var q = String(v.q || '').trim(); if(!q){ toast('اكتب اسم المادة', 'warn'); return { field: 'q' }; }
      var code = /^\d{6,}$/.test(q) ? q : '', hit = dbOf(q, code); if(!hit && !code && W.searchCourses){ var f = W.searchCourses(q); if(f.length === 1) hit = f[0]; }
      if(code && !hit){ toast('ما لقيت مادة بهالرقم — اكتب اسمها', 'warn', 2800); return { field: 'q' }; }
      var n = work(), l0 = n.courses.length; addTo(n, hit ? hit.name : q, code, v.h); if(n.courses.length === l0){ toast('المادة موجودة أصلاً', 'info'); return true; }
      put(n); toast('انضافت «' + n.courses[l0].name + '»', 'success', 2000); return true;
    }, null, { saveLabel: 'إضافة' });
  }
  function removeCourse(name){
    var before = get() ? clone(get()) : null; if(!before) return; var n = work();
    n.courses = n.courses.filter(function(c){ return c.name !== name; }); Object.keys(n.timetable).forEach(function(k){ if(n.timetable[k].name === name) delete n.timetable[k]; });
    if(n.courses.length) put(n); else { delete sp().nextSem; if(W.saveSpace) W.saveSpace(); draw(); }
    if(W.toastUndo) W.toastUndo('انشالت «' + name + '» من الفصل الجاي', function(){ put(before); }, 5000);
  }
  function settings(){
    var n = work();
    W.showModal('الفصل الجاي', [{ key: 'name', label: 'اسم الفصل' }, { key: 'start', label: 'أول يوم دوام (اختياري)', type: 'date' }], { name: n.name, start: n.start || '' }, function(v){
      n.name = String(v.name || '').trim() || guessName(); n.start = /^\d{4}-\d{2}-\d{2}$/.test(v.start || '') ? v.start : ''; put(n); return true; });
  }
  function clear(){
    var before = get(); if(!before) return; before = clone(before);
    W.customConfirm('مسح كل اللي جهّزته للفصل الجاي (' + W.nw(before.courses.length, 'course') + ')؟ فصلك الحالي ما بيتأثر.', function(){ delete sp().nextSem; if(W.saveSpace) W.saveSpace(); draw(); if(W.toastUndo) W.toastUndo('انمسح الفصل الجاي', function(){ put(before); }, 8000); });
  }

  /* ---------- فحوصات: متطلبات، ساعات، تعارض، شكل الأسبوع ---------- */
  function overlaps(list){ var out = []; for(var i = 0; i < list.length; i++) for(var j = i + 1; j < list.length; j++){ var a = list[i], b = list[j]; if(a.dayIdx === b.dayIdx && a.start < b.end && b.start < a.end) out.push([a, b]); } return out; }
  function checks(n){
    n = n || work(); var out = [], done = W.getCompletedCourses ? W.getCompletedCourses() || {} : {}, cur = {}, mine = {}, hrs = 0;
    (sp().courses || []).forEach(function(c){ if(c && c.name && !c.completed) cur[c.name] = 1; }); n.courses.forEach(function(c){ mine[c.name] = 1; hrs += +c.hours || 0; });
    var st = {};
    n.courses.forEach(function(c){
      var pre = ((W.COURSES_DB || {})[c.name] || {}).pre || [], wait = pre.filter(function(p){ return !done[p] && cur[p]; }), miss = pre.filter(function(p){ return !done[p] && !cur[p]; });
      if(miss.length) st[c.name] = { lv: 'bad', t: 'ناقصها ' + miss.join('، ') };
      else if(wait.length) st[c.name] = { lv: 'wait', t: 'لازم تنجح بـ' + wait.join('، ') };
      else if(cur[c.name]) st[c.name] = { lv: 'wait', t: 'مسجّلها هالفصل كمان' };
      else if(done[c.name]) st[c.name] = { lv: 'wait', t: 'خلّصتها قبل (إعادة)' };
      else st[c.name] = { lv: 'ok', t: '' };
    });
    var SX = W.Sections; if(SX && SX.note) n.courses.forEach(function(c){ var x = SX.note(n, c), s = st[c.name]; if(x) st[c.name] = { lv: x.lv === 'bad' || s.lv === 'bad' ? 'bad' : 'wait', t: (s.t ? s.t + ' · ' : '') + x.t }; });
    var ent = entries(n), ov = overlaps(ent);
    if(ov.length) out.push({ lv: 'bad', t: 'تعارض: ' + ov[0][0].name + ' مع ' + ov[0][1].name + ' (' + DA[ov[0][0].dayIdx] + ')' + (ov.length > 1 ? ' و' + (ov.length - 1) + ' غيره' : '') });
    if(hrs > 18) out.push({ lv: 'bad', t: hrs + ' ساعة — فوق الحد العادي (18)' }); else if(hrs && hrs < 12) out.push({ lv: 'wait', t: hrs + ' ساعة — تحت الحد الأدنى المعتاد (12)' });
    var noTime = n.courses.filter(function(c){ return !ent.some(function(e){ return e.name === c.name; }); }).length;
    if(noTime) out.push({ lv: 'wait', t: (noTime === 1 ? 'مادة وحدة' : noTime === 2 ? 'مادتين' : noTime + ' مواد') + ' بدون مواعيد لسا' });
    var days = {}, first = null, gap = 0; ent.forEach(function(e){ if(!/عن بعد/.test(e.room)) (days[e.dayIdx] = days[e.dayIdx] || []).push(e); if(!first || e.start < first.start) first = e; });
    Object.keys(days).forEach(function(k){ days[k].forEach(function(e, i){ if(i) gap = Math.max(gap, e.start - days[k][i - 1].end); }); });
    return { list: out, course: st, hours: hrs, classes: ent.length, days: Object.keys(days).length, first: first, gap: gap, entries: ent };
  }

  /* ---------- الصفحة ---------- */
  function view(K){
    var ic = K.ic, hm = K.hm, dur = K.dur, hue = K.hue;
    function btn(a, label, icn, cls){ return '<button type="button" class="fx-btn ' + (cls || '') + '" data-ns="' + a + '">' + (icn ? ic(icn) : '') + label + '</button>'; }
    if(!has()) return '<div class="fx-glass ns-hero"><span class="ns-ic">' + ic('timetable') + '</span><h2>جهّز الفصل الجاي من هلّق</h2><p>حط مواده وجدوله على راحتك. فصلك الحالي بيضل زي ما هو، ولما تخلّصه بتنقل بكبسة وحدة.</p>' +
      '<div class="ns-acts">' + (W.OcrImport ? btn('image', 'من صورة الجدول', 'camera') : '') + btn('edit', 'أدخله بإيدي', 'plus', 'ghost') + btn('plan', 'اقترح مواد من خطتي', 'route', 'ghost') + '</div><small class="fx-note fx-only-wide">بتقدر تلصق صورة الجدول هون مباشرة (Ctrl+V)</small></div>';
    preload(); var n = work(), C = checks(n), startTxt = '', sec = n.courses.some(function(c){ return c.sec; });
    if(n.start){ var dd = K.dayDiff(n.start); startTxt = dd > 1 ? 'بيبلّش بعد ' + window.nw(dd, 'day') : dd === 1 ? 'بيبلّش بكرة' : dd === 0 ? 'بيبلّش اليوم' : 'بلّش من ' + window.nw(-dd, 'day'); }
    var head = '<div class="fx-glass ns-head"><div class="ns-ttl"><small>الفصل الجاي' + (startTxt ? ' · ' + startTxt : '') + '</small><h2>' + esc(n.name) + '</h2></div><span class="ns-hacts">' + btn('auto', 'رتّبلي الجدول', 'route', 'sm') + btn('edit', 'تعديل الجدول', 'plus', 'ghost sm') + (W.OcrImport ? btn('image', 'من صورة', 'camera', 'ghost sm') : '') + (sec ? btn('reg', 'انسخ أرقام التسجيل', '', 'ghost sm') : '') + btn('settings', 'الاسم والتاريخ', 'gear', 'ghost sm') + '</span>' +
      '<div class="ns-kpis">' + [[n.courses.length, 'مواد'], [C.hours, 'ساعة معتمدة'], [C.days || '—', 'أيام دوام'], [C.first ? '<bdi dir="ltr">' + hm(C.first.start) + '</bdi>' : '—', 'أبكر محاضرة'], [C.gap >= 30 ? dur(C.gap) : '—', 'أطول فراغ']].map(function(x){ return '<span><b>' + x[0] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div>' +
      (C.list.length ? '<ul class="ns-warn">' + C.list.map(function(x){ return '<li class="' + x.lv + '">' + esc(x.t) + '</li>'; }).join('') + '</ul>' : '<p class="ns-ok">✓ ما في تعارض، والساعات ضمن الحد</p>') + '</div>';
    var list = '<div class="fx-glass"><h3>المواد <button type="button" class="fx-link" data-ns="course">＋ مادة</button></h3><div class="ns-list">' + n.courses.map(function(c){ var s = C.course[c.name] || {}, k = C.entries.filter(function(e){ return e.name === c.name; });
      return '<div class="ns-c" style="--h:' + hue(c.name) + '"><i></i><span class="fx-tb"><b>' + esc(c.name) + '</b><small>' + (c.code ? '<bdi dir="ltr">' + esc(c.code) + '</bdi> · ' : '') + c.hours + ' س' + (k.length ? ' · ' + slots(k, hm) : ' · بلا موعد') + (c.sec ? ' · ' + secName(c) + (prof(n, c) ? ' · ' + esc(prof(n, c)) : '') : '') + '</small>' + (s.t ? '<em class="' + s.lv + '">' + esc(s.t) + '</em>' : '') + '</span><button type="button" class="fx-btn ghost sm" data-ns="sec" data-n="' + esc(c.name) + '" aria-label="' + esc((c.sec ? 'غيّر شعبة ' : 'اختار شعبة ') + c.name) + '">' + (c.sec ? 'غيّرها' : 'الشُعب') + '</button><button type="button" class="fx-ib sm" data-ns="rm" data-n="' + esc(c.name) + '" aria-label="' + esc('شيل ' + c.name) + '">✕</button></div>'; }).join('') + '</div></div>';
    var idx = [0, 1, 2, 3, 4, 5, 6].filter(function(i){ return i < 5 || C.entries.some(function(e){ return e.dayIdx === i; }); });
    var board = C.classes ? '<div class="fx-wk ns-wk" style="--cols:' + idx.length + '">' + idx.map(function(i){ var de = C.entries.filter(function(e){ return e.dayIdx === i; }), pe = null;
      return '<section class="fx-wkd' + (de.length ? '' : ' ns-free') + '"><header><span><small>' + DA[i] + '</small></span><i>' + (de.length === 1 ? 'محاضرة' : de.length === 2 ? 'محاضرتين' : de.length ? de.length + ' محاضرات' : 'عطلة') + '</i></header>' + (de.map(function(e){ var g = pe !== null && e.start - pe >= 30 ? '<div class="fx-wkgap">استراحة ' + dur(e.start - pe) + '</div>' : ''; pe = e.end;
        return g + '<button type="button" class="fx-wkc" style="--h:' + hue(e.name) + '" data-ns="edit"><span class="fx-wkt">⁦' + hm(e.start) + ' – ' + hm(e.end) + '⁩</span><b>' + esc(e.name) + '</b>' + (e.room ? '<small>' + esc(e.room) + '</small>' : '') + '</button>'; }).join('') || '<div class="fx-wkfree">يوم فاضي ✨</div>') + '</section>'; }).join('') + '</div>' : '';
    return head + board + '<div class="ns-two">' + list + moveCard(K) + '</div>';
  }
  function prof(n, c){ var k = Object.keys(n.timetable).filter(function(x){ return n.timetable[x].name === c.name && n.timetable[x].instructor; })[0]; return k ? n.timetable[k].instructor : ''; }
  function slots(k, hm){ var g = {}, o = []; k.forEach(function(e){ var t = hm(e.start) + '–' + hm(e.end); if(!g[t]){ g[t] = []; o.push(t); } g[t].push(DA[e.dayIdx].replace(/^ال/, '')); }); return o.map(function(t){ return g[t].join('، ') + ' <bdi dir="ltr">' + t + '</bdi>'; }).join(' · '); }
  /* بطاقة النقل: وين واصل بفصلك الحالي + الزر */
  function moveCard(K){
    var ex = K.exams().length, cs = (sp().courses || []).filter(function(c){ return c && c.name && !c.completed; }), noG = K.grades().filter(function(x){ return !x.of; }).length, ready = !ex && !noG;
    if(!cs.length) return '<div class="fx-glass ns-move ready"><h3>جاهز؟</h3><p>ما عندك فصل حالي مفتوح. ابدأ الفصل الجاي مباشرة.</p><button type="button" class="fx-btn" data-ns="move">ابدأ «' + esc(work().name) + '»</button></div>';
    function li(ok, t){ return '<li class="' + (ok ? 'ok' : '') + '"><i>' + (ok ? '✓' : '') + '</i>' + t + '</li>'; }
    return '<div class="fx-glass ns-move' + (ready ? ' ready' : '') + '"><h3>لما تخلّص هالفصل</h3><ul>' + li(!ex, ex ? 'ضايل ' + (ex === 1 ? 'امتحان واحد' : ex === 2 ? 'امتحانين' : ex + ' امتحانات') : 'خلصت كل الامتحانات') + li(!noG, noG ? (noG === 1 ? 'مادة وحدة' : noG === 2 ? 'مادتين' : noG + ' مواد') + ' بلا علامات' : 'كل المواد إلها علامات') + li(true, 'الفصل الجاي مجهّز') + '</ul>' +
      '<button type="button" class="fx-btn' + (ready ? '' : ' ghost') + '" data-ns="move">خلّصت الفصل، انقلني</button><small class="fx-note">بيتأرشف فصلك الحالي بعلاماته وبينزل الجديد مكانه. ما بيصير إشي قبل ما تراجع وتأكّد.</small><button type="button" class="fx-link ns-clear" data-ns="clear">امسح اللي جهّزته</button></div>';
  }

  d.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-ns]'); if(!b) return; var a = b.getAttribute('data-ns');
    if(a === 'edit') edit(); else if(a === 'sec') sections(function(S){ S.open(b.getAttribute('data-n')); }); else if(a === 'auto') sections(function(S){ S.plan(); }); else if(a === 'reg') W.copyText(regText(), 'انتسخت أرقام المواد والشُعب'); else if(a === 'image') fromImage(); else if(a === 'course') askCourse(); else if(a === 'rm') removeCourse(b.getAttribute('data-n'));
    else if(a === 'settings') settings(); else if(a === 'clear') clear(); else if(a === 'move'){ if(W.closeSemester) W.closeSemester(); }
    else if(a === 'plan'){ var P = W.FocusUI && W.FocusUI.nextPlan ? W.FocusUI.nextPlan() : null; if(P && P.length){ addNames(P); if(b.getAttribute('data-go') && W.FocusUI.go) W.FocusUI.go('next'); } else toast('ما لقيت مواد متاحة بخطتك', 'info'); }
  });

  W.NextSem = { work: work, pick: pick, regText: regText, get: get, has: has, view: view, edit: edit, setRows: setRows, toRows: toRows, importRows: importRows, active: active, addNames: addNames, checks: checks, entries: entries, guessName: guessName, prevName: prevName, clear: clear };
})();
