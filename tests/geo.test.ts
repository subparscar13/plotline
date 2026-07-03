/** geo invariants (contracts/logic.md): invert∘project ≈ identity in-US; non-US → null; haversine. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  usFeatures,
  buildUsProjection,
  projectPoint,
  invertPoint,
  haversineMiles,
  MAP_W,
  MAP_H,
} from '../lib/geo';

const topology = JSON.parse(readFileSync(join(process.cwd(), 'public', 'us-atlas', 'states-10m.json'), 'utf8'));
const geo = usFeatures(topology);
const projection = buildUsProjection(geo);

describe('geo projection', () => {
  it('projects an in-US point into the viewBox', () => {
    const xy = projectPoint(projection, -98.4936, 29.4241); // San Antonio
    expect(xy).not.toBeNull();
    expect(xy![0]).toBeGreaterThanOrEqual(0);
    expect(xy![0]).toBeLessThanOrEqual(MAP_W);
    expect(xy![1]).toBeGreaterThanOrEqual(0);
    expect(xy![1]).toBeLessThanOrEqual(MAP_H);
  });

  it('invert(project(p)) ≈ p for in-US points', () => {
    for (const [lon, lat] of [
      [-98.4936, 29.4241], // San Antonio
      [-122.4194, 37.7749], // San Francisco
      [-71.0589, 42.3601], // Boston
      [-157.9619, 21.3607], // Honolulu (HI inset)
      [-149.9003, 61.2181], // Anchorage (AK inset)
    ]) {
      const xy = projectPoint(projection, lon, lat)!;
      const back = invertPoint(projection, xy[0], xy[1])!;
      expect(back[0]).toBeCloseTo(lon, 1);
      expect(back[1]).toBeCloseTo(lat, 1);
    }
  });

  it('rejects non-US points (FR-019)', () => {
    expect(projectPoint(projection, -0.1276, 51.5072)).toBeNull(); // London
    expect(projectPoint(projection, 139.6917, 35.6895)).toBeNull(); // Tokyo
  });
});

describe('haversineMiles', () => {
  it('is zero for identical points and symmetric', () => {
    expect(haversineMiles(-98, 29, -98, 29)).toBe(0);
    expect(haversineMiles(-74, 40.7, -118.2, 34)).toBeCloseTo(haversineMiles(-118.2, 34, -74, 40.7), 6);
  });
  it('matches a known distance (NYC↔LA ≈ 2450 mi)', () => {
    const d = haversineMiles(-74.006, 40.7128, -118.2437, 34.0522);
    expect(d).toBeGreaterThan(2400);
    expect(d).toBeLessThan(2500);
  });
});
