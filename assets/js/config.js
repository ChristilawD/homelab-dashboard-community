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
      "id": "services",
      "number": "01",
      "subtitle": "SAMPLE \u00b7 EDIT IN ADMIN",
      "title": "Services"
    }
  ],
  "hosts": [],
  "kuma": {
    "basePath": "/kuma",
    "dashboardUrl": "http://192.168.1.10:3001",
    "enabled": true,
    "hostPort": "192.168.1.10:3001",
    "monitors": [],
    "slug": "default",
    "statusPageUrl": "http://192.168.1.10:3001/status/default"
  },
  "tiles": [
    {
      "accent": "gn",
      "address": "192.168.1.10:8080",
      "badge": "",
      "description": "Sample service tile \u2014 edit me in admin.html. This is the default description: Cyberpunk, Terminal and Synthwave show it because this tile has no descriptor of their own.",
      "descriptionCrawler": "NEW ACHIEVEMENT! You Found the Sample Tile. This is the Crawler descriptor \u2014 the System wrote it, obviously. Reward: knowing per-theme copy exists. Mongo is not appalled. Yet.",
      "descriptionMidnight": "Sample service, Midnight wording \u2014 calm and plain. Themes with their own descriptor use it; themes without fall back to the default.",
      "descriptionTamriel": "A sample service of the realm \u2014 Tamriel wording, borne here to show per-theme descriptors at work.",
      "enabled": true,
      "group": "services",
      "icon": "layers",
      "id": "sample-service",
      "keywords": "sample example service demo",
      "name": "Sample Service",
      "probe": true,
      "url": "http://192.168.1.10:8080"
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
