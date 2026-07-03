# Hub Platform Architecture

The hub is a **thin portal** under one domain that lists and launches independently-built games. It owns minimal logic. Each game is its own repo and its own deploy; the hub only needs to know each game's slug, title, thumbnail, and origin.

## Integration: how an independent game shows up at `/<slug>`

**Locked (PLAT-001): path-based routing.** Each game is served at `yoursite.com/<slug>` by a routing layer, not iframed. Preference order:

- **Edge / LB URL-map (standard).** A GCP external HTTPS load balancer (or CDN edge rule) routes `/<slug>/*` straight to the game's own origin (Cloud Run service or static bucket) and `/` to the hub. Game traffic never passes through the hub app, so the hub isn't a dependency or SPOF for games and each game scales independently.
- **Hub-app `rewrites()` (early shortcut).** The hub proxies game paths. Quicker to stand up, but puts the hub in every game's request path — migrate to the LB map before real traffic.

Iframe is only an explicit, logged per-game interim. See `decision-log.md` PLAT-001.

**Implication for every game:** built for a sub-path, not domain root (relative asset/base paths; Next.js `basePath`/`assetPrefix` = slug).

## The portal (hub v1)

A static landing page: title, a grid of game cards (thumbnail + one-liner + play link), nothing else. No accounts, no backend in v1. It's a launcher. Adding it as a tiny Next.js app on the default stack is enough.

## Game registry

The hub needs a small manifest of games — slug, title, blurb, thumbnail, origin/route, status. Keep it as a single config file (e.g. `games.json`) the portal renders from. Adding a game = build it independently, deploy it, add a registry row, add a route rule.

## Deploy topology

- Hub: one deploy (static or tiny Next app), one domain.
- Each game: its own deploy, addressed by the hub's route rules.
- Optional vanity domains per marquee game → redirect into the route (PLAT-003).

## What stays decoupled

Everything game-specific: each game's stack choices, data, sim engine, bundle. A bad deploy or heavy bundle in one game does not touch the others — that's the main payoff of the independent-builds model.
