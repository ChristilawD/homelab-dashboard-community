/* ============================================================
   Homelab Dashboard (community) · assets/js/status.js
   Status — Uptime Kuma feed via same-origin /kuma/ proxy, 60s refresh.
   Monitor rows are built from config/dashboard-config.json
   (kuma.monitors: key/name/label), not hardcoded, and matched
   to Kuma's feed by monitor name.
   Classic script (no modules) — loaded at end of <body>.
   ============================================================ */

(function(){
  var grid=document.getElementById('kumaGrid'); if(!grid) return;
  var overall=document.getElementById('kumaOverall'), overallTxt=document.getElementById('kumaOverallTxt'),
      meta=document.getElementById('kumaMeta'), src=document.getElementById('kumaSrc');

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function boot(cfg){
    var kuma=cfg.kuma || {};
    var section=document.getElementById('kumaSection');
    if (kuma.enabled === false) { if (section) section.style.display='none'; return; }
    var BASE=kuma.basePath || '/kuma', SLUG=kuma.slug || 'default';
    var monitors=kuma.monitors || [];
    if (!monitors.length) { if (section) section.style.display='none'; return; }

    // Build rows from config.
    var rows={};
    grid.innerHTML=monitors.map(function(m){
      return '<div class="krow" data-kuma="'+esc(m.key)+'"><span class="dot"></span><span class="nm">'+esc(m.name)+'<span>'+esc(m.label||'')+'</span></span><span class="rt"><span class="st">—</span><span class="ms"></span></span><span class="hb" aria-hidden="true"></span></div>';
    }).join('');
    [].slice.call(grid.querySelectorAll('.krow')).forEach(function(r){
      rows[r.getAttribute('data-kuma')]=r;
      var hb=r.querySelector('.hb'), h=''; for(var i=0;i<60;i++) h+='<i></i>'; hb.innerHTML=h;
    });

    // Match a Kuma monitor name to a config monitor key: exact
    // name first, then a substring fallback (e.g. "RustDesk TCP"
    // vs a monitor named "TCP 192.168.1.10:21116").
    function keyFor(name){
      var n=(name||'').toLowerCase().trim();
      for (var i=0;i<monitors.length;i++){
        if ((monitors[i].name||'').toLowerCase().trim()===n) return monitors[i].key;
      }
      for (var j=0;j<monitors.length;j++){
        var mn=(monitors[j].name||'').toLowerCase();
        var key=(monitors[j].key||'').toLowerCase();
        if (mn && (n.indexOf(mn)>-1 || mn.indexOf(n)>-1)) return monitors[j].key;
        if (key && n.indexOf(key)>-1) return monitors[j].key;
      }
      return null;
    }
    function fetchJSON(url){
      var c=new AbortController(); var t=setTimeout(function(){c.abort();},5000);
      return fetch(url,{signal:c.signal,cache:'no-store'}).then(function(r){ clearTimeout(t); if(!r.ok) throw new Error(r.status); return r.json(); });
    }
    /* Uptime is counted from the SAME heartbeats that draw the bar — the last
       60 beats (1h) — so the % always matches the graph: all-green bars read
       100%, one red segment in 60 reads 98.3%, and so on. */
    function setRow(key,beats){
      var r=rows[key]; if(!r||!beats||!beats.length) return null;
      var last=beats[beats.length-1];
      var dot=r.querySelector('.dot'), st=r.querySelector('.st'), ms=r.querySelector('.ms');
      var cls=last.status===1?'up':(last.status===0?'down':(last.status===3?'maint':'pend'));
      dot.className='dot '+cls;
      st.textContent=last.status===1?'Up':(last.status===0?'Down':(last.status===3?'Maint':'Pending'));
      st.className='st '+(last.status===1?'up':(last.status===0?'down':''));
      var take=beats.slice(-60), upBeats=0;
      take.forEach(function(b){ if(b.status===1) upBeats++; });
      var parts=[]; if(last.ping!=null) parts.push(Math.round(last.ping)+' ms');
      if(take.length) parts.push((upBeats/take.length*100).toFixed(1)+'% · 1h');
      ms.textContent=parts.join(' · ');
      var hb=r.querySelector('.hb'), h='';
      for(var i=0;i<60-take.length;i++) h+='<i></i>';
      take.forEach(function(b){ h+='<i class="'+(b.status===1?'u':(b.status===0?'d':'p'))+'"></i>'; });
      hb.innerHTML=h;
      return {last:last, upBeats:upBeats, totalBeats:take.length};
    }
    function load(){
      overall.className='kuma-pill'; overallTxt.textContent='Checking Kuma feed…';
      Promise.all([fetchJSON(BASE+'/api/status-page/'+SLUG), fetchJSON(BASE+'/api/status-page/heartbeat/'+SLUG)])
      .then(function(res){
        var page=res[0], hb=res[1], monitorsFeed=[];
        (page.publicGroupList||[]).forEach(function(g){ (g.monitorList||[]).forEach(function(m){ monitorsFeed.push(m); }); });
        var up=0, seen=0, pings=[], totUp=0, totBeats=0;
        monitorsFeed.forEach(function(m){
          var key=keyFor(m.name); if(!key) return;
          var beats=(hb.heartbeatList&&hb.heartbeatList[m.id])||[];
          var res=setRow(key,beats); if(!res) return;
          seen++; if(res.last.status===1) up++; if(res.last.ping!=null) pings.push(res.last.ping);
          totUp+=res.upBeats; totBeats+=res.totalBeats;
        });
        if(!seen) throw new Error('empty');
        document.getElementById('kUp').innerHTML=up+'<em> / '+seen+'</em>';
        document.getElementById('kUptime').textContent=totBeats? (totUp/totBeats*100).toFixed(1)+'%':'—';
        document.getElementById('kPing').textContent=pings.length? Math.round(pings.reduce(function(a,b){return a+b;},0)/pings.length)+' ms':'—';
        document.getElementById('kChecked').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',second:'2-digit'});
        if(up===seen){ overall.className='kuma-pill ok'; overallTxt.textContent='All systems operational'; }
        else if(up===0){ overall.className='kuma-pill bad'; overallTxt.textContent='Major outage'; }
        else { overall.className='kuma-pill bad'; overallTxt.textContent=(seen-up)+' monitor'+(seen-up>1?'s':'')+' down — degraded'; }
        meta.innerHTML='Live from <b>Uptime Kuma</b> · slug <b>'+esc(SLUG)+'</b> · '+seen+' monitors reporting. Uptime is counted from the same last 60 heartbeats (1h) that draw each bar, so the % always matches the graph.';
        src.textContent='SOURCE: KUMA STATUS API · AUTO-REFRESH 60s · LAN ONLY';
      })
      .catch(function(){
        overall.className='kuma-pill idle'; overallTxt.textContent='No Kuma feed from here';
        meta.innerHTML='Kuma\u2019s status API didn\u2019t answer from this browser — you\u2019re likely off the LAN, or no public status page exists yet. In Kuma: <b>Status Pages → New → slug \u201c'+esc(SLUG)+'\u201d → add your monitors</b>, then this strip fills itself in. No figures are shown until the feed answers.';
        src.textContent='SOURCE: AWAITING KUMA FEED · OPEN ON THE LAN TO GO LIVE';
      });
    }
    var refreshBtn=document.getElementById('kumaRefresh');
    if (refreshBtn) refreshBtn.addEventListener('click',load);
    load(); setInterval(load,60000);
  }

  if (window.DASHBOARD_CONFIG_READY && window.DASHBOARD_CONFIG_READY.then) {
    window.DASHBOARD_CONFIG_READY.then(boot).catch(function(){ /* dashboard.js already shows the config error */ });
  } else if (window.DASHBOARD_CONFIG) {
    boot(window.DASHBOARD_CONFIG);
  }
})();
