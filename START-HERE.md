# Plotline — start here (build working folder)

This folder is the planning hand-off for **Plotline**, a daily *where + when* US-history game.
Use it as the working folder in Claude Code. Build with GitHub Spec Kit.

## Read in this order
1. `03_technical/speckit-handoff.md` — setup + ready-to-paste Spec Kit prompts. **Start here to build.**
2. `03_technical/build-spec.md` — the canonical, self-contained build doc.
3. `03_technical/architecture.md` — stack rationale (static + d3-geo geoAlbersUsa, data pipeline).
4. `02_design/PRD.md` + `02_design/mechanics.md` — requirements (P0/P1/P2) and how it plays.
5. `02_design/prototypes/` — two interactive mockups of the combined where+when control to port
   (combined-control-ring.html = primary; combined-control.html = fallback). Replace their
   pixel-distance scoring with real haversine on inverted lon/lat.
6. `decision-log.md` — why every choice was made (D-000-D-007).
7. `01_research/` — reference teardown, competitive scan, data sources.
8. `_studio-context/` — hub/studio constraints referenced by the spec (sub-path PLAT-001, stack, viral checklist).

## The one-liner
A daily where-and-when game about the real places American history happened - every site a
verifiable National Register landmark, in a UI that doesn't look like another GeoGuessr clone.

## First build task
The NRHP data pipeline (scripts/build-bank.ts -> public/questions.json). It's the moat;
prove it before building the UI on top of it.
