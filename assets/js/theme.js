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
     · each theme may have its own descriptor:
       data-copy-cyberpunk / -midnight / -terminal / -synthwave /
       -tamriel / -crawler (from the config's description<Theme>
       fields). A theme with no descriptor of its own falls back
       to the tile's default description — except Midnight /
       Terminal / Synthwave, which first fall back to the legacy
       shared data-copy-plain (descriptionPlain) so configs made
       before per-theme descriptors keep their wording.
     · crawler also renames the room (heading/label swaps);
       its ticker, toast, Party Chat and regalia live in
       assets/js/crawler.js.
   Because tiles are rendered from config after this file
   loads, dashboard.js calls window.__refreshThemeCopy()
   after rendering so the copy is re-collected and applied.
   Classic script (no modules) — loaded at end of <body>.
   ============================================================ */

(function(){
  var KEY='homelab-theme';
  var THEMES={
    cyberpunk:{scheme:'dark', chrome:'#05060a'},
    midnight:{scheme:'dark', chrome:'#0a0e16'},
    terminal:{scheme:'dark', chrome:'#020604'},
    synthwave:{scheme:'dark', chrome:'#160a2b'},
    tamriel:{scheme:'dark', chrome:'#171a1e'},
    crawler:{scheme:'dark', chrome:'#0d0a08'}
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
      // Per-theme descriptor first; legacy shared plain wording
      // next for Midnight/Terminal/Synthwave; default last.
      var html=el.getAttribute('data-copy-'+name);
      if (html==null && (name==='midnight' || name==='terminal' || name==='synthwave'))
        html=el.getAttribute('data-copy-plain');
      if (html==null) html=copyCyber[el.getAttribute('data-copy')];
      if (html!=null && el.innerHTML!==html) el.innerHTML=html;
    });
  }
  /* ---- Crawler heading / label swaps ----------------------
     The Crawler theme renames the room itself: kicker, title,
     subtitle, section heads, status stat labels, footer and
     the search placeholder. Branding and section heads render
     from config after this file loads, so originals are
     captured in __refreshThemeCopy (called by dashboard.js
     after rendering) and restored verbatim for every other
     theme. Section-head names swap by position, keeping each
     head's own number; extra sections keep their config title. */
  var labelSwaps=[];
  var labelsCollected=false;
  function swapHTML(el, crawlerHTML){
    if(!el) return;
    labelSwaps.push({el:el, orig:el.innerHTML, crawler:crawlerHTML});
  }
  function collectLabels(){
    if(labelsCollected) return;
    labelsCollected=true;
    swapHTML(document.getElementById('brandKicker'), '// WELCOME, CRAWLER — TRY NOT TO DIE');
    swapHTML(document.getElementById('brandTitle'), '<span class="cy">SAFE ROOM</span><br><span class="mg">CRAWLER</span> COMMAND');
    swapHTML(document.getElementById('brandSub'), 'Welcome, Crawler. The safe room is open, the party is standing, and the System is watching. Try not to die.');
    // Kuma and Hosts sections keep their identities however
    // many groups the config has; group sections rename by
    // position among themselves.
    var GROUP_HEADS=['The System Watches','Dungeon Works','The Viewing Gallery'];
    var groupIdx=0;
    [].slice.call(document.querySelectorAll('.sec-head h2')).forEach(function(el, i){
      var name;
      if (el.closest('#kumaSection')) name='Party Status';
      else if (el.id==='hostsHead') name='Party Members';
      else name=GROUP_HEADS[groupIdx++];
      if(!name) return;
      var m=/^\s*(\d+)/.exec(el.textContent || '');
      swapHTML(el, (m ? m[1] : String(i).padStart(2,'0')) + ' <i>//</i> ' + name);
    });
    var secCounts=[].slice.call(document.querySelectorAll('.sec-head .count'));
    if(secCounts[0]) swapHTML(secCounts[0], 'THE SYSTEM · LIVE + HISTORY');
    var CRAWLER_STATS=['Party standing','Floor uptime','Avg reaction','Last System check'];
    [].slice.call(document.querySelectorAll('.kstat .l')).forEach(function(el, i){
      if(CRAWLER_STATS[i]) swapHTML(el, CRAWLER_STATS[i]);
    });
    swapHTML(document.getElementById('brandFooter'), 'SAFE ROOM · FLOOR 1 — THE BORANT CORPORATION THANKS YOU FOR YOUR PARTICIPATION');
  }
  var searchInput=document.getElementById('q');
  var searchPlaceholderOrig=searchInput ? searchInput.getAttribute('placeholder') : null;
  function applyLabels(name){
    var on = name==='crawler';
    labelSwaps.forEach(function(sw){
      var html = on ? sw.crawler : sw.orig;
      if(sw.el.innerHTML!==html) sw.el.innerHTML=html;
    });
    if(searchInput && searchPlaceholderOrig!=null)
      searchInput.setAttribute('placeholder', on ? 'SEARCH THE DUNGEON…  ( press / )' : searchPlaceholderOrig);
  }

  // Called by dashboard.js after it renders the config tiles.
  window.__refreshThemeCopy=function(){
    collectCopy();
    collectLabels();
    var current=document.documentElement.getAttribute('data-theme') || 'cyberpunk';
    applyCopy(current);
    applyLabels(current);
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
    applyLabels(name);
    if(save){ try{ localStorage.setItem(KEY, name); }catch(e){} }
  }
  window.__applyTheme=apply;

  btns.forEach(function(b){
    b.addEventListener('click', function(){ apply(b.getAttribute('data-theme-btn'), true); });
  });

  collectCopy();
  var saved=null;
  try{ saved=localStorage.getItem(KEY); }catch(e){}
  // The default theme from config applies only when nothing is saved.
  var def='cyberpunk';
  if (window.DASHBOARD_CONFIG && window.DASHBOARD_CONFIG.branding && window.DASHBOARD_CONFIG.branding.defaultTheme) {
    def=window.DASHBOARD_CONFIG.branding.defaultTheme;
  }
  apply(saved || document.documentElement.getAttribute('data-theme') || def, false);
})();
