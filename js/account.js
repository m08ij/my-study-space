/* ============================================================
   account.js — استرجاع الحساب برمز المزامنة (189)
   • شاشة البداية والإعدادات: «عندي حساب» ← اكتب/الصق الرمز ← معاينة شو فيه ← افتحه.
   • ما بيتغيّر إشي قبل ما نلاقي الحساب فعلاً (رمز غلط = رسالة واضحة، مش حساب جديد بصمت).
   • رموزك السابقة على هالجهاز بتضل محفوظة محلياً (ss_code_history) — كان تغيير الرمز يضيّع القديم نهائياً.
   ============================================================ */
(function(){
  'use strict';
  var W = window, d = document, HK = 'ss_code_history', MAX = 8;
  function esc(s){ return W.esc ? W.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
  function history_(){ try{ var a = JSON.parse(localStorage.getItem(HK) || '[]'); return Array.isArray(a) ? a.filter(function(x){ return x && /^[A-Z0-9]{6,32}$/.test(x.c); }) : []; }catch(e){ return []; } }
  function save(a){ try{ localStorage.setItem(HK, JSON.stringify(a.slice(0, MAX))); }catch(e){} }
  function hasData(s){ s = s || {}; return !!((s.courses || []).length || (s.tasks || []).length || (s.exams || []).length || Object.keys(s.timetable || {}).length || (s.semesterArchive || []).length); }
  function summary(s){ s = s || {}; return { n: String((s.profile || {}).name || '').slice(0, 40), k: (s.courses || []).length, t: (s.tasks || []).length, x: (s.exams || []).length, a: (s.semesterArchive || []).length }; }
  /* الرمز الحالي بيتسجّل لما يكون فيه بيانات (حتى لو تغيّر بعدين بنقدر نرجعله) */
  function remember(code, sp){ if(!code || !hasData(sp)) return; var m = summary(sp), a = history_().filter(function(x){ return x.c !== code; }); a.unshift({ c: code, n: m.n, k: m.k, at: Date.now() }); save(a); }
  function noteCurrent(){ try{ if(localStorage.getItem('ss_demo') === '1') return; if(W.SB && W.SB.getCode) remember(W.SB.getCode(), W.space); }catch(e){} }

  /* الرمز من أي نص: مكتوب بفراغات/شرطات، أو رسالة المشاركة كاملة («رمز المزامنة: ABCD…») */
  function parse(txt){
    var s = String(txt || ''), m = s.match(/رمز[^:：\n]*[:：]\s*([A-Za-z0-9\- ]{6,40})/); if(m) s = m[1];
    return s.replace(/[\s\-‎‏⁦-⁩]/g, '').toUpperCase();
  }
  /* الرموز المولّدة ما فيها I L O 0 1 أبداً — لو طلعوا، الأغلب قراءة غلط من الشاشة */
  function hint(c){ if(!c) return ''; if(/[^A-Z0-9]/.test(c)) return 'الرمز أحرف إنجليزية وأرقام بس.'; if(c.length < 6) return ''; if(/[ILO01]/.test(c)) return 'انتبه: رموزنا ما فيها O ولا 0 ولا I ولا L ولا 1. تأكد من هالحرف.'; if(c.length !== 6 && c.length !== 12) return 'الرمز عادةً 12 خانة (أو 6 للحسابات القديمة)، وإنت كاتب ' + c.length + '.'; return ''; }
  function ago(v){ var t = Date.parse(v); if(isNaN(t)) return ''; var n = Math.floor((Date.now() - t) / 864e5); return n < 1 ? 'اليوم' : n === 1 ? 'مبارح' : n < 30 ? 'قبل ' + window.nw(n, 'day') : new Date(t).toLocaleDateString('ar-JO-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function cnt(n, one, two, many){ return n === 1 ? one : n === 2 ? two : n + ' ' + many; }

  function apply(code, row){
    noteCurrent(); if(W.saveRestorePoint) W.saveRestorePoint('account');
    W.cloudSyncBlocked = true;   /* لحد إعادة التحميل: ما نرفع إشي لأي حساب */
    W.SB.setCode(code); W.applyServerData(row.data); remember(code, W.space);
    W.S.set('welcomeDone', true); try{ localStorage.setItem('ss_onboarding_done_v1', 'true'); }catch(e){}
    W.markSynced(row.updated_at); try{ location.reload(); }catch(e){}
  }

  function open(opts){
    opts = opts || {}; var old = d.getElementById('accBd'); if(old) old.remove();
    var cur = W.SB && W.SB.getCode ? W.SB.getCode() : '', prev = history_().filter(function(x){ return x.c !== cur; }), busy = false, found = null;
    var bd = d.createElement('div'); bd.className = 'modal-backdrop show acc-bd'; bd.id = 'accBd'; bd._trap = true;
    bd.innerHTML = '<div class="modal acc" role="dialog" aria-modal="true" aria-labelledby="accT"><h3 id="accT">افتح حسابي بالرمز</h3>' +
      '<p class="acc-p">اكتب رمز المزامنة، أو الصق الرسالة اللي بعثتها لحالك وبنطلّع الرمز منها. بتلاقيه على جهازك الثاني: الإعدادات ← رمز المزامنة.</p>' +
      '<div class="acc-row"><input id="accCode" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="search" maxlength="400" placeholder="ABCD2345EFGH" aria-label="رمز المزامنة" aria-describedby="accMsg"><button type="button" class="btn" id="accGo">دوّر عليه</button></div>' +
      '<div class="acc-msg" id="accMsg" role="status" aria-live="polite"></div><div id="accFound"></div>' +
      (prev.length ? '<div class="acc-prev"><b>حسابات انفتحت على هالجهاز</b>' + prev.map(function(x){ return '<button type="button" data-acc="' + esc(x.c) + '"><span><b>' + esc(x.n || 'بدون اسم') + '</b><small>' + cnt(x.k || 0, 'مادة وحدة', 'مادتين', 'مواد') + ' · ' + esc(ago(new Date(x.at).toISOString())) + '</small></span><bdi dir="ltr">' + esc(x.c.slice(0, 4)) + '••••</bdi></button>'; }).join('') + '</div>' : '') +
      '<div class="modal-actions"><button type="button" class="btn btn-ghost" id="accX">إغلاق</button>' + (opts.fresh ? '<button type="button" class="btn btn-ghost" id="accNew">اعمل رمز جديد لبياناتي</button>' : '') + '</div></div>';
    d.body.appendChild(bd);
    var Q = function(s){ return bd.querySelector(s); }, inp = Q('#accCode'), msg = Q('#accMsg'), go = Q('#accGo'), box = Q('#accFound');
    function close(){ d.removeEventListener('keydown', key, true); bd.remove(); }
    function key(e){ if(!bd.isConnected){ d.removeEventListener('keydown', key, true); return; } if(e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); close(); } }
    d.addEventListener('keydown', key, true);
    function say(t, lv){ msg.textContent = t || ''; msg.className = 'acc-msg ' + (lv || ''); }
    function set(v){ found = null; box.innerHTML = ''; inp.value = v; }
    function find(){
      if(busy) return; var c = parse(inp.value); inp.value = c; box.innerHTML = ''; found = null;
      if(!/^[A-Z0-9]{6,32}$/.test(c)){ say(hint(c) || 'اكتب الرمز كامل (6 خانات أو أكثر).', 'bad'); inp.focus(); return; }
      if(c === cur && hasData(W.space)){ say('هاد رمز الحساب المفتوح هلّق أصلاً.', 'ok'); return; }
      busy = true; go.disabled = true; say('عم ندوّر…');
      W.SB.loadCode(c).then(function(r){
        busy = false; go.disabled = false; if(!bd.isConnected) return;
        if(r.status === 'error'){ say('ما قدرنا نوصل للسحابة. تأكد من الإنترنت وجرّب كمان مرة.', 'bad'); return; }
        if(r.status !== 'ok' || !r.data || !r.data.space){ say('ما في حساب بهالرمز. ' + (hint(c) || 'راجعه حرف حرف على جهازك الثاني.'), 'bad'); return; }
        found = r; say(''); var m = summary(r.data.space), L = [cnt(m.k, 'مادة وحدة', 'مادتين', 'مواد'), cnt(m.t, 'مهمة وحدة', 'مهمتين', 'مهام'), cnt(m.x, 'امتحان', 'امتحانين', 'امتحانات')]; if(m.a) L.push(cnt(m.a, 'فصل مؤرشف', 'فصلين مؤرشفين', 'فصول مؤرشفة'));
        box.innerHTML = '<div class="acc-found"><span class="acc-av" aria-hidden="true">' + esc((m.n || '؟').charAt(0)) + '</span><div><b>' + esc(m.n || 'بدون اسم') + '</b><small>' + L.join(' · ') + '</small><small>آخر تعديل: ' + esc(ago(r.updated_at)) + '</small></div></div>' +
          (hasData(W.space) ? '<p class="acc-p">اللي على هالجهاز هلّق بينحفظ كنسخة، وحسابه بيضل بالقائمة هون لو بدك ترجعله.</p>' : '') + '<button type="button" class="btn acc-open" id="accOpen">افتح هالحساب</button>';
        Q('#accOpen').onclick = function(){ if(!found) return; this.disabled = true; this.textContent = 'عم نفتحه…'; apply(c, found); }; Q('#accOpen').focus();
      });
    }
    go.onclick = find; inp.onkeydown = function(e){ if(e.key === 'Enter'){ e.preventDefault(); find(); } };
    inp.oninput = function(){ if(found) set(inp.value); var c = parse(inp.value); say(hint(c), 'warn'); };
    inp.onpaste = function(e){ var t = (e.clipboardData && e.clipboardData.getData('text')) || ''; if(!t) return; e.preventDefault(); set(parse(t)); find(); };
    bd.querySelectorAll('[data-acc]').forEach(function(b){ b.onclick = function(){ set(b.getAttribute('data-acc')); find(); }; });
    Q('#accX').onclick = close; bd.onclick = function(e){ if(e.target === bd) close(); };
    var nw = Q('#accNew'); if(nw) nw.onclick = function(){ W.customConfirm('بنعمل رمز جديد وبتنرفع عليه بيانات هالجهاز. أجهزتك الثانية بتضل على الرمز القديم لحد ما تدخل الجديد فيها.', function(){ close(); noteCurrent(); W.SB.setCode(W.SB.genCode()); if(W.toast) W.toast('رمز جديد — عم نعيد التحميل', 'success'); setTimeout(function(){ location.reload(); }, 900); }, { title: 'رمز جديد', icon: '🔑', okLabel: 'اعمل رمز جديد', danger: false }); };
    setTimeout(function(){ if(bd.isConnected) inp.focus(); }, 80);
  }
  setTimeout(noteCurrent, 6000);
  d.addEventListener('visibilitychange', function(){ if(d.hidden) noteCurrent(); });
  d.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-account]'); if(b) open(); });
  W.Account = { open: open, parse: parse, hint: hint, history: history_, noteCurrent: noteCurrent, hasData: hasData };
})();
