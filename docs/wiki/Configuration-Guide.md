# Configuration Guide

Everything the dashboard shows comes from **`config/dashboard-config.json`**.
Edit it by hand, or generate it with the [Admin page](Admin-Page) — the
result is the same file. After editing, reload the dashboard in your
browser (hard-refresh, Ctrl/Cmd+Shift+R, if it looks stale).

> JSON is unforgiving: no trailing commas, double quotes only, no
> comments. If the dashboard suddenly shows the sample tile instead of
> your services, your JSON almost certainly has a syntax error and the
> dashboard fell back to its built-in example. Paste the file into any
> JSON validator to find the line.

## Top-level structure

```json
{
  "version": 1,
  "branding": { ... },
  "weather":  { ... },
  "kuma":     { ... },
  "groups":   [ ... ],
  "hosts":    [ ... ],
  "tiles":    [ ... ]
}
```

## `branding`

| Field | What it does |
|---|---|
| `siteName` | Browser tab title / site name |
| `titleHtml` | The big hero title. HTML is allowed (`HOMELAB<br>COMMAND`) |
| `kicker` | Small line above the title (e.g. `// HOMELAB MAINFRAME`) |
| `subtitle` | Sentence under the title |
| `footer` | Footer line |
| `locationLabel` | Header location text (e.g. `YOUR CITY // STATE`) |
| `lanSubnet` | Shown in the header LAN indicator (e.g. `192.168.1.0/24`) |
| `defaultTheme` | Theme for first-time visitors: `crawler` (default), `cyberpunk`, `tamriel`, `midnight`, `terminal` or `synthwave`. Each visitor's own choice is remembered in their browser and overrides this |

## `weather`

Weather comes from [Open-Meteo](https://open-meteo.com) — free, no API
key, fetched by the browser. Set `"enabled": false` to hide the card.

| Field | What it does |
|---|---|
| `enabled` | Show/hide the weather card |
| `latitude` / `longitude` | Your location. Forecasts are on a multi-kilometre grid, so a city centre is precise enough — don't use your exact house |
| `timezone` | IANA timezone, e.g. `America/Denver` |
| `locationLabel` | Label on the weather card |
| `locationShort` | Short label, e.g. `YOUR CITY // ST` |

## `groups`

Tile sections, in display order:

```json
{ "id": "media", "number": "02", "title": "Media", "subtitle": "PLEX · MUSIC · BOOKS" }
```

- `id` — referenced by each tile's `group` field. Keep it stable once
  tiles point at it.
- `number` — the `01 //` style section number.
- `title` / `subtitle` — heading text. (The Crawler theme renames the
  first three group sections to its own flavour by position.)

## `tiles`

One object per service:

```json
{
  "id": "plex",
  "name": "Plex",
  "group": "media",
  "url": "http://192.168.1.50:32400/web",
  "address": "192.168.1.50:32400",
  "description": "Movies & TV for the whole house.",
  "descriptionCrawler": "The Viewing Gallery. Mongo is not appalled by the selection.",
  "icon": "play",
  "accent": "or",
  "badge": "",
  "keywords": "movies tv shows streaming",
  "probe": true,
  "enabled": true
}
```

| Field | What it does |
|---|---|
| `id` | Unique stable id |
| `name` | Tile title |
| `group` | Which group `id` this tile belongs to |
| `url` | Where clicking the tile goes |
| `address` | Display address under the description (usually host:port) |
| `description` | Default tile copy. Admin-authored HTML is allowed — only put markup you wrote yourself in here |
| `descriptionCyberpunk` / `descriptionMidnight` / `descriptionTerminal` / `descriptionSynthwave` / `descriptionTamriel` / `descriptionCrawler` | Optional per-theme copy. A theme with no descriptor of its own falls back to `description` (Midnight/Terminal/Synthwave first fall back to the legacy shared `descriptionPlain`, so older configs keep their wording) |
| `icon` | Icon key from the built-in set (see the Admin page picker) |
| `accent` | Accent colour key |
| `badge` | Small badge text, or `""` for none |
| `keywords` | Extra words the search box matches |
| `probe` | Whether **Probe all** pings this tile |
| `enabled` | `false` hides the tile without deleting it |

Tiles render in config order within their group. Number keys `1`–`9`,
`0` launch the first ten visible tiles; `/` focuses search.

## `hosts`

The machines behind the services, shown in the Hosts section
("Party Members" in the Crawler theme):

```json
{
  "id": "dockersrv",
  "name": "dockersrv",
  "info": "192.168.1.10 · Docker host",
  "description": "Monitoring, Forgejo, dashboards.",
  "descriptionCrawler": "The dungeon's engine room. Mongo is not allowed in here."
}
```

`name` is the heading, `info` the small line under it (address, role —
whatever fits), and hosts take the same per-theme `description…`
fields as tiles. `"enabled": false` hides a host without deleting it.

## `kuma`

Uptime Kuma status strip. Full setup in
[Uptime Kuma Integration](Uptime-Kuma-Integration).

| Field | What it does |
|---|---|
| `enabled` | Show/hide the strip |
| `slug` | Your Kuma status page slug (default `default`) |
| `hostPort` | Kuma host:port, e.g. `192.168.1.10:3001` — must match the `/kuma/` proxy target in `nginx.conf` |
| `basePath` | Proxy path the browser fetches through (default `/kuma`) |
| `dashboardUrl` / `statusPageUrl` | Links out to Kuma |
| `monitors` | List of `{ "key", "name", "label" }` — `name` must match the monitor name in Kuma exactly; `label` is shown under it |

## `config/crawler-quotes.json`

The Crawler theme's Party Chat quotes and System ticker lines live in
their own file so you can edit them without touching JavaScript:

```json
{
  "ticker": ["Welcome, Crawler. The dungeon is watching.", "..."],
  "quotes": [
    { "who": "Princess Donut", "color": "#ff7ab8", "text": "Mongo is appalled!" }
  ]
}
```

Add your own lines, remove the spicy ones, recolour speakers — then
reload. Delete the file entirely and the theme falls back to a small
built-in set. A malformed file also falls back (if you only ever see
the same four quotes, your JSON didn't load — validate it).

## How the dashboard loads config

On page load the dashboard fetches `config/dashboard-config.json`
(same origin, relative path). If the fetch fails or the JSON is
invalid, it renders a built-in minimal example instead of a blank page
— so "my dashboard reset itself to the sample tile" means "the config
didn't load", almost always a JSON syntax error, a wrong path, or
`file://`. See [Troubleshooting](Troubleshooting-and-FAQ).
