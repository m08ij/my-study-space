/* (191) مقارنة أرقام موادنا بجدول الجامعة الهاشمية الرسمي (قراءة بس، ما بيعدّل إشي):
   node tools/hu-codes.js 2026/2 2026/1        ← الفصول (الافتراضي: الفصل المعروض بالصفحة)
   node tools/hu-codes.js --from off.json      ← من نتيجة محفوظة ({رقم:{name,h,dept}}) بدون نت
   بيطبع: مادة بتنطرح برقم ثاني (now)، مادة إلها نفس الاسم برقم ما بنعرفه، ومواد القسم اللي مش عنا. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const URL_ = 'https://hu.edu.jo/unitCenter/class_a.aspx?t=0&unitid=40000000', P = 'ctl00$ContentPlaceHolder1$', SEM = { 1: '15001', 2: '15002', 3: '15003' };
const strip = c => String(c).replace(/^0+/, ''), un = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const text = s => un(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const key = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '').replace(/(^|\s)ال/g, '$1').replace(/[\s()\-\/،,.]/g, '');
function fields(h) {
  const f = {}, at = (t, a) => (new RegExp(a + '="([^"]*)"').exec(t) || [])[1];
  (h.match(/<input[^>]*type="hidden"[^>]*>/g) || []).forEach(t => { if (at(t, 'name')) f[at(t, 'name')] = un(at(t, 'value') || ''); });
  for (const m of h.matchAll(/<select name="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) f[m[1]] = (/<option selected="selected" value="([^"]*)"/.exec(m[2]) || /<option value="([^"]*)"/.exec(m[2]) || [])[1] || '';
  return f;
}
const options = (h, n) => { const m = new RegExp('<select name="ctl00\\$ContentPlaceHolder1\\$' + n + '"[^>]*>([\\s\\S]*?)</select>').exec(h); return m ? [...m[1].matchAll(/value="([^"]*)"[^>]*>([^<]*)/g)].map(x => [x[1], un(x[2]).trim()]) : []; };
async function term(y, s, out, rows) {   /* rows (اختياري): كل الشُعب كما هي — tools/hu-sections.js */
  let ck = '';
  const req = async body => {
    for (let k = 0; ; k++) try {
      const r = await fetch(URL_, { method: body ? 'POST' : 'GET', body, headers: Object.assign({ 'User-Agent': 'Mozilla/5.0' }, ck ? { cookie: ck } : {}, body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}), signal: AbortSignal.timeout(40000) });
      const c = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map(x => x.split(';')[0]).join('; '); if (c) ck = c; return await r.text();
    } catch (e) { if (k > 1) throw e; }
  };
  const post = (h, target, set) => { const f = fields(h); Object.keys(set).forEach(k => f[P + k] = set[k]); f.__EVENTTARGET = P + target; f.__EVENTARGUMENT = ''; return req(new URLSearchParams(f).toString()); };
  let h = await req();
  if (y && fields(h)[P + 'l_year'] !== y) h = await post(h, 'l_year', { l_year: y });
  if (s && fields(h)[P + 'l_sem'] !== SEM[s]) h = await post(h, 'l_sem', { l_sem: SEM[s] });
  const tag = fields(h)[P + 'l_year'] + '/' + fields(h)[P + 'l_sem'].slice(-1); let n = 0;
  const facs = options(h, 'fac_l').filter(f => +f[0] > 100);
  await Promise.all([0, 1, 2].map(async w => { for (let i = w; i < facs.length; i += 3) {
    const q = await post(h, 'fac_l', { fac_l: facs[i][0] });
    for (const [d, dn] of options(q, 'dept_l')) {
      const r = await post(q, 'dept_l', { fac_l: facs[i][0], dept_l: d }), g = /<table[^>]*id="ctl00_ContentPlaceHolder1_GridView1"[\s\S]*?<\/table>/.exec(r); if (!g) continue;
      for (const tr of g[0].match(/<tr[^>]*>[\s\S]*?<\/tr>/g) || []) { const c = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => text(x[1])); if (c.length < 8) continue; n++; if (rows) rows.push(c.slice(0, 7)); const o = out[strip(c[0])] = out[strip(c[0])] || { name: c[3], h: c[4], dept: dn, terms: [] }; if (o.terms.indexOf(tag) < 0) o.terms.push(tag); }
    }
  } }));
  console.log(tag, n, 'شعبة');
}
module.exports = { term };
if (require.main === module) (async () => {
  const a = process.argv.slice(2), ctx = { window: {}, console }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/data.js'), 'utf8') + ';this.DB=COURSES_DB;this.BAN=COURSE_BANNED', ctx);
  let off = {}; if (a[0] === '--from') off = JSON.parse(fs.readFileSync(a[1], 'utf8')); else await Promise.all((a.length ? a : ['']).map(t => term(t.split('/')[0], t.split('/')[1], off)));
  const DB = ctx.DB, known = {}, byName = {}; Object.keys(off).forEach(c => { const k = key(off[c].name); (byName[k] = byName[k] || []).push(c); });
  Object.keys(DB).forEach(n => [DB[n].code].concat(DB[n].aliases || []).filter(c => /^\d+$/.test(c)).forEach(c => known[strip(c)] = n));
  let none = 0;
  Object.keys(DB).forEach(n => {
    const i = DB[n], alt = (i.aliases || []).filter(c => /^\d+$/.test(c)).map(strip).filter(c => off[c] && c !== strip(i.code)), here = !!off[strip(i.code)];
    if (here && !i.now) return;
    if (!here && alt.length) { if (alt.indexOf(i.now) < 0) console.log('⚠ now ناقص:', n, i.code, '→', alt.map(c => c + ' ' + off[c].dept).join(' | ')); return; }
    if (here && i.now) { console.log('ℹ رجعت تنطرح برقم الخطة:', n, i.code, 'و now =', i.now); return; }
    const c = [n].concat((i.aliases || []).filter(x => !/^\d+$/.test(x))).reduce((l, x) => l.concat(byName[key(x)] || []), []).filter(x => !/^22040/.test(x));   /* 22040… = ماجستير */
    if (c.length) console.log('⚠ نفس الاسم برقم ما بنعرفه:', i.t, n, i.code, '→', c.map(x => x + ' ' + off[x].dept).join(' | ')); else none++;
  });
  Object.keys(off).filter(c => off[c].dept === 'هندسة الحاسوب' && !known[c] && !ctx.BAN[c] && !/^220408/.test(c)).forEach(c => console.log('ℹ مادة قسم مش عنا:', c, off[c].name, off[c].h));
  console.log('ما انطرحت بهالفصول:', none, 'من', Object.keys(DB).length);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
