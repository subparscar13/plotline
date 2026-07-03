# Data Sources — Plotline (working name)

Only if the game is data-driven. CC-licensed / openly-licensed only — see studio `shared/data-sources.md`. Never scrape. **This game IS the data — the dataset is the moat (D-001).**

| Dataset | License (verified) | Coverage | How we join/clean it |
|---|---|---|---|
| **National Register of Historic Places (NRHP)** — NPS point data | **US federal government work → public domain** (verify exact terms on the NPS/ArcGIS item page before shipping) | ~100,000 listed properties nationwide, with lat/long coordinates; downloadable as CSV / Excel / via NPS ArcGIS Hub (points & polygons) | Build script ingests CSV → filter to listings with public coordinates → derive the "where" (lat/long) and a "when" (listing year / period of significance) → tier by fame/difficulty → emit static `questions.json` |
| **NRHP nomination text / significance** (optional, P1) | Public domain (federal) | Per-listing narrative significance statements | Source one-line significance for the educational reveal and for text clues (D-004) |
| **Wikidata / Wikipedia cross-ref** (optional, P1) | CC0 (Wikidata) / CC BY-SA (Wikipedia) | Fame signals (sitelinks, pageviews), better dates, disambiguation | Join on NRHP reference number to rank "famous enough to be fair" and to enrich dates — mind CC BY-SA attribution if any prose is reused |

## Key data notes

- **Coordinates included** — the "where" axis is solved by the dataset itself; no geocoding needed.
- **"Secure geography" listings withheld** by NPS (sensitive/sacred/private sites). Acceptable — we want recognizable sites anyway.
- **The "when" axis** comes from listing year and/or period of significance. Needs cleaning: some listings are buildings (period of significance) vs. events (a specific year). Decide per-question what year the player is guessing (D-002/D-004).
- **Difficulty/fairness is the real work**: ~100k sites include thousands of obscure local listings. The curation/tiering pass — keeping questions fair and recognizable — is where content quality (the moat) lives, not the raw download.

## Licensing check

- [ ] Read the actual license/terms on the NPS NRHP data-download + ArcGIS Hub item page (not a summary)
- [ ] Note any attribution request for NPS data even if public domain (courtesy credit)
- [ ] If Wikipedia prose is reused, honor CC BY-SA attribution/share-alike (prefer Wikidata CC0 to avoid this)
- [ ] Confirm update cadence (NRHP updates periodically; a static snapshot is fine for a game)
- [ ] Sketch the build/manifest script (CSV → filtered, tiered `questions.json`)
