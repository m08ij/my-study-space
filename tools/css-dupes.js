/* يشيل خصائص مكتوبة مرتين لنفس المحدِّد بالضبط وبنفس الـ@media (أو الأخيرة بلا @media): الأخيرة بترتيب التحميل دايماً بتغلب، فالأولى بلا أثر.
   node tools/css-dupes.js          = تقرير فقط
   node tools/css-dupes.js --write  = يعدّل css/*.css (جراحياً، بلا إعادة تنسيق)
   ما بيلمس: قيم ممكن متصفح قديم ما يفهمها (color-mix/dvh/oklch/env/:has) لأن الأولى بتكون احتياط، ولا !important مغلوبة بعادية */
const fs = require('fs'), path = require('path'), T = require('./node_modules/css-tree');
const R = path.resolve(__dirname, '..'), write = process.argv.includes('--write'), NEW = /color-mix|dvh|svh|lvh|oklch|env\(|min\(|max\(|clamp\(|conic|-webkit-|image-set|fit-content|clip\b/;
const order = (fs.readFileSync(R + '/index.html', 'utf8').match(/css\/[\w-]+\.css/g) || []).filter((x, i, a) => a.indexOf(x) === i), all = [], src = {};
order.forEach(f => {
  const css = src[f] = fs.readFileSync(R + '/' + f, 'utf8');
  (function go(list, ctx){ list.forEach(n => {
    if(n.type === 'Atrule'){ if(!/^(media|supports)$/.test(n.name)) return; if(n.block) go(n.block.children.toArray(), ctx + '@' + n.name + T.generate(n.prelude)); return; }
    if(n.type !== 'Rule' || !n.block) return; const sel = T.generate(n.prelude); if(/:has|::-|:-moz|:-webkit/.test(sel)) return;
    const ds = n.block.children.toArray(); ds.forEach((d, i) => { if(d.type === 'Declaration') all.push({ f, ctx, sel, p: d.property, v: T.generate(d.value), imp: !!d.important, s: d.loc.start.offset, e: d.loc.end.offset, rule: n, last: i === ds.length - 1, i: all.length }); });
  }); })(T.parse(css, { positions: true }).children.toArray(), '');
});
const seen = {}, cuts = {}; let n = 0;
for(let i = all.length - 1; i >= 0; i--){
  const d = all[i], ks = [d.ctx + '|' + d.sel + '|' + d.p, '|' + d.sel + '|' + d.p], w = ks.map(k => seen[k]).filter(x => x && x.rule !== d.rule && (x.imp || !d.imp));
  if(w.length && !/^--/.test(d.p)){ (cuts[d.f] = cuts[d.f] || []).push(d); n++; continue; }
  const k = ks[0]; if(!NEW.test(d.v) && (!seen[k] || (d.imp && !seen[k].imp))) seen[k] = d;
}
let bytes = 0; Object.keys(cuts).forEach(f => {
  let css = src[f]; const byRule = new Map(); cuts[f].forEach(d => { if(!byRule.has(d.rule)) byRule.set(d.rule, []); byRule.get(d.rule).push(d); });
  const ops = []; byRule.forEach((ds, r) => { const tot = r.block.children.toArray().filter(x => x.type === 'Declaration').length;
    if(ds.length === tot){ let e = r.loc.end.offset; if(css[e] === '\r') e++; if(css[e] === '\n' && (r.loc.start.offset === 0 || css[r.loc.start.offset - 1] === '\n')) e++; ops.push([r.loc.start.offset, e]); }
    else ds.forEach(d => { let e = d.e; if(css[e] === ';') e++; ops.push([d.s, e]); }); });
  ops.sort((a, b) => b[0] - a[0]).forEach(o => { bytes += o[1] - o[0]; css = css.slice(0, o[0]) + css.slice(o[1]); });
  T.parse(css, { onParseError(e){ throw new Error(f + ': ' + e.message); } }); console.log(f + ': ' + cuts[f].length); if(write) fs.writeFileSync(R + '/' + f, css);
});
console.log((write ? 'انحذف ' : 'مكرر ') + n + ' خاصية · ' + (bytes / 1024).toFixed(1) + ' KB');
