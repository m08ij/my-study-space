/* ============================================================
   📱 pwa.js — Service Worker + Install Prompt + Sync Button
   ============================================================ */
(function(){
  'use strict';

  function registerSW(){
    if(!('serviceWorker' in navigator)) return;
    if(location.protocol !== 'https:' && location.hostname !== 'localhost'){
      console.warn('⚠️ Service Worker يحتاج HTTPS');
      return;
    }
    /* عند استلام نسخة جديدة من الـ SW لجلسة كانت مفتوحة بنسخة قديمة: أعد التحميل مرة واحدة، إلا إذا كان المستخدم يكتب/نافذة مفتوحة فنكتفي بتنبيه */
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function(){
      if(!hadController) return;
      try{ if(Date.now() - (+sessionStorage.getItem('ss_sw_reloaded') || 0) < 60000) return; }catch(e){ return; }   /* حارس من التكرار */
      waiting = true; swap(Date.now() - born < 15000);
    });
    /* (198) تطبيق الويندوز والتلفون بيضلوا فاتحين أيام، وكانوا يضلوا على النسخة القديمة. بنفحص لما ترجع للصفحة بس (مرة كل 10 دقايق بالكثير)،
       والتحديث بيصير والصفحة مخفية، أو بعد 20 ثانية بلا لمس، ومش فوق نافذة أو كتابة أو جلسة تركيز. */
    var born = Date.now(), waiting = false, touched = 0, checked = Date.now(), timer = 0, reg0 = null;
    function busy(){ var a = document.activeElement; return !!(a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) || !!document.querySelector('.modal-backdrop, .hub-sheet-backdrop, .stt-backdrop, .ocri-overlay, .fx-study, .welcome-overlay.show, #aiPanel.show, .ss-tour-card'); }
    function swap(now){
      if(!waiting) return; clearTimeout(timer);
      if(busy() || !(now || document.hidden || Date.now() - touched > 20000)){ timer = setTimeout(swap, 10000); return; }
      waiting = false; try{ sessionStorage.setItem('ss_sw_reloaded', String(Date.now())); }catch(e){ return; } location.reload();
    }
    function check(){ if(document.hidden){ swap(); return; } if(!reg0 || Date.now() - checked < 600000) return; checked = Date.now(); reg0.update().catch(function(){}); }
    ['pointerdown', 'keydown', 'wheel'].forEach(function(t){ document.addEventListener(t, function(){ touched = Date.now(); }, { passive: true, capture: true }); });
    document.addEventListener('visibilitychange', check); window.addEventListener('focus', check);
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .then(function(reg){ reg0 = reg; console.log('✅ SW registered:', reg.scope); })
      .catch(function(err){ console.warn('SW registration failed:', err); });
  }

  var deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', function(e){
    e.preventDefault();
    deferredPrompt = e;
    var btn = document.getElementById('pwaInstallBtn');
    if(btn) btn.style.display = 'flex';
  });

  window.addEventListener('appinstalled', function(){
    var btn = document.getElementById('pwaInstallBtn');
    if(btn) btn.style.display = 'none';
    if(window.toast) window.toast('🎉 تم تثبيت التطبيق', 'success', 2500);
  });

  function bindInstallBtn(){
    var btn = document.getElementById('pwaInstallBtn');
    if(!btn || btn._pwaBound) return;
    btn._pwaBound = true;
    btn.addEventListener('click', async function(){
      var menu = document.getElementById('settingsMenu');
      if(menu) menu.classList.remove('show');
      if(!deferredPrompt){
        if(window.toast) window.toast('التطبيق مثبت بالفعل أو غير مدعوم', 'info', 2200);
        return;
      }
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      btn.style.display = 'none';
    });
  }

  function bindSyncBtn(){
    var btn = document.getElementById('syncCodeBtn');
    if(!btn || btn._syncBound) return;
    btn._syncBound = true;
    btn.addEventListener('click', function(){
      var menu = document.getElementById('settingsMenu');
      if(menu) menu.classList.remove('show');
      if(window.SB && window.SB.showSyncPanel) window.SB.showSyncPanel();
      else if(window.toast) window.toast('خدمة المزامنة غير متوفرة', 'warn', 2200);
    });
  }

  function init(){
    registerSW();
    setTimeout(bindInstallBtn, 400);
    setTimeout(bindSyncBtn, 400);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();