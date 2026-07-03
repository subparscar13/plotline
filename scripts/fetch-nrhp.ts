/**
 * fetch-nrhp.ts — repeatably pull the public NHL subset of the NPS National
 * Register of Historic Places Points service and normalize it to a clean pool.
 *
 * Output:
 *   data/nrhp/nhl_points_raw.json  (raw ArcGIS response, gitignored)
 *   data/nrhp/nhl_points.json      (normalized: refnum,name,city,county,state,restype,certDate,lat,lon)
 *
 * No scraping — official federal/Esri-Federal hosted feature service query API.
 * See data/nrhp/SOURCE.md for license + attribution.
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SERVICE =
  'https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/nrhp_points_v1/FeatureServer/0/query';
const OUT_DIR = join(process.cwd(), 'data', 'nrhp');

type RawFeature = {
  attributes: Record<string, string | number | null>;
  geometry?: { x: number; y: number };
};

async function main() {
  const params = new URLSearchParams({
    where: "Is_NHL='X'",
    outFields: 'NRIS_Refnum,RESNAME,City,County,State,ResType,CertDate,Is_NHL',
    returnGeometry: 'true',
    outSR: '4326',
    resultRecordCount: '2000',
    f: 'json',
  });
  const res = await fetch(`${SERVICE}?${params.toString()}`);
  const json = (await res.json()) as { features?: RawFeature[]; error?: unknown };
  if (json.error || !json.features) {
    throw new Error(`NRHP fetch failed: ${JSON.stringify(json.error ?? 'no features')}`);
  }
  writeFileSync(join(OUT_DIR, 'nhl_points_raw.json'), JSON.stringify(json));

  const pool = json.features
    .filter((f) => f.geometry && Number.isFinite(f.geometry.x) && Number.isFinite(f.geometry.y))
    .map((f) => ({
      refnum: String(f.attributes.NRIS_Refnum ?? ''),
      name: String(f.attributes.RESNAME ?? ''),
      city: String(f.attributes.City ?? ''),
      county: String(f.attributes.County ?? ''),
      state: String(f.attributes.State ?? ''),
      restype: String(f.attributes.ResType ?? ''),
      certDate: String(f.attributes.CertDate ?? ''),
      lat: +f.geometry!.y.toFixed(5),
      lon: +f.geometry!.x.toFixed(5),
    }));

  writeFileSync(join(OUT_DIR, 'nhl_points.json'), JSON.stringify(pool));
  console.log(`fetch-nrhp: wrote ${pool.length} normalized NHL points to data/nrhp/nhl_points.json`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
