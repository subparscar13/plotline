<!--
Sync Impact Report
- Version change: (template) → 1.0.0
- Bump rationale: Initial ratification of the Plotline constitution (no prior versioned constitution).
- Principles defined (8):
    I.   Static-First, No Backend, No Accounts
    II.  Instant Start
    III. Mobile-First, Thumb-First
    IV.  Sub-Path Native (/plotline)
    V.   Data Integrity & Question Fairness
    VI.  Every Question Teaches
    VII. Performance Budget
    VIII.Decoupled Independent Build
- Added sections: Technology Constraints; Development Workflow & Quality Gates; Governance
- Removed sections: none (template placeholders fully replaced)
- Templates requiring updates:
    ✅ .specify/templates/plan-template.md (Constitution Check gate references this file generically — no edit required)
    ✅ .specify/templates/spec-template.md (no constitution-coupled mandatory sections changed)
    ✅ .specify/templates/tasks-template.md (principle-driven task types covered by existing categories)
- Follow-up TODOs: none
-->

# Plotline Constitution

Plotline is a daily *where + when* US-history game: read a text clue about a real American
historic site, drop a map pin and set a year in one combined gesture, get scored on distance and
years-off, then learn what the place was. Every site is a verifiable National Register of Historic
Places (NRHP) landmark. These principles are non-negotiable for v1 and govern every spec, plan,
and task that follows.

## Core Principles

### I. Static-First, No Backend, No Accounts

The v1 build MUST be a pure static site: no application server, no database, no authentication, no
runtime API the game depends on. All game data ships as static JSON generated at build time; all
player state (streak, best, history, daily-played flag) lives in `localStorage`, anonymously. A
backend is permitted ONLY if a future P2 feature (e.g. a server leaderboard) genuinely requires it,
and only as a logged amendment to this constitution — never as a v1 dependency.

Rationale: a backend adds infra, latency, anti-cheat scope, and a signup temptation, none of which
the daily-game loop needs. The NRHP bank is small enough to ship as static JSON.

### II. Instant Start

The first interaction a visitor has MUST be the game itself. No signup wall, no tutorial screen, no
interstitial. At most a single one-line "how it works" hint MAY overlay the first question of a
round; it MUST be dismissable and MUST NOT block play. Time-to-first-play is a tracked metric
(target < 5s).

Rationale: anything between landing and playing bleeds the casual daily audience the game depends
on for virality.

### III. Mobile-First, Thumb-First

The game MUST be effortless on a phone held in one hand, with no instructions. The signature
combined where+when control MUST be operable thumb-first (reachable, draggable, forgiving hit
targets) before any desktop refinement. Layouts are designed for a narrow viewport first and
enhanced upward. A change that works on desktop but is fiddly on a phone is not done.

Rationale: the viral surface is mobile; thumb ergonomics decide whether the hero interaction feels
distinctive or annoying.

### IV. Sub-Path Native (/plotline)

The game MUST run correctly when mounted at the hub sub-path `/plotline` AND standalone. Next.js
`basePath` and `assetPrefix` MUST be set to `/plotline`. Every asset, data, map, and image fetch
MUST be basePath-aware (relative or basePath-prefixed). No code may assume the app is served from
domain root. Both mounted and standalone serving MUST be verified before any deploy.

Rationale: per locked platform decision PLAT-001, games are path-routed at `/<slug>`; a root
assumption silently breaks every asset path once mounted.

### V. Data Integrity & Question Fairness

Questions MUST be built only from the public-domain NRHP dataset and other openly/CC-licensed
sources. Scraping is prohibited. Each shipped question MUST have a public coordinate and a defensible
target year. Question fairness — sites recognizable enough that a casual player is not stumped by an
obscure local listing, and dates that are correct — is a first-class, TESTED quality bar, not a
manual afterthought. The curated bank is produced by a repeatable build script, not hand-entered.

Rationale: the dataset is the moat (D-001); fairness and correctness are what separate Plotline from
a random-landmark generator, so they must be enforced in code, not vibes.

### VI. Every Question Teaches

Every question MUST end in an educational reveal that shows, at minimum, the site name, the year, and
a one-line significance. The reveal is a P0 part of the loop, not a nice-to-have, and is the basis of
the shareable result artifact. A question with no teachable reveal MUST NOT ship.

Rationale: the learning payoff (D-006) is the differentiator from photo-recognition competitors; the
reveal is where it lives.

### VII. Performance Budget

Cold load MUST be fast: no map tile provider, no heavy mapping dependency, no avoidable large bundle.
The map is rendered with lightweight vector geometry (d3-geo over a public-domain TopoJSON), not
tiles. A full round MUST be completable in 60–120 seconds of play. New dependencies that materially
grow the bundle or add a network round-trip on the critical path MUST be justified against this
budget.

Rationale: instant start (II) and the viral loop both die on a slow first paint; tiles also add
licensing and a network dependency the game does not need.

### VIII. Decoupled Independent Build

Plotline is its own repo and its own deploy. It MUST NOT take on shared infrastructure beyond the
hub route and shared analytics. It owns its stack, data, and bundle. Deploying Plotline MUST be
independent of the hub and of other games; a bad deploy here must not touch them, and vice versa.

Rationale: decoupling is the whole point of the studio's independent-builds model (PLAT-001) — it
keeps each game's failures contained.

## Technology Constraints

- **Framework:** Next.js (App Router) with static export (`output: 'export'`), TypeScript, React.
- **Map:** d3-geo with the `geoAlbersUsa` projection over public-domain `us-atlas` TopoJSON. No
  tile map (Leaflet/MapLibre) in v1. `projection.invert()` MUST be used so place scoring uses real
  lon/lat with great-circle (haversine) distance — never pixel distance in shipped scoring.
- **Combined control:** custom SVG overlay (pin + radial year ring primary; pin + at-pin year slider
  fallback). Not a third-party widget. Ring vs. slider is decided by a thumb-first phone playtest.
- **Scoring (per question, 1000 max):** `placePts = round(500 * exp(-distanceMiles / 700))`;
  `yearPts = round(500 * exp(-abs(guessYear - trueYear) / 25))`. The 700/25 constants are tunable by
  playtest; the exponential-decay shape is fixed.
- **Persistence:** `localStorage` only — streak, lastPlayedDate, bestScore, history[]. Daily reset at
  local midnight.
- **Deploy:** static host behind the hub URL-map (PLAT-001); add a `games.json` registry row at
  deploy.

## Development Workflow & Quality Gates

- **Build order:** the NRHP data pipeline (`scripts/build-bank.ts` → `public/questions.json`) is the
  FIRST implemented task. The game UI is built on its schema only after a curated `questions.json`
  exists and passes the fairness/correctness checks.
- **Scope discipline:** v1 ships the P0 set only (daily round, text clues, combined control,
  dual-axis scoring, educational reveal, result + shareable card, anonymous persistence, curated
  bank, sub-path correctness). Practice mode, photo enrichment, the `/me` history chart, and surfaced
  difficulty tiers are P1 fast-follows, not v1. Do not gold-plate beyond P0.
- **Fairness testing:** the bank build MUST include automated checks (e.g. a recognizability signal
  threshold, presence of coordinates, a non-null year and significance) that gate which sites ship.
- **Dual-context verification:** any change touching routing or asset loading MUST be verified both
  mounted at `/plotline` and standalone before merge.
- **Share safety:** the shareable result card MUST NOT leak the day's answers (no answer-bearing
  link or embedded coordinates/years for unplayed questions).

## Governance

This constitution supersedes other practices for the Plotline v1 build. When a spec, plan, or task
conflicts with a principle here, the principle wins or the constitution must be amended first.

- **Amendments:** proposed as an edit to this file with a Sync Impact Report; dependent templates
  (`plan-template.md`, `spec-template.md`, `tasks-template.md`) MUST be re-checked for alignment in
  the same change.
- **Versioning:** semantic. MAJOR = a principle is removed or redefined incompatibly; MINOR = a
  principle/section is added or materially expanded; PATCH = clarifications and wording.
- **Compliance review:** every plan runs the Constitution Check gate; any deviation MUST be recorded
  with an explicit justification or the deviation is not allowed. Out-of-scope (P1/P2) work pulled
  into v1 is treated as a deviation requiring justification.

**Version**: 1.0.0 | **Ratified**: 2026-06-19 | **Last Amended**: 2026-06-19
