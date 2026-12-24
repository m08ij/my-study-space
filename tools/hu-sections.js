/* (193) شُعب الفصل من جدول الجامعة الهاشمية الرسمي ← data/sections.json (قراءة بس من موقع الجامعة):
   node tools/hu-sections.js 2026/2            ← بيقرأ الموقع (~50 ث) وبيكتب الملف
   node tools/hu-sections.js 2026/2 --from rows.json [out.json]   ← من صفوف محفوظة بدون نت
   بناخد بس المواد اللي بقاعدتنا (js/data.js). شغّله قبل كل نشر بفترة التسجيل، لأن الشُعب بتتغيّر. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const DAY = { 'ح': 0, 'ن': 1, 'ث': 2, 'ر': 3, 'خ': 4, 'ج': 5, 'س': 6 }, MODE = [[/عن بعد/, 2], [/مدمج/, 1], [/وجاهي/, 0]];
const strip = c => String(c).replace(/^0+/, '');
/* «08,30 - 10,00 ن ر / المادة تدرس وجاهي في مبنى الهندسة هـ2007 / على منصة(...)» — وأكثر من موعد بينهم ** */
function slots(txt) {
  return String(txt || '').split('**').map(p => {
    const a = p.split('/').map(x => x.trim()), m = /^(\d\d?),(\d\d)\s*-\s*(\d\d?),(\d\d)\s+([حنثرخجس\s]+)$/.exec(a[0]);
    if (!m) return null;
    const about = a[1] || '', md = MODE.find(x => x[0].test(about)), pl = /تدرس .*?في\s+(.+)$/.exec(about);
    return [m[5].trim().split(/\s+/).map(d => DAY[d]).filter(d => d >= 0).sort().join(''), m[1].padStart(2, '0') + ':' + m[2], m[3].padStart(2, '0') + ':' + m[4], pl ? pl[1].replace(/^مبنى\s+/, '').replace(/\s+/g, ' ').trim() : '', md ? md[1] : 0];
  }).filter(Boolean);
}
/* rows: [رقم المادة، الشعبة، النظري، الاسم، الساعات، المدرس، الموعد] */
function build(rows, known, y, s) {
  const c = {}, bad = [];
  rows.forEach(r => {
    const code = strip(r[0]); if (!known[code]) return;
    const t = slots(r[6]); if (!t.length && /\d/.test(String(r[6]).split('/')[0])) bad.push(r.join(' | '));
    (c[code] = c[code] || []).push([+r[1] || 0, +r[2] || 0, String(r[5] || '').replace(/\s+/g, ' ').trim(), t]);
  });
  Object.keys(c).forEach(k => c[k].sort((a, b) => (a[1] || a[0]) - (b[1] || b[0]) || a[1] - b[1] || a[0] - b[0]));
  const name = { 1: 'الفصل الأول ', 2: 'الفصل الثاني ', 3: 'الفصل الصيفي ' }[s] + y + '/' + (+y + 1);
  return { out: { v: 1, term: y + '/' + s, name, at: new Date().toISOString().slice(0, 10), c }, bad };
}
module.exports = { slots, build };
if (require.main === module) (async () => {
  const a = process.argv.slice(2), [y, s] = (a[0] || '').split('/'); if (!/^\d{4}$/.test(y) || !/^[123]$/.test(s || '')) throw new Error('اكتب الفصل: 2026/2');
  const ctx = { window: {}, console }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/data.js'), 'utf8') + ';this.DB=COURSES_DB', ctx);
  const known = {}; Object.keys(ctx.DB).forEach(n => [ctx.DB[n].code].concat(ctx.DB[n].aliases || []).filter(x => /^\d+$/.test(x)).forEach(x => known[strip(x)] = n));
  let rows = [], i = a.indexOf('--from');
  if (i > 0) rows = JSON.parse(fs.readFileSync(a[i + 1], 'utf8')); else await require('./hu-codes.js').term(y, s, {}, rows);
  const file = (i > 0 && a[i + 2]) || path.join(__dirname, '../data/sections.json'), { out, bad } = build(rows, known, y, s), n = Object.keys(out.c).length;
  if (n < 40) throw new Error('طلعت ' + n + ' مادة بس — ما كتبت الملف (الموقع ناقص أو تغيّر شكله)');
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(out));
  const secs = Object.values(out.c).reduce((k, x) => k + x.length, 0);
  console.log('✓', out.name, '—', n, 'مادة،', secs, 'شعبة،', (fs.statSync(file).size / 1024).toFixed(1) + ' KB'); bad.slice(0, 10).forEach(b => console.log('⚠ موعد ما انقرأ:', b));
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
