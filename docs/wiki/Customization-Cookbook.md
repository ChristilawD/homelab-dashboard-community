# Customization Cookbook

Recipes for making the dashboard yours, roughly in order of effort.
Everything here is config or CSS — no build step, ever.

## Themes

Six themes ship in the box: **Cyberpunk** (default), **Tamriel**,
**Midnight**, **Terminal**, **Synthwave**, and **Crawler**. Switch with
the buttons in the header; the choice is remembered per browser
(`localStorage`). Set the first-visit default with
`branding.defaultTheme` in the config.

A theme is one block of CSS custom properties in
`assets/css/themes.css`, keyed off the `data-theme` attribute on
`<html>`. **CSS load order matters** — `base → motion → glass →
effects → status`, with `themes.css` last so theme rules win. Don't
reorder the `<link>` tags in `index.html`.

### Per-theme tile copy

Every tile can speak in each theme's voice:

```json
{
  "name": "Plex",
  "description": "Movies & TV for the whole house.",
  "descriptionTamriel": "The viewing hall. Bards optional, popcorn mandatory.",
  "descriptionCrawler": "The Viewing Gallery. Mongo is not appalled by the selection."
}
```

Fields: `description` (default), plus optional `descriptionCyberpunk`,
`descriptionMidnight`, `descriptionTerminal`, `descriptionSynthwave`,
`descriptionTamriel`, `descriptionCrawler`. A theme with no descriptor
of its own falls back to `description` — Midnight/Terminal/Synthwave
first fall back to the legacy shared `descriptionPlain`, so older
configs keep their wording. The shipped sample tile demonstrates all
of this; the Admin page edits descriptors per tile.

Descriptions are admin-authored HTML — `<b>`, `<br>` etc. work. Only
put markup you wrote yourself in there.

### Adding your own theme

1. Copy one `[data-theme="…"]` block in `assets/css/themes.css` and
   change the values (colours, fonts, effects).
2. Add the theme name to the whitelist in the `<head>` boot script in
   `index.html` (so a saved choice is applied before first paint).
3. Add it to `THEMES` in `assets/js/theme.js`.
4. Add one switcher button in `index.html`
   (`data-theme-btn="yourtheme"`).
5. Optionally give tiles a `descriptionYourtheme` — wait, the field
   naming is `description` + Capitalized theme name, and the lookup is
   generic, so a new theme's descriptor field works as soon as tiles
   carry it.

## The Crawler theme

A Dungeon Crawler Carl safe room: torch-lit stone, renamed sections
(Party Status, Party Members, The System Watches…), a System
announcement ticker along the bottom, a NEW ACHIEVEMENT! toast on
entry, a Party Chat panel rotating character quotes (click for the
next message, pauses on hover), and some sneaky party regalia.

### Editing quotes and ticker lines

Party Chat quotes and ticker lines live in
**`config/crawler-quotes.json`** — plain JSON, no JavaScript:

```json
{
  "ticker": [
    "Welcome, Crawler. The dungeon is watching.",
    "NEW QUEST: Hydrate. Reward: continued existence."
  ],
  "quotes": [
    { "who": "Princess Donut", "color": "#ff7ab8", "text": "Mongo is appalled!" },
    { "who": "Carl", "color": "#37e0ff", "text": "Goddammit, Donut." }
  ]
}
```

- Add your favourite lines, remove the spicy ones for a family
  dashboard, invent speakers for your own household — `who`, `color`
  and `text` are all yours.
- The file lazy-loads the first time the Crawler theme activates.
- Delete the file (or break its JSON) and the theme falls back to a
  small built-in set — if you only ever see the same four quotes, your
  file didn't load; validate the JSON.
- The ticker alternates two flavour lines, then a state-aware line
  read from the Kuma strip ("All party members standing…" / "A party
  member has fallen. Mongo is appalled."). The state line is built in;
  the flavour lines are yours.

Quotes are short lines from Matt Dinniman's *Dungeon Crawler Carl*
series — an unofficial fan tribute. The System AI has noted your
excellent taste.

## Branding

All in the config's `branding` section (or the Admin page): hero title
(`titleHtml`, HTML allowed), kicker, subtitle, footer, location
labels, LAN subnet display, default theme. Weather labels live in the
`weather` section. See the [Configuration Guide](Configuration-Guide).

## Keyboard shortcuts

| Key | Action |
|---|---|
| `/` | Focus the search box |
| `1`–`9`, `0` | Launch the 1st–10th visible tile |
| Type in search | Filter tiles by name, description and `keywords` |

Category filter buttons and **Probe all** sit next to the search box.
Probe pings every tile with `"probe": true` **from your browser** —
green means the service answered on the LAN, from where you're sitting,
right now.

## Icons and accents

Tiles pick an `icon` key and an `accent` colour key from the built-in
sets — the Admin page's tile editor shows the choices with a live
preview, which beats guessing key names. `badge` adds small badge text
to a tile (e.g. `NEW`, `BETA`); `""` for none.

## Making it feel like yours — a checklist

1. Branding: title, kicker, subtitle, footer, location.
2. Weather: your coordinates and timezone.
3. Groups that match how you think about your stack.
4. Tiles with per-theme copy in the themes you actually use.
5. Hosts section for the machines behind it all.
6. Kuma monitors named to match, if you run Kuma.
7. Crawler quotes edited to your household's taste.
8. Default theme set to the one you'd want a guest to land on.
