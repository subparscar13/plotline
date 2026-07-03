# Platform Decision Log (PLAT-xxx)

Studio-level decisions about the hub itself. Per-game decisions live in each game's own `decision-log.md`.

---

## PLAT-001 — Game integration mechanism

**Status:** DECIDED (2026-06-19)
**Question:** How do independently-built games appear under the one URL?

**Decision: path-based routing.** Each independent game is served at `yoursite.com/<slug>` via a routing layer — not iframed. Clean first-class routes that share cleanly, no iframe friction, games stay independent builds.

**Two ways to do path routing, in preference order:**
- **A1 — Edge / load-balancer URL-map (standard).** A GCP external HTTPS load balancer (or CDN edge rule) maps path prefixes to origins: `/162-0/*` → the 162-0 deploy, `/` → the hub. Game requests go **straight to the game's origin** — the hub app is *not* in the request path. This is what keeps games truly independent: a hub outage doesn't take games down, no extra latency hop, each game scales on its own.
- **A2 — Hub-app rewrites (acceptable early shortcut).** The hub Next.js app proxies `/<slug>/*` to the game origin via `rewrites()`. Faster to stand up (no LB), but every game request now flows through the hub app, making the hub a shared dependency/SPOF and adding a hop. OK at low traffic; migrate to A1 before any game gets real traffic.

**Iframe** is no longer a standard option — allowed only as an explicit, logged per-game interim (e.g. a game already deployed standalone you want in the hub today), and only until it's moved onto path routing.

**Hard requirement this creates for every game:** games are mounted at a sub-path, not domain root. Build with relative asset/base paths (Next.js `basePath` + `assetPrefix` set to the slug). A game that assumes it lives at `/` will break when mounted. This is now a checklist item in the per-game architecture template.

---

## PLAT-002 — Shared services

**Status:** OPEN
**Question:** What, if anything, is shared across games?

- **a. Analytics + portal only** — one measurement setup, shared nav, nothing else. (Recommended for v1 — matches "independent builds.")
- **b. + Shared auth/profile** — one identity across games. Add only when a game actually needs cross-game identity.
- **c. + Shared leaderboard service** — cross-game scores. Defer until demanded.

**Recommendation:** (a) now; design so (b)/(c) can bolt on later without re-architecting.
**Decision:** _TBD_

---

## PLAT-003 — Vanity domains for marquee games

**Status:** OPEN
**Question:** Do standout games get their own domain redirecting into the route?

**Recommendation:** Default off; turn on per game at launch if it's having a viral moment (e.g. `162-0.com` → `/162-0`). Keeps the clean send-to-a-friend link without breaking the hub.
**Decision:** _TBD_

---

## PLAT-004 — Portal scope for v1

**Status:** OPEN
**Question:** How much is the hub home page?

**Recommendation:** Static grid of game cards rendered from a `games.json` registry. No accounts, no backend. Resist scope creep here — the games are the product, the hub is a door.
**Decision:** _TBD_
