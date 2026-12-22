# Deployment Guide

The dashboard is static files. Anything that serves files over HTTP can
host it — the only hard requirements are:

1. **Serve it over HTTP(S), not `file://`.** The dashboard loads its
   config with `fetch`, which browsers block on `file://` pages. Opening
   `index.html` by double-clicking it falls back to a built-in example
   config and looks broken.
2. **Keep the folder structure.** `index.html` and `admin.html` at the
   top, `assets/`, `config/` and `docs/` next to them, paths preserved.
3. **LAN only.** There is no login. See
   [Reverse Proxy & Remote Access](Reverse-Proxy-and-Remote-Access)
   before exposing it to anything beyond your home network.

## Option 1 — Docker Compose (recommended)

This is the shipped setup: `nginx:alpine` serving the folder, with the
`/kuma/` proxy for Uptime Kuma already wired in `nginx.conf`.

```sh
git clone https://github.com/ChristilawD/homelab-dashboard-community.git
cd homelab-dashboard-community
docker compose up -d
# open http://<your-host>:8080/
# configurator: http://<your-host>:8080/admin.html
```

Before first run, two edits (or let `admin.html` generate the files for
you — see [Admin Page](Admin-Page)):

- `nginx.conf` — replace `192.168.1.10:3001` in the `/kuma/` block with
  your Uptime Kuma host:port, or delete that block if you don't use Kuma
  (and set `"kuma": { "enabled": false }` in the config).
- `docker-compose.yml` — change `"8080:80"` if port 8080 is taken.

Verify the install:

```sh
curl -s -o /dev/null -w "index:  %{http_code}\n" http://localhost:8080/
curl -s -o /dev/null -w "config: %{http_code}\n" http://localhost:8080/config/dashboard-config.json
curl -s -o /dev/null -w "admin:  %{http_code}\n" http://localhost:8080/admin.html
```

All three should print `200`.

### Updating

```sh
cd homelab-dashboard-community
git pull
docker compose down && docker compose up -d
```

Your `config/dashboard-config.json` is yours — if you edited it in
place, `git pull` may complain. Keep a copy outside the repo, or commit
your config to your own fork. The files you must not lose are
`config/dashboard-config.json` and (if you customized them)
`config/crawler-quotes.json`, `nginx.conf` and `docker-compose.yml`.

> **Always `down && up -d`, never a bare `up -d` after replacing
> files.** The compose file bind-mounts individual files
> (`index.html`, `admin.html`, `nginx.conf`). When you replace a
> bind-mounted file, the running container can keep serving the old
> inode — your update silently doesn't appear. `down` first forces
> fresh mounts. This is the single most common "my change didn't take"
> cause.

### File permissions

After unzipping a deploy pack, make sure nginx can read everything:

```sh
chmod 644 index.html admin.html
chmod -R a+rX assets config docs
```

403 errors from nginx almost always mean permissions.

## Option 2 — Plain nginx (no Docker)

Point a server block at the folder. The shipped `nginx.conf` is already
a complete server block — drop it in `sites-available` / `conf.d`,
adjust `root` to where you put the files, and reload:

```nginx
server {
    listen 80;
    server_name dashboard.lan;
    root /var/www/homelab-dashboard;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # Only needed for the Uptime Kuma strip — see Uptime Kuma Integration.
    location /kuma/ {
        proxy_pass http://192.168.1.10:3001/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Option 3 — Caddy

```caddyfile
dashboard.lan {
    root * /var/www/homelab-dashboard
    file_server
    handle_path /kuma/* {
        reverse_proxy 192.168.1.10:3001
    }
}
```

Note `handle_path` strips the `/kuma` prefix before proxying, which is
what Kuma expects (same as the trailing slash on nginx `proxy_pass`).

## Option 4 — Any static host / quick test

For a quick look before committing to a real install:

```sh
python3 -m http.server 8080
# open http://localhost:8080/admin.html
```

This serves the dashboard and Admin page fine. The one thing it can't
do is the `/kuma/` proxy, so the status strip will be empty — that's
expected, not a bug. Use nginx/Caddy/Docker for the real thing if you
want Kuma.

The same applies to Apache, lighttpd, a NAS web folder, etc.: static
files work everywhere; only the Kuma proxy needs a reverse-proxy rule.

## Choosing a port and hostname

- Pick a port nothing else uses; 8080 is just the default.
- A friendly LAN hostname (`dashboard.lan`, `command.home.arpa`) via
  your router's DNS or a Pi-hole/AdGuard local record beats remembering
  an IP:port. Nothing in the dashboard cares what hostname it is served
  from — tile links and probes use the addresses in your config.
- If you serve it over HTTPS (reverse proxy with a cert), remember
  browsers block **mixed content**: an HTTPS dashboard probing or
  linking plain-HTTP LAN services can get its probes blocked. See
  [Troubleshooting](Troubleshooting-and-FAQ).

## Backing up your install

Your install is the folder. Back up `config/` (your dashboard data and
quotes) plus any of `nginx.conf` / `docker-compose.yml` you edited.
Everything else can be re-cloned. There is no database and no state
anywhere else — theme choice lives in each browser's `localStorage`.
