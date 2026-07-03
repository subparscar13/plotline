# Deploy — Plotline (T039)

> **LIVE: https://subparscar13.github.io/plotline/** — deployed via GitHub Pages
> (`.github/workflows/deploy.yml` builds + publishes on every push to `main`; tests gate the deploy).
> The hub URL-map route below remains the eventual PLAT-001 home; Pages is the shareable v1 host.

Plotline is a **static export** (`output: 'export'`) mounted at the sub-path **`/plotline`**
(`basePath`/`assetPrefix` per PLAT-001). It has no backend; deploying = uploading `./out` to a static
host and pointing the hub's URL-map at it.

## Prerequisites (one-time per content change)

```bash
npm run build:bank   # regenerate public/questions.json from the curated overlay (103 questions)
npm run build        # static export → ./out  (assetPrefix=/plotline applied in production)
```

`./out` is the deployable artifact. It contains `index.html`, `practice/`, `me/`, `questions.json`,
`thumbnail.svg`, `us-atlas/`, and `_next/` — all referencing `/plotline/...`.

## 1. Verify the export works mounted at the sub-path (do before every deploy)

```bash
node scripts/serve-export.mjs 4173      # serves ./out mounted at /plotline, like the hub will
# open http://localhost:4173/plotline/  and play a full round
```

Automated check (all should be 200, zero missing assets, zero bare `/_next` refs):

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:4173/plotline/
curl -s http://localhost:4173/plotline/ | grep -c '"/_next/'   # must print 0
```

This is the FR-022 / SC-010 gate: the build must work mounted AND standalone. (Verified passing on the
current build.)

## 2. Upload `./out` to the static host  ⟵ YOUR ACTION (needs host + credentials)

Deploy the contents of `./out` to whatever static origin the hub uses — e.g. a GCS bucket fronted by
the GCP HTTPS load balancer, an S3/CloudFront bucket, Netlify, etc. The files are static; serve them as-is
(SPA-style fallback not required — routes are pre-rendered `index.html` files).

Key requirement: the host must serve the files under a path/origin that the hub's URL-map routes
`/plotline/*` to. Because `basePath=/plotline`, the app expects its assets at `/plotline/_next/...`,
so either:
- serve `./out` at the bucket root and have the LB route `/plotline/* → origin/` (stripping the prefix), **or**
- place `./out` under a `/plotline/` key prefix and route without stripping.
Match whichever your existing hub games use.

## 3. Add the hub URL-map rule (PLAT-001)  ⟵ YOUR ACTION

In the hub's edge/LB config, route `/plotline/*` to this game's origin (see `_studio-context/platform-architecture.md`).
Game traffic should not pass through the hub app.

## 4. Add the registry row  ⟵ YOUR ACTION

Add the object in [`deploy/games.json`](deploy/games.json) to the hub's `games.json` array, replacing
`origin` with the deployed origin URL. The hub portal renders it as a card (title, blurb, thumbnail).

## 5. Re-verify live

- Open `https://<hub-domain>/plotline/` — a daily round loads, no console 404s for `questions.json`,
  `us-atlas/states-10m.json`, or `_next/` chunks.
- Play a full round on a phone; confirm the share card and `/plotline/me`, `/plotline/practice`.

## Notes

- **Courtesy attribution** (already shown in-app): "Historic site data courtesy of the U.S. National
  Park Service, National Register of Historic Places." NRHP point data is a U.S. federal public-domain
  work; Wikipedia "learn more" links are external. Record the data snapshot in `data/nrhp/SOURCE.md`.
- **Daily reset** is the player's local midnight (no server clock) — expected for an anonymous,
  no-backend daily game.
- **Re-deploy on content changes**: edit `data/nrhp/curated.json` → `npm run build:bank` → `npm run build`
  → re-upload `./out`. No schema/route changes needed.
- **Dev hygiene**: never run `npm run build` while `npm run dev` is running — both write `.next` and
  corrupt each other. Stop the dev server first.
