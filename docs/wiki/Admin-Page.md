# Admin Page

`admin.html` is the built-in configurator. It is a static page — no
server, no login, nothing is uploaded anywhere. It loads your current
`config/dashboard-config.json`, lets you edit everything in forms, and
generates the files for your install. **Edits are local to your browser
until you download** — the Admin page cannot write to your server.

Open it next to the dashboard: `http://<your-host>:8080/admin.html`.

> ⚠️ The Admin page has no login, same as the dashboard. Anyone on your
> LAN can open it and generate configs. It cannot change your running
> dashboard by itself (that takes file access to the host), but treat
> the whole install as LAN-only.

## What you can edit

- **Branding** — site name, hero title, kicker, subtitle, footer,
  location labels, default theme.
- **Weather** — enable/disable, latitude/longitude, timezone, labels.
- **Groups** — add, rename, reorder tile sections.
- **Tiles** — name, group, URL, address, descriptions (including
  per-theme descriptors), icon, accent, badge, keywords, probe on/off,
  enabled on/off. A live tile preview shows what you're building.
- **Hosts** — the machines in the Hosts section.
- **Uptime Kuma** — enable/disable, host:port, status page slug, and
  the monitor list.

Field-by-field meaning is in the
[Configuration Guide](Configuration-Guide).

## Preview in dashboard

**Preview in dashboard** saves your in-progress edits to the browser
only (`localStorage`) and opens `index.html?preview=1`, which renders
from those edits instead of the shipped config. It does **not**
overwrite `config/dashboard-config.json` on the server. Close the
preview and your live dashboard is untouched. Use it to check a big
rearrange before committing.

If the preview looks right but the real dashboard doesn't after you
deploy, you probably deployed to a different folder than the one being
served, or the container is serving a stale bind-mounted file — see
[Troubleshooting](Troubleshooting-and-FAQ).

## Generated files

| File | What it is | Where it goes |
|---|---|---|
| `dashboard-config.json` | The dashboard's data — tiles, groups, hosts, weather, branding, Kuma | `config/` next to `index.html` |
| `nginx.conf` | nginx server block + `/kuma/` proxy with your Kuma host already substituted | Next to `index.html` on the Docker host (or your nginx `conf.d`) |
| `docker-compose.yml` | nginx serving the site on your chosen port | Next to `index.html` on the Docker host |
| `homelab-dashboard.zip` | Deploy pack: all of the above + `index.html`, `admin.html`, `assets/`, `docs/`, and `config/crawler-quotes.json` if present | Unzip where you serve the dashboard |

The deploy pack is the fastest path to a fresh install: configure,
download the zip, unzip on the host, `docker compose up -d`.

### If the zip button does nothing

The zip is built in your browser with JSZip, loaded from a CDN. On a
LAN with no internet access (or a browser blocking the CDN), JSZip
never loads and the pack can't build. The Admin page tells you when
this happens — download the individual files instead; the result is
identical, just assembled by hand.

## A sane editing workflow

1. Open `admin.html` on the running install (it loads the live config).
2. Make your changes; use **Preview in dashboard** to check them.
3. Download `dashboard-config.json`.
4. Replace `config/dashboard-config.json` on the host.
5. If you run Docker: `docker compose down && docker compose up -d`
   (the `down` matters — replaced bind-mounted files can keep serving
   the old copy otherwise).
6. Hard-refresh the dashboard (Ctrl/Cmd+Shift+R).

Keep a copy of your config somewhere safe (your own git repo, NAS,
wherever) — it *is* your dashboard.
