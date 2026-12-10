# Likeness

A private, self-hosted avatar and sticker studio for teams. Each person designs a cartoon
avatar, and Likeness turns it into a library of 50+ stickers ("Good morning", "On it!",
"Ship it"…) plus a custom sticker maker. Copy a sticker and paste it into Slack, Teams, email or docs.

## Features

- **Avatar editor:** face, hair, eyes, brows, nose, facial hair, glasses, headwear, earrings and any custom colour
- **Clothes:** 9 tops (t-shirt, long sleeve, hoodie, button-up, sweater, blazer, tank, dress, jersey), patterns
  (stripes, dots, plaid), 5 bottoms, 4 kinds of shoes, 3 body shapes
- **Head-and-shoulders or full body**, with 9 poses: stand, wave, cheer, hands on hips, shrug, point, think, thumbs up, hold
- **18 expressions**, from happy and proud to skeptical, nervous and crying
- **Filters:** zombie, skeleton, monster, vampire, alien, robot
- **Holiday costumes:** Santa, elf, reindeer, holiday sweater, witch, pumpkin, Easter bunny, leprechaun,
  cupid, Fourth of July, pilgrim, New Year
- **Stickers** grouped as Everyday, Full body, Spooky and Holidays, plus a maker for your own
- **Team gallery** and an admin panel

## Privacy model

| | Likeness |
|---|---|
| Where data lives | One SQLite file on your server (`/data/likeness.db`) |
| What is stored | Username, display name, scrypt password hash, avatar settings, cached sticker PNGs |
| Third-party requests | None. No CDNs, web fonts, analytics, telemetry or tracking pixels |
| Photos / face scans | Never. Avatars are built from parts, not photos |
| Access to the app | Invite-code sign-up, sessions are HttpOnly + SameSite=Strict cookies |
| Public image URLs | Off by default, opt-in per person, revocable instantly (secret token rotation) |
| Contacts, location, keyboard | Not requested, ever |
| Leaving | Every user can export their data or delete their account in Settings |

Rendering happens in pure JavaScript (SVG). Image export, PNG conversion and clipboard
copy all happen in the browser. The page sets a strict Content-Security-Policy (`'self'` only),
`Referrer-Policy: no-referrer` and blocks framing.

## Run it

### Docker (recommended)

```bash
docker compose up -d --build
docker compose logs likeness   # shows the one-time setup code for the first admin account
```

Open http://localhost:8080 and create the admin account with that setup code. Then go to
**Admin** to copy the invite code for your teammates.

### Plain Node.js (22.13+), no `npm install` needed

```bash
node server.js
```

## Production checklist

1. Put it behind a TLS reverse proxy (Caddy, nginx, Traefik) on an internal hostname or VPN.
   Image copy to the clipboard requires HTTPS (or `localhost`).
2. Keep `TRUST_PROXY=true` only when a proxy is in front; it makes Likeness trust `X-Forwarded-*`.
3. Back up the `/data` volume (it's a single SQLite database file plus WAL).

Example Caddyfile:

```
avatars.internal.example.com {
  reverse_proxy likeness:8080
}
```

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8080` | Listen port |
| `HOST` | `0.0.0.0` | Listen address |
| `DATA_DIR` | `./data` | Where `likeness.db` lives |
| `INVITE_CODE` | random | Initial invite code (admins can rotate it in the UI) |
| `TRUST_PROXY` | `false` | Trust `X-Forwarded-For` / `X-Forwarded-Proto` |
| `COOKIE_SECURE` | `auto` | `true`, `false` or `auto` (Secure flag when the request is HTTPS) |
| `SESSION_DAYS` | `30` | Session lifetime |

## Share links (optional)

If a person enables share links in Settings they get secret URLs like:

- `/s/<token>/avatar.png`, `/s/<token>/<sticker-id>.png` (PNG, rendered in their browser when they save)
- `/s/<token>/avatar.svg`, `/s/<token>/custom.svg?b=full&pose=wave&e=happy&p=coffee&f=zombie&k=santa&c=Hello` (SVG, rendered on the server)

Custom parameters: `b` framing (`bust`, `full`), `pose`, `e` expression, `p` prop, `f` filter, `k` costume, `c` caption.
Sticker ids are the `id` values of `STICKERS` in `shared/avatar.js`.

## Project layout

```
server.js          HTTP server, auth, SQLite storage, share links (no dependencies)
shared/avatar.js   The avatar/sticker SVG renderer, used by the browser and the server
public/            The single-page web app (vanilla JS, no build step)
```

To add a new hair style, prop, pose or sticker, edit `shared/avatar.js`: add the option to
`OPTIONS` / `PROPS` / `POSES` / `STICKERS` and draw it in the matching function. New filters and costumes
go in `FILTERS` / `COSTUMES`: each can change the config (skin, clothes) and add overlay layers.
The editor picks everything up automatically.
