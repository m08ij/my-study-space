/* ينسخ تطبيق ويندوز المبني إلى win/ (للنشر عبر GitHub Pages) ويكتب win/version.json.
   الاستخدام: powershell -File ../studyspace-windows/build.ps1  ثم  node tools/release-win.js "ملاحظة1|ملاحظة2"  ثم النشر العادي.
   الملاحظات (حتى 5) بتطلع بنافذة «في نسخة جديدة» جوّا التطبيق (من 1.2: بيفحص وبينزّل وبيركّب لحاله؛ لازم ترفع Version بـProgram.cs).
   (تحديثات الموقع ما بتحتاج هذا: التطبيق بيفتح الموقع المنشور) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const proj = path.resolve(__dirname, '..', '..', 'studyspace-windows'), exe = path.join(proj, 'dist', 'StudySpace.exe');
if(!fs.existsSync(exe)){ console.error('✗ ما لقيت ' + exe + ' — شغّل build.ps1 أول'); process.exit(1); }
const version = /const string Version = "([\d.]+)"/.exec(fs.readFileSync(path.join(proj, 'Program.cs'), 'utf8'))[1];
const buf = fs.readFileSync(exe), dir = path.resolve(__dirname, '..', 'win'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'StudySpace.exe'), buf);
fs.writeFileSync(path.join(dir, 'version.json'), JSON.stringify({ version, url: 'win/StudySpace.exe', sha256: crypto.createHash('sha256').update(buf).digest('hex'), size: buf.length, notes: (process.argv[2] || '').split('|').map(s => s.trim()).filter(Boolean).slice(0, 5), date: new Date().toISOString().slice(0, 10) }, null, 2) + '\n');
console.log('✓ win/StudySpace.exe ' + version + ' — ' + Math.round(buf.length / 1024) + ' KB');
