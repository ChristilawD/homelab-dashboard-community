# Troubleshooting & FAQ

Symptom → likely cause → fix. Start with the two universal checks:

1. **Hard-refresh** the dashboard (Ctrl/Cmd+Shift+R). Browsers cache
   aggressively; half of all "my change didn't take" is cache.
2. **Check the three URLs** from the host:
   ```sh
   curl -s -o /dev/null -w "index:  %{http_code}\n" http://localhost:8080/
   curl -s -o /dev/null -w "config: %{http_code}\n" http://localhost:8080/config/dashboard-config.json
   curl -s -o /dev/null -w "admin:  %{http_code}\n" http://localhost:8080/admin.html
   ```
   All `200` = the server side is fine; the problem is browser-side or
   config content. Anything else, start there.

## "The page is blank / broken / unstyled"

- **You opened it via `file://`** (double-clicked `index.html`). The
  dashboard loads its config with `fetch`, which browsers block on
  `file://`. Serve the folder over HTTP — see the
  [Deployment Guide](Deployment-Guide).
- **`assets/` didn't come along.** `index.html` alone is not the
  dashboard; the whole folder structure (`assets/`, `config/`,
  `docs/`) must be served with paths preserved.
- **403 from nginx** after unzipping: permissions. Fix with
  `chmod 644 index.html admin.html && chmod -R a+rX assets config docs`.

## "My dashboard reset itself to the sample tile"

Your config didn't load, so the dashboard rendered its built-in
example instead of a blank page. In order of likelihood:

1. **JSON syntax error** in `config/dashboard-config.json` — trailing
   comma, single quotes, a comment. Validate the file (any online JSON
   validator, or `python3 -m json.tool config/dashboard-config.json`).
2. **Wrong file edited** — you changed a copy in your Downloads folder
   or the repo clone, not the one being served. Check the `config`
   curl above returns *your* content.
3. **Stale bind mount** (Docker): you replaced files but only ran
   `docker compose up -d`. Run `docker compose down && docker compose
   up -d` — replaced bind-mounted files can keep serving the old copy.
4. **Browser cache** — hard-refresh.

## "Config changes don't show up"

Same list as above, plus: the Admin page's **Preview** doesn't deploy
anything — it only previews in your browser. You still have to
download `dashboard-config.json`, put it in `config/` on the host, and
redeploy. See the workflow in [Admin Page](Admin-Page).

## "All tiles show DOWN / Probe says everything is dead"

Probe pings services **from your browser**, so it answers "can *this
device, on this network* reach them right now?"

- **You're not on the LAN** (coffee shop, mobile data, work VPN split
  tunnel): LAN addresses are unreachable, everything shows down even
  though it's fine at home. Expected behaviour.
- **Dashboard served over HTTPS, tiles are HTTP:** browsers block the
  mixed-content probes. See
  [Reverse Proxy & Remote Access](Reverse-Proxy-and-Remote-Access).
- **Tile URL/address wrong** — check the port and path; try opening the
  tile URL directly.
- **Service genuinely down** — check the Kuma strip and the service
  itself. Probe and Kuma disagreeing is information: Kuma checks from
  the server, Probe checks from you.

## "The Kuma strip is empty / monitors missing / all down"

See the table in [Uptime Kuma Integration](Uptime-Kuma-Integration).
Short version: status page must be **public**, monitor `name` in the
config must match Kuma **exactly**, the `/kuma/` proxy must point at
the right host, and the dashboard must be served by something that can
proxy (not `python3 -m http.server`).

## "Weather card is missing or wrong"

- `"weather": { "enabled": false }` hides it.
- Latitude/longitude/timezone unset or wrong — check the `weather`
  config section. Forecasts are grid-based; a nearby city is fine.
- The browser fetches Open-Meteo directly, so a device with no
  internet (or DNS filtering blocking it) shows no weather while
  everything else works.

## "Theme won't stick / wrong theme on load"

Theme choice is stored per browser in `localStorage`. Private/incognito
windows forget it; a different browser or device has its own choice;
`branding.defaultTheme` only sets the first-visit default. If a saved
theme flashes the wrong colours on load, the `<head>` boot-script
whitelist in `index.html` may be missing your (custom) theme name.

## "Crawler quotes never change / only four quotes ever"

`config/crawler-quotes.json` didn't load — missing file, wrong path,
or invalid JSON — so the theme is using its small built-in fallback
set. Check `curl http://localhost:8080/config/crawler-quotes.json`
returns your file, and validate the JSON. (Deleting the file on
purpose gives you the fallback set by design.)

## "Admin page zip button does nothing"

The deploy pack is built in-browser with JSZip from a CDN. No internet
or a blocked CDN = no zip. The page says so when it happens; download
the individual files instead — same result, assembled by hand.

## "Works on my PC, not on my phone"

- You're using `localhost` or `127.0.0.1` on the PC — that address is
  the PC itself. Use the host's LAN IP or hostname from the phone:
  `http://192.168.1.10:8080/`.
- Phone is on a guest Wi-Fi / different VLAN that can't reach the
  server's network.
- Host firewall blocking the port for other devices.
- Phone browser cached an old version — hard-refresh equivalents vary;
  try a private tab to test.

## FAQ

**Does it need a database / backend / build step?**
No. Static files, one JSON config. Any static host works; nginx/Docker
only adds the Kuma proxy.

**Can I use it without Uptime Kuma?**
Yes — `"kuma": { "enabled": false }`, delete the `/kuma/` block from
`nginx.conf`, done.

**Can I use it without weather?**
Yes — `"weather": { "enabled": false }`.

**Is there a login? Can I add users?**
No login by design; it's LAN-only. For a login, put one in front of it
— see [Reverse Proxy & Remote Access](Reverse-Proxy-and-Remote-Access).

**How do I update without losing my setup?**
Your setup is `config/` plus any `nginx.conf`/`docker-compose.yml`
edits. Back those up, `git pull`, restore, `docker compose down &&
docker compose up -d`. Details in the
[Deployment Guide](Deployment-Guide).

**Where is state stored?**
Nowhere on the server. Theme choice and Admin preview edits live in
each browser's `localStorage`. Clear site data and you're a
first-time visitor again.

**Can I rename/rebrand it?**
Yes — `branding` in the config covers title, kicker, subtitle, footer
and labels. MIT licence; make it yours.
