/* ============================================================
   prof-msg.js — رسالة جاهزة للدكتور (190)
   window.ProfMsg.open(اسم المادة?, النوع?) : تختار النوع وتكتب السبب، وبيجهّزلك رسالة رسمية تعدّلها وتنسخها أو تشاركها.
   ما بتنبعث لحالها ولا لأي خدمة، ورقمك الجامعي بينحفظ على الجهاز بس (ss_uni_no).
   build() نقية وبتشتغل بـNode للاختبار.
   ============================================================ */
(function(W){
  'use strict';
  var NO = 'ss_uni_no', DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  /* need: الحقول اللازمة لكل نوع */
  var KINDS = [
    { v: 'absent', l: 'عذر غياب', need: ['date', 'why'], sub: 'عذر غياب' },
    { v: 'exam', l: 'امتحان بديل', need: ['date', 'why'], sub: 'طلب موعد بديل للامتحان' },
    { v: 'late', l: 'تأجيل تسليم', need: ['why'], sub: 'طلب تمديد موعد التسليم' },
    { v: 'grade', l: 'مراجعة علامة', need: [], sub: 'طلب مراجعة علامة' },
    { v: 'office', l: 'موعد مع الدكتور', need: [], sub: 'طلب موعد بالساعات المكتبية' },
    { v: 'ask', l: 'سؤال', need: ['why'], sub: 'استفسار' }
  ];
  function kind(v){ return KINDS.filter(function(k){ return k.v === v; })[0] || KINDS[0]; }
  function clean(s, n){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n); }
  function dayText(ymd){ var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd || ''); if(!m) return ''; var d = new Date(+m[1], +m[2] - 1, +m[3]); return 'يوم ' + DAYS[d.getDay()] + ' ' + (+m[3]) + '/' + (+m[2]) + '/' + m[1]; }
  function greet(name){ var n = clean(name, 60).replace(/^(أ\s*\.\s*د\s*\.?|د\s*\.|دكتورة?|الدكتورة?)\s*/, ''); return n ? 'حضرة الدكتور/ة ' + n + '،' : 'حضرة مدرّس/ة المادة،'; }
  function dot(s){ return /[.!؟?]$/.test(s) ? s : s + '.'; }
  /* o: {kind, course, prof, date, why, me, no} */
  function build(o){
    var k = kind(o.kind), c = clean(o.course, 80), inC = c ? ' مادة ' + c : ' المادة', day = dayText(o.date), why = clean(o.why, 600), b;
    if(k.v === 'absent') b = 'أعتذر عن غيابي عن محاضرة' + inC + (day ? ' ' + day : '') + '، والسبب: ' + dot(why) + '\nأرجو قبول عذري، وإعلامي إن كان هناك ما يجب أن أعوّضه.';
    else if(k.v === 'exam') b = 'لن أتمكن من تقديم امتحان' + inC + (day ? ' ' + day : '') + '، والسبب: ' + dot(why) + '\nأرجو التكرم بتحديد موعد بديل إن أمكن.';
    else if(k.v === 'late') b = 'أرجو التكرم بتمديد موعد تسليم العمل المطلوب في' + inC + (day ? ' إلى ' + day : '') + '، والسبب: ' + dot(why);
    else if(k.v === 'grade') b = 'أرجو التكرم بمراجعة علامتي في' + inC + (why ? '. ' + dot(why) : '.') + '\nأودّ معرفة أخطائي للاستفادة منها، ويمكنني الحضور في الوقت المناسب لكم.';
    else if(k.v === 'office') b = 'أرجو تحديد موعد مناسب لزيارتكم في الساعات المكتبية بخصوص' + inC + (day ? '، ويناسبني ' + day : '') + '.' + (why ? '\nموضوع الزيارة: ' + dot(why) : '');
    else b = 'لديّ استفسار بخصوص' + inC + ':\n' + why;
    var me = clean(o.me, 60), no = clean(o.no, 20);
    return { subject: k.sub + (c ? ' – ' + c : ''), text: greet(o.prof) + '\nالسلام عليكم ورحمة الله وبركاته،\n\n' + b + '\n\nمع الشكر والتقدير،' + (me ? '\n' + me : '') + (no ? '\nالرقم الجامعي: ' + no : '') };
  }
  var pure = { build: build, KINDS: KINDS };
  if(typeof module === 'object' && module.exports){ module.exports = pure; return; }

  function ls(k, v){ try{ if(v === undefined) return W.localStorage.getItem(k) || ''; if(v) W.localStorage.setItem(k, v); else W.localStorage.removeItem(k); }catch(e){} return ''; }
  function profOf(n){
    var c = ((W.space || {}).courses || []).filter(function(x){ return x && x.name === n; })[0]; if(c && c.instructor) return c.instructor;
    var tt = (W.space || {}).timetable || {}, k = Object.keys(tt).filter(function(x){ return tt[x] && tt[x].name === n && tt[x].instructor; })[0]; return k ? tt[k].instructor : '';
  }
  function open(course, k0){
    if(!W.showModal) return;
    var cs = ((W.space || {}).courses || []).filter(function(c){ return c && c.name && !c.completed; }).map(function(c){ return { v: c.name, l: c.name }; });
    if(course && !cs.some(function(c){ return c.v === course; })) cs.unshift({ v: course, l: course });
    var fields = [{ key: 'kind', label: 'شو بدك تبعث؟', type: 'select', chips: true, options: KINDS.map(function(k){ return { v: k.v, l: k.l }; }) }];
    fields.push(cs.length ? { key: 'course', label: 'المادة', type: 'select', options: cs } : { key: 'course', label: 'المادة' });
    fields.push({ key: 'date', label: 'التاريخ (الغياب، الامتحان، أو الموعد اللي بدك إياه)', type: 'date', quick: 'date' }, { key: 'why', label: 'السبب أو السؤال بكلماتك', type: 'textarea' }, { key: 'no', label: 'رقمك الجامعي (بينحفظ على جهازك بس)', more: true });
    W.showModal('رسالة للدكتور', fields, { kind: k0 || 'absent', course: course || (cs[0] || {}).v || '', date: '', no: ls(NO) }, function(v){
      var k = kind(v.kind), miss = k.need.filter(function(f){ return !v[f]; })[0];
      if(miss){ if(W.toast) W.toast(miss === 'why' ? (k.v === 'ask' ? 'اكتب سؤالك' : 'اكتب السبب عشان ينحط بالرسالة') : 'اختار التاريخ', 'warn'); return { field: miss }; }
      ls(NO, clean(v.no, 20));
      var m = build({ kind: v.kind, course: v.course, prof: profOf(v.course), date: v.date, why: v.why, me: ((W.space || {}).profile || {}).name, no: v.no });
      setTimeout(function(){ review(m); }, 0);
    }, null, { saveLabel: 'جهّز الرسالة' });
  }
  function review(m){
    var share = !!(W.navigator.share && W.matchMedia && W.matchMedia('(pointer:coarse)').matches);
    W.showModal('راجع الرسالة قبل ما تبعثها', [{ key: 'subject', label: 'العنوان' }, { key: 'text', label: 'الرسالة', type: 'textarea' }], { subject: m.subject, text: m.text }, function(v){
      if(!v.text) return { field: 'text' };
      if(share){ var p = W.navigator.share({ title: v.subject, text: v.text }); if(p && p.catch) p.catch(function(e){ if(!e || e.name !== 'AbortError') W.copyText(v.text, 'انتسخت الرسالة'); }); }
      else W.copyText(v.text, 'انتسخت الرسالة، الصقها بالإيميل أو التيمز');
    }, null, { saveLabel: share ? 'مشاركة' : 'نسخ الرسالة' });
    var t = document.getElementById('mf_text'); if(t) t.rows = 12;
  }
  W.ProfMsg = Object.assign(pure, { open: open, profOf: profOf });
})(typeof window !== 'undefined' ? window : this);
