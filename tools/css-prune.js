/* يشيل قواعد CSS اللي كل محدِّداتها فيها صنف/معرّف مش موجود بالكود — جراحياً: بدون إعادة تنسيق ولا مسح تعليقات (بعكس css-dead.js).
   node tools/css-prune.js          = تقرير فقط
   node tools/css-prune.js --write  = يعدّل css/*.css */
const fs = require('fs'), path = require('path'), T = require('./node_modules/css-tree');
const R = path.resolve(__dirname, '..'), write = process.argv.includes('--write');
const src = fs.readdirSync(R + '/js').filter(f => /\.js$/.test(f) && !/^vendor-/.test(f)).map(f => fs.readFileSync(R + '/js/' + f, 'utf8')).concat(fs.readFileSync(R + '/index.html', 'utf8')).join('\n');
const words = new Set(src.match(/[A-Za-z_][\w-]*/g)), pre = new Set();
src.replace(/['"`]([^'"`\n]*?)['"`]\s*\+/g, (m, s) => { const l = s.split(/[\s.#]+/).pop(); if(/^[A-Za-z_][\w-]*$/.test(l)) pre.add(l); }).replace(/([A-Za-z_][\w-]*)\$\{/g, (m, p) => pre.add(p));   /* أي بادئة بتتلزّق عليها قيمة */
const alive = t => words.has(t) || [...pre].some(p => (/-$/.test(p) || p.length > 3) && t.length > p.length && t.startsWith(p));
function dead(sel){ const s = T.generate(sel).replace(/\[[^\]]*\]/g, '').replace(/:(not|is|where|has)\((?:[^()]|\([^()]*\))*\)/g, ''); return (s.match(/[.#][A-Za-z_][\w-]*/g) || []).some(t => !alive(t.slice(1))); }
let n = 0, saved = 0; const names = new Set();
for(const f of fs.readdirSync(R + '/css').filter(x => /\.css$/.test(x)).sort()){
  const p = R + '/css/' + f, css = fs.readFileSync(p, 'utf8'), cuts = [];
  T.walk(T.parse(css, { positions: true, parseValue: false }), { visit: 'Rule', enter(r){
    if(this.atrule && /keyframes/.test(this.atrule.name) || !r.prelude.children) return;
    const all = r.prelude.children.toArray(); if(!all.every(dead)) return;
    all.forEach(s => (T.generate(s).match(/[.#][A-Za-z_][\w-]*/g) || []).forEach(t => { if(!alive(t.slice(1))) names.add(t); }));
    let e = r.loc.end.offset; const lineStart = r.loc.start.offset === 0 || css[r.loc.start.offset - 1] === '\n'; if(lineStart){ if(css[e] === '\r') e++; if(css[e] === '\n') e++; }
    cuts.push([r.loc.start.offset, e]);
  } });
  if(!cuts.length) continue; let out = css; cuts.sort((a, b) => b[0] - a[0]).forEach(c => { out = out.slice(0, c[0]) + out.slice(c[1]); });
  T.parse(out, { onParseError(e){ throw new Error(f + ': ' + e.message); } }); n += cuts.length; saved += css.length - out.length; console.log(f + ': ' + cuts.length); if(write) fs.writeFileSync(p, out);
}
console.log((write ? 'انحذف ' : 'ميت ') + n + ' قاعدة · ' + (saved / 1024).toFixed(1) + ' KB\n' + [...names].join(' '));
