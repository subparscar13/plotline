/**
 * enrich-wikidata.ts — join the NHL pool to Wikidata by NRHP reference number
 * (property P649) to pull, per landmark: a fame signal (sitelink count), a
 * description, and an inception/founding year. This is the recognizability gate
 * + better-dates source from research R4. CC0 data, official SPARQL endpoint,
 * no scraping.
 *
 * Output: data/nrhp/wikidata.json — { [refnum]: { label, desc, year, sitelinks } }
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENDPOINT = 'https://query.wikidata.org/sparql';
const OUT = join(process.cwd(), 'data', 'nrhp', 'wikidata.json');

// All Wikidata items designated a US National Historic Landmark (Q624232) that
// carry an NRHP reference number, with sitelinks (fame), description, inception.
const QUERY = `
SELECT ?refnum ?itemLabel ?desc ?inception ?sitelinks ?article WHERE {
  ?item wdt:P1435 wd:Q624232 .
  ?item wdt:P649 ?refnum .
  ?item wikibase:sitelinks ?sitelinks .
  OPTIONAL { ?item wdt:P571 ?inception . }
  OPTIONAL { ?item schema:description ?desc . FILTER(LANG(?desc) = "en") }
  OPTIONAL { ?article schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". ?item rdfs:label ?itemLabel. }
}`;

interface Binding {
  refnum: { value: string };
  itemLabel?: { value: string };
  desc?: { value: string };
  inception?: { value: string };
  sitelinks?: { value: string };
  article?: { value: string };
}

function yearFromInception(iso?: string): number | null {
  if (!iso) return null;
  // e.g. "1836-01-01T00:00:00Z" or "-0500-..." — take the leading (signed) year.
  const m = iso.match(/^(-?\d{1,4})-/);
  if (!m) return null;
  const y = parseInt(m[1], 10);
  return Number.isFinite(y) ? y : null;
}

async function main() {
  const res = await fetch(`${ENDPOINT}?query=${encodeURIComponent(QUERY)}&format=json`, {
    headers: {
      Accept: 'application/sparql-results+json',
      'User-Agent': 'PlotlineBankBuilder/1.0 (educational US-history game; build-time enrichment)',
    },
  });
  if (!res.ok) throw new Error(`Wikidata query failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { results: { bindings: Binding[] } };

  const byRef: Record<string, { label: string; desc: string; year: number | null; sitelinks: number; wiki: string }> =
    {};
  for (const b of data.results.bindings) {
    const refnum = b.refnum.value.trim();
    const sitelinks = b.sitelinks ? parseInt(b.sitelinks.value, 10) : 0;
    const year = yearFromInception(b.inception?.value);
    const article = b.article?.value ?? '';
    const existing = byRef[refnum];
    // Keep the most-linked / best-dated record if a refnum appears twice.
    if (!existing || sitelinks > existing.sitelinks) {
      byRef[refnum] = {
        label: b.itemLabel?.value ?? '',
        desc: b.desc?.value ?? '',
        year,
        sitelinks,
        wiki: article || existing?.wiki || '',
      };
    } else if (article && !existing.wiki) {
      existing.wiki = article; // capture the article URL even if it arrived on a lower-ranked row
    }
  }

  writeFileSync(OUT, JSON.stringify(byRef));

  // Coverage report against our NHL pool.
  const pool = JSON.parse(readFileSync(join(process.cwd(), 'data', 'nrhp', 'nhl_points.json'), 'utf8')) as {
    refnum: string;
  }[];
  const poolRefs = new Set(pool.map((p) => p.refnum));
  const matched = Object.keys(byRef).filter((r) => poolRefs.has(r));
  const withYear = matched.filter((r) => byRef[r].year != null);
  const withDesc = matched.filter((r) => byRef[r].desc);
  const withWiki = matched.filter((r) => byRef[r].wiki);
  const fame20 = matched.filter((r) => byRef[r].sitelinks >= 20);

  console.log(`enrich-wikidata: ${Object.keys(byRef).length} NHL items from Wikidata`);
  console.log(`  matched to NHL pool: ${matched.length} / ${pool.length}`);
  console.log(`  with inception year: ${withYear.length}`);
  console.log(`  with description:    ${withDesc.length}`);
  console.log(`  with Wikipedia link: ${withWiki.length}`);
  console.log(`  sitelinks >= 20 (recognizable): ${fame20.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
