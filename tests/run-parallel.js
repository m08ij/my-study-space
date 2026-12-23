/* تشغيل المجموعات بالتوازي (كل مجموعة عملية منفصلة): node run-parallel.js [quick] [عدد] — نفس فحوص run-all.js بالضبط بس أسرع */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'run-all.js'), 'utf8'), quick = process.argv.includes('quick');
const all = [...new Set([...src.matchAll(/\{ name: '([\w-]+)'/g)].map(m => m[1]))];
const q = [...src.match(/const QUICK = \[([^\]]*)\]/)[1].matchAll(/'([\w-]+)'/g)].map(m => m[1]);
const list = (quick ? q : all).slice(), N = +(process.argv.find(a => /^\d+$/.test(a)) || Math.max(2, Math.min(6, require('os').cpus().length - 2)));
let pass = 0, fail = 0, live = 0; const bad = [], t0 = Date.now();
function next(){
  if(!list.length){ if(!live){ console.log('الإجمالي: ' + pass + ' ناجح، ' + fail + ' فاشل · ' + Math.round((Date.now() - t0) / 1000) + ' ث'); process.exit(fail ? 1 : 0); } return; }
  const name = list.shift(); let out = ''; live++;
  const c = spawn(process.execPath, [path.join(__dirname, 'run-all.js'), name]); c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
  c.on('close', () => { live--; const m = out.match(/الإجمالي: (\d+) ناجح، (\d+) فاشل/); if(m){ pass += +m[1]; fail += +m[2]; } else { fail++; } if(!m || +m[2]){ console.log('✗ ' + name + '\n' + out.split('\n').filter(l => /false|فشل|✗|Error|errs/.test(l)).slice(0, 8).join('\n')); } next(); });
}
for(let i = 0; i < N; i++) next();
