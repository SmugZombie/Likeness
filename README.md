# Likeness

A private, self-hosted avatar and sticker studio for teams. Each person designs a cartoon
avatar, and Likeness turns it into a library of 50+ stickers ("Good morning", "On it!",
"Ship it"…) plus a custom sticker maker. Copy a sticker and paste it into Slack, Teams, email or docs.

## Features

**Avatar editor**
- Face, hair (14 styles incl. braids, locs and waves), eyes, brows, nose, facial hair, glasses, headwear
  (incl. hijab and turban), earrings, piercings, hearing aids / cochlear implant, face masks, any custom colour
- **Clothes:** 9 tops, patterns, 5 bottoms, 4 kinds of shoes, 6 body shapes, and mobility aids (cane, wheelchair)
- **Head-and-shoulders or full body**, 9 poses, 18 expressions
- **Filters** (zombie, skeleton, monster, vampire, alien, robot), **holiday costumes** and **work uniforms**
  (doctor, nurse, police, firefighter, SWAT, shopkeeper, coal miner, data scientist, nerd, chef, pilot,
  astronaut, construction worker, mechanic, judge), with an optional
  date to switch back automatically
- Quick-start wizard for new people (face, hair, eyes, outfit, done)
- Undo/redo (⌘Z / ⇧⌘Z), hold-to-compare with your saved avatar, lock fields, randomize everything or one tab, full keyboard navigation
- Seated wheelchair pose, posed hands (open, pointing, fist), soft shading
- **Wardrobe:** save looks ("Work", "Weekend", "Halloween") and switch in one click
- **Avatar codes:** a short `LK1-…` code to back up or share a design

**Stickers**
- 70+ stickers in Everyday, Full body, Status ("In a meeting", "OOO until…", "Deploying…"), Work ("Putting out fires", "Trust the data"…), Spooky and Holidays
- Click a sticker to copy it instantly; ⋯ opens the full editor. Search (`/`), ★ favourites and recently used
- Edit any caption; caption styles (outline, banner, speech bubble), position, size and colour
- **Animated stickers** (bounce, wiggle, pulse, shake, blink, wave, confetti) as GIF (with edge blending for light or dark chat themes) or animated PNG (smooth transparent edges)
- Export as PNG, WebP, SVG, GIF or APNG at 128–1024px, with or without background; your last choice is remembered; native share sheet on phones
- Captions use a bundled font (Inter, SIL Open Font License) embedded in every export, so they look the same everywhere
- **Emoji pack:** a zip of square PNGs ready to upload as Slack / Teams / Discord custom emoji
- **Make your own** and save it to "My stickers"

**Team**
- Team gallery with a "New" badge and welcome cards for people who joined in the last two weeks
- Every teammate sticker, plus **duo stickers** (high five, thanks, welcome, congrats, teamwork, coffee)
- **Team photo:** everyone in one picture for slides and wikis
- Admin-defined **team stickers, team colours and logo** (a "Team logo" prop)

**Admin & integrations**
- Invite links that expire and/or work once, or one shared code (can be switched off)
- **Single sign-on (OpenID Connect)** with PKCE: Authentik, Keycloak, Entra ID, Google Workspace…
- **/likeness slash command** for Slack and Mattermost
- **Email signature** generator
- One-click database **backup** and an **audit log** of admin actions
- Installable **PWA** (works as a home-screen / dock app)

## Privacy model

| | Likeness |
|---|---|
| Where data lives | One SQLite file on your server (`/data/likeness.db`) |
| What is stored | Username, display name, scrypt password hash, avatar settings, saved looks and stickers, favourites, cached sticker PNGs, an audit log of admin actions |
| Third-party requests | None. No CDNs, web fonts, analytics, telemetry or tracking pixels. The only outbound calls are to *your* SSO provider, if you configure one |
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
| `INVITE_CODE` | random | Initial shared invite code (admins can rotate or disable it) |
| `TRUST_PROXY` | `false` | Trust `X-Forwarded-For` / `X-Forwarded-Proto` |
| `COOKIE_SECURE` | `auto` | `true`, `false` or `auto` (Secure flag when the request is HTTPS) |
| `SESSION_DAYS` | `30` | Session lifetime |
| `PUBLIC_URL` | | The external URL, e.g. `https://avatars.example.com`. Needed for SSO and chat commands, and used for the canonical URL, link-preview image and sitemap |
| `NO_INDEX` | `false` | `true` asks search engines to stay away: `robots.txt` disallows everything and every response carries `X-Robots-Tag: noindex` |
| `OIDC_ISSUER` | | Turns on SSO. The issuer URL of your OpenID Connect provider |
| `OIDC_CLIENT_ID` / `OIDC_CLIENT_SECRET` | | The client registered for Likeness |
| `OIDC_REDIRECT_URI` | `PUBLIC_URL/auth/oidc/callback` | Override the redirect URI |
| `OIDC_SCOPES` | `openid profile email` | Scopes to request |
| `OIDC_ADMIN_GROUP` | | Members of this `groups` claim value become admins |
| `OIDC_LABEL` | `Sign in with SSO` | Sign-in button text |
| `DISABLE_PASSWORD_LOGIN` | `false` | `true` makes SSO the only way in (the first admin still uses the setup code) |
| `SLACK_SIGNING_SECRET` | | Enables `POST /hooks/slack` |
| `MATTERMOST_TOKEN` | | Enables `POST /hooks/mattermost` |

### Search engines and link previews

The sign-in page carries a description, Open Graph and Twitter card tags (with a 1200×630 preview image),
schema.org `WebApplication` data and a canonical URL, so a pasted link unfurls nicely in Slack, Teams
and social media. `/robots.txt` and `/sitemap.xml` keep crawlers on the sign-in page and away from the
API, auth flows and personal share links (share images also send `X-Robots-Tag: noindex`). Set
`PUBLIC_URL` so absolute URLs are right behind a proxy, and `NO_INDEX=true` for internal instances.

### Single sign-on

Register Likeness as a confidential OIDC client with redirect URI `https://<your host>/auth/oidc/callback`,
then set `PUBLIC_URL`, `OIDC_ISSUER`, `OIDC_CLIENT_ID` and `OIDC_CLIENT_SECRET`. SSO users get an account on
first sign-in. Existing password users can link SSO in Settings. To stop someone racing to admin on a fresh
install, the very first account must be made with the setup code, unless the SSO user is in `OIDC_ADMIN_GROUP`.

### Chat slash commands

Create a slash command `/likeness` whose request URL is `https://<your host>/hooks/slack` (Slack, verified with
the signing secret) or `https://<your host>/hooks/mattermost` (Mattermost, verified with the command token).
`/likeness thanks` posts your "Thank you!" sticker. The person needs share links on, and their chat username
set in Settings if it differs from their Likeness username. Your chat server fetches the PNG from your share link.

## Share links (optional)

If a person enables share links in Settings they get secret URLs like:

- `/s/<token>/avatar.png`, `/s/<token>/<sticker-id>.png` (PNG, rendered in their browser when they save)
- `/s/<token>/avatar.svg`, `/s/<token>/custom.svg?b=full&pose=wave&e=happy&p=coffee&f=zombie&k=santa&c=Hello` (SVG, rendered on the server)

Custom parameters: `b` framing (`bust`, `full`), `pose`, `e` expression, `p` prop, `f` filter, `k` costume, `c` caption,
`cs` caption style (`outline`, `banner`, `bubble`), `cp` position (`bottom`, `top`), `cz` size (`s`, `m`, `l`), `cc` colour (hex without `#`).
Sticker ids are the `id` values of `STICKERS` in `shared/avatar.js`, plus admin-defined `team-…` stickers.
PNG renders are only stored while share links are on.

## Project layout

```
server.js          HTTP server, auth, SQLite storage, share links, admin, chat hooks (no dependencies)
lib/oidc.js        Minimal OpenID Connect client (PKCE, JWKS signature checks)
shared/avatar.js   The avatar/sticker/duo/group SVG renderer, used by the browser and the server
public/            The single-page web app (vanilla JS, no build step)
  app.js           Shell and router
  state.js         Shared state, sticker catalogue, favourites, share-link renders
  views/           One module per page, plus the shared sticker export dialog
  lib/             DOM helpers and dialogs, image export, GIF encoder, APNG assembler, ZIP writer
  fonts/           Inter caption font and its licence
  sw.js            Service worker (offline app shell; never caches API or share links)
scripts/           build-icons.mjs regenerates the favicons, app icons and link-preview image
test/              node:test suites (renderer, encoders, server, SSO against a mock IdP)
```

Run the tests with `npm test` (no dependencies to install).

The icons in `public/` (favicon `.svg`/`.ico`/32px, 192/512 app icons, maskable icons, the Apple touch
icon and `og-image.png`) are drawn with the avatar renderer itself. To regenerate them after changing the
renderer, install librsvg (`brew install librsvg` or `apt install librsvg2-bin`) and run
`node scripts/build-icons.mjs`.

To add a new hair style, prop, pose or sticker, edit `shared/avatar.js`: add the option to
`OPTIONS` / `PROPS` / `POSES` / `STICKERS` and draw it in the matching function. New avatar fields go at the
*end* of `DEFAULT_AVATAR` (avatar codes are positional). New filters and costumes
go in `FILTERS` / `COSTUMES`: each can change the config (skin, clothes) and add overlay layers.
The editor picks everything up automatically.
