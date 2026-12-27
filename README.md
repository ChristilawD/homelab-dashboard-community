# Homelab Command — Homelab Dashboard (community version)

A static homelab dashboard for your LAN. No build step, no framework, no
server code — plain HTML, CSS and JavaScript. Tiles, groups, hosts, weather
and branding all come from one file, `config/dashboard-config.json`, and
there is a built-in **Admin page (`admin.html`)** that lets you configure
the tiles and generate the files for your own install — no HTML editing.

![Themes](https://img.shields.io/badge/themes-crawler%20%7C%20cyberpunk%20%7C%20tamriel%20%7C%20midnight%20%7C%20terminal%20%7C%20synthwave-blue)

📚 **Expanded docs live in [`docs/wiki/`](docs/wiki/Home.md)** (also
linked from the [project Wiki](https://github.com/ChristilawD/homelab-dashboard-community/wiki)) —
deployment, configuration, customization, reverse-proxy/auth options,
and troubleshooting. This README is the quick start; the docs are the
deep dive. (Index at the bottom of this file.)

> ⚠️ **Internal LAN use only — there is no authentication.** Neither the
> dashboard nor the Admin page has a login. Anyone who can reach the page
> can view your service map and open the configurator. Keep it on your
> home network and do not port-forward it to the internet. If you want a
> login in front of it, put one at your reverse proxy (basic auth,
> Authelia/Authentik, …) or reach it over a VPN — the dashboard itself
> deliberately has none.

## What it looks like

![Crawler theme — Safe Room Crawler Command](docs/screenshots/dashboard-crawler.png)

*The Crawler theme, fresh install with the sample tile. Your services,
groups, hosts and weather replace the placeholders via `admin.html`.*

- **Service tiles** in groups (Monitoring, Infrastructure, Media…), with
  search, category filters, number-key launch (1–9, 0), a **Probe all**
  button that pings every service from your browser, and a 3D tilt effect.
- **System Status strip** powered by Uptime Kuma: live state, response
  time, and the last 60 heartbeats (1 hour) per monitor.
- **Weather** from Open-Meteo (no API key), clock, and six themes —
  Crawler (default — a Dungeon Crawler Carl safe room: torch-lit stone, a System
  announcement ticker, NEW ACHIEVEMENT! toast, Party Chat quotes, and
  sneaky party regalia), Cyberpunk, Tamriel, Midnight, Terminal, and
  Synthwave — with per-theme tile descriptions. Your theme
  choice is remembered.
- **Hosts** section for the machines behind the services.

### For Dungeon Crawler Carl fans

Looking for a Dungeon Crawler Carl homelab project? The **Crawler theme**
turns this dashboard into a safe room: a System announcement ticker along
the bottom, a random **NEW ACHIEVEMENT!** toast when you enter the theme,
a **Party Chat** panel rotating quotes from Princess Donut, Carl, Mordecai,
the System AI, Prepotente, Samantha, Lucia Mar and more, Carl's heart
boxers draped on the header, and Princess Donut's crest sealed onto Party
Status (Mongo is appalled when a monitor goes down). All quotes, ticker
lines and achievements live in one editable file,
`config/crawler-quotes.json` — add your own favourites, remove the spicy
ones, or delete the file and the theme falls back to a small built-in set.
Unofficial fan tribute; see the License note at the bottom.

New to the dungeon, or want to support the people who made it? Official
links only:

- [Matt Dinniman — official site](https://mattdinniman.com)
- [Dungeon Crawler Carl series at Penguin Random House (Ace Books)](https://www.penguinrandomhouse.com/series/43C/dungeon-crawler-carl/)
- [Dungeon Crawler Carl Audio Immersion Tunnel at Soundbooth Theater](https://soundbooth.app/dungeon-crawler-carl)

## Quick start

### Option A — configure in the browser (recommended)

1. Download the deploy pack (`homelab-dashboard.zip`) or clone this repo.
2. Serve the folder — any static server works:
   ```sh
   python3 -m http.server 8080
   # open http://localhost:8080/admin.html
   ```
3. In **admin.html**, edit your branding, weather location, groups, tiles,
   hosts and Kuma monitors. Use **Preview in dashboard** to check it live.
4. Click **Download dashboard-config.json** and drop it into `config/`
   next to `index.html`, replacing the example. Reload the dashboard.
5. For a real install, also download **nginx.conf** and
   **docker-compose.yml** from the Admin page (or use the shipped ones and
   edit the Kuma host), then deploy as below.

### Option B — edit the config file by hand

Edit `config/dashboard-config.json` directly — see
[docs/CONFIGURATION.html](docs/CONFIGURATION.html) for the schema — then
reload the dashboard. No build step.

## Project layout

```
index.html              Dashboard shell — structure only; tiles render from config
admin.html              Admin configurator page (no server, no login — LAN only)
config/
  dashboard-config.json Tiles, groups, hosts, weather, branding, Kuma — THE file to edit
  crawler-quotes.json  Crawler theme Party Chat quotes + System ticker lines (editable)
assets/
  css/                  base, motion, glass, effects, status, themes, admin
  js/                   config.js (loader), theme.js (switcher + per-theme copy),
                        crawler.js (Crawler ticker/toast/Party Chat/regalia),
                        dashboard.js (render + clock/weather/probe),
                        status.js (Kuma feed), admin.js (configurator)
  favicon.png, favicon-32.png, apple-touch-icon.png
nginx.conf              nginx template — serves the site, proxies /kuma/ to Uptime Kuma
docker-compose.yml      nginx:alpine serving the site on port 8080
docs/
  CONFIGURATION.html      Config schema, Admin page, and every generated file
```

**CSS load order matters** — `base → motion → glass → effects → status`,
with `themes.css` last so theme rules win. Don't reorder the `<link>` tags.
Scripts are classic scripts (no modules), loaded at the end of `<body>`:
`config.js` first, then `theme.js`, `crawler.js`, `dashboard.js`, `status.js`.

## Deploy (Docker Compose / nginx)

The site is static. Deploy `index.html`, `admin.html`, the whole `assets/`
folder, `config/`, `nginx.conf` and `docker-compose.yml`, preserving paths:

```sh
# on your Docker host, in the folder with these files:
docker compose down && docker compose up -d
curl -s -o /dev/null -w "index: %{http_code}\n" http://localhost:8080/
curl -s -o /dev/null -w "config: %{http_code}\n" http://localhost:8080/config/dashboard-config.json
curl -s -o /dev/null -w "admin: %{http_code}\n" http://localhost:8080/admin.html
```

All three should return `200`. (Use `down && up -d`, not a plain `up -d`:
replaced files can keep serving the old inode otherwise.)

### File permissions

Files `644`, directories `755`, so nginx can read them after a plain unzip:

```sh
chmod 644 index.html admin.html
chmod -R a+rX assets config
```

### The /kuma/ proxy

The System Status strip reads Kuma's public status API through the
same-origin `/kuma/` proxy in `nginx.conf` — that avoids CORS problems.
Set the Kuma host in `nginx.conf` (`proxy_pass http://<kuma-host>:3001/;`)
and the same host in the config (`kuma.hostPort`). The Admin page generates
both files with the host already substituted. If you don't use Kuma, set
`"kuma": { "enabled": false }` and delete the `/kuma/` block from nginx.conf.

## Uptime Kuma setup

1. In Kuma: **Status Pages → New**, slug `default` (or your own slug —
   put it in `kuma.slug`), add the monitors you want shown.
2. Make the status page public (the dashboard only reads the public API).
3. In the config, list the same monitors under `kuma.monitors` with
   `key` (stable id), `name` (must match the monitor name in Kuma) and
   `label` (shown under the name, e.g. `192.168.1.10:3000`).
4. The strip auto-refreshes every 60 seconds. Uptime % is counted from the
   same last 60 heartbeats (1h) that draw each bar, so the % always matches
   the graph.

## Weather

Open-Meteo, no API key. Set `weather.latitude`, `weather.longitude`,
`weather.timezone` and the location labels in the config (or the Admin
page). Forecasts are on a multi-kilometre grid, so a city is precise enough.
Set `"weather": { "enabled": false }` to hide the weather card.

## Themes

The active theme is the `data-theme` attribute on `<html>`; **Crawler**
is the default. The others — **Cyberpunk**, **Tamriel**, **Midnight**,
**Terminal**, **Synthwave** — live in `assets/css/themes.css` as one block of
CSS custom properties each. Tile descriptions are per-theme too: every
theme can have its own descriptor (`descriptionCrawler`,
`descriptionCyberpunk`, `descriptionMidnight`, `descriptionTerminal`,
`descriptionSynthwave`, `descriptionTamriel`), each optional — a theme with
no descriptor of its own falls back to the tile's default `description`
(Midnight / Terminal / Synthwave first fall back to the legacy shared
`descriptionPlain`, so older configs keep their wording). The shipped
config is a minimal starter — one sample tile demonstrating the fields —
ready to replace with your own services in the Admin page. The Crawler
theme also renames the room (headings, stat labels, footer — the Kuma
section becomes Party Status, Hosts become Party Members, and group
sections become The System Watches, Dungeon Works, The Viewing Gallery
by position) and adds its ticker, toast, Party Chat and regalia from
`assets/js/crawler.js`. The Party Chat quotes and System ticker
lines live in **`config/crawler-quotes.json`** — edit that file to add
your own lines or remove the spicy ones; no JavaScript required.
Delete the file and the theme falls back to a small built-in set.

**To add a theme:** copy one `[data-theme="…"]` block in `themes.css` and
change the values, add the name to the whitelist in the `<head>` boot script
and to `THEMES` in `theme.js`, and add one switcher button in `index.html`.

## Admin page

`admin.html` is a static page — no server, no login. It loads
`config/dashboard-config.json`, lets you edit branding, weather, groups,
tiles, hosts and Kuma monitors, shows a live tile preview and the generated
JSON, and generates:

| File | What it is | Where it goes |
|---|---|---|
| `dashboard-config.json` | The dashboard's data — tiles, groups, hosts, weather, branding, Kuma | `config/` next to `index.html` |
| `nginx.conf` | nginx + `/kuma/` proxy with your Kuma host substituted | next to `index.html` (Docker host) |
| `docker-compose.yml` | nginx serving the site on your chosen port | next to `index.html` (Docker host) |
| `homelab-dashboard.zip` | Deploy pack: everything above + `index.html`, `admin.html`, `assets/` | unzip where you serve the dashboard |

**Preview in dashboard** saves your edits to the browser only
(`localStorage`) and opens `index.html?preview=1` — it does not overwrite
the shipped config file. Edits are local until you download.

> **LAN-only:** the dashboard has no login, and neither does the Admin
> page. Run it on your home network only — do not expose it to the internet.

## Notes / limits, honestly stated

- Everything is **LAN-only by design**; tile links point at local addresses.
  Off the LAN, Probe and the Kuma strip will report services as down even
  when they are fine — they can only be reached from your network.
- Weather and the Kuma feed are fetched from the **browser**, not a server.
- The dashboard reads `config/dashboard-config.json` with `fetch`, so it
  needs to be served over HTTP — opening `index.html` via `file://` falls
  back to the built-in example config (the Admin page still works for
  editing, but preview the dashboard over HTTP).
- Tile descriptions are admin-authored HTML in the config — only put
  descriptions you wrote yourself in there.

## Documentation

This README is the quick start. The expanded guides live in
**[`docs/wiki/`](docs/wiki/Home.md)**, versioned with the code (the
[project Wiki](https://github.com/ChristilawD/homelab-dashboard-community/wiki)
points here too):

- [Deployment Guide](docs/wiki/Deployment-Guide.md) — Docker, nginx, Caddy, updating safely
- [Configuration Guide](docs/wiki/Configuration-Guide.md) — every config field explained
- [Admin Page](docs/wiki/Admin-Page.md) — the built-in configurator in depth
- [Uptime Kuma Integration](docs/wiki/Uptime-Kuma-Integration.md) — status strip setup and the `/kuma/` proxy
- [Customization Cookbook](docs/wiki/Customization-Cookbook.md) — themes, per-theme copy, Crawler quotes, adding your own theme
- [Reverse Proxy & Remote Access](docs/wiki/Reverse-Proxy-and-Remote-Access.md) — auth options, VPN, why never to expose it bare
- [Troubleshooting & FAQ](docs/wiki/Troubleshooting-and-FAQ.md) — blank page, stale config, tiles showing DOWN, and the rest



## License

MIT — see [LICENSE](LICENSE).

The Crawler theme is an unofficial fan tribute. Short quotes and character
names from *Dungeon Crawler Carl* belong to Matt Dinniman and are not covered
by this project's MIT license; this project is not affiliated with or endorsed
by the author or his publishers. The ticker and achievement lines are original
pastiche written for this dashboard. Likewise, the Tamriel theme is an
unofficial Elder Scrolls-inspired tribute (Tamriel and The Elder Scrolls belong
to Bethesda); the Cyberpunk, Midnight, Terminal, and Synthwave themes are
generic genre styling with no third-party assets.
