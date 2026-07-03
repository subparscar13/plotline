/**
 * Map projection + distance. We render the public-domain us-atlas TopoJSON
 * (geographic lon/lat) with a runtime geoAlbersUsa projection fit to the SVG
 * viewBox, and use the SAME projection instance for invert() so a dropped pin
 * recovers real lon/lat (research R1). geoAlbersUsa places AK/HI as insets and
 * returns null for non-US points (FR-019). Place scoring uses haversine, never
 * pixel distance.
 */
import { geoAlbersUsa, type GeoProjection } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson';

/** SVG viewBox the map is drawn into. */
export const MAP_W = 975;
export const MAP_H = 610;

type Topology = Parameters<typeof feature>[0];

export interface UsGeo {
  states: FeatureCollection;
  nation: Feature<Polygon | MultiPolygon>;
}

/** Decode the us-atlas topology into GeoJSON states + nation. */
export function usFeatures(topology: Topology): UsGeo {
  const states = feature(topology, (topology as any).objects.states) as unknown as FeatureCollection;
  const nation = feature(topology, (topology as any).objects.nation) as unknown as Feature<
    Polygon | MultiPolygon
  >;
  return { states, nation };
}

/** Build a geoAlbersUsa projection fit to the viewBox using the nation outline. */
export function buildUsProjection(geo: UsGeo): GeoProjection {
  return geoAlbersUsa().fitSize([MAP_W, MAP_H], geo.nation);
}

/** Project lon/lat → [x,y] in viewBox space, or null if outside US scope. */
export function projectPoint(projection: GeoProjection, lon: number, lat: number): [number, number] | null {
  const p = projection([lon, lat]);
  return p ? [p[0], p[1]] : null;
}

/** Invert [x,y] in viewBox space → [lon,lat], or null if outside US scope. */
export function invertPoint(projection: GeoProjection, x: number, y: number): [number, number] | null {
  const inv = projection.invert?.([x, y]);
  return inv && Number.isFinite(inv[0]) && Number.isFinite(inv[1]) ? [inv[0], inv[1]] : null;
}

const EARTH_RADIUS_MI = 3958.8;
const toRad = (d: number) => (d * Math.PI) / 180;

/** Great-circle distance in miles. */
export function haversineMiles(aLon: number, aLat: number, bLon: number, bLat: number): number {
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_MI * Math.asin(Math.min(1, Math.sqrt(h)));
}
