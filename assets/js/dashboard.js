/* ============================================================
   Homelab Dashboard (community) · assets/js/dashboard.js
   Dashboard — renders tiles/groups/hosts from
   config/dashboard-config.json, then clock, weather
   (Open-Meteo), search/filter, probe, 3D tilt.
   Classic script (no modules) — loaded at end of <body>,
   after config.js and theme.js.
   ============================================================ */

(function(){
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function el(id){ return document.getElementById(id); }
  function setText(id, txt){ var n=el(id); if(n && txt!=null) n.textContent=txt; }
  function setHtml(id, html){ var n=el(id); if(n && html!=null) n.innerHTML=html; }

  /* Per-theme descriptor attributes for a tile/host: one
     data-copy-<theme> per description<Theme> field present,
     plus the legacy shared data-copy-plain. theme.js picks
     the active theme's descriptor, else plain (Midnight /
     Terminal / Synthwave), else the default description. */
  function copyAttrs(item){
    var out='';
    ['Cyberpunk','Midnight','Terminal','Synthwave','Tamriel','Crawler'].forEach(function(th){
      var v=item['description'+th];
      if (v) out += ' data-copy-'+th.toLowerCase()+'="' + esc(v) + '"';
    });
    if (item.descriptionPlain) out += ' data-copy-plain="' + esc(item.descriptionPlain) + '"';
    return out;
  }

  /* ---- Render the dashboard from config ------------------- */
  function tileHtml(t, keyNum){
    var icon = window.homelabIcon ? window.homelabIcon(t.icon, t.iconSvg) : '';
    var accent = t.accent ? ' ' + esc(t.accent) : '';
    var attrs = copyAttrs(t);
    var desc = t.description || '';
    var keywords = esc((t.keywords || '') + ' ' + (t.name || ''));
    if (t.url) {
      return '<a class="card' + accent + '" data-name="' + keywords + '" data-url="' + esc(t.url) + '" href="' + esc(t.url) + '" target="_blank" rel="noopener">'
        + '<div class="card-top"><div class="icon">' + icon + '</div><span class="status"><span class="sdot"></span><span class="stxt">—</span></span></div>'
        + '<h3>' + esc(t.name) + '</h3><p data-copy="' + esc(t.id) + '" ' + attrs + '>' + desc + '</p>'
        + '<div class="openrow"><span class="addr">' + esc(t.address || t.url) + '</span><span class="key">' + keyNum + '</span></div></a>';
    }
    var badge = t.badge ? '<span class="badge">' + esc(t.badge) + '</span>' : '';
    var open = t.openHtml ? '<span class="open">' + t.openHtml + '</span>' : '';
    return '<div class="card' + accent + ' disabled" data-name="' + keywords + '">'
      + '<div class="card-top"><div class="icon">' + icon + '</div>' + badge + '</div>'
      + '<h3>' + esc(t.name) + '</h3><p data-copy="' + esc(t.id) + '" ' + attrs + '>' + desc + '</p>'
      + '<div class="openrow"><span class="addr">' + esc(t.address || '') + '</span>' + open + '</div></div>';
  }

  function renderDashboard(cfg){
    var b = cfg.branding || {};
    document.title = (b.siteName || 'Homelab Command');
    setText('brandKicker', b.kicker);
    setHtml('brandTitle', b.titleHtml);
    setText('brandSub', b.subtitle);
    setText('brandFooter', b.footer);
    setHtml('lanSubnet', '<span class="dot"></span><b>LAN LINK</b>&nbsp; ' + esc(b.lanSubnet || ''));
    setText('locLabel', b.locationLabel);
    var w = cfg.weather || {};
    setText('wxLoc', (w.locationShort || w.locationLabel || ''));
    var wx = document.querySelector('.wx');
    if (wx) wx.setAttribute('aria-label', 'Weather for ' + (w.locationLabel || ''));

    // Kuma links
    var k = cfg.kuma || {};
    var sl = el('kumaStatusLink'); if (sl && k.statusPageUrl) sl.href = k.statusPageUrl;
    var dl = el('kumaDashLink'); if (dl && k.dashboardUrl) dl.href = k.dashboardUrl;
    var ks = el('kumaSection');
    if (ks && k.enabled === false) ks.style.display = 'none';

    // Service sections + tiles, in config order. Hotkeys 1-9,0
    // go to visible link tiles in overall order.
    var sectionsEl = el('sections');
    var keyIdx = 0;
    var keyFor = function(isLink){
      if (!isLink) return '';
      keyIdx++;
      return keyIdx <= 9 ? String(keyIdx) : (keyIdx === 10 ? '0' : '');
    };
    var html = '';
    (cfg.groups || []).forEach(function(g){
      var tiles = (cfg.tiles || []).filter(function(t){ return t.enabled !== false && t.group === g.id; });
      if (!tiles.length) return;
      html += '<section data-group="' + esc(g.id) + '">'
        + '<div class="sec-head"><h2>' + esc(g.number || '') + ' <i>//</i> ' + esc(g.title) + '</h2><div class="bar"></div><span class="count">' + esc(g.subtitle || '') + '</span></div>'
        + '<div class="grid">';
      tiles.forEach(function(t){ html += tileHtml(t, keyFor(!!t.url)); });
      html += '</div></section>';
    });
    if (sectionsEl) sectionsEl.innerHTML = html;

    // Hosts — section number follows the groups.
    var hostsEl = el('hosts');
    if (hostsEl) {
      var hh = '';
      (cfg.hosts || []).forEach(function(host){
        if (host.enabled === false) return;
        hh += '<div class="host"><div class="hn">' + esc(host.name) + '</div><div class="hi">' + esc(host.info || '') + '</div>'
          + '<p data-copy="' + esc(host.id) + '" ' + copyAttrs(host) + '>' + (host.description || '') + '</p></div>';
      });
      hostsEl.innerHTML = hh;
    }
    var hostsHead = el('hostsHead');
    if (hostsHead) {
      var n = String((cfg.groups || []).length + 1).padStart(2, '0');
      hostsHead.innerHTML = n + ' <i>//</i> Hosts';
    }

    // Per-theme copy + default theme (only when nothing saved).
    if (window.__refreshThemeCopy) window.__refreshThemeCopy();
    try {
      var saved = localStorage.getItem('homelab-theme');
      if (!saved && b.defaultTheme && window.__applyTheme) window.__applyTheme(b.defaultTheme, false);
    } catch (e) {}
    return cfg;
  }

  /* ---- Clock ---- */
  function initClock(cfg){
    var clock=el('clock'), dateEl=el('date'), lastDate='';
    var tz=(cfg.weather && cfg.weather.timezone) || 'America/Denver';
    function tick(){
      var n=new Date();
      function p(x){return String(x).padStart(2,'0');}
      if (clock) clock.textContent=p(n.getHours())+':'+p(n.getMinutes())+':'+p(n.getSeconds());
      var d=n.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'2-digit',year:'numeric'})+' · '+tz;
      if(d!==lastDate){ lastDate=d; if(dateEl) dateEl.textContent=d; }
    }
    tick(); setInterval(tick,1000);
  }

  /* ---- Weather (Open-Meteo, from config) ---- */
  var WX_SVG={
    sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>',
    partly:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v1.5M4.2 4.2l1 1M2 12h1.5"/><circle cx="9" cy="9" r="3.2"/><path d="M10 21h7.5a3.5 3.5 0 00.6-6.95A5 5 0 008.6 15 3 3 0 0010 21z"/></svg>',
    cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 19a4.5 4.5 0 100-9 6 6 0 00-11.5 1.5A4 4 0 006.5 19h11z"/></svg>',
    fog:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 14a4.5 4.5 0 100-9 6 6 0 00-11.5 1.5A4 4 0 006.5 14h11z"/><path d="M5 18h14M7 21h10"/></svg>',
    rain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 13a4.5 4.5 0 100-9 6 6 0 00-11.5 1.5A4 4 0 006.5 13h11z"/><path d="M8 16l-1 3M12.5 16l-1 3M17 16l-1 3"/></svg>',
    snow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 13a4.5 4.5 0 100-9 6 6 0 00-11.5 1.5A4 4 0 006.5 13h11z"/><path d="M8 17h.01M12 19h.01M16 17h.01M10 21h.01M14 21h.01" stroke-width="3"/></svg>',
    storm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.5 12a4.5 4.5 0 100-9 6 6 0 00-11.5 1.5A4 4 0 006.5 12h11z"/><path d="M12 12l-2 5h4l-2 5" stroke-linejoin="round"/></svg>'
  };
  function wxInfo(code,isDay){
    if(code===0) return {t:isDay?'Clear sky':'Clear night',i:isDay?'sun':'moon'};
    if(code===1) return {t:isDay?'Mostly clear':'Mostly clear',i:isDay?'sun':'moon'};
    if(code===2) return {t:'Partly cloudy',i:'partly'};
    if(code===3) return {t:'Overcast',i:'cloud'};
    if(code===45||code===48) return {t:'Fog',i:'fog'};
    if(code===51||code===53||code===55) return {t:'Drizzle',i:'rain'};
    if(code===56||code===57) return {t:'Freezing drizzle',i:'rain'};
    if(code===61) return {t:'Light rain',i:'rain'};
    if(code===63) return {t:'Rain',i:'rain'};
    if(code===65) return {t:'Heavy rain',i:'rain'};
    if(code===66||code===67) return {t:'Freezing rain',i:'rain'};
    if(code===71||code===77) return {t:'Light snow',i:'snow'};
    if(code===73) return {t:'Snow',i:'snow'};
    if(code===75) return {t:'Heavy snow',i:'snow'};
    if(code===80||code===81||code===82) return {t:'Rain showers',i:'rain'};
    if(code===85||code===86) return {t:'Snow showers',i:'snow'};
    if(code===95) return {t:'Thunderstorm',i:'storm'};
    if(code===96||code===99) return {t:'Storm w/ hail',i:'storm'};
    return {t:'—',i:'cloud'};
  }
  function wxCompass(deg){
    var dirs=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
    return dirs[Math.round(deg/22.5)%16];
  }
  function initWeather(cfg){
    var w=cfg.weather || {};
    if (w.enabled === false) { var wxEl=document.querySelector('.wx'); if (wxEl) wxEl.style.display='none'; return; }
    var WX_URL='https://api.open-meteo.com/v1/forecast?latitude='+encodeURIComponent(w.latitude!=null?w.latitude:40)
      +'&longitude='+encodeURIComponent(w.longitude!=null?w.longitude:-111)
      +'&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,wind_direction_10m'
      +'&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max'
      +'&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone='+encodeURIComponent(w.timezone||'America/Denver')+'&forecast_days=4';
    function loadWx(){
      var foot=el('wxFoot');
      var ctrl=new AbortController(); var to=setTimeout(function(){ctrl.abort();},6000);
      fetch(WX_URL,{signal:ctrl.signal,cache:'no-store'})
        .then(function(r){ if(!r.ok) throw new Error('wx'); return r.json(); })
        .then(function(d){
          clearTimeout(to);
          var c=d.current, info=wxInfo(c.weather_code,c.is_day===1);
          setText('wxTemp', String(Math.round(c.temperature_2m)));
          setText('wxCond', info.t);
          setText('wxFeels', 'FEELS LIKE '+Math.round(c.apparent_temperature)+'°');
          var ic=el('wxIcon'); if (ic) ic.innerHTML=WX_SVG[info.i];
          var dy=d.daily;
          setHtml('wxMeta','HUMIDITY <b>'+c.relative_humidity_2m+'%</b> · WIND <b>'
            +Math.round(c.wind_speed_10m)+' MPH '+wxCompass(c.wind_direction_10m)+'</b> · TODAY <b>'
            +Math.round(dy.temperature_2m_max[0])+'° / '+Math.round(dy.temperature_2m_min[0])+'°</b>');
          var daysEl=el('wxDays'), html='';
          for(var i=1;i<4;i++){
            var dt=new Date(dy.time[i]+'T12:00:00');
            var dn=dt.toLocaleDateString('en-US',{weekday:'short'});
            var di=wxInfo(dy.weather_code[i],true);
            var pp=dy.precipitation_probability_max?dy.precipitation_probability_max[i]:null;
            html+='<div class="wx-day"><span class="d">'+dn+'</span><span class="ic">'+WX_SVG[di.i]+'</span>'
              +'<span class="hl">'+Math.round(dy.temperature_2m_max[i])+'° <span>/ '+Math.round(dy.temperature_2m_min[i])+'°</span></span>'
              +(pp!=null&&pp>=20?'<span class="d" style="color:var(--cyan)">'+pp+'% RAIN</span>':'')
              +'</div>';
          }
          if (daysEl) daysEl.innerHTML=html;
          var obs=new Date(c.time);
          var obsTxt=obs.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})+' · '
            +obs.toLocaleDateString('en-US',{month:'short',day:'numeric'}).toUpperCase();
          if (foot) foot.innerHTML='LIVE · UPDATED <b>'+obsTxt+'</b> · REFRESHES EVERY 20 MIN';
        })
        .catch(function(){
          clearTimeout(to);
          if (foot) foot.innerHTML='FEED UNREACHABLE — <b>SHOWING LAST READING</b> · RETRIES EVERY 20 MIN';
        });
    }
    loadWx(); setInterval(loadWx,20*60*1000);
  }

  /* ---- Search + filter, probe, tilt (run after render) ---- */
  function initInteractions(){
    var q=el('q'), cards=[].slice.call(document.querySelectorAll('.card')),
        sections=[].slice.call(document.querySelectorAll('section[data-group]')),
        fbtns=[].slice.call(document.querySelectorAll('.fbtn')), empty=el('empty'),
        activeFilter='all';
    function apply(){
      if (!q) return;
      var term=q.value.trim().toLowerCase(), any=false;
      cards.forEach(function(c){
        var sec=c.closest('section');
        var group=sec?sec.getAttribute('data-group'):'';
        var okF=(activeFilter==='all'||group===activeFilter);
        var h3=c.querySelector('h3');
        var okQ=(!term||(c.getAttribute('data-name')+' '+(h3?h3.textContent:'')).toLowerCase().indexOf(term)>-1);
        var show=okF&&okQ; c.classList.toggle('hidden',!show); if(show)any=true;
      });
      sections.forEach(function(s){
        var vis=s.querySelectorAll('.card:not(.hidden)').length>0;
        s.classList.toggle('hidden',!vis);
      });
      if (empty) empty.classList.toggle('show',!any);
    }
    if (q) q.addEventListener('input',apply);
    fbtns.forEach(function(b){ b.addEventListener('click',function(){
      fbtns.forEach(function(x){x.classList.remove('on');}); b.classList.add('on');
      activeFilter=b.getAttribute('data-f'); apply();
    });});
    // Filter buttons are static (All/Monitoring/Infra/Media) — rebuild
    // them from the config groups so a renamed group still filters.
    var filters=document.querySelector('.filters');
    if (filters && window.DASHBOARD_CONFIG && window.DASHBOARD_CONFIG.groups) {
      var fh='<button class="fbtn on" data-f="all">All</button>';
      window.DASHBOARD_CONFIG.groups.forEach(function(g){
        fh+='<button class="fbtn" data-f="'+esc(g.id)+'">'+esc(g.title.split('&')[0].trim())+'</button>';
      });
      filters.innerHTML=fh;
      var nb=[].slice.call(filters.querySelectorAll('.fbtn'));
      nb.forEach(function(b){ b.addEventListener('click',function(){
        nb.forEach(function(x){x.classList.remove('on');}); b.classList.add('on');
        activeFilter=b.getAttribute('data-f'); apply();
      });});
    }
    document.addEventListener('keydown',function(e){
      if(e.key==='/'&&document.activeElement!==q){ e.preventDefault(); if(q) q.focus(); }
      if(/^[0-9]$/.test(e.key)&&document.activeElement!==q){
        var links=[].slice.call(document.querySelectorAll('a.card:not(.hidden)'));
        var idx=e.key==='0'?9:parseInt(e.key,10)-1;
        var t=links[idx]; if(t) window.open(t.href,'_blank');
      }
      if(e.key==='Escape'){ if(q){ q.value=''; apply(); q.blur(); } }
    });

    // Probe: fetch each service from this browser (no-cors => opaque = answered)
    var note=el('netNote');
    function probeOne(card){
      var url=card.getAttribute('data-url'); if(!url) return Promise.resolve(null);
      var dot=card.querySelector('.sdot'), txt=card.querySelector('.stxt');
      if (dot) dot.className='sdot checking'; if (txt) txt.textContent='PING';
      var ctrl=new AbortController(); var to=setTimeout(function(){ctrl.abort();},3500);
      return fetch(url,{mode:'no-cors',signal:ctrl.signal,cache:'no-store'})
        .then(function(){ clearTimeout(to); if(dot) dot.className='sdot up'; if(txt) txt.textContent='UP'; return true; })
        .catch(function(){ clearTimeout(to); if(dot) dot.className='sdot down'; if(txt) txt.textContent='DOWN'; return false; });
    }
    function probeAll(){
      var linkCards=cards.filter(function(c){return c.getAttribute('data-url');});
      if (note) note.textContent='PROBE: RUNNING…';
      Promise.all(linkCards.map(probeOne)).then(function(res){
        var up=res.filter(Boolean).length;
        if (note) note.innerHTML='PROBE: <b style="color:var(--green)">'+up+' / '+res.length+' ANSWERED</b>';
      });
    }
    var pb=el('probeBtn'); if (pb) pb.addEventListener('click',probeAll);

    // 3D tilt
    var finePointer=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    var reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(finePointer&&!reduceMotion){
      var MAX=9;
      [].slice.call(document.querySelectorAll('.card,.wx,.host')).forEach(function(elm){
        elm.addEventListener('pointermove',function(e){
          var r=elm.getBoundingClientRect();
          var px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
          elm.style.setProperty('--ry',((px-.5)*2*MAX).toFixed(2)+'deg');
          elm.style.setProperty('--rx',(-(py-.5)*2*MAX).toFixed(2)+'deg');
          elm.style.setProperty('--mx',(px*100).toFixed(1)+'%');
          elm.style.setProperty('--my',(py*100).toFixed(1)+'%');
        });
        elm.addEventListener('pointerleave',function(){
          elm.style.setProperty('--rx','0deg'); elm.style.setProperty('--ry','0deg');
        });
      });
    }
  }

  /* ---- Boot: wait for config, render, then init ---- */
  function boot(cfg){
    renderDashboard(cfg);
    initClock(cfg);
    initWeather(cfg);
    initInteractions();
  }
  function showConfigError(err){
    var s=el('sections');
    if (s) s.innerHTML='<p style="color:#f1f5f9;padding:16px">Could not load the dashboard config ('+esc(String(err && err.message || err))+'). Check that config/dashboard-config.json exists next to index.html, or open admin.html to generate a new one.</p>';
  }
  if (window.DASHBOARD_CONFIG_READY && window.DASHBOARD_CONFIG_READY.then) {
    window.DASHBOARD_CONFIG_READY.then(boot).catch(showConfigError);
  } else if (window.DASHBOARD_CONFIG) {
    boot(window.DASHBOARD_CONFIG);
  } else {
    showConfigError(new Error('config loader did not run — is assets/js/config.js loaded?'));
  }
})();
