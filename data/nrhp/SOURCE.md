# NRHP Data Source & License

**Dataset**: National Register of Historic Places — Points (NPS).

**Live feature service** (Esri US Federal Data hosted, sourced from the National Park Service):
`https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/nrhp_points_v1/FeatureServer/0`

**ArcGIS item**: `https://www.arcgis.com/home/item.html?id=d1073c2945cb4c6793136f51a97bdd8d`
**NPS data downloads**: `https://www.nps.gov/subjects/nationalregister/data-downloads.htm`

**Snapshot date**: 2026-06-20 (fetched via `npm run fetch:nrhp`).

**License**: The National Register of Historic Places data is a work of the U.S. National Park Service
(a U.S. federal government agency) and is therefore in the **public domain** in the United States.
No scraping is used — the data is obtained from the official NPS/Esri Federal hosted feature service
query API. "Secure geography" listings (sensitive/sacred/private) are withheld upstream by NPS and are
not present in the public layer.

**Courtesy attribution** (shown in-app / in repo): *"Historic site data courtesy of the U.S. National
Park Service, National Register of Historic Places."*

## How we use it

- We query the public **National Historic Landmark (NHL)** subset (`Is_NHL = 'X'`) — 1,115 points.
  NHLs are *nationally* significant by designation, which serves as our recognizability/fairness gate
  (research R4): casual players are far more likely to recognize a National Historic Landmark than an
  obscure local listing.
- The points layer provides the authoritative **name** (`RESNAME`), **coordinates** (lon/lat), NHL
  flag, listing/`CertDate`, and the **NRIS reference number** (`NRIS_Refnum`) used as the join key.
- The points layer carries only the **listing date**, not the historical period of significance. For a
  history game the guessed "when" must be when the place *mattered* (e.g. 1836 for the Alamo, not its
  1966 listing). So a curated overlay (`curated.json`) supplies the historically-correct **year**, the
  **clue**, the **significance** line, and difficulty/era/region tags, joined to the NHL pool by
  reference number. This curation is the content moat (decision-log D-003).

## Files

- `nhl_points_raw.json` — raw ArcGIS query response (gitignored; regenerate with `npm run fetch:nrhp`).
- `nhl_points.json` — normalized NHL pool (refnum, name, city, county, state, restype, certDate, lat, lon).
- `curated.json` — the authored overlay (refnum → year, clue, significance, difficulty, era, region).

`scripts/build-bank.ts` joins `curated.json` to `nhl_points.json` → `public/questions.json`.
