/* ============================================================
   Homelab Dashboard (community) · assets/js/config.js
   Loads config/dashboard-config.json and exposes it as
   window.DASHBOARD_CONFIG. Falls back to the embedded
   DEFAULT_CONFIG when the file cannot be fetched (e.g.
   opened via file://), and honours a preview override in
   localStorage ('homelab-config-preview') when the URL has
   ?preview=1 — that is how admin.html previews edits without
   overwriting the shipped config file.
   Classic script (no modules) — loaded first, before
   theme.js / dashboard.js / status.js.
   ============================================================ */
var DEFAULT_CONFIG = {
  "branding": {
    "defaultTheme": "cyberpunk",
    "footer": "HOMELAB COMMAND \u00b7 MAIN DECK \u2014 EVERY SYSTEM, ONE BOARD",
    "kicker": "// HOMELAB MAINFRAME",
    "lanSubnet": "192.168.1.0/24",
    "locationLabel": "YOUR CITY // STATE",
    "siteName": "Homelab Command",
    "subtitle": "Main command deck for the whole grid \u2014 every host, stack and signal on the LAN wired into one board.",
    "titleHtml": "HOMELAB<br>COMMAND"
  },
  "groups": [
    {
      "id": "monitoring",
      "number": "01",
      "subtitle": "DOCKER HOST \u00b7 192.168.1.10",
      "title": "Monitoring & Logs"
    },
    {
      "id": "infra",
      "number": "02",
      "subtitle": "STACKS \u00b7 BACKUPS \u00b7 NETWORK",
      "title": "Infrastructure"
    },
    {
      "id": "media",
      "number": "03",
      "subtitle": "MEDIA HOST \u00b7 192.168.1.20",
      "title": "Media"
    }
  ],
  "hosts": [
    {
      "description": "The mothership \u2014 Docker host running the monitoring stack, with backup runs out to USB.",
      "descriptionPlain": "Docker host. Runs the monitoring stack and writes backups to a USB drive.",
      "descriptionTamriel": "The capital hold \u2014 Docker host running the monitoring stack, with vault runs out to USB.",
      "id": "host-main",
      "info": "192.168.1.10 \u00b7 ssh docker-host",
      "name": "docker-host"
    },
    {
      "description": "The media rig \u2014 Plex + Tautulli running native, media drive under smart monitoring with email alerts.",
      "descriptionPlain": "Media host. Runs Plex and Tautulli natively, with the media drive monitored for health.",
      "descriptionTamriel": "The media hall \u2014 Plex + Tautulli running native, media drive under watch with alerts.",
      "id": "host-media",
      "info": "192.168.1.20 \u00b7 ssh media-host",
      "name": "media-host"
    },
    {
      "description": "The street racer. Off-duty for hosting: just a monitoring agent keeping tabs on it.",
      "descriptionPlain": "Gaming PC. It hosts no services; it is only monitored by a monitoring agent.",
      "descriptionTamriel": "The warhorse. Off-duty for hosting: just an agent keeping tabs on it.",
      "id": "host-gaming",
      "info": "192.168.1.30 \u00b7 monitored by agent",
      "name": "Gaming PC"
    }
  ],
  "kuma": {
    "basePath": "/kuma",
    "dashboardUrl": "http://192.168.1.10:3001",
    "enabled": true,
    "hostPort": "192.168.1.10:3001",
    "monitors": [
      {
        "key": "plex",
        "label": "192.168.1.20:32400",
        "name": "Plex"
      },
      {
        "key": "grafana",
        "label": "192.168.1.10:3000",
        "name": "Grafana"
      },
      {
        "key": "beszel",
        "label": "192.168.1.10:8090",
        "name": "Beszel"
      },
      {
        "key": "dockge",
        "label": "192.168.1.10:5001",
        "name": "Dockge"
      },
      {
        "key": "loki",
        "label": "192.168.1.10:3100 \u00b7 labels",
        "name": "Loki"
      },
      {
        "key": "diun",
        "label": "Docker container",
        "name": "Diun"
      },
      {
        "key": "hbbs",
        "label": "Docker container \u00b7 ID / rendezvous",
        "name": "RustDesk hbbs"
      },
      {
        "key": "hbbr",
        "label": "Docker container \u00b7 relay",
        "name": "RustDesk hbbr"
      },
      {
        "key": "tcp21116",
        "label": "192.168.1.10:21116",
        "name": "RustDesk TCP"
      }
    ],
    "slug": "default",
    "statusPageUrl": "http://192.168.1.10:3001/status/default"
  },
  "tiles": [
    {
      "accent": "",
      "address": "192.168.1.10:8090",
      "badge": "",
      "description": "The grid's pulse monitor \u2014 vital signs for every host, wired straight to your inbox. A disk creeps past 90% and it screams.",
      "descriptionPlain": "Systems monitor for every host, with alerts sent by email. Raises an alert when a disk passes 90% usage.",
      "descriptionTamriel": "The hold's far-seer \u2014 vital signs for every host, borne straight to your inbox. When a disk creeps past 90%, the alarm horn sounds.",
      "enabled": true,
      "group": "monitoring",
      "icon": "pulse",
      "id": "beszel",
      "keywords": "systems hub cpu disk alerts",
      "name": "Beszel",
      "probe": true,
      "url": "http://192.168.1.10:8090"
    },
    {
      "accent": "",
      "address": "192.168.1.10:3000",
      "badge": "",
      "description": "The war-room wall \u2014 every metric and log stream in the sector on one screen. Dashboards live here, and Loki Explore lets you trace a run against drive temps beat by beat.",
      "descriptionPlain": "Dashboards for all metrics and log streams in one place. Node and Windows dashboards live here, with Loki Explore for correlating logs and metrics.",
      "descriptionTamriel": "The great scrying wall of the realm \u2014 every metric and log stream gathered on one screen.",
      "enabled": true,
      "group": "monitoring",
      "icon": "clock",
      "id": "grafana",
      "keywords": "dashboards prometheus loki explore node exporter",
      "name": "Grafana",
      "probe": true,
      "url": "http://192.168.1.10:3000"
    },
    {
      "accent": "gn",
      "address": "192.168.1.10:3001",
      "badge": "",
      "description": "The night watch. Sentries posted on every service \u2014 if one drops off the grid, this is the first to know.",
      "descriptionPlain": "Uptime monitor for your services. It is the first place a service outage shows up.",
      "descriptionTamriel": "The Night Watch of the realm. Sentries stand posted on every service \u2014 if one falls from the wall, the Watch knows first.",
      "enabled": true,
      "group": "monitoring",
      "icon": "check",
      "id": "kuma",
      "keywords": "uptime kuma monitors status",
      "name": "Uptime Kuma",
      "probe": true,
      "url": "http://192.168.1.10:3001"
    },
    {
      "accent": "",
      "address": "192.168.1.10:9090",
      "badge": "",
      "description": "The grid's memory core \u2014 a full year of telemetry banked, siphoned from every host around the clock.",
      "descriptionPlain": "Metrics database holding a full year of telemetry, scraped continuously from every host.",
      "descriptionTamriel": "The realm's ancient memory hoard \u2014 a full year of telemetry banked in the vaults, drawn from every host around the clock.",
      "enabled": true,
      "group": "monitoring",
      "icon": "database",
      "id": "prometheus",
      "keywords": "prometheus metrics targets scrape",
      "name": "Prometheus",
      "probe": true,
      "url": "http://192.168.1.10:9090"
    },
    {
      "accent": "",
      "address": "192.168.1.10:3100",
      "badge": "",
      "description": "The black-box recorder. Every log line in the sector lands here, kept 30 days. Interrogate it through Grafana Explore; this link pings its /ready feed.",
      "descriptionPlain": "Log aggregation. Every log line is shipped here and retained for 30 days. Query it through Grafana Explore; this link checks its /ready endpoint.",
      "descriptionTamriel": "The black-box chronicle. Every log line in the realm is borne to this archive, kept 30 days in the vault.",
      "enabled": true,
      "group": "monitoring",
      "icon": "list",
      "id": "loki",
      "keywords": "loki logs alloy syslog",
      "name": "Loki",
      "probe": true,
      "url": "http://192.168.1.10:3100/ready"
    },
    {
      "accent": "yl",
      "address": "container \u00b7 diun",
      "badge": "No web UI",
      "description": "The upgrade scout \u2014 no face of its own, it works the shadows. Container images under watch; it sweeps at 04:00 and only breaks silence when a fresh tag hits the street.",
      "descriptionPlain": "Docker image update notifier with no web UI. It watches container images, checks at 04:00, and notifies only when a new tag is published.",
      "descriptionTamriel": "The guild's upgrade scout \u2014 no face of its own, it works the shadows of the hold. It sweeps at 04:00 and breaks silence only when a fresh tag reaches the realm.",
      "enabled": true,
      "group": "monitoring",
      "icon": "refresh",
      "id": "diun",
      "keywords": "diun image updates notifications docker",
      "name": "Diun",
      "openHtml": "SCHED <b>04:00</b>",
      "probe": false,
      "url": ""
    },
    {
      "accent": "yl",
      "address": "192.168.1.10:5001",
      "badge": "",
      "description": "The stack foundry \u2014 every container crew on the grid is forged, deployed and wrangled from here.",
      "descriptionPlain": "Docker Compose stack manager. Every stack is created, deployed and managed from here.",
      "descriptionTamriel": "The guild forge \u2014 every container crew in the realm is forged, deployed and wrangled from here.",
      "enabled": true,
      "group": "infra",
      "icon": "layers",
      "id": "dockge",
      "keywords": "dockge compose stacks docker manage",
      "name": "Dockge",
      "probe": true,
      "url": "http://192.168.1.10:5001"
    },
    {
      "accent": "yl",
      "address": "192.168.1.1",
      "badge": "",
      "description": "The city gates. The router holding the perimeter of the local network \u2014 every packet in or out clears its checkpoint.",
      "descriptionPlain": "Router and network gateway for the local network; all inbound and outbound traffic passes through it.",
      "descriptionTamriel": "The hold gates. The router stands guard over the local network, and every packet in or out clears its checkpoint.",
      "enabled": true,
      "group": "infra",
      "icon": "wifi",
      "id": "gateway",
      "keywords": "router gateway network",
      "name": "Gateway",
      "probe": true,
      "url": "http://192.168.1.1"
    },
    {
      "accent": "yl",
      "address": "192.168.1.10:3002",
      "badge": "",
      "description": "The code vault \u2014 a local Git forge for personal home repos, locked down private, no cloud leash.",
      "descriptionPlain": "Self-hosted Git server for personal home repositories. Private, with no external mirroring.",
      "descriptionTamriel": "The code vault \u2014 a local Git forge for personal home repos, sealed private behind stone walls, no cloud leash.",
      "enabled": true,
      "group": "infra",
      "icon": "git",
      "id": "forgejo",
      "keywords": "forgejo git server repos code forge ssh",
      "name": "Forgejo",
      "probe": true,
      "url": "http://192.168.1.10:3002"
    },
    {
      "accent": "yl",
      "address": "192.168.1.10:21116",
      "badge": "No web UI",
      "description": "The remote-desktop jump gate \u2014 a self-hosted ID + relay server, no cloud in the loop. Private via VPN only, no port forwards.",
      "descriptionPlain": "Self-hosted remote desktop server providing its own ID and relay, with no cloud dependency. Access is private via VPN only.",
      "descriptionTamriel": "The remote-desktop portal stone \u2014 a self-hosted ID + relay server, no cloud in the loop. Private via VPN only.",
      "enabled": true,
      "group": "infra",
      "icon": "monitor",
      "id": "rustdesk",
      "keywords": "rustdesk remote desktop hbbs hbbr relay rendezvous",
      "name": "RustDesk",
      "openHtml": "PORTS <b>21115\u201321117</b>",
      "probe": false,
      "url": ""
    },
    {
      "accent": "yl",
      "address": "/mnt/backup/restic-repo",
      "badge": "Cron \u00b7 03:00",
      "description": "The vault protocol \u2014 at 03:00 the grid backs itself up to the USB drive on the Docker host: stacks, Docker config, sealed away cold.",
      "descriptionPlain": "Scheduled backups. At 03:00 the host backs up to the USB drive \u2014 stacks and Docker config. Retention is seven daily, four weekly and six monthly snapshots.",
      "descriptionTamriel": "The ancient vault rite \u2014 at 03:00 the realm backs itself up to the USB drive, sealed away cold. Seven daily, four weekly and six monthly copies rest in the archive.",
      "enabled": true,
      "group": "infra",
      "icon": "shield",
      "id": "restic",
      "keywords": "restic backups usb nightly schedule",
      "name": "Restic Backups",
      "openHtml": "SCRIPT <b>restic-backup.sh</b>",
      "probe": false,
      "url": ""
    },
    {
      "accent": "mg",
      "address": "192.168.1.20:32400/web",
      "badge": "",
      "description": "The entertainment district \u2014 the full movie & TV library streaming off the media drive. Runs native on its own rig; no containers in this sector.",
      "descriptionPlain": "Media server for the full movie and TV library, stored on the media drive. Installed natively on its own host.",
      "descriptionTamriel": "The great hall of tales \u2014 the full movie & TV library streaming off the media drive. Runs native on its own rig.",
      "enabled": true,
      "group": "media",
      "icon": "play",
      "id": "plex",
      "keywords": "plex media server movies tv",
      "name": "Plex",
      "probe": true,
      "url": "http://192.168.1.20:32400/web"
    },
    {
      "accent": "mg",
      "address": "192.168.1.20:8181",
      "badge": "",
      "description": "The Plex street cam \u2014 eyes on every stream on the block: who's playing, Direct Play or transcode, with the full history and stats on every session.",
      "descriptionPlain": "Plex usage monitor. It records who is playing, whether each stream is Direct Play or transcoding, and keeps full history and statistics for every session.",
      "descriptionTamriel": "The Plex watchtower \u2014 eyes on every stream in the hall: who's playing, Direct Play or transcode, with the full history entered in the chronicle.",
      "enabled": true,
      "group": "media",
      "icon": "chart",
      "id": "tautulli",
      "keywords": "tautulli plex stats playback history",
      "name": "Tautulli",
      "probe": true,
      "url": "http://192.168.1.20:8181"
    }
  ],
  "version": 1,
  "weather": {
    "enabled": true,
    "latitude": 40.0,
    "locationLabel": "YOUR CITY",
    "locationShort": "YOUR CITY // ST",
    "longitude": -111.0,
    "timezone": "America/Denver"
  }
};
var HOMELAB_ICONS = {
  'pulse': {fill: false, svg: '<path d="M3 12h4l2-6 4 12 2-6h6"/>'},
  'clock': {fill: false, svg: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'},
  'check': {fill: false, svg: '<path d="M20 6L9 17l-5-5"/>'},
  'database': {fill: false, svg: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'},
  'list': {fill: false, svg: '<path d="M4 6h16M4 12h16M4 18h10"/>'},
  'refresh': {fill: false, svg: '<path d="M21 12a9 9 0 11-3-6.7M21 4v5h-5"/>'},
  'layers': {fill: false, svg: '<path d="M12 2l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5M3 17l9 5 9-5"/>'},
  'wifi': {fill: false, svg: '<path d="M2 9a15 15 0 0120 0M5.5 12.5a10 10 0 0113 0M9 16a5 5 0 016 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>'},
  'git': {fill: false, svg: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="8" r="2.5"/><path d="M6 8.5v7M18 10.5c0 4-5 3.5-8.5 5.5"/>'},
  'monitor': {fill: false, svg: '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4"/><path d="M10 8l4.5 2.7-1.9.5 1 2-1.4.7-1-2L9 13.2z" fill="currentColor" stroke="none"/>'},
  'shield': {fill: false, svg: '<path d="M12 3l8 3v6c0 4.5-3.2 7.7-8 9-4.8-1.3-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>'},
  'play': {fill: true, svg: '<path d="M8 5v14l11-7z"/>'},
  'chart': {fill: false, svg: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'}
};

function homelabIcon(t, customSvg){
  var def = HOMELAB_ICONS[t] || HOMELAB_ICONS['layers'];
  var inner = customSvg || def.svg;
  var fill = customSvg ? false : def.fill;
  if (fill) return '<svg viewBox="0 0 24 24" fill="currentColor">' + inner + '</svg>';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' + inner + '</svg>';
}
window.HOMELAB_ICONS = HOMELAB_ICONS;
window.homelabIcon = homelabIcon;

function homelabConfigValid(c){
  return c && typeof c === 'object' && Array.isArray(c.tiles) && Array.isArray(c.groups)
    && c.branding && typeof c.branding === 'object' && c.weather && typeof c.weather === 'object';
}
function homelabPreviewConfig(){
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('preview') !== '1') return null;
    var raw = localStorage.getItem('homelab-config-preview');
    if (!raw) return null;
    var c = JSON.parse(raw);
    return homelabConfigValid(c) ? c : null;
  } catch (e) { return null; }
}
window.DASHBOARD_CONFIG = homelabPreviewConfig() || null;
window.DASHBOARD_CONFIG_READY = (function(){
  if (window.DASHBOARD_CONFIG) return Promise.resolve(window.DASHBOARD_CONFIG);
  return fetch('config/dashboard-config.json', {cache: 'no-store'})
    .then(function(r){ if (!r.ok) throw new Error('config HTTP ' + r.status); return r.json(); })
    .then(function(c){
      if (!homelabConfigValid(c)) throw new Error('config file is not a valid dashboard config');
      window.DASHBOARD_CONFIG = c; return c;
    })
    .catch(function(err){
      console.warn('Could not load config/dashboard-config.json, using built-in example config:', err);
      window.DASHBOARD_CONFIG = DEFAULT_CONFIG; return DEFAULT_CONFIG;
    });
})();
