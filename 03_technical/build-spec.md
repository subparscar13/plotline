# Build Spec — Plotline (working name)  (Claude Code hand-off)

> Drop this into a fresh Claude Code repo. Self-contained. Companion docs: `architecture.md`, `../02_design/PRD.md`, `../02_design/mechanics.md`, and the two interactive prototypes in `../02_design/prototypes/`.

## One-paragraph summary

Plotline is a daily **where + when** history game scoped to **US history**. Each round is **5 questions**; per question the player reads a clue about a real American historic site/event, then in **one combined interaction drops a map pin (where) and sets a year (when)**, scored by distance + years-off (1,000/question, 5,000/round), followed by an **educational reveal** (name, year, significance). It ships as a **static site** mounted at `/plotline`, built on the **public-domain National Register of Historic Places** dataset. Differentiation (D-001): US niche + clean NRHP data + a distinctive combined-control UI — not the (commoditized) where+when format itself.

## Stack

- **Next.js (App Router), static export** (`output: 'export'`), `basePath`/`assetPrefix` = `/plotline`.
- **TypeScript**, React client component for the game.
- **Map:** `d3-geo` (`geoAlbersUsa`) + `us-atlas` TopoJSON (public domain). No tile provider.
- **Combined control:** custom SVG overlay (pin + radial year ring).
- **State/persistence:** React state + `localStorage` (anonymous).
- **No backend, no auth, no DB** (see `architecture.md`).
- Deploy: static host behind the hub URL-map (PLAT-001).

## Hub slot

Route `/plotline`, path-routed per PLAT-001. **Must build for the sub-path:** `basePath: '/plotline'`, `assetPrefix: '/plotline'`, all data/map/image fetches `basePath`-aware. Verify it works both standalone and mounted. Add a `games.json` registry row at deploy.

## Data

- **Source:** NPS National Register of Historic Places point data (CSV/Excel), **federal public domain**. Verify exact terms on the NPS/ArcGIS item page; add courtesy NPS attribution. (See `../01_research/data-sources.md`.)
- **Build script** `scripts/build-bank.ts` (or `.py`): raw NRHP → filter public coords → derive `lat/lon/year` → (P1) join Wikidata/Wikipedia by NRHP ref # for fame/fairness ranking + better dates → write `clue` + tags → emit `public/questions.json`. Optional `public/daily.json` curated daily pool.
- **Shipped schema (per question):** `{ id, name, lat, lon, year, clue, significance, difficulty: 1|2|3, era, region, image? }`.
- **v1 bank size:** curate ~300+ fair, recognizable sites (the ~100k raw is the practice long-tail later). Fairness bar is the real content work — gate on a recognizability signal so casual players aren't stumped by obscure local listings.

## Routes / screens

- **`/` — Daily round:** today's 5 questions (deterministic by date), streak shown; if already played today, show today's result + CTA to practice.
- **`/practice` — Practice:** unlimited random 5-question rounds. (P1)
- **Result view:** end-of-round total + per-question recap + shareable card (component, not necessarily its own route).
- **`/me` — History:** last-N-days score chart from `localStorage`. (P1)

## Core logic

- **Round:** 5 questions. **Daily** = seed RNG with the date → deterministic pick of 5 from the curated pool, balanced across difficulty/era/region, easy→hard. **Practice** = random 5.
- **Combined where+when control (D-007 — the hero interaction):** primary design = **pin + radial year ring** (drag a ring that wraps the pin to set the year; year reads in the ring center) per the `combined-control-ring.html` prototype. **Fallback** = pin + at-pin year slider (`combined-control.html`) if a quick mobile playtest shows the ring is fiddly. Must be **thumb-first on phones**. One confirm advances.
- **Scoring (per question, 1,000 max = place 500 + year 500):**
  - Place: `projection.invert([x,y])` → guess lon/lat → **haversine** distance to true point → `placePts = round(500 * exp(-distMiles / 700))`.
  - Year: `yearPts = round(500 * exp(-abs(guessYear - trueYear) / 25))`.
  - Tune the `700` / `25` constants by playtest. (Prototypes use pixel distance as a stand-in — replace with haversine.)
- **Reveal:** fly/zoom to true location, show true pin + connector to guess, animate per-axis points, show `name · year · significance`. This view is also the basis of the share artifact.
- **Share:** result card (emoji/score grid + round number + total/5,000) via Web Share API with clipboard fallback; no link that leaks today's answers.
- **Persistence:** `localStorage` — `streak`, `lastPlayedDate`, `bestScore`, `history[]`. Daily reset at local midnight (confirm).

## Phased task list

1. **Scaffold + sub-path shell** — Next.js static export, `basePath`/`assetPrefix=/plotline`, base layout, mobile viewport. Verify mounted + standalone.
2. **Map + data load** — render `geoAlbersUsa` US (with AK/HI insets) from `us-atlas`; load `questions.json`; pin placement with `invert` → lon/lat.
3. **Combined control** — pin + radial year ring (port `combined-control-ring.html`); confirm flow; thumb-first.
4. **Round loop + scoring** — 5-question flow, daily seed + practice, haversine + year scoring, running total.
5. **Reveal + result + share** — educational reveal, end screen, shareable card, `localStorage` streak/best/history.
6. **Data build script + curation** — `build-bank.ts`, fairness/tiering pass, ship the v1 bank.
7. **Polish + deploy** — distinct visual pass, accessibility, deploy static, add hub `games.json` row.

## Out of scope for v1 (mirror PRD non-goals — do not gold-plate)

- No accounts/login. No global/non-US content. No simulation engine. No server leaderboard. No curated era packs. Photo enrichment, practice mode, `/me` chart, and difficulty tiers are **P1**, not P0 — text-clue daily round ships first.
