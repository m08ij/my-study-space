/* ============================================================
   share-in.js — «شارك مع مساحتي» (190)
   أي نص/صورة/ملف بيوصل من برّا: مشاركة أندرويد (NativeApp.pullShared)، مشاركة الموقع المثبّت (share_target)،
   لصق صورة Ctrl+V أو إفلات ملف بأي صفحة (وبتطبيق ويندوز كمان).
   ما بنخمّن وما بنحفظ لحالنا: بنسألك وين تحطه، والحفظ بنفس نوافذ الموقع العادية.
   ============================================================ */
(function(){
  'use strict';
  var W = window, d = document;
  function esc(s){ return W.esc ? W.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }

  /* نص المشاركة: أول سطر مفيد = العنوان، والرابط لحاله */
  function split(txt){
    var s = String(txt || '').replace(/\r/g, '').trim().slice(0, 4000), m = s.match(/https?:\/\/[^\s<>"']+/i), url = m ? m[0].replace(/[.,،)\]]+$/, '') : '';
    var lines = s.split('\n').map(function(l){ return l.replace(/https?:\/\/[^\s<>"']+/ig, '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var title = lines[0] || ''; if(title.length > 120) title = title.slice(0, 118).replace(/\s\S*$/, '') + '…';
    return { title: title || (url ? url.replace(/^https?:\/\/(www\.)?/i, '').slice(0, 60) : ''), url: url, body: s };
  }
  function dataUrlToFile(u, name){
    var m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(u || '')); if(!m) return null;
    var bin = W.atob(m[2]), a = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new W.File([a], name || ('مشاركة.' + (m[1] === 'image/png' ? 'png' : m[1] === 'image/webp' ? 'webp' : 'jpg')), { type: m[1] });
  }

  function sheet(title, preview, opts){
    var old = d.getElementById('shInBd'); if(old) old.remove();
    var bd = d.createElement('div'); bd.className = 'modal-backdrop show'; bd.id = 'shInBd'; bd._trap = true;
    bd.innerHTML = '<div class="modal shin" role="dialog" aria-modal="true" aria-labelledby="shInT"><h3 id="shInT">' + esc(title) + '</h3>' + preview +
      '<div class="shin-list">' + opts.map(function(o, i){ return '<button type="button" data-shi="' + i + '"><b>' + esc(o.t) + '</b><small>' + esc(o.s) + '</small></button>'; }).join('') + '</div>' +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" id="shInX">إلغاء</button></div></div>';
    d.body.appendChild(bd);
    function close(){ d.removeEventListener('keydown', key, true); bd.remove(); }
    function key(e){ if(!bd.isConnected){ d.removeEventListener('keydown', key, true); return; } if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(); } }
    d.addEventListener('keydown', key, true);
    bd.onclick = function(e){ if(e.target === bd) close(); }; bd.querySelector('#shInX').onclick = close;
    [].forEach.call(bd.querySelectorAll('[data-shi]'), function(b){ b.onclick = function(){ close(); opts[+b.getAttribute('data-shi')].f(); }; });
    var f = bd.querySelector('[data-shi]'); if(f) f.focus();
  }

  function onText(txt){
    var PG = W.PortalGrades, pr = PG ? PG.parseText(txt) : []; if(pr.length){ PG.open(pr); return true; }   /* (194) جدول علامات البوابة: بينفتح للمراجعة */
    if(W.ExamImport && W.ExamImport.openText && W.ExamImport.openText(txt)) return true;   /* (198) جدول الامتحانات */
    var p = split(txt); if(!p.title) return false;
    var opts = [
      { t: 'مهمة', s: 'بنفهم الموعد والمادة من النص، وبتراجعها قبل الحفظ', f: function(){ var q = W.parseQuickCapture ? W.parseQuickCapture(p.title) : null; if(W.switchTab) W.switchTab('tasks'); setTimeout(function(){ W.addTask({ title: (q && q.type === 'task' && q.title) || p.title, due: (q && q.type === 'task' && q.due) || '', course: courseIn(p.body) }); }, 200); } },
      { t: 'ملاحظة لمادة', s: 'النص كامل مع الرابط', f: function(){ if(W.addCourseNote) W.addCourseNote(courseIn(p.body) || undefined, p.body); } }
    ];
    var td = W.TextDates ? W.TextDates.find(txt).length : 0;   /* (195) إعلان فيه مواعيد: أول خيار */
    if(td) opts.unshift({ t: td === 1 ? 'الموعد اللي بالنص' : td === 2 ? 'الموعدين اللي بالنص' : 'كل المواعيد اللي بالنص', s: 'امتحانات وواجبات بتواريخها، وبتراجعها قبل الإضافة', f: function(){ W.TextDates.open(txt); } });
    if(W.Assistant && W.Assistant.open) opts.push({ t: 'اسأل المساعد عنه', s: 'بينفتح المساعد والنص جاهز، وإنت بتبعثه', f: function(){ W.Assistant.open(''); setTimeout(function(){ var i = d.querySelector('#aiPanel input, #aiPanel textarea'); if(i){ i.value = p.body.slice(0, 1500); i.focus(); } }, 250); } });
    sheet('وين أحط هالنص؟', '<div class="shin-prev">' + esc(p.body.slice(0, 220)) + (p.body.length > 220 ? '…' : '') + '</div>', opts);
    return true;
  }
  function courseIn(t){ var hit = ''; ((W.space || {}).courses || []).forEach(function(c){ if(!hit && c && c.name && String(t).indexOf(c.name) > -1) hit = c.name; }); return hit; }

  function onFiles(files){
    var list = [].slice.call(files || []).filter(Boolean); if(!list.length) return false;
    var imgs = list.filter(function(f){ return /^image\/(png|jpe?g|webp)$/.test(f.type); }), all = imgs.length === list.length, opts = [];
    if(all && W.ExamImport && W.ExamImport.fromFiles) opts.push({ t: 'امتحانات أو علامات', s: 'بنقرأ التواريخ أو العلامات وبتراجعها', f: function(){ W.ExamImport.fromFiles(list); } });
    if(all && W.OcrImport && W.OcrImport.handleFiles) opts.push({ t: 'جدول محاضرات', s: 'بنقرأ المواد والأوقات وبتراجعها', f: function(){ if(W.switchTab) W.switchTab('timetable'); W.OcrImport.handleFiles(list, W.OcrImport.afterRows); } });
    if(((W.space || {}).courses || []).length && W.openUploadHub) opts.push({ t: list.length > 1 ? 'ملفات لمادة' : 'ملف لمادة', s: 'بيترفع لملفات المادة اللي بتختارها', f: function(){ W.openUploadHub(null, list); } });
    if(!opts.length){ if(W.toast) W.toast('ضيف مادة أول، وبعدها بتقدر ترفعلها ملفات', 'info', 3000); return false; }
    var url = ''; try{ if(imgs.length && W.URL && W.URL.createObjectURL) url = W.URL.createObjectURL(imgs[0]); }catch(e){}
    sheet(all ? (list.length > 1 ? 'شو بهالصور؟' : 'شو بهالصورة؟') : 'وين أحط الملف؟', (url ? '<img class="shin-img" src="' + esc(url) + '" alt="الصورة اللي وصلت">' : '<div class="shin-prev">' + esc(list.map(function(f){ return f.name; }).join('، ').slice(0, 200)) + '</div>'), opts);
    if(url) setTimeout(function(){ try{ W.URL.revokeObjectURL(url); }catch(e){} }, 60000);
    return true;
  }
  function handle(x){ if(!x) return false; if(x.files && x.files.length) return onFiles(x.files); if(x.image){ var f = dataUrlToFile(x.image); return f ? onFiles([f]) : false; } return x.text ? onText(x.text) : false; }

  function busy(){ return !!d.querySelector('.modal-backdrop,.hub-sheet-backdrop,.ocri-overlay,.stt-backdrop,.fx-study,.welcome-overlay.show,#aiPanel.show'); }
  /* وصل إشي من برّا وفي نافذة مفتوحة: ما بنطلع فوقها، بنستنى لتتسكّر */
  function deliver(x, tries){
    if(!x || !(x.text || x.image || x.files)) return;
    if(!busy()){ handle(x); return; }
    if(!tries && W.toast) W.toast('وصلني اللي شاركته. سكّر النافذة المفتوحة وبسألك وين أحطه', 'info', 5000);
    if((tries || 0) < 200) setTimeout(function(){ deliver(x, (tries || 0) + 1); }, 1500);
  }
  function typing(t){ return !!(t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)); }
  function imageView(){ var v = W.FocusUI && W.FocusUI.view ? W.FocusUI.view() : ''; return v === 'timetable' || v === 'next'; }   /* هناك ocr-import.js بيستلم الصورة مباشرة كجدول */

  d.addEventListener('paste', function(e){
    if(e.defaultPrevented || busy() || imageView()) return;
    var tx = e.clipboardData && e.clipboardData.getData && !typing(e.target) ? e.clipboardData.getData('text') : ''; if(tx && W.ExamImport && W.ExamImport.openText && W.ExamImport.openText(tx)){ e.preventDefault(); return; }
    var fs = e.clipboardData && e.clipboardData.files; if(!fs || !fs.length || (typing(e.target) && e.clipboardData.getData('text'))) return;
    if(onFiles(fs)) e.preventDefault();
  });
  function dragFiles(e){ var t = e.dataTransfer && e.dataTransfer.types; return !!t && [].indexOf.call(t, 'Files') > -1; }
  d.addEventListener('dragover', function(e){ if(dragFiles(e)) e.preventDefault(); });   /* بدونها المتصفح بيترك الموقع وبيفتح الملف */
  d.addEventListener('drop', function(e){ if(!dragFiles(e)) return; var done = e.defaultPrevented; e.preventDefault(); if(done || busy() || imageView()) return; onFiles(e.dataTransfer.files); });

  /* الموقع المثبّت (بدون APK): sw.js بيخزّن اللي انبعث مؤقتاً وبيفتح ?shared=1 */
  function fromSw(){
    var q; try{ q = new W.URLSearchParams(W.location.search); }catch(e){ return; }
    if(q.get('shared') !== '1' || !W.caches) return;
    try{ var u = new W.URL(W.location.href); u.searchParams.delete('shared'); W.history.replaceState(W.history.state, '', u.pathname + u.search + u.hash); }catch(e){}
    W.caches.open('ss-shared').then(function(c){ return Promise.all([c.match('text'), c.match('file')]).then(function(r){
      return Promise.all([r[0] ? r[0].text() : '', r[1] ? r[1].blob() : null]).then(function(v){ return W.caches.delete('ss-shared').then(function(){ deliver(v[1] ? { files: [new W.File([v[1]], decodeURIComponent(r[1].headers.get('x-name') || 'image.jpg'), { type: v[1].type })] } : { text: v[0] }); }); });
    }); }).catch(function(){});
  }
  setTimeout(fromSw, 1500);
  W.ShareIn = { handle: handle, deliver: deliver, split: split, dataUrlToFile: dataUrlToFile };
})();
