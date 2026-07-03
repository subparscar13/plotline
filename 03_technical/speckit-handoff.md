# Spec Kit Hand-off — Plotline (working name)

How to take this game's planning into a fresh Claude Code repo using **GitHub Spec Kit** (spec-driven development). Everything below is derived from `build-spec.md`, `architecture.md`, and `../02_design/PRD.md` — paste the prompts as written, adjust as you go.

> Spec Kit slash commands (as of June 2026): `/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`. The old `--ai` flags were removed in v0.10.0; use current docs at github.com/github/spec-kit.

## 0. Recommendation / order of operations

1. Scaffold the repo with Spec Kit (below).
2. Run `/speckit.constitution` → `/speckit.specify` → `/speckit.plan` → `/speckit.tasks`.
3. **Make the NRHP data pipeline the first implemented task** (Spec Kit task group 1). The fairness/curation pass on the raw ~100k rows is the moat and the biggest unknown — prove `questions.json` before building the game UI on top of it. (This is why we didn't pre-pull data in the planning workspace — it belongs here, with full network.)
4. Then implement the map + combined control + loop + scoring + reveal/share, per the phased list.

## 1. Setup (terminal in the new repo)

```bash
# Spec Kit via uv (no global install needed)
uvx --from git+https://github.com/github/spec-kit.git specify init plotline
cd plotline
# choose Claude Code as the agent when prompted; then open it in Claude Code
```

(If `specify` is already installed: `specify init plotline`. Check `specify --help` / the repo README for the current flags.)

### Using the Claude Code desktop app (recommended for this build)

The desktop app works fine with Spec Kit — the `/speckit.*` commands are just files Spec Kit
writes into the project (`.claude/commands/` or `.claude/skills/`), and the app reads the same
project folder, so the slash commands appear and run there unchanged. The GUI's file tree,
in-app editor, diff viewer, and plan sidebar make reviewing the map/data/diffs easier than the
terminal.

Only the one-time `specify init` is a shell step. Two ways to handle it:
- **Let Claude Code do it:** open the desktop app on an empty project folder and ask it to run
  `uvx --from git+https://github.com/github/spec-kit.git specify init . --here` (Claude Code has
  shell access and can scaffold for you), then reload the folder so the commands appear.
- **Or run it once yourself** in any terminal (command above), then open the folder in the app.

After init, stay in the GUI: run the four `/speckit.*` commands, and have Claude run shell steps
(`npm run dev`, the static deploy) in the app's terminal for you.

Tradeoffs vs. the terminal: the desktop app is a subset of the CLI (some features lag), and it's
one session at a time (no side-by-side agents) — neither matters for this solo build.

## 2. `/speckit.constitution` — paste this

```
Create a constitution for Plotline, a daily web game.

Principles:
- Static-first, no backend, no accounts in v1. Never gate the first play behind a signup.
- Mobile-first and thumb-first: it must be effortless on a phone with no instructions.
- Instant start: the first interaction is the game; no tutorial wall.
- The game is mounted at the sub-path /plotline in a hub — never assume it runs at domain root. Next.js basePath and assetPrefix = /plotline; all asset/data/map paths must be basePath-aware.
- Data integrity: only the public-domain NRHP dataset and openly/CC-licensed sources. No scraping. Question fairness (recognizable sites, correct dates) is a first-class quality bar, tested.
- Each question must teach: the reveal always shows name, year, and one-line significance.
- Performance: fast cold load (no map tiles / heavy deps); a round fits in 60-120 seconds.
- Keep it decoupled: this is an independent build; no shared infra beyond the hub route + analytics.
```

## 3. `/speckit.specify` — paste this (the WHAT/WHY, from the PRD)

```
Build Plotline: a daily "where + when" history game scoped to US history.

Core loop: a round is 5 questions. Each question shows a text clue about a real American
historic site or event (e.g. "Where the Wright brothers made the first powered airplane
flight"). The player makes ONE combined guess: drop a pin on a US map (where) and set a
year (when), entered through a single combined control. On confirm, reveal the true
location and year with a one-line significance, and score the question: place points
(by distance) + year points (by years off), 1000 max per question, 5000 per round.
After 5 questions, show a total out of 5000 and a shareable result card.

Modes: a daily round (same 5 questions for everyone, deterministic by date, with a local
streak) plus an unlimited practice mode (random 5).

Differentiation (do not drift from this): US-only; built on the real public-domain
National Register of Historic Places dataset (not photos or AI scenes); a distinctive
combined where+when control; and an educational reveal. We are NOT competing on the
generic where+when format.

Audience: casual daily players first, with a learning payoff — viral surface, learning depth.

Out of scope for v1: accounts/login, non-US content, any simulation engine, a server
leaderboard, curated era packs. Photo prompts, practice mode, a history chart, and
difficulty tiers are nice-to-haves (P1), not required for first ship — the text-clue
daily round ships first.

Success: >=70% of visitors finish a round; >=15% share; >=25% return within 7 days.
```

## 4. `/speckit.plan` — paste this (the HOW, from architecture + build-spec)

```
Stack: Next.js (App Router) with static export (output: 'export'), TypeScript, React.
basePath and assetPrefix = '/plotline'. No backend, no DB, no auth. Deploy as a static
site behind the hub URL-map; add a games.json registry row at deploy.

Map: use d3-geo with the geoAlbersUsa projection over the public-domain us-atlas
TopoJSON. Reasons: geoAlbersUsa gives Alaska/Hawaii insets for free and rejects
non-US points; no tile provider means instant load and no licensing; projection.invert()
returns real lon/lat so place scoring uses true haversine distance. Do NOT use a tile
map (Leaflet/MapLibre) for v1.

Combined where+when control (the signature UI): primary design is "pin + radial year
ring" — drop a pin, then drag a ring wrapping the pin to set the year, which reads in the
ring's center. Fallback is "pin + at-pin year slider". Two reference prototypes exist in
the planning repo at 02_design/prototypes/combined-control-ring.html (primary) and
combined-control.html (fallback) — port the interaction, but replace their pixel-distance
scoring with real haversine on inverted lon/lat. Decide ring vs slider with a quick
thumb-first phone playtest.

Scoring: placePts = round(500 * exp(-distanceMiles / 700)); yearPts =
round(500 * exp(-abs(guessYear - trueYear) / 25)). Tune the 700 and 25 constants by
playtest.

Data pipeline (do this first): a build script scripts/build-bank.ts that ingests the NPS
NRHP point CSV (federal public domain; verify terms), drops rows without public
coordinates, derives lat/lon and a target year (listing year / period of significance),
optionally joins Wikidata/Wikipedia by NRHP reference number for a fame/recognizability
signal and better dates, writes a one-line clue and significance, assigns a difficulty
tier and era/region tags, and emits public/questions.json. Curate ~300+ fair, recognizable
sites for v1. Per-question schema:
{ id, name, lat, lon, year, clue, significance, difficulty, era, region, image? }.

Persistence: localStorage only (anonymous) — streak, lastPlayedDate, bestScore, history[].
Daily reset at local midnight.

Screens: / (daily round), /practice (P1), a result/share view, /me history chart (P1).
Share: result card (emoji/score grid + round number + total/5000) via Web Share API with
clipboard fallback; must not leak the day's answers.
```

## 5. `/speckit.tasks` and `/speckit.implement`

- Let `/speckit.tasks` generate the breakdown, then **reorder so the data pipeline (build-bank.ts + a small curated questions.json) is task group 1.** Everything else builds on its schema.
- Suggested implementation order (mirrors `build-spec.md`): data pipeline → scaffold/sub-path shell → map + data load → combined control → round loop + scoring → reveal + result + share → polish + deploy.
- Keep the constitution's non-goals in front of the agent so it doesn't gold-plate (no accounts, no backend, no tiles, text-clue daily first).

## 6. Source docs to keep open

- `../02_design/PRD.md` — requirements, P0/P1/P2, success metrics.
- `build-spec.md` — the full hand-off (this is the canonical build doc).
- `architecture.md` — stack rationale, the d3-geo decision, data pipeline.
- `../02_design/prototypes/*.html` — the two combined-control prototypes to port.
- `../decision-log.md` — why each choice was made (D-000–D-007).
