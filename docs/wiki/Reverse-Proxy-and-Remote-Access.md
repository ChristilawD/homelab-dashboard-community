# Reverse Proxy & Remote Access

> ⚠️ **The dashboard has no authentication, by design.** Neither the
> dashboard nor the Admin page has a login. Anyone who can reach the
> page can view your service map — every hostname, IP and port you put
> in it — and open the configurator. **Never port-forward it to the
> internet bare.**

It's a static page; a password check in JavaScript would be theatre
(the config file itself would still be downloadable). Real protection
happens in front of it. Pick whichever fits your setup:

## Option 1 — LAN only (the intended deployment)

Serve it on your home network and stop there. Everyone on the LAN can
see it; nobody off the LAN can. For most homelabs this is the whole
answer.

## Option 2 — VPN

Reach it remotely through Tailscale, WireGuard, or your router's VPN.
The network *is* the login — no changes to the dashboard at all. If
your phone is on Tailscale, the dashboard, tile links and probes all
behave exactly as if you were home (probes run from your browser,
through the tunnel).

## Option 3 — Reverse proxy with basic auth

The shipped nginx template takes HTTP basic auth in two lines. Create a
password file:

```sh
# on the Docker host, next to docker-compose.yml:
docker run --rm httpd:alpine htpasswd -nbB admin 'your-password' > .htpasswd
```

Add to the `server` block in `nginx.conf`:

```nginx
auth_basic "Homelab Command";
auth_basic_user_file /etc/nginx/.htpasswd;
```

Mount the file in `docker-compose.yml`:

```yaml
    volumes:
      - ./.htpasswd:/etc/nginx/.htpasswd:ro
```

Redeploy (`docker compose down && docker compose up -d`). Browsers ask
once and remember. Basic auth over plain HTTP sends the password
base64-encoded — fine on a LAN, **not** fine across the internet.
Pair it with HTTPS (below) if it ever leaves your network.

## Option 4 — SSO / forward-auth (Authelia, Authentik, …)

If you already run Authelia or Authentik for your other services, put
the dashboard behind it like everything else — it's just another
upstream. The dashboard needs no changes. This is the right answer if
you want one login for the whole homelab, MFA, and per-user rules.

## HTTPS and the mixed-content trap

Serving the dashboard over HTTPS (reverse proxy with a real cert) is
fine for the page itself, but watch out: browsers block **mixed
content**. An HTTPS dashboard whose tiles point at plain-HTTP LAN
services (`http://192.168.1.50:32400`) can have its **probes blocked**
and tile clicks warned about, because the secure page is reaching out
to insecure addresses. Symptoms: everything shows DOWN through the
proxy but fine on the LAN address.

If you hit that, your options are: keep the dashboard HTTP on the LAN
and rely on VPN for remote access (simplest, recommended), or put
HTTPS in front of the tile services too (a much bigger project).

## What not to do

- **Don't port-forward the dashboard port** on your router. Within
  hours it will be found by scanners, and your service map is a lovely
  target list.
- **Don't rely on an obscure port or hostname** as protection. That's
  not a lock, it's a curtain.
- **Don't put secrets in tile descriptions or config** — the config is
  served to anyone who can load the page. No passwords, no API keys,
  no tokens. (The dashboard never needs any.)
