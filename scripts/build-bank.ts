/**
 * build-bank.ts — produce public/questions.json from the curated overlay joined
 * to the live NHL pool (the fairness/recognizability gate).
 *
 * Pipeline (research R2–R4):
 *   data/nrhp/nhl_points.json  (fame-gated pool: National Historic Landmarks only)
 *   data/nrhp/curated.json     (authored overlay: refnum -> year, clue, significance, tags)
 *        -> join by NRIS reference number
 *        -> hard filters (public coords, required fields, plausible year, no clue leak)
 *        -> public/questions.json
 *
 * The recognizability gate is NHL membership: every shipped question's id must be a
 * National Historic Landmark in the pool. This is asserted in tests/bank.test.ts.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Question } from '../lib/types';
import { usFeatures, buildUsProjection, projectPoint } from '../lib/geo';

const ROOT = process.cwd();
const POOL_PATH = join(ROOT, 'data', 'nrhp', 'nhl_points.json');
const CURATED_PATH = join(ROOT, 'data', 'nrhp', 'curated.json');
const WIKIDATA_PATH = join(ROOT, 'data', 'nrhp', 'wikidata.json');
const OUT_PATH = join(ROOT, 'public', 'questions.json');

/** v1 release gate (SC-009): quality-first target, locked at ~100 recognizable sites. */
const SHIP_TARGET = 100;
const YEAR_MIN = 1000;
const YEAR_MAX = new Date('2026-01-01').getUTCFullYear();

interface PoolEntry {
  refnum: string;
  name: string;
  city: string;
  county: string;
  state: string;
  restype: string;
  certDate: string;
  lat: number;
  lon: number;
}
interface OverlayEntry {
  refnum: string;
  year: number;
  difficulty: 1 | 2 | 3;
  era: string;
  region: string;
  clue: string;
  significance: string;
  /** Optional manual Wikipedia URL override (used when the Wikidata join misses). */
  wiki?: string;
}

function titleCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\bAme\b/g, 'AME')
    .replace(/\bU\.s\./gi, 'U.S.');
}

/** Build a player-facing site name from the pool record. */
function displayName(p: PoolEntry): string {
  const state = titleCase(p.state.replace(/\s*\(.*\)\s*/g, '').trim());
  const city = titleCase(p.city.replace(/\s*\(.*\)\s*/g, '').trim());
  const place = [city, state].filter(Boolean).join(', ');
  return place ? `${p.name} — ${place}` : p.name;
}

function main() {
  const pool = JSON.parse(readFileSync(POOL_PATH, 'utf8')) as PoolEntry[];
  const overlay = (JSON.parse(readFileSync(CURATED_PATH, 'utf8')) as { entries: OverlayEntry[] }).entries;
  const byRef = new Map(pool.map((p) => [p.refnum, p]));
  const wikidata = JSON.parse(readFileSync(WIKIDATA_PATH, 'utf8')) as Record<string, { wiki?: string }>;

  // Projection guard: reject anything geoAlbersUsa can't plot (PR/VI/territories),
  // which would pass schema bounds but render no pin in-game (FR-019).
  const topo = JSON.parse(readFileSync(join(ROOT, 'public', 'us-atlas', 'states-10m.json'), 'utf8'));
  const projection = buildUsProjection(usFeatures(topo));

  const questions: Question[] = [];
  const dropped: string[] = [];

  for (const o of overlay) {
    const p = byRef.get(o.refnum);
    if (!p) {
      dropped.push(`${o.refnum}: not in NHL pool (fairness gate)`);
      continue;
    }
    if (!Number.isFinite(p.lat) || !Number.isFinite(p.lon)) {
      dropped.push(`${o.refnum}: missing coordinates`);
      continue;
    }
    if (p.lon < -180 || p.lon > -64 || p.lat < 17 || p.lat > 72) {
      dropped.push(`${o.refnum}: coords outside CONUS/AK/HI bounds (antimeridian?)`);
      continue;
    }
    if (!projectPoint(projection, p.lon, p.lat)) {
      dropped.push(`${o.refnum}: outside US projection (territory?)`);
      continue;
    }
    if (!Number.isInteger(o.year) || o.year < YEAR_MIN || o.year > YEAR_MAX) {
      dropped.push(`${o.refnum}: implausible year ${o.year}`);
      continue;
    }
    const name = displayName(p);
    const clueLc = o.clue.toLowerCase();
    // No-leak: clue must not contain the raw resource name or the year.
    if (clueLc.includes(p.name.toLowerCase())) {
      dropped.push(`${o.refnum}: clue leaks name`);
      continue;
    }
    if (o.clue.includes(String(o.year))) {
      dropped.push(`${o.refnum}: clue leaks year`);
      continue;
    }
    if (!o.clue.trim() || !o.significance.trim()) {
      dropped.push(`${o.refnum}: empty clue/significance`);
      continue;
    }
    const wiki = o.wiki || wikidata[o.refnum]?.wiki || undefined;
    questions.push({
      id: o.refnum,
      name,
      lat: p.lat,
      lon: p.lon,
      year: o.year,
      clue: o.clue.trim(),
      significance: o.significance.trim(),
      difficulty: o.difficulty,
      era: o.era,
      region: o.region,
      ...(wiki ? { wiki } : {}),
    });
  }

  questions.sort((a, b) => a.year - b.year);
  writeFileSync(OUT_PATH, JSON.stringify(questions, null, 0));

  // Report
  console.log(`build-bank: wrote ${questions.length} questions to public/questions.json`);
  const byRegion = questions.reduce<Record<string, number>>((m, q) => ((m[q.region] = (m[q.region] || 0) + 1), m), {});
  const byDiff = questions.reduce<Record<string, number>>((m, q) => ((m[`d${q.difficulty}`] = (m[`d${q.difficulty}`] || 0) + 1), m), {});
  console.log('  by region:', JSON.stringify(byRegion));
  console.log('  by difficulty:', JSON.stringify(byDiff));
  if (dropped.length) console.log(`  dropped ${dropped.length}:`, dropped.join('; '));
  if (questions.length < SHIP_TARGET) {
    console.log(
      `  NOTE: ${questions.length}/${SHIP_TARGET} — below the v1 ship target. Expand data/nrhp/curated.json before release (the content moat).`
    );
  }
}

main();
