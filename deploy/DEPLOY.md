# Deploy — Plotline

Static site, mounted at the hub sub-path `/plotline` (PLAT-001). No backend.

## Build

```bash
npm install
npm run fetch:nrhp     # refresh the NHL pool (optional; cached pool is committed)
npm run build:bank     # data/nrhp/* -> public/questions.json
npm test               # logic + bank fairness gate must pass
npm run build          # static export -> ./out  (basePath/assetPrefix = /plotline)
```

`./out` is the deployable artifact. Internal assets are `/plotline/`-prefixed; `questions.json` and
`us-atlas/states-10m.json` are copied into `out/`.

## Host

Deploy `./out` to a static host (object storage / CDN) so it serves under `/plotline/*`, behind the
hub's edge/LB URL-map (PLAT-001). Verified: the export serves correctly mounted at `/plotline/` with
no asset 404s; root (`/`) is intentionally not the app.

To serve standalone at domain root instead, rebuild with `NEXT_PUBLIC_BASE_PATH= npm run build`.

## Hub registry

Add the row in [`games.entry.json`](./games.entry.json) to the hub's `games.json`, and add the
`/plotline/*` route rule. Provide a `thumbnail.png` for the card.

## Attribution

Ship the NPS courtesy credit (already shown in-app): *"Historic site data courtesy of the U.S.
National Park Service, National Register of Historic Places."* See `data/nrhp/SOURCE.md`.
