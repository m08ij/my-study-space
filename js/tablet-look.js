/* ============================================================
   tablet-look.js — «ثيم التابلت» (195)
   شاشة التابلت الرئيسية (tab.kufiya.home) بتعطي شكلها لتطبيق أندرويد 2.4+، وهو بيمرّره هون: لون التمييز، ألوان النص، وصورة صغيرة مغبّشة للخلفية.
   اللوحة بتنحسب من اللون نفسه (مش ذهبي ثابت). بدون هالشاشة الثيم مش موجود أصلاً، وcss/tablet.css ما بيتحمّل.
   clean/shades نقيّين.
   ============================================================ */
(function(W){
  'use strict';
  var KEY = 'ss_tab_look', HEX = /^#[0-9a-f]{6}$/i;
  function rgb(h){ var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hex(c){ return '#' + c.map(function(v){ return ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t){ return a.map(function(v, i){ return v + (b[i] - v) * t; }); }
  function lum(c){ var l = c.map(function(v){ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; }
  function con(a, b){ var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  /* اللي جاي من تطبيق ثاني: بنقبل ألوان وصورة jpeg صغيرة بس، وأي إشي غيرهم بينرفض */
  function clean(raw){
    var o = raw; if(typeof o === 'string'){ try{ o = JSON.parse(o); }catch(e){ return null; } } if(!o || typeof o !== 'object') return null;
    var r = {}, ok = ['accent', 'ink', 'soft', 'dim'].every(function(k){ r[k] = String(o[k] || '').toLowerCase(); return HEX.test(r[k]); }); if(!ok) return null;
    r.haze = typeof o.haze === 'string' && o.haze.length < 80000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(o.haze) ? o.haze : '';
    r.bright = r.haze ? Math.max(0, Math.min(255, +o.bright >= 0 ? +o.bright : 255)) : 0; return r;
  }
  function until(c, to, bg, min){ for(var t = 0; t < 1; t += .04){ var x = mix(c, to, t); if(con(x, bg) >= min) return x; } return to; }
  /* veil = قديش أسود فوق الصورة (55% زي الشاشة، وأغمق إذا الصورة فاتحة). card = أفتح نقطة ممكنة تحت النص */
  function shades(l){
    var W3 = [255, 255, 255], K = [0, 0, 0], ink = until(rgb(l.ink), W3, K, 12), veil = .55, card, g = [l.bright, l.bright, l.bright];
    for(;;){ card = mix(mix(g, K, veil), W3, .12); if(con(ink, card) >= 9 || veil >= .9) break; veil += .03; }
    var ac = until(rgb(l.accent), W3, card, 5.4), deep = until(rgb(l.accent), K, W3, 4.8);
    return { veil: Math.round(veil * 100) / 100, ink: hex(ink), soft: hex(until(rgb(l.soft), W3, card, 5.5)), dim: hex(until(rgb(l.dim), W3, card, 5.4)), ac: hex(ac), on: hex(con(ac, [20, 18, 16]) >= con(ac, W3) ? [20, 18, 16] : W3), deep: hex(deep), hero: hex(mix(deep, K, .55)) };
  }
  /* «الكوفية»: ثيم ثابت لكل الأجهزة، نفس ألوان التابلت لما يكون على الكوفية. bright = أفتح نقطة بالخلفية، عشان التباين */
  var RED = '#ff4a50', KUF = shades({ accent: '#f5f3ef', ink: '#f5f3ef', soft: '#c3bfb7', dim: '#9a968e', bright: 60 }), kr = shades({ accent: RED, ink: '#f5f3ef', soft: '#c3bfb7', dim: '#9a968e', bright: 60 });
  KUF.red = RED; KUF.deep = kr.deep; KUF.hero = kr.hero; KUF.haze = '';
  var api = { kufiya: KUF, clean: clean, shades: shades, contrast: function(a, b){ return con(rgb(a), rgb(b)); } };
  if(typeof module === 'object' && module.exports){ module.exports = api; return; }

  var d = W.document, now = null, last = '';
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function set(k, v){ try{ if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){} }
  function css(){ if(d.getElementById('tabletCss')) return; var l = d.createElement('link'); l.id = 'tabletCss'; l.rel = 'stylesheet'; l.href = 'css/tablet.css?v=' + (W.APP_BUILD || '1'); d.head.appendChild(l); }
  /* (196) صفحات التابلت: ملف لحاله، بينطلب بس لما الشاشة موجودة. focus.js لازم يكون جاهز قبله */
  function pages(){ if(d.getElementById('tabletPages')) return; if(!W.FocusUI || !W.FocusUI.kit){ if(d.readyState !== 'complete') W.addEventListener('load', pages, { once: true }); return; } var v = '?v=' + (W.APP_BUILD || '1'), l = d.createElement('link'), s = d.createElement('script'); l.rel = 'stylesheet'; l.href = 'css/tablet-pages.css' + v; s.id = 'tabletPages'; s.src = 'js/tablet-pages.js' + v; l.onload = l.onerror = function(){ d.head.appendChild(s); }; d.head.appendChild(l); }
  /* look = null: الشاشة انحذفت أو التطبيق مش عليها ← بنرجع للثيم العادي، واختيارك بينحفظ */
  function use(raw){
    var l = clean(raw), j = l ? JSON.stringify(l) : ''; if(j === last) return; last = j; set(KEY, j || null);
    now = l ? Object.assign({ haze: l.haze }, shades(l)) : null; if(now) { css(); pages(); }
    /* أول مرة: بيصير الأساسي على التابلت، إلا إذا مختار ثيم غير الأساسي. بعدها اختيارك هو اللي بيمشي */
    if(now && get('ss_tab_seen') !== '1'){ set('ss_tab_seen', '1'); if((get('ss_fx_pal') || 'hashem') === 'hashem') set('ss_fx_pal', 'tablet'); }
    if(W.FocusUI && W.FocusUI.look) W.FocusUI.look();
  }
  api.get = function(){ return now; }; api.use = use; api.css = css; W.TabletLook = api;
  if(get('ss_fx_pal') === 'kufiya') css();
  var c = clean(get(KEY)); if(c){ last = JSON.stringify(c); now = Object.assign({ haze: c.haze }, shades(c)); css(); pages(); }   /* آخر شكل محفوظ: بيفتح فيه فوراً بلا وميض */
})(typeof window !== 'undefined' ? window : this);
