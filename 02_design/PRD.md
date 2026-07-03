# PRD — Plotline (working name)

> Filled from resolved decisions in `../decision-log.md` (D-000–D-007). Companion: `mechanics.md`. Status: **draft, ready for review → then Stage 5 build spec.**

## Problem Statement

The "where + when" daily game format is popular but **commoditized and global** — TimeGuessr and its clones test photo recognition across all of world history. There's no daily game that goes **deep on US history specifically**, uses **real, verifiable landmarks** instead of photos/AI scenes, and **teaches** as you play. Plotline fills that lane: a fast daily game where you pin *where* and guess *when* an American historic site mattered, backed by the public-domain National Register of Historic Places — a clean data moat that also removes licensing risk.

## Goals

- **Instant playability:** ≥70% of visitors who land complete a full 5-question round (no signup wall).
- **Shareability:** ≥15% of completed rounds produce a shared result card.
- **Habit:** ≥25% of players who finish a daily round return within 7 days (streak pull).
- **Learning payoff:** the educational reveal is rated useful/enjoyable (qualitative in v1) — the thing that sets us apart from TimeGuessr.
- **Studio goal:** ship a v1 on the static-first stack in a few focused weekends, slotted into the hub at `/plotline`.

## Non-Goals (v1)

- **No user accounts / login** — a signup wall kills first-play conversion (viral-mechanics rule). Streaks persist locally/anonymously.
- **No global / non-US content** — the US niche *is* the differentiation; going global makes us another TimeGuessr.
- **No simulation engine** — this is a content game (D-003); effort goes to the question bank, not algorithms.
- **No server-authoritative leaderboard in v1** — comparison happens via shared cards; a backend leaderboard is a P2 (adds infra + anti-cheat scope).
- **No curated "era packs" in v1** — strong post-launch retention idea (D-001 option C), deliberately deferred.

## User Stories

- As a **first-time visitor**, I want to start playing in one tap so I don't bounce.
- As a **casual daily player**, I want one shared puzzle a day with a streak so I build a habit and can compare with friends.
- As a **history buff**, I want a practice mode so I can keep playing past the daily five.
- As a **player answering a question**, I want to set place and year in one smooth interaction so it feels distinctive and fast (D-007).
- As a **player after each guess**, I want to learn what the place was and why it matters so the game is rewarding even when I'm wrong (D-006).
- As a **finisher**, I want a clean shareable score card so I can challenge people.
- **Empty/error states:** if a daily round is already played, show today's result + a CTA into practice; if assets fail to load, degrade to text-only clue.

## Requirements

**P0 — Must-have (not viable without these):**

- [ ] **Daily round of 5 questions**, deterministic per calendar day (same for everyone).
- [ ] **Text-clue prompts** generated from the curated NRHP question bank.
- [ ] **Combined where+when input** (D-007 signature interaction) — US map pin + year, one fluid control, **works thumb-first on mobile**.
- [ ] **Dual-axis scoring** (place + year, 1,000/question, 5,000/round) with exponential distance decay.
- [ ] **Per-question educational reveal** (name · year · one-line significance).
- [ ] **End-of-round result + shareable card** (score grid, round number).
- [ ] **Anonymous local persistence:** daily streak + personal best.
- [ ] **Curated v1 question bank** (target ~300+ fair, recognizable US sites) built from NRHP via a repeatable script (`data-sources.md`).
- [ ] **Runs at `/plotline`** (Next.js `basePath`/`assetPrefix` set per PLAT-001) and **works standalone on a phone with no instructions**.

*Acceptance (sample):*
- *Daily round:* Given a returning visitor on a new calendar day, When they open `/plotline`, Then they get the day's 5 questions and any prior streak is shown; replaying the same day shows the existing result, not a new puzzle.
- *Combined input:* Given a question, When the player places a pin and sets a year, Then both are captured in one interaction (no separate submit-place then submit-year steps) and a single confirm advances.
- *Reveal:* Given a submitted guess, When it resolves, Then the true location, year, and a one-line significance are shown with the per-axis score.

**P1 — Nice-to-have (fast follows):**

- [ ] **Practice mode** — unlimited random 5-question rounds.
- [ ] **Photo enrichment** — show a clean-licensed image with the clue/reveal where available (D-004).
- [ ] **History chart** (à la GeoSports `/me`): last N days of scores.
- [ ] **Difficulty tiers** surfaced in practice.

**P2 — Future (don't preclude):**

- [ ] Server leaderboard / global daily ranking.
- [ ] Curated era/topic packs (Revolution, Civil War, Civil Rights…).
- [ ] Speed/streak scoring bonus.
- [ ] Secondary UI polish (archival aesthetic, cinematic reveal) beyond the v1 hero interaction.

## Success Metrics

- **Leading:** completion rate (target ≥70%), share rate (≥15%), time-to-first-play (<5s), daily replay/practice uptake.
- **Lagging:** 7-day return (≥25%), organic reach from shared cards.
- **Thresholds:** *success* = hits the targets above within the first month of any real traffic; *stretch* = ≥30% share rate and a visible daily-streak cohort.

## Open Questions

- Place/year point split and exact decay constants — resolve during build via playtesting (owner: build).
- Which combined-control concept wins — resolve via a quick interactive **mockup** before the build spec (owner: design pass, D-007).
- Daily reset timezone — confirm (likely local midnight).
- Question-bank fairness bar — what's "recognizable enough" to be fair? Needs a curation heuristic (e.g. Wikipedia sitelinks/pageviews as a fame signal, per `data-sources.md`).
- Final name/domain — name kept (D-005); vanity domain deferred to launch (PLAT-003).

## Timeline / Phasing

- **No hard external deadline** (not riding a closing viral window — that lane is already open, unlike 162-0's 82-0 case).
- **Phase 1 (this workspace):** finalize this PRD → quick combined-control mockup (D-007) → `03_technical/build-spec.md`.
- **Phase 2 (Claude Code):** P0 build — bank script + game loop + combined input + scoring + reveal + share card, deployed standalone and mounted at `/plotline`.
- **Phase 3:** P1 fast-follows (practice mode, photos, history chart).
