/* (195) «ثيم التابلت»: تنظيف اللي جاي من الشاشة، قراءة الألوان مهما كان اللون، والاختيار */
const ROOT = require('path').join(__dirname, '..') + '/', T = require(ROOT + 'js/tablet-look.js'), fs = require('fs'); let f = 0, n = 0;
const ok = (m, c) => { n++; if (!c) { f++; console.log('✗ ' + m); } };
const base = { id: 'glass', accent: '#DCC49A', ink: '#f5f3ef', soft: '#c3bfb7', dim: '#9a968e', picture: true }, H = 'data:image/jpeg;base64,/9j/AA==';
ok('JSON string', T.clean(JSON.stringify(base)).accent === '#dcc49a');
ok('bad input', [null, '', '{', 5, '[]', {}, { ...base, accent: 'red' }, { ...base, ink: '#fff' }, { ...base, dim: '#9a968e;}' }].every(x => T.clean(x) === null));
ok('haze only small jpeg data', T.clean({ ...base, haze: H }).haze === H && ['https://x/y.jpg', 'data:image/svg+xml;base64,AA', H + ') url(x', 'data:image/jpeg;base64,' + 'A'.repeat(90000)].every(h => T.clean({ ...base, haze: h }).haze === ''));
ok('no haze = black', T.clean({ ...base, bright: 200 }).bright === 0);
ok('haze without bright = worst case', T.clean({ ...base, haze: H }).bright === 255);
const mixB = (g, v) => { const b = g * (1 - v), c = b + (255 - b) * .12, h = ('0' + Math.round(c).toString(16)).slice(-2); return '#' + h + h + h; };
['#dcc49a', '#1030a0', '#000000', '#ffffff', '#ff2020', '#0a5030', '#7fe0b0', '#808080', '#e8d040', '#5a2070'].forEach(a => [0, 90, 180, 255].forEach(br => {
  const s = T.shades(T.clean({ ...base, accent: a, haze: br ? H : '', bright: br })), bg = mixB(br, s.veil), k = a + '/' + br;
  ok('ink ' + k, T.contrast(s.ink, bg) >= 7); ok('dim ' + k, T.contrast(s.dim, bg) >= 4.5); ok('soft ' + k, T.contrast(s.soft, bg) >= 4.5);
  ok('accent ' + k, T.contrast(s.ac, bg) >= 4.5); ok('on accent ' + k, T.contrast(s.on, s.ac) >= 4.5); ok('white on deep ' + k, T.contrast('#ffffff', s.deep) >= 4.5);
}));
const css = fs.readFileSync(ROOT + 'css/tablet.css', 'utf8');
ok('css only for this theme', css.replace(/\/\*[\s\S]*?\*\//g, '').split('}').map(x => x.split('{')[0].trim()).filter(Boolean).every(s => { while(/\([^()]*\)/.test(s)) s = s.replace(/\([^()]*\)/g, ''); return s.startsWith('@font-face') || s.split(',').every(p => /^html(\.tl|\[data-fxpal=kufiya\])/.test(p.trim())); }));
ok('fonts exist', (css.match(/fonts\/[\w-]+\.woff2/g) || []).every(p => fs.existsSync(ROOT + p)) && fs.existsSync(ROOT + 'fonts/OFL-tab-arabic.txt'));
const { boot } = require('./e2elib.js'), raw = JSON.stringify({ ...base, haze: H, bright: 60 }), wait = ms => new Promise(r => setTimeout(r, ms));
const go = async ls => { const x = boot(ls); await wait(1700); x.g = k => x.w.localStorage.getItem(k); x.pal = () => x.w.document.documentElement.getAttribute('data-fxpal'); x.ids = () => x.w.FocusUI.pals().map(p => p[0]).join(); return x; };
(async () => {
  const D = { ss_onboarding_done_v1: 'true', ss_fx_pal_v2: '1', ss_fx_pal_v3: '1' };
  let a = await go(D); ok('hidden without the home app', a.ids() === 'hashem,vivid,kufiya' && a.pal() === 'hashem' && !a.w.document.getElementById('tabletCss'));
  a.w.TabletLook.use(raw); ok('first time becomes default', a.g('ss_fx_pal') === 'tablet' && a.pal() === 'tablet' && a.ids() === 'tablet,hashem,vivid,kufiya' && !!a.w.document.getElementById('tabletCss'));
  ok('dark even in light mode', (a.w.localStorage.setItem('ss_fx_mode', 'light'), a.w.FocusUI.look(), !a.w.document.getElementById('fx').classList.contains('light')));
  a.w.localStorage.setItem('ss_fx_pal', 'hashem'); a.w.TabletLook.use(JSON.stringify({ ...base, accent: '#7fa8e0' })); ok('user choice stays on look change', a.g('ss_fx_pal') === 'hashem' && a.pal() === 'hashem');
  a.w.localStorage.setItem('ss_fx_pal', 'tablet'); a.w.TabletLook.use(null); ok('home app gone → normal theme, choice kept', a.pal() === 'hashem' && a.g('ss_fx_pal') === 'tablet' && a.g('ss_tab_look') === null);
  ok('no errors', a.errs.length === 0);
  let b = await go({ ...D, ss_fx_pal: 'vivid' }); b.w.TabletLook.use(raw); ok('picked theme not replaced', b.pal() === 'vivid');
  let c = await go({ ...D, ss_tab_look: raw, ss_tab_seen: '1', ss_fx_pal: 'tablet' }); ok('cached look applies at boot', c.pal() === 'tablet');
  c.w.FocusUI.go('more'); ok('mode buttons replaced by a note', !c.w.document.querySelector('#fx [data-fx="mode"]') && c.w.document.querySelectorAll('.fx-pal').length === 4);
  /* عبر جسر أندرويد: تطبيق بيعرف look، وتطبيق أقدم ما بيعرفها */
  let e = await go(D), calls = [], look = raw; e.w.Capacitor = { isNativePlatform: () => true, registerPlugin: () => ({ look: async () => (look ? { look } : {}), lookUse: async o => { calls.push(o.on); } }) };
  await e.w.NativeApp.pullLook(); ok('bridge applies look and reports the choice', e.pal() === 'tablet' && calls.join() === 'true');
  e.w.FocusUI.go('more'); e.w.document.querySelector('.fx-pal[data-v="vivid"]').click(); ok('picking another theme tells the app', e.pal() === 'vivid' && calls.join() === 'true,false');
  look = null; await e.w.NativeApp.pullLook(); ok('home app removed', e.ids() === 'hashem,vivid,kufiya' && e.pal() === 'vivid');
  let o = await go(D); o.w.Capacitor = { isNativePlatform: () => true, registerPlugin: () => ({ look: () => Promise.reject(new Error('not implemented')) }) };
  ok('older app: nothing changes', (await o.w.NativeApp.pullLook()) === false && o.pal() === 'hashem');
  /* «الكوفية»: على كل الأجهزة، بالاختيار بس */
  const K = T.kufiya, kb = mixB(60, K.veil);
  ok('kufiya contrast', [K.ink, K.soft, K.dim, K.ac].every(c => T.contrast(c, kb) >= 4.5) && T.contrast('#ffffff', K.deep) >= 4.5 && T.contrast(K.red, kb) >= 3);
  let q = await go({ ...D, ss_fx_mode: 'light' }), H1 = q.w.document.documentElement; ok('never the default', q.pal() === 'hashem' && !H1.classList.contains('tl') && !q.w.document.getElementById('tabletCss'));
  q.w.FocusUI.go('more'); q.w.document.querySelector('.fx-pal[data-v="kufiya"]').click();
  ok('picking it loads the css and goes dark', q.pal() === 'kufiya' && H1.classList.contains('tl') && !!q.w.document.getElementById('tabletCss') && !q.w.document.getElementById('fx').classList.contains('light') && !q.w.document.querySelector('#fx [data-fx="mode"]'));
  q.w.document.querySelector('.fx-pal[data-v="hashem"]').click(); ok('back to the old theme and light mode', q.pal() === 'hashem' && !H1.classList.contains('tl') && q.w.document.getElementById('fx').classList.contains('light') && !!q.w.document.querySelector('#fx [data-fx="mode"]'));
  let r = await go({ ...D, ss_fx_pal: 'kufiya' }); ok('stays after reload', r.pal() === 'kufiya' && !!r.w.document.getElementById('tabletCss')); r.w.TabletLook.use(raw); ok('tablet home does not replace it', r.pal() === 'kufiya');
  ok('no errors with kufiya', q.errs.length + r.errs.length === 0);
  console.log(f ? f + ' FAILED من ' + n : 'ALL OK (' + n + ')'); process.exit(f ? 1 : 0);
})();
