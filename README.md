# Plotline (working name)

A daily **where + when** history game scoped to **US history**: each round, pin *where* an American historic site/event happened and guess *when*, then learn the real answer. Modeled on the GeoSports/TimeGuessr family, deliberately niched.

Route (provisional): `/plotline` · Name + slug not yet locked (decision-log **D-005**).

## Why this exists / why it's not just a TimeGuessr clone

The where+when format is **crowded** (TimeGuessr, EraGuessr, WenWare, HistoGuessr). Plotline does not compete on format. It wins on **three stacked differentiators**:

1. **Niche** — US history only, deep instead of global-and-shallow.
2. **Data** — built on the **public-domain National Register of Historic Places** (~100k real, verifiable sites with coordinates), not photos or AI-generated scenes. This is the moat *and* removes licensing risk.
3. **UI / experience** — a distinctive interface and core interaction so it doesn't read as another GeoGuessr clone (decision-log **D-007**).

Plus an **educational reveal** (name, year, one-line significance) that the photo competitors don't offer.

## Status (2026-06-19)

- **Stage 0 (capture):** done — scored 21/30 in `ideas/ideas-backlog.md`.
- **Stage 1 (viability gate):** **GO (niched)** — `decision-log.md` D-000.
- **Stage 2 (research):** `01_research/` populated (reference teardown, competitive scan, data sources).
- **Stage 3 (decisions):** **all blocking decisions resolved** — D-000–D-007. Cadence = daily + practice; audience = viral surface + learning depth; prompt = text-first + photos where clean; engine = none (content game); UI hero = combined where+when interaction.
- **Stage 4 (PRD):** **done** — `02_design/PRD.md` (+ `02_design/mechanics.md`).
- **Design prototypes:** two interactive mockups of the combined control in `02_design/prototypes/` (`combined-control.html` = pin-then-slider; `combined-control-ring.html` = ring-at-pin, the chosen primary).
- **Stage 5 (build spec):** **done** — `03_technical/build-spec.md` (+ `03_technical/architecture.md`). Ready for Claude Code.

## Next step

1. **Build v1 in Claude Code with Spec Kit** (Stage 6) — follow `03_technical/speckit-handoff.md` (setup commands + ready-to-paste constitution / specify / plan prompts). Canonical build doc is `03_technical/build-spec.md`.
2. **First implemented task = the NRHP data pipeline** (the moat; do it in the build repo with full network).
3. Early in build: a quick thumb-first **phone playtest** of ring vs. slider to lock D-007.
4. Optional: lock final name + vanity domain (D-005 / PLAT-003).

## Folder map

- `decision-log.md` — the spine. Start here.
- `01_research/` — reference teardown, competitive scan, data sources.
- `02_design/` — PRD + mechanics (not yet written).
- `03_technical/` — build spec + architecture for Claude Code hand-off (not yet written).
- `04_launch/` — route/naming + distribution (not yet written).
