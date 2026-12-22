# Homelab Command — Wiki

Welcome to the Homelab Command wiki. The [README](../README.md) gets you
running in five minutes; these pages go deeper.

> ⚠️ **Internal LAN use only — there is no authentication.** Neither the
> dashboard nor the Admin page has a login. Keep it on your home network
> and do not port-forward it to the internet. See
> [Reverse Proxy & Remote Access](Reverse-Proxy-and-Remote-Access) if you
> want a login in front of it.

## Pages

- **[Deployment Guide](Deployment-Guide)** — Docker Compose, plain
  nginx, Caddy, any static host; updating without losing your config.
- **[Configuration Guide](Configuration-Guide)** — every field in
  `config/dashboard-config.json`, explained with examples.
- **[Admin Page](Admin-Page)** — the built-in configurator: what it
  edits, what it generates, preview mode, the deploy pack.
- **[Uptime Kuma Integration](Uptime-Kuma-Integration)** — status page
  setup, the `/kuma/` proxy, monitor naming, the heartbeat strip.
- **[Customization Cookbook](Customization-Cookbook)** — themes,
  per-theme tile copy, Crawler quotes, branding, keyboard shortcuts,
  adding your own theme.
- **[Reverse Proxy & Remote Access](Reverse-Proxy-and-Remote-Access)** —
  basic auth, Authelia/Authentik, Tailscale, and why you never expose
  the bare dashboard.
- **[Troubleshooting & FAQ](Troubleshooting-and-FAQ)** — blank page,
  stale config, tiles showing DOWN, empty Kuma strip, and the rest of
  the 11pm problems.

## The short version

Homelab Command is a static page — plain HTML, CSS and JavaScript, no
build step, no server code, no database. Everything it shows comes from
one file, `config/dashboard-config.json`, which you can edit by hand or
generate with the built-in **Admin page (`admin.html`)**. Serve the
folder with anything that serves files (the shipped Docker Compose +
nginx setup is the easy path) and open it from a browser on your LAN.

Six themes ship in the box — Cyberpunk (default), Tamriel, Midnight,
Terminal, Synthwave, and Crawler (a Dungeon Crawler Carl safe room) —
with per-theme tile descriptions, Open-Meteo weather (no API key), and
an optional Uptime Kuma status strip.
