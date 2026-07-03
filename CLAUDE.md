<!-- SPECKIT START -->
## Active feature: Plotline — Daily Where + When History Game

- Spec: `specs/001-plotline-daily-game/spec.md`
- Plan: `specs/001-plotline-daily-game/plan.md`  ← read this for stack, structure, and constraints
- Research / data model / contracts / quickstart: `specs/001-plotline-daily-game/`
- Constitution: `.specify/memory/constitution.md`

Stack: static Next.js (App Router, `output:'export'`), TypeScript, React; `basePath`/`assetPrefix`
= `/plotline`; d3-geo `geoAlbersUsa` over public-domain `us-atlas` (no tile map); custom SVG combined
pin+year control; `localStorage` only; no backend/DB/auth. Build the NRHP data pipeline
(`scripts/build-bank.ts` → `public/questions.json`) FIRST. Scope to PRD P0 — do not gold-plate.
<!-- SPECKIT END -->
