/* ============================================================
   Homelab Dashboard (community) · assets/js/theme.js
   Theme switcher — sets data-theme on <html>, persists the
   choice in localStorage ('homelab-theme'), syncs the header
   switcher buttons and the browser chrome colour.
   The <head> boot script in index.html applies the stored
   theme before first paint; this file owns everything after.

   Per-theme tile copy — every service card and host tile
   description (<p data-copy="…">) swaps wording with the
   theme. The wording lives in the CONFIG, not in this file:
     · cyberpunk — the description from the config, captured
       from the DOM at startup and restored verbatim
     · tamriel   — data-copy-tamriel (falls back to description)
     · midnight / terminal / synthwave
                 — data-copy-plain (falls back to description)
   Because tiles are rendered from config after this file
   loads, dashboard.js calls window.__refreshThemeCopy()
   after rendering so the copy is re-collected and applied.
   Classic script (no modules) — loaded at end of <body>.
   ============================================================ */

(function(){
  var KEY='homelab-theme';
  // Also honour the theme saved by the original dashboard, so
  // anyone migrating keeps their choice.
  var LEGACY_KEY='dcskells-theme';
  var THEMES={
    cyberpunk:{scheme:'dark', chrome:'#05060a'},
    midnight:{scheme:'dark', chrome:'#0a0e16'},
    terminal:{scheme:'dark', chrome:'#020604'},
    synthwave:{scheme:'dark', chrome:'#160a2b'},
    tamriel:{scheme:'dark', chrome:'#171a1e'}
  };
  var btns=[].slice.call(document.querySelectorAll('[data-theme-btn]'));
  var meta=document.querySelector('meta[name="theme-color"]');

  var copyEls=[];
  var copyCyber={};
  function collectCopy(){
    copyEls=[].slice.call(document.querySelectorAll('[data-copy]'));
    copyCyber={};
    copyEls.forEach(function(el){ copyCyber[el.getAttribute('data-copy')]=el.innerHTML; });
  }
  function applyCopy(name){
    copyEls.forEach(function(el){
      var html;
      if (name==='cyberpunk') html=copyCyber[el.getAttribute('data-copy')];
      else if (name==='tamriel') html=el.getAttribute('data-copy-tamriel') || copyCyber[el.getAttribute('data-copy')];
      else html=el.getAttribute('data-copy-plain') || copyCyber[el.getAttribute('data-copy')];
      if (html!=null && el.innerHTML!==html) el.innerHTML=html;
    });
  }
  // Called by dashboard.js after it renders the config tiles.
  window.__refreshThemeCopy=function(){
    collectCopy();
    applyCopy(document.documentElement.getAttribute('data-theme') || 'cyberpunk');
  };

  function apply(name, save){
    if(!THEMES[name]) name='cyberpunk';
    document.documentElement.setAttribute('data-theme', name);
    document.documentElement.style.colorScheme=THEMES[name].scheme;
    if(meta) meta.setAttribute('content', THEMES[name].chrome);
    btns.forEach(function(b){
      var on=b.getAttribute('data-theme-btn')===name;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on?'true':'false');
    });
    applyCopy(name);
    if(save){ try{ localStorage.setItem(KEY, name); }catch(e){} }
  }
  window.__applyTheme=apply;

  btns.forEach(function(b){
    b.addEventListener('click', function(){ apply(b.getAttribute('data-theme-btn'), true); });
  });

  collectCopy();
  var saved=null;
  try{ saved=localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY); }catch(e){}
  // The default theme from config applies only when nothing is saved.
  var def='cyberpunk';
  if (window.DASHBOARD_CONFIG && window.DASHBOARD_CONFIG.branding && window.DASHBOARD_CONFIG.branding.defaultTheme) {
    def=window.DASHBOARD_CONFIG.branding.defaultTheme;
  }
  apply(saved || document.documentElement.getAttribute('data-theme') || def, false);
})();
