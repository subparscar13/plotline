# Decision Log — Plotline (working name)

The spine of this game's planning. Every meaningful choice gets an entry. **Open decisions block the PRD.** Resolve blocking decisions before writing `02_design/PRD.md`.

> Game concept: a *where + when* history game scoped to **US history**, built on the public-domain **National Register of Historic Places (NRHP)** dataset. Modeled on the GeoSports/TimeGuessr family but deliberately niched. **All blocking decisions are now resolved — ready for the PRD (Stage 4).**

---

## D-000 — Viability: go / no-go / pivot

**Status:** RESOLVED — **GO (niched)** · 2026-06-19

**Question:** After the Stage 1 viability gate, should we build this, kill it, or reshape it?

- **Competitors:** The *where+when* format is an **established, crowded category**, not an open lane. Leader is **TimeGuessr** ("pin the place, guess the year" from historic photos; web + iOS + Android, daily mode). Cluster of fast-follows: **EraGuessr**, **WenWare**, **HistoGuessr** (all where+when, photo/panorama, global). Adjacent timeline-only games: **Chronle**, **Timdle**, **Yeardle**. The original inspiration, **GeoSports**, is geography-only. → A faithful "where+when for history" port is **dead on arrival**. *But every competitor is global and photo-recognition-based; none is US-history-only on a structured site dataset.*
- **Domain/name:** Working name **Plotline** — quick check found **no collision in the history/trivia game space** (D-005). Hub route will be `/plotline`; a vanity domain is likely unavailable (common word) but is an optional later concern (PLAT-003).
- **Data/licensing:** **Strong — this is the moat.** NPS **National Register of Historic Places** publishes ~100,000 listed properties as point data **with coordinates**, downloadable as CSV/Excel, **federal public domain** (no scraping, no license risk). Listings with "secure geography" are withheld — fine, we want famous sites anyway. Details in `01_research/data-sources.md`.
- **Build realism:** **Yes.** Fully client-side per `shared/stack.md` — static JSON question bank + a US map (where) + a timeline (when) + distance/years scoring. No backend for v1. A focused few weekends.

**Recommendation:** GO, but **only as a niche play** — differentiation from the niche + data + content + UI, NOT the format.

**Decision:** **GO (niched).** We own a slice (American history sites, clean data, distinct UX) the global photo games structurally don't serve.

---

## D-001 — Differentiation thesis

**Status:** RESOLVED · 2026-06-19

**Question:** In one sentence, why does someone play this instead of TimeGuessr?

**Options considered:** A — US niche + NRHP data depth (CHOSEN) · B — Knowledge-first (clue, not photo) · C — Curated era packs.

**Decision:** **A — US niche + NRHP data depth**, with **a distinctive UI as a co-equal differentiator** (D-007). One sentence: *"A daily where-and-when game about the real places American history happened — every site a verifiable National Register landmark, in an interface that doesn't look like every other GeoGuessr clone."*

> **Three differentiation levers, stacked:** (1) **niche** = US-only; (2) **data** = real NRHP sites, not photos/AI scenes; (3) **UI/experience** = a signature combined where+when interaction (D-007). The format is commoditized; these three together are the lane. The educational reveal (option B) is folded in via the audience call (D-006); era packs (option C) remain a post-v1 retention idea.

---

## D-006 — Audience & v1 positioning

**Status:** RESOLVED · 2026-06-19

**Question:** Who is Plotline primarily for? (Drives prompt style, UI, cadence.)

**Decision:** **Both — viral surface, learning depth.** It plays as a fast, shareable daily game (competing with TimeGuessr for the daily-habit crowd) but the reveal *teaches* real history. This folds D-001's "knowledge-first" edge in without sacrificing virality. Implication: the educational reveal is a P0 part of the loop, not a nice-to-have, and design effort goes into making it both satisfying and shareable.

---

## D-002 — Core loop / round structure

**Status:** RESOLVED · 2026-06-19

**Question:** What's the moment-to-moment loop and how long is a run?

**Loop:**
- A round = **5 questions** (per Justin's requirement; matches GeoSports' 5/day).
- Per question: show a prompt (a US historic site/event) → player marks **where + when in one combined interaction** (D-007) → reveal real location + year → **educational reveal** (name, year, one-line significance — D-006).
- Target run length: **~60–120 seconds** (viral-mechanics "short session").
- End screen = total score out of a fixed max + **shareable result card** (e.g. "Plotline #123 — 4,310/5,000").

**Resolved sub-decisions:**
- **Cadence:** **both** — a ranked **daily** round (shared puzzle, streaks, comparison) **plus an unlimited practice mode**. Daily is the viral/habit engine; practice adds depth and replay.
- **Scoring:** dual-axis — **place points + year points**, **5,000 max/round** (1,000/question, split between place and year). Place uses **exponential distance decay** (GeoGuessr-style, near-misses still score); year uses a decay on years-off. Exact curves tuned in build.
- **Map bounds:** US-only — CONUS plus **Alaska & Hawaii** (inset/zoom handling); territories only if data supports.

**Decision:** **Resolved** as above. Remaining tuning (exact decay constants, daily-reset timezone) is a build-time detail, not a blocker.

---

## D-003 — Engine depth

**Status:** RESOLVED · 2026-06-19

**Question:** Shallow heuristic vs. a real engine?

**Decision:** **No simulation engine.** Unlike 162-0 (where the Markov sim is the moat), this is a **data/content game** — scoring math is trivial. The depth and moat live in the **curated, deduped, difficulty-tiered NRHP question bank** and clue/photo quality. Investment goes into the content pipeline (build script + curation/fairness pass), not an algorithm.

---

## D-004 — Content / prompt style

**Status:** RESOLVED · 2026-06-19

**Question:** Text clue vs. photo vs. quote/primary source for each question?

**Decision:** **Mix — text clue as the backbone, photo when we have clean rights.** NRHP's clean text makes text clues cheap, scalable, and knowledge-first (serves D-006); photos add TimeGuessr-style evocativeness where licensing is clear. This means a content pipeline that (a) generates a text clue per site and (b) attaches a public-domain/clean-licensed image when available. **P0 = text clues ship the game; P1 = photo enrichment.** Quotes/primary sources are an occasional flavor, not a requirement.

---

## D-005 — Name & slug

**Status:** RESOLVED (provisional name kept) · 2026-06-19

**Question:** Final name + hub slug?

**Finding:** Quick collision check — **no history/trivia game named "Plotline"** found in app stores or web. Steer clear of taken names in the space: *Historypin, HistoGuessr, TimeGuessr, MapTap*.

**Decision:** **Keep "Plotline" as the name; slug `/plotline`.** Vanity domain (e.g. exact-match .com) is likely unavailable as it's a common word — defer to launch (PLAT-003); a modified domain (e.g. `playplotline.com`) is the fallback. Re-open only if Justin wants to brainstorm alternatives.

---

## D-007 — UI / experience differentiation

**Status:** RESOLVED · 2026-06-19 (signature element chosen; detailed design pending)

**Question:** What makes Plotline's UI distinct from the GeoGuessr-clone pack?

**Decision:** **The signature element is the combined where+when interaction** — instead of TimeGuessr's separate pin-then-slider, place + year are entered through **one fluid, tactile control**. **Primary design = pin + radial year ring** (drop a pin → drag a ring that wraps the pin to set the year, which reads in the ring's center). **Fallback = pin + at-pin year slider** if a quick mobile playtest shows the ring is fiddly. Other directions (archival aesthetic, cinematic reveal, custom map style) are **secondary polish**, not the v1 hero — though the educational reveal (D-006) should be staged well since it doubles as the share artifact.

**Prototyped (2026-06-19):** two interactive mockups built and saved in `02_design/prototypes/` — `combined-control.html` (pin-then-dial/slider) and `combined-control-ring.html` (ring-at-pin, the chosen primary). Final pin-then-slider vs. ring call is a quick thumb-first playtest on a real phone; the build spec carries both with ring as default.

---

## D-008 — (add as needed)

Scope of v1 P0/P1/P2, feedback/stats model, accounts vs. anonymous, monetization-or-not, leaderboard yes/no, era-packs (D-001 option C) — most of these get settled in the PRD.
