/* استيراد جدول الامتحانات ونتائجها من صورة (Gemini مُحاكى بنفس محتوى لقطتي بوابة الطالب) */
const { boot } = require('./e2elib'); const sl = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const o = {};
  const now = new Date(2026, 10, 18, 20, 0, 0).getTime();   /* 2026-11-18 */
  const sp = { profile: { name: 'م' }, courses: [
      { id: 'a', name: 'تفاضل وتكامل (1)', code: '0110108101', hours: 3 }, { id: 'b', name: 'فيزياء عامة (1)', code: '0110102101', hours: 3 },
      { id: 'c', name: 'أساسيات الكيمياء العامة', code: '1701081137', hours: 3 }, { id: 'd', name: 'مهارات التواصل باللغة الانجليزية', code: '0101101103', hours: 3 }],
    tasks: [], exams: [{ id: 'old1', name: 'أول تفاضل', course: 'تفاضل وتكامل (1)', date: '2026-11-18', time: '' }], timetable: {}, attendance: {}, grades: [], budget: [], decks: [] };
  const b = boot({ welcomeDone: 'true', ss_onboarding_done_v1: 'true', ss_seen_news: JSON.stringify('999'), space: JSON.stringify(sp) });
  const RD = b.w.Date; b.w.Date = class extends RD { constructor(...a){ if(a.length) super(...a); else super(now); } static now(){ return now; } };
  const { w, errs } = b; await sl(1000);
  const D = w.document, Q = s => D.querySelector(s), QA = s => [...D.querySelectorAll(s)], X = w.ExamImport;
  const schedule = { exams: [
    { course: 'امتحان مستوى في اللغة الانجليزية', type: 'امتحان مستوى', date: '30/09/2026', time: '09:30', duration: 40, room: '94', building: 'ابن رشد' },
    { course: 'امتحان مستوى في اللغة العربية', type: 'امتحان مستوى', date: '2026-09-30', time: '09:30', duration: 40, room: '94', building: 'ابن رشد' },
    { course: 'تفاضل وتكامل (1)', type: 'الامتحان الاول', date: '18/11/2026', time: '13:15', duration: 60, room: '205', building: 'ابن خلدون' },
    { course: 'اساسيات الكيمياء العامة', type: 'الامتحان الاول', date: '16/11/2026', time: '13:15', duration: 60, room: '29', building: 'ابن حيان' },
    { course: 'فيزياء عامة (1)', type: 'الامتحان الاول', date: '19/11/2026', time: '11:30', duration: 60, room: '138', building: 'ابن خلدون' },
    { course: 'مهارات التواصل باللغة الانجليزية', type: 'امتحان mid', date: '10/12/2026', time: '12:30', room: '50', building: 'ابن خلدون' },
    { course: 'فيزياء عامة (1)', type: 'الامتحان الاول', date: '19/11/2026', time: '11:30' } ], results: [] };
  const results = { exams: [], results: [
    { course: 'تفاضل وتكامل (1)', code: '110108101', section: '1', type: 'الامتحان الاول', score: 15, max: 15 },
    { course: 'اساسيات الكيمياء العامة', code: '1701081137', section: '15', type: 'الامتحان الاول', score: 27.5, max: 30 },
    { course: 'مادة مش عندي', code: '999999999', type: 'الامتحان الاول', score: 10, max: 20 } ] };
  /* دوال نقية */
  o.A_api = !!X && typeof X.parse === 'function' && !!w.OcrImport.ask;
  o.P_types = X.examType('امتحان مستوى') === 'level' && X.examType('الامتحان الاول') === 'first' && X.examType('امتحان mid') === 'mid' && X.examType('النهائي') === 'final' && X.examType('امتحان قصير') === 'quiz';
  o.P_date = X.normDate('30/09/2026') === '2026-09-30' && X.normDate('٣٠/٠٩/٢٠٢٦') === '2026-09-30' && X.normDate('x') === '';
  const P = X.parse([schedule, results]);
  o.P_dedupe = P.exams.length === 6 && P.results.length === 3;
  o.M_code = X.matchCourse('Calc', '110108101', w.space.courses).id === 'a';
  o.M_name = X.matchCourse('اساسيات الكيمياء العامة', '', w.space.courses).id === 'c';
  const pl = X.plan(P, w.space, '2026-11-18');
  const byC = n => pl.exams.find(x => x.course === n);
  o.C_status = pl.exams.filter(x => x.done).length === 3 && !byC('فيزياء عامة (1)').done && !byC('تفاضل وتكامل (1)').done;
  o.C_level = /^امتحان مستوى في اللغة الانجليزية$/.test(pl.exams[0].name) && /الامتحان الأول – فيزياء عامة/.test(byC('فيزياء عامة (1)').name);
  o.C_existing = byC('تفاضل وتكامل (1)').existing === 'old1';
  o.C_resultUnmatched = pl.results[2].matched === false && pl.results[2].on === false;
  /* (197) التاريخ كما بالبوابة (يوم/شهر)، ومطابقة مادة مكتوبة غير شكل، وامتحان مضاف بالإيد */
  o.P_dayMonth = X.normDate('03/01/2027') === '2027-01-03' && X.normDate('2027/01/03') === '2027-01-03' && /ولا تقلب/.test(X.PROMPT) && X.SCHEMA.properties.exams.items.required.length === 7;
  const cs = [{ id: 'z', name: 'عربي استدراكي' }, { id: 'y', name: 'مهارات التواصل باللغة العربية' }, { id: 'c1', name: 'كيمياء عامة (1)' }, { id: 'c2', name: 'كيمياء عامة (2)' }], mc = n => (X.matchCourse(n, '', cs) || {}).id;
  o.M_loose = mc('لغة عربية / استدراكية') === 'z' && mc('مهارات التواصل باللغة العربية') === 'y' && mc('كيمياء عامة (1)') === 'c1' && mc('تاريخ الأردن') === undefined;
  const pe = (type, date) => X.parse([{ exams: [{ course: 'كيمياء عامة (1)', type, date, time: '13:30' }] }]), p1 = (type, date, exams) => X.plan(pe(type, date), { courses: cs, exams }, '2026-12-28').exams[0].existing;
  o.C_byHand = p1('الامتحان الثاني', '05/01/2027', [{ id: 'h', name: 'الثاني كيمياء عامة (1)', course: 'كيمياء عامة (1)', date: '2027-01-04' }]) === 'h' && p1('الامتحان النهائي', '05/01/2027', [{ id: 'h', name: 'الثاني', course: 'كيمياء عامة (1)', date: '2027-01-04' }]) === null;
  const pl2 = (cells, building, room) => { const e = X.parse([{ exams: [{ course: 'أ\nب', type: 'الامتحان\nالنهائي', date: '14/01/2027', time: '09:15', building, room, cells }] }]).exams[0]; return e.course + '|' + e.type + '|' + e.building + '|' + e.room; }, hd = ['أ ب', 'الامتحان النهائي', '14/01/2027', '09:15'];
  o.P_place = pl2([...hd, 'م. طفولة\n3', '26', ''], 'م. طفولة', '3') === 'أ ب|final|م. طفولة 3|26' && pl2([...hd, 'م. طفولة', '3', '26'], 'م. طفولة', '3') === 'أ ب|final|م. طفولة 3|26' && pl2([...hd, 'ابن رشد', '140'], '', '') === 'أ ب|final|ابن رشد|140' && pl2(undefined, 'ابن رشد', '94') === 'أ ب|final|ابن رشد|94' && pl2([...hd], 'ابن رشد', '94') === 'أ ب|final|ابن رشد|94';
  { const e = X.parse([{ exams: [{ course: 'فيزياء عامة (1)', type: null, date: null, time: null, building: null, room: null, cells: ['فيزياء عامة (1)', 'الامتحان الثاني', '03/01/2027', '13:30', 'ابن رشد', '140', ''] }] }]).exams[0]; o.P_cropped = [e.type, e.date, e.time, e.building, e.room].join() === 'second,2027-01-03,13:30,ابن رشد,140'; }
  { const T = 'كيمياء عامة (1)\tالامتحان الثاني\t05/01/2027\t\t14:30\tابن رشد\t140\t\nمهارات التواصل باللغة العربية\tالامتحان النهائي\t11/01/2027\t60\t10:30\tابن رشد\t161\t\nلغة عربية / استدراكية\tالامتحان النهائي\t12/01/2027\t\t08:15\tم. طفولة 3\t26\t', want = 'second|2027-01-05|14:30|ابن رشد|140;final|2027-01-11|10:30|ابن رشد|161;final|2027-01-12|08:15|م. طفولة 3|26';
    const f = x => { const r = X.parseText(x); return r && r.exams.map(e => [e.type, e.date, e.time, e.building, e.room].join('|')).join(';'); };
    o.T_table = f(T) === want && f('المادة\tنوع الإمتحان\tالتاريخ\n' + T) === want && f(T.replace(/\t/g, '\n')) === want && f(T.split('\n')[2]) === want.split(';')[2] && X.parseText(T).exams[1].duration === 60;
    o.T_notTable = X.parseText('امتحان الفيزياء الأول الأحد 10/1/2027 الساعة 11') === null && X.parseText('') === null;
    w.TextDates.open(T); await sl(80); o.T_window = !Q('.td') && QA('.exi-modal .exi-row').length === 3; QA('.exi-backdrop').forEach(e => e.remove());
    const pv = new w.Event('paste', { bubbles: true, cancelable: true }); pv.clipboardData = { files: [], getData: () => T }; D.body.dispatchEvent(pv); o.T_paste = pv.defaultPrevented && QA('.exi-modal .exi-row').length === 3; QA('.exi-backdrop').forEach(e => e.remove()); }
  o.C_quizzes = p1('امتحان قصير', '05/01/2027', [{ id: 'q', kind: 'quiz', name: 'كويز', course: 'كيمياء عامة (1)', date: '2026-12-01' }]) === null;
  /* صورة امتحانات بنافذة «الصق إعلان» أو بصفحة الجدول: بتوصل لقارئ الامتحانات */
  { const ff = X.fromFiles, got = []; X.fromFiles = l => got.push(l.length); const png = new w.File([new Uint8Array([1])], 'a.png', { type: 'image/png' });
    w.TextDates.open(); const ev = new w.Event('paste', { bubbles: true, cancelable: true }); ev.clipboardData = { files: [png], getData: () => '' }; Q('.td textarea').dispatchEvent(ev); await sl(100);
    o.R_announce = got.length === 1 && ev.defaultPrevented; QA('.td').forEach(e => e.remove());
    const g0 = w.N8n.gemini, en = w.N8n.enabled, reply = rows => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(rows) }] } }] }); w.localStorage.setItem('ocr_consent', '1'); w.N8n.enabled = () => true;
    let rows = [{ name: 'كيمياء عامة (1)', days: [], timeFrom: '14:30', timeTo: null, room: 'ابن رشد 140' }]; w.N8n.gemini = async () => reply(rows); let tt = 0;
    w.OcrImport.handleFiles([png], () => tt++); await sl(400); o.R_timetable = got.length === 2 && tt === 0;
    rows = [{ name: 'كيمياء عامة (1)', days: ['Sun', 'Tue'], timeFrom: '11:00', timeTo: '12:00', room: '1' }]; w.OcrImport.handleFiles([png], () => tt++); await sl(400); o.R_realTimetable = got.length === 2 && tt === 1;
    /* (198) أول نموذج علّق: الثاني بيبلّش معه وبيمشي رده */
    { let n = 0, res = 0; w.OcrImport._setHedgeMs(80); w.N8n.gemini = m => { n++; return n === 1 ? new Promise(() => {}) : Promise.resolve(reply([1])); }; w.OcrImport.askFiles([png], 'x', null, () => res++); await sl(500); o.B_hedge = n === 2 && res === 1; w.OcrImport._setHedgeMs(9000); }
    /* الخدمة مضغوطة (408): محاولات أكثر، ورسالة مفهومة وزر إعادة */
    let calls = 0; w.N8n.gemini = async () => { calls++; throw Object.assign(new Error('aborted'), { status: 408, code: 'server' }); }; const png2 = [png]; w.OcrImport.askFiles(png2, 'x', null, () => {}, 'أو بلا صورة'); await sl(5000);
    const box = Q('.ocri-overlay'), tx = box ? box.textContent : ''; o.B_busy = calls === 4 && /بلا صورة/.test(tx) && /مضغوطة/.test(tx) && !/مفتاح|object/.test(tx); const again = box && [...box.querySelectorAll('button')].find(b => /كمان مرة/.test(b.textContent)); let okd = 0;
    w.N8n.gemini = async () => { okd++; return reply([]); }; if(again) again.click(); await sl(400); o.B_again = okd === 1;
    w.N8n.gemini = g0; w.N8n.enabled = en; X.fromFiles = ff; QA('.ocri-overlay').forEach(e => e.remove()); }
  /* الواجهة: Gemini مُحاكى ← نافذة مراجعة ← حفظ */
  let call = 0; w.OcrImport.ask = (pr, sc, cb) => { call++; o.U_prompt = /جدول امتحانات/.test(pr) && !!sc.properties.results; cb(call === 1 ? [schedule] : [results]); };
  w.FocusUI.go('exams'); await sl(100);
  Q('#fxMain [data-fx="eximp"]').click(); await sl(150);
  o.U_review = !!Q('.exi-modal') && QA('.exi-modal .exi-row').length === 6 && /امتحانات جاية/.test(Q('.exi-modal').textContent) && /امتحانات خلصت/.test(Q('.exi-modal').textContent);
  Q('.exi-modal [data-ok]').click(); await sl(200);
  const ex = w.space.exams;
  o.S_added = ex.length === 6 && ex.filter(e => e.id === 'old1').length === 1 && ex.find(e => e.id === 'old1').time === '13:15' && ex.find(e => e.id === 'old1').room === 'ابن خلدون 205';
  o.S_kind = ex.find(e => e.course === 'فيزياء عامة (1)').kind === 'first' && ex.find(e => /مهارات التواصل/.test(e.course)).kind === 'mid';
  w.FocusUI.go('grades'); await sl(100);
  Q('#fxMain [data-fx="eximp"]').click(); await sl(150);
  o.U_review2 = QA('.exi-modal .exi-row').length === 3 && !!Q('.exi-modal input[data-k="r2"]:disabled');
  Q('.exi-modal [data-ok]').click(); await sl(200);
  const g = n => (w.space.grades.find(x => x.name === n) || { items: [] }).items;
  o.G_items = g('تفاضل وتكامل (1)').length === 1 && g('تفاضل وتكامل (1)')[0].score === 15 && g('تفاضل وتكامل (1)')[0].weight === 15 && g('أساسيات الكيمياء العامة')[0].score === 27.5 && !w.space.grades.some(x => x.name === 'مادة مش عندي');
  o.G_examScore = w.space.exams.find(e => e.id === 'old1').score === 15;
  /* مرة ثانية نفس الصورة: ما بتتكرر */
  Q('#fxMain [data-fx="eximp"]').click(); await sl(150); Q('.exi-modal [data-ok]').click(); await sl(200);
  o.G_noDup = g('تفاضل وتكامل (1)').length === 1;
  w.FocusUI.go('grades'); await sl(100);
  o.V_gpa = /معدلك المتوقع/.test(Q('#fxMain').textContent) && /^4\.00/.test(Q('.fx-gpa-b.main b').textContent) && QA('#fxMain .fx-let').length === 2;
  w.FocusUI.go('exams'); await sl(100);
  o.V_score = /15\/15/.test(Q('#fxMain').textContent);
  o.E_none = !errs.filter(e => !/offline|Not implemented|Could not parse|navigation/i.test(e)).length;
  console.log(JSON.stringify(o, null, 1)); process.exit(0);
})();
