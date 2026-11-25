# Configuration — Homelab Dashboard (community version)

Everything about the dashboard's content lives in one file:

```
config/dashboard-config.json
```

The dashboard (`index.html`) fetches it on load and renders from it. If the
file cannot be fetched (for example the page was opened via `file://`), the
dashboard falls back to a built-in copy of the example config, so the page
never comes up blank. Edit the file by hand, or use the **Admin page
(`admin.html`)** — both produce the same file.

## The config file

Top level:

```json
{
  "version": 1,
  "branding": { "...": "..." },
  "weather": { "...": "..." },
  "groups": [ "..." ],
  "tiles": [ "..." ],
  "hosts": [ "..." ],
  "kuma": { "...": "..." }
}
```

### branding

| Field | Type | What it does |
|---|---|---|
| `siteName` | string | Browser tab title |
| `kicker` | string | Small line above the hero title, e.g. `// HOMELAB MAINFRAME` |
| `titleHtml` | string (HTML) | Hero title — use `<br>` for a line break |
| `subtitle` | string | Hero paragraph under the title |
| `footer` | string | Footer line |
| `lanSubnet` | string | Top-bar network label, e.g. `192.168.1.0/24` |
| `locationLabel` | string | Top-bar location, e.g. `YOUR CITY // STATE` |
| `defaultTheme` | string | `cyberpunk` (default), `tamriel`, `midnight`, `terminal` or `synthwave`. Applies only when the visitor has never picked a theme (their choice is remembered in the browser) |

### weather

| Field | Type | What it does |
|---|---|---|
| `enabled` | boolean | Show the weather card |
| `latitude` / `longitude` | number | Location for Open-Meteo (no key). A city is precise enough |
| `timezone` | string | IANA timezone, e.g. `America/Denver` — used for the clock date line and the forecast |
| `locationLabel` | string | Full location name, e.g. `Springfield` |
| `locationShort` | string | Short label in the weather card header, e.g. `SPRINGFIELD // IL` |

### groups

One entry per section on the dashboard, in display order:

```json
{ "id": "monitoring", "number": "01", "title": "Monitoring & Logs", "subtitle": "DOCKER HOST · 192.168.1.10" }
```

| Field | Type | What it does |
|---|---|---|
| `id` | string | Stable id, lowercase letters/numbers/dashes. Tiles refer to it |
| `number` | string | Section number shown in the heading (`01`, `02`…) |
| `title` | string | Section heading |
| `subtitle` | string | Small label on the right of the heading |

A group with no enabled tiles is not shown. The Hosts section number is
computed automatically (groups + 1). The filter buttons under the search
box are rebuilt from the groups, so renamed groups still filter.

### tiles

One entry per service card, in display order within its group:

```json
{
  "id": "grafana",
  "group": "monitoring",
  "name": "Grafana",
  "url": "http://192.168.1.10:3000",
  "address": "192.168.1.10:3000",
  "description": "The war-room wall — every metric …",
  "descriptionPlain": "Dashboards for all metrics …",
  "descriptionTamriel": "The great scrying wall …",
  "icon": "clock",
  "accent": "",
  "badge": "",
  "keywords": "dashboards prometheus loki explore",
  "enabled": true,
  "probe": true
}
```

| Field | Type | What it does |
|---|---|---|
| `id` | string | Stable id, lowercase letters/numbers/dashes. Also the `data-copy` key for per-theme descriptions. Must be unique across tiles **and** hosts |
| `group` | string | Id of a group above. A tile with an unknown group is a validation error |
| `name` | string | Card title |
| `url` | string | Link target. **Empty = a greyed-out card** for services with no web UI (see `badge` / `openHtml`) |
| `address` | string | Address shown at the bottom of the card |
| `description` | string (HTML) | Card text in the Cyberpunk theme |
| `descriptionPlain` | string (HTML) | Card text in Midnight / Terminal / Synthwave. Falls back to `description` |
| `descriptionTamriel` | string (HTML) | Card text in the Tamriel theme. Falls back to `description` |
| `icon` | string | Named icon — see below. Or set `iconSvg` to raw SVG inner markup instead |
| `accent` | string | `""` (default), `"gn"` (green), `"yl"` (yellow), `"mg"` (magenta) |
| `badge` | string | Small badge in the card header, e.g. `No web UI`, `Cron · 03:00` |
| `keywords` | string | Extra search words (name is always searched) |
| `enabled` | boolean | `false` hides the tile |
| `probe` | boolean | Include this tile in **Probe all** (only tiles with a URL are probed) |
| `openHtml` | string (HTML, optional) | Right-hand text in the bottom row of a no-URL card, e.g. `SCHED <b>04:00</b>` |

Link tiles get number-key shortcuts **1–9, 0** automatically, in overall
display order (the number shown on the card). Disabled tiles get no key.

**Icons** (named set in `assets/js/config.js`, reusing the original SVGs):
`pulse`, `clock`, `check`, `database`, `list`, `refresh`, `layers`,
`wifi`, `git`, `monitor`, `shield`, `play`, `chart`. To add one, add an
entry to `HOMELAB_ICONS` in `config.js` (and the same list in `admin.js`
so the Admin picker offers it).

### hosts

One entry per machine in the Hosts section, in display order:

```json
{
  "id": "host-main",
  "name": "docker-host",
  "info": "192.168.1.10 · ssh docker-host",
  "description": "The mothership — Docker host …",
  "descriptionPlain": "Docker host. Runs the monitoring stack …",
  "descriptionTamriel": "The capital hold — Docker host …"
}
```

`descriptionPlain` / `descriptionTamriel` behave like the tile ones.
`enabled: false` hides a host.

### kuma

```json
{
  "enabled": true,
  "basePath": "/kuma",
  "slug": "default",
  "statusPageUrl": "http://192.168.1.10:3001/status/default",
  "dashboardUrl": "http://192.168.1.10:3001",
  "hostPort": "192.168.1.10:3001",
  "monitors": [
    { "key": "plex", "name": "Plex", "label": "192.168.1.20:32400" }
  ]
}
```

| Field | Type | What it does |
|---|---|---|
| `enabled` | boolean | `false` hides the whole System Status section |
| `basePath` | string | Proxy path in nginx (default `/kuma`) |
| `slug` | string | Kuma public status page slug |
| `statusPageUrl` / `dashboardUrl` | string | The two buttons in the status panel header |
| `hostPort` | string | Kuma host:port — used by the Admin page to generate `nginx.conf` |
| `monitors` | array | Rows in the status strip, in display order. `key` is a stable id, `name` **must match the monitor name in Kuma**, `label` is shown under the name |

Matching: a Kuma monitor is matched to a config monitor by exact name
first, then by substring. If a Kuma monitor has no match it is ignored;
if a config monitor never appears in the feed its row stays blank.

## The Admin page (admin.html)

A static page — no server, no login. Open it from the same folder as the
dashboard (over HTTP, e.g. `python3 -m http.server 8080`, then
`http://localhost:8080/admin.html`).

- **Loads** `config/dashboard-config.json` (falls back to the built-in
  example if the file can't be fetched).
- **Edits** branding, weather, groups, tiles, hosts and Kuma monitors:
  add / edit / delete / reorder (↑ ↓), enable/disable, and for tiles the
  group, URL, icon, accent, badge, keywords, probe flag and all three
  description variants.
- **Live preview**: tile cards grouped in order, plus the generated JSON
  (updates on every edit). **Preview in dashboard** saves the edits to
  the browser only (`localStorage`) and opens `index.html?preview=1` — it
  does **not** overwrite the shipped config file.
- **Validation** before generating: duplicate ids (tiles + hosts share one
  namespace), tiles pointing at unknown groups, bad URLs (must be
  `http(s)://…` or empty), missing names, duplicate Kuma keys, weather
  coordinates out of range. Errors are listed on the page; nothing is
  generated until they are fixed.
- **Import** a config JSON file (validated the same way) or **Reset to
  example**.

### Generated files

| File | Generated from | Where it goes |
|---|---|---|
| `dashboard-config.json` | Your edits, pretty-printed JSON | `config/` next to `index.html` — **this is the file that populates the dashboard** |
| `nginx.conf` | Template with `proxy_pass http://<kuma.hostPort>/` substituted; if Kuma is disabled the `/kuma/` block is commented out with a note | Next to `index.html` on the Docker host |
| `docker-compose.yml` | Template with your chosen port (`"8080:80"` by default) | Next to `index.html` on the Docker host |
| `homelab-dashboard.zip` | Deploy pack: `index.html`, `admin.html`, `assets/`, `config/dashboard-config.json` (your edits), `nginx.conf`, `docker-compose.yml`, `README.md`, `docs/CONFIGURATION.md`, `LICENSE` | Unzip where you serve the dashboard. Built in the browser with JSZip (CDN) — if JSZip fails to load (offline), download the individual files instead |

All edits are local until you download — the Admin page never writes to
the server. After replacing `config/dashboard-config.json`, just reload
the dashboard; after replacing `index.html`/`assets/` on Docker, run
`docker compose down && docker compose up -d`.

## How the dashboard loads the config

1. `assets/js/config.js` runs first. It fetches `config/dashboard-config.json`.
   If the URL has `?preview=1` and a preview was saved by the Admin page,
   that preview wins. If the fetch fails, the embedded example config is used.
2. `dashboard.js` waits for the config, renders branding, groups, tiles and
   hosts, then starts the clock, weather, search/filter, probe and tilt.
3. `theme.js` re-collects the per-theme descriptions after rendering
   (`window.__refreshThemeCopy()`); the wording comes from the config's
   `description` / `descriptionPlain` / `descriptionTamriel` fields, not
   from hardcoded tables.
4. `status.js` builds the Kuma rows from `kuma.monitors` and polls the
   `/kuma/` proxy every 60 seconds.

## Migrating an existing (hardcoded) dashboard

If you already have a dashboard with tiles hardcoded in HTML:

1. Copy your tile names, URLs, addresses and descriptions into
   `config/dashboard-config.json` (or paste them into `admin.html`).
2. Give every tile and host a stable lowercase `id`.
3. Set `kuma.monitors` to the monitors on your Kuma status page, with
   names matching Kuma exactly.
4. Put your Kuma host in `kuma.hostPort` and regenerate `nginx.conf`
   from the Admin page.
5. If you used the original dashboard, your saved theme (localStorage key
   `dcskells-theme`) is still honoured; new installs use `homelab-theme`.
