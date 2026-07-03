# Shared Stack & Deploy Recipe

Defaults for studio games so each one doesn't re-decide. Deviate per game only with a logged reason.

## Default stack (per game)

- **Frontend:** Next.js (App Router), static-first. Most simple games are a client-side loop with no server.
- **Backend (only if needed):** Python on Cloud Run — real sim engine, data join, server-authoritative leaderboard.
- **Data/auth (only if needed):** Firebase. Many games need neither.

## Hub topology (independent builds)

- **Hub:** one thin portal app, one domain, one deploy. Renders a `games.json` registry as a grid of cards. See `platform/architecture.md`.
- **Each game:** its own repo, its own deploy, addressed at `yoursite.com/<slug>` via path routing — edge/LB URL-map (standard) per locked platform PLAT-001.
- **Decoupling is the point:** one game's bundle/deploy/bug doesn't touch the others.

## Does this game need a server?

Default **no**. A spin-draft-simulate game runs fully client-side if the dataset ships as static JSON and the sim is cheap in-browser. Add a backend only when one of those breaks. Log it as an early per-game decision.

## Build for a sub-path (hard rule, PLAT-001)

Games live at `/<slug>`, not domain root. Set Next.js `basePath` and `assetPrefix` to the slug and keep asset/base paths relative, so a game works both standalone and mounted in the hub. A game that assumes it's at `/` will break when routed.

## Build environment

Claude Code, separate repo per game and a separate repo for the hub. Hand-off artifacts: each game's `03_technical/build-spec.md`, plus `platform/architecture.md` for the hub.

## Recurring gotchas

*(Add deploy/build gotchas here as they come up.)*
