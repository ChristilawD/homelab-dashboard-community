# Uptime Kuma Integration

The System Status strip (Party Status in the Crawler theme) shows live
state, response time, and the last 60 heartbeats — one hour — per
monitor, from [Uptime Kuma](https://github.com/louislam/uptime-kuma).
It is entirely optional: set `"kuma": { "enabled": false }` and delete
the `/kuma/` block from `nginx.conf` if you don't use Kuma.

## How it works

The dashboard is a static page, so the strip is fed from the **browser**:
it fetches Kuma's public status-page API and renders the rows. The
fetch goes through a same-origin **`/kuma/` reverse proxy** in
`nginx.conf`:

```nginx
location /kuma/ {
    proxy_pass http://192.168.1.10:3001/;
    ...
}
```

Why the proxy? Browsers block cross-origin reads (CORS) — a dashboard
served from `:8080` can't directly read Kuma's API on `:3001`. Proxying
`/kuma/` through the dashboard's own origin makes it same-origin and
the problem disappears. The trailing slash on `proxy_pass` strips the
`/kuma` prefix, so Kuma sees its normal paths.

Consequences worth knowing:

- The strip only works when the dashboard is served by something that
  can proxy (the shipped nginx/Docker setup, Caddy, Apache with
  `mod_proxy`). `python3 -m http.server` can't, so the strip stays
  empty there.
- The **server** needs to reach Kuma (for the proxy), and the
  **browser** needs to reach the dashboard. The browser never talks to
  Kuma directly for the strip.
- Only Kuma's **public** status API is read. No Kuma login or API key
  is involved, and nothing is written back.

## Setup

1. **In Kuma:** Status Pages → New. Slug `default` (or your own —
   put it in `kuma.slug`). Add the monitors you want on the dashboard.
   Make the status page **public** — the dashboard reads the public API
   and cannot log in.
2. **In `nginx.conf`:** set the `/kuma/` proxy target to your Kuma
   host:port (`proxy_pass http://<kuma-host>:3001/;`). The Admin page
   generates this file with the host already substituted.
3. **In the config** (`kuma` section, or the Admin page's Kuma editor):
   - `enabled: true`
   - `hostPort` — same host:port as the proxy target
   - `slug` — your status page slug
   - `monitors` — one entry per monitor to display:
     ```json
     { "key": "plex", "name": "Plex", "label": "192.168.1.50:32400" }
     ```
     `key` is a stable id you choose, `name` **must match the monitor
     name in Kuma exactly** (case and spaces included), `label` is the
     small text shown under the name.
4. Redeploy (`docker compose down && docker compose up -d`) and reload.

## Reading the strip

- Each row: current state (up/down), response time, and 60 heartbeat
  bars covering the last hour.
- The uptime % is counted from those same 60 heartbeats, so the
  percentage always matches the graph you're looking at.
- The strip auto-refreshes every 60 seconds.
- In the Crawler theme the section is renamed Party Status and the
  System ticker narrates it ("A party member has fallen. Mongo is
  appalled." when anything is down).

## Troubleshooting the strip

| Symptom | Likely cause |
|---|---|
| Strip completely empty | `kuma.enabled` false; dashboard served without the `/kuma/` proxy (e.g. `python3 -m http.server`); proxy target unreachable from the server |
| Some monitors missing | `name` in config doesn't exactly match the monitor name in Kuma, or the monitor isn't on the status page |
| All monitors down but services fine | Wrong `slug`, status page not public, or proxy pointing at the wrong host:port |
| Strip works at home, empty remotely | You're viewing over a path where the proxy can't reach Kuma, or the dashboard itself is cached from before Kuma was configured — hard-refresh |

Quick check from the Docker host:

```sh
curl -s http://localhost:8080/kuma/api/status-page/default | head -c 200
```

JSON back = proxy and Kuma are fine; look at config names/slug. 404 or
502 = proxy target or Kuma reachability. (Replace `default` with your
slug.)
