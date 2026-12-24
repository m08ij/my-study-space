/* أسماء غير معرّفة بملفات js/ (زي «mm» اللي وقّف أزرار الإعدادات بـ189): node tools/undef-check.js [مجلد المشروع]
   بيقرأ الكود (acorn) وبيتبع النطاقات؛ أي اسم مش معرّف بنطاقه، ولا window.X بأي ملف، ولا من المتصفح = خطأ. bundle.js بيشغّله قبل كل بناء. */
const fs = require('fs'), path = require('path'), acorn = require('acorn');
const BROWSER = new Set(('window document navigator location history localStorage sessionStorage indexedDB caches console self globalThis undefined NaN Infinity Object Array String Number Boolean Math Date JSON RegExp Error TypeError RangeError SyntaxError Promise Map Set WeakMap WeakSet Symbol Proxy Reflect Intl BigInt parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent encodeURI decodeURI escape unescape atob btoa setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame requestIdleCallback cancelIdleCallback queueMicrotask fetch Request Response Headers FormData Blob File FileReader URL URLSearchParams AbortController AbortSignal Event CustomEvent KeyboardEvent MouseEvent MutationObserver IntersectionObserver ResizeObserver PerformanceObserver performance Notification Image Audio AudioContext Option Element HTMLElement Node NodeFilter NodeList DOMParser XMLSerializer DOMException matchMedia getComputedStyle alert confirm prompt open close print scrollTo innerWidth innerHeight devicePixelRatio crypto TextEncoder TextDecoder ArrayBuffer DataView Uint8Array Uint8ClampedArray Uint16Array Uint32Array Int32Array Float32Array DecompressionStream CompressionStream ReadableStream createImageBitmap OffscreenCanvas CSS screen BroadcastChannel WebSocket Worker structuredClone module exports require define eval arguments').split(' '));

function names(p, out){ if(!p) return; if(p.type === 'Identifier') out.push(p.name); else if(p.type === 'ObjectPattern') p.properties.forEach(q => names(q.value || q.argument, out)); else if(p.type === 'ArrayPattern') p.elements.forEach(q => names(q, out)); else if(p.type === 'AssignmentPattern') names(p.left, out); else if(p.type === 'RestElement') names(p.argument, out); }
const isFn = n => /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(n.type);
const kids = n => Object.keys(n).filter(k => k !== 'type').flatMap(k => Array.isArray(n[k]) ? n[k] : [n[k]]).filter(x => x && typeof x.type === 'string');
/* var والدوال بتنرفع لنطاق الدالة (بنعامل let/const زيها: بيكفينا «معرّف أو لأ») */
function hoist(n, set){ kids(n).forEach(c => { if(c.type === 'VariableDeclaration') c.declarations.forEach(d => { const o = []; names(d.id, o); o.forEach(x => set.add(x)); }); if((c.type === 'FunctionDeclaration' || c.type === 'ClassDeclaration') && c.id) set.add(c.id.name); if(!isFn(c)) hoist(c, set); }); }

function scan(files){
  const trees = files.map(f => ({ f, ast: acorn.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script', locations: true }) })), shared = new Set(), bad = [];
  trees.forEach(({ ast }) => { hoist(ast, shared); (function w(n){ if(n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed && n.left.object.type === 'Identifier' && /^(window|W|w|root|self|global|globalThis)$/.test(n.left.object.name)) shared.add(n.left.property.name); kids(n).forEach(w); })(ast); });
  trees.forEach(({ f, ast }) => {
    const has = (n, sc) => sc.some(s => s.has(n)) || shared.has(n) || BROWSER.has(n);
    (function walk(n, sc){
      if(isFn(n)){ const s = new Set(), o = []; n.params.forEach(p => names(p, o)); o.forEach(x => s.add(x)); if(n.id) s.add(n.id.name); hoist(n, s); sc = [s].concat(sc); }
      if(n.type === 'CatchClause' && n.param){ const o = []; names(n.param, o); sc = [new Set(o)].concat(sc); }
      if(n.type === 'Identifier'){ if(!has(n.name, sc)) bad.push(path.basename(f) + ':' + n.loc.start.line + ' ' + n.name); return; }
      if(n.type === 'UnaryExpression' && n.operator === 'typeof' && n.argument.type === 'Identifier') return;
      if(n.type === 'MemberExpression'){ walk(n.object, sc); if(n.computed) walk(n.property, sc); return; }
      if(n.type === 'Property' || n.type === 'MethodDefinition' || n.type === 'PropertyDefinition'){ if(n.computed) walk(n.key, sc); if(n.value) walk(n.value, sc); return; }
      if(/^(LabeledStatement|BreakStatement|ContinueStatement)$/.test(n.type)){ if(n.body) walk(n.body, sc); return; }
      kids(n).forEach(c => walk(c, sc));
    })(ast, []);
  });
  return [...new Set(bad)];
}
module.exports = { scan };
if(require.main === module){
  const root = path.resolve(process.argv[2] || path.join(__dirname, '..')), dir = path.join(root, 'js'), files = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && !/^vendor-/.test(f)).map(f => path.join(dir, f));
  const bad = scan(files); console.log(bad.length ? '✗ أسماء غير معرّفة:\n' + bad.join('\n') : '✓ ' + files.length + ' ملف: كل الأسماء معرّفة'); process.exit(bad.length ? 1 : 0);
}
