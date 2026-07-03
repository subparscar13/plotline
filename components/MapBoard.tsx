'use client';
/**
 * GuessMap — renders the public-domain us-atlas US map with a runtime
 * geoAlbersUsa projection (AK/HI insets free; non-US points rejected, FR-019),
 * captures pin placement (pointer → invert → lon/lat), and hosts the year ring
 * overlay + reveal markers. Place scoring uses the inverted lon/lat + haversine.
 */
import { geoPath, type GeoProjection } from 'd3-geo';
import { useEffect, useMemo, useRef, useState } from 'react';
import { asset } from '../lib/basePath';
import { buildUsProjection, invertPoint, projectPoint, usFeatures, MAP_W, MAP_H, type UsGeo } from '../lib/geo';
import { YearRing } from './CombinedControl';
import { POSTER_FAMILY, type ThemeId } from '../lib/themes';

export interface PinState {
  x: number;
  y: number;
  lon: number;
  lat: number;
}

interface Props {
  pin: PinState | null;
  year: number;
  onPlace: (p: PinState) => void;
  onYear: (year: number) => void;
  /** When set, show the true location + connector (reveal phase). */
  truePoint?: [number, number] | null;
  /** 'ring' draws the year ring around the pin; 'slider' relies on an external slider. */
  controlVariant?: 'ring' | 'slider';
  interactive?: boolean;
  theme?: ThemeId;
  /** Called once if the map data fails to load, so the round can degrade to year-only (FR-023). */
  onMapError?: () => void;
}

/** Module-level cache: the TopoJSON is fetched once per page, not per question mount. */
let geoPromise: Promise<UsGeo> | null = null;
function loadGeo(): Promise<UsGeo> {
  geoPromise ??= fetch(asset('/us-atlas/states-10m.json'))
    .then((r) => {
      if (!r.ok) throw new Error('topojson');
      return r.json();
    })
    .then(usFeatures)
    .catch((e) => {
      geoPromise = null; // don't cache the failure — a remount may retry
      throw e;
    });
  return geoPromise;
}

/** Themed guess marker drawn in SVG space. */
function Marker({ x, y, theme }: { x: number; y: number; theme: ThemeId }) {
  const c = 'var(--pin)';
  if (theme === 'chart') {
    return (
      <g>
        <circle cx={x} cy={y} r={6} fill="none" stroke={c} strokeWidth={2.5} />
        <circle cx={x} cy={y} r={2} fill={c} />
      </g>
    );
  }
  if (POSTER_FAMILY.includes(theme)) {
    return <circle cx={x} cy={y} r={7} fill={c} stroke="#fff" strokeWidth={2} />;
  }
  // parchment + ink: an X marks the spot
  return (
    <g stroke={c} strokeWidth={3} strokeLinecap="round">
      <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
      <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
    </g>
  );
}

/** True-location marker. Poster family plants a flag; others use a ringed dot. */
function TrueMarker({ x, y, theme }: { x: number; y: number; theme: ThemeId }) {
  if (POSTER_FAMILY.includes(theme)) {
    return (
      <g>
        <line x1={x} y1={y} x2={x} y2={y - 22} stroke="var(--true)" strokeWidth={2.4} strokeLinecap="round" />
        <polygon points={`${x},${y - 22} ${x + 16},${y - 17} ${x},${y - 12}`} fill="var(--true)" />
        <circle cx={x} cy={y} r={3.5} fill="var(--true)" stroke="#fff" strokeWidth={1.2} />
      </g>
    );
  }
  return <circle cx={x} cy={y} r={6} fill="var(--true)" stroke="#fff" strokeWidth={2} />;
}

export default function GuessMap({
  pin,
  year,
  onPlace,
  onYear,
  truePoint = null,
  controlVariant = 'ring',
  interactive = true,
  theme = 'parchment',
  onMapError,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [geo, setGeo] = useState<UsGeo | null>(null);
  const [projection, setProjection] = useState<GeoProjection | null>(null);
  const [error, setError] = useState(false);
  const onMapErrorRef = useRef(onMapError);
  onMapErrorRef.current = onMapError;

  useEffect(() => {
    let cancelled = false;
    loadGeo()
      .then((g) => {
        if (cancelled) return;
        setGeo(g);
        setProjection(() => buildUsProjection(g));
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
        onMapErrorRef.current?.();
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const paths = useMemo(() => {
    if (!geo || !projection) return null;
    const path = geoPath(projection);
    return {
      nation: path(geo.nation) ?? '',
      states: (geo.states.features.map((f) => path(f)) ?? []).filter(Boolean) as string[],
    };
  }, [geo, projection]);

  function toSvg(clientX: number, clientY: number): [number, number] {
    const el = svgRef.current;
    if (!el) return [0, 0];
    const r = el.getBoundingClientRect();
    return [((clientX - r.left) / r.width) * MAP_W, ((clientY - r.top) / r.height) * MAP_H];
  }

  function placeAt(x: number, y: number) {
    if (!projection) return;
    const lonlat = invertPoint(projection, x, y);
    if (!lonlat) return; // outside US scope — reject (FR-019)
    onPlace({ x, y, lon: lonlat[0], lat: lonlat[1] });
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (!interactive) return;
    const [x, y] = toSvg(e.clientX, e.clientY);
    placeAt(x, y);
  }

  /** Keyboard placement: arrows place/move the pin (Shift = coarse), starting map-center. */
  function handleKeyDown(e: React.KeyboardEvent) {
    if (!interactive || !projection) return;
    const step = e.shiftKey ? 40 : 12;
    const moves: Record<string, [number, number]> = {
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    const fromX = pin ? pin.x : MAP_W / 2;
    const fromY = pin ? pin.y : MAP_H / 2;
    placeAt(pin ? fromX + move[0] : fromX, pin ? fromY + move[1] : fromY);
  }

  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const trueXY = projection && truePoint ? projectPoint(projection, truePoint[0], truePoint[1]) : null;

  // On reveal, zoom to frame BOTH the guess and the true point (build-spec "fly to location").
  const cx = MAP_W / 2;
  const cy = MAP_H / 2;
  let zoomStyle: React.CSSProperties = {
    transformBox: 'view-box',
    transformOrigin: '0 0',
    transform: 'none',
    transition: reducedMotion ? 'none' : 'transform 0.55s ease',
  };
  if (trueXY && pin) {
    const mx = (pin.x + trueXY[0]) / 2;
    const my = (pin.y + trueXY[1]) / 2;
    const dx = Math.abs(pin.x - trueXY[0]);
    const dy = Math.abs(pin.y - trueXY[1]);
    const s = Math.max(1, Math.min(2.4, Math.min((MAP_W * 0.6) / Math.max(dx, 90), (MAP_H * 0.6) / Math.max(dy, 90))));
    zoomStyle = {
      transformBox: 'view-box',
      transformOrigin: '0 0',
      transform: `translate(${cx - s * mx}px, ${cy - s * my}px) scale(${s})`,
      transition: reducedMotion ? 'none' : 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
    };
  }

  if (error) {
    // Graceful degradation (FR-023): map failed — the round continues year-only
    // (Game enables confirm without a pin; place scores 0).
    return (
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-3)', fontSize: 13 }}>
        Map unavailable — set the year below and confirm; only the year will be scored this round.
      </div>
    );
  }

  return (
    <svg
      ref={svgRef}
      className="map"
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      preserveAspectRatio="xMidYMid meet"
      role="application"
      aria-label="US map — tap or use arrow keys to place your location guess, then set the year"
      tabIndex={interactive ? 0 : -1}
      onPointerDown={handlePointerDown}
      onKeyDown={handleKeyDown}
    >
      <defs>
        <pattern id="landHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="var(--map-sea)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="var(--map-border)" strokeWidth="1" />
        </pattern>
        <pattern id="halftone" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#2a27221f" />
        </pattern>
      </defs>

      <g style={zoomStyle}>

      {/* nautical graticule (behind land) */}
      {theme === 'chart' && (
        <g stroke="var(--map-border)" strokeWidth={0.5} opacity={0.5}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <line key={`v${i}`} x1={(i * MAP_W) / 10} y1={0} x2={(i * MAP_W) / 10} y2={MAP_H} />
          ))}
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <line key={`h${i}`} x1={0} y1={(i * MAP_H) / 8} x2={MAP_W} y2={(i * MAP_H) / 8} />
          ))}
        </g>
      )}

      {paths ? (
        <>
          <path
            d={paths.nation}
            fill={theme === 'ink' ? 'url(#landHatch)' : 'var(--map-land)'}
            stroke={theme === 'ink' ? 'var(--map-border)' : 'none'}
            strokeWidth={1.2}
          />
          {paths.states.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="var(--map-border)" strokeWidth={0.6} />
          ))}
          {POSTER_FAMILY.includes(theme) && <path d={paths.nation} fill="url(#halftone)" stroke="none" />}
        </>
      ) : (
        <rect x={0} y={0} width={MAP_W} height={MAP_H} fill="var(--map-land)" />
      )}

      {/* nautical compass rose */}
      {theme === 'chart' && (
        <g transform={`translate(${MAP_W - 70}, 70)`} opacity={0.85}>
          <circle r={22} fill="none" stroke="var(--map-border)" strokeWidth={1} />
          <polygon points="0,-22 5,0 0,22 -5,0" fill="var(--pin)" />
          <polygon points="-22,0 0,5 22,0 0,-5" fill="var(--map-border)" />
          <text x={0} y={-26} textAnchor="middle" fontSize={11} fill="var(--text-2)">
            N
          </text>
        </g>
      )}

      {/* reveal: dotted route + planted true location */}
      {trueXY && (
        <g className="reveal-anim">
          {pin && (
            <line
              x1={pin.x}
              y1={pin.y}
              x2={trueXY[0]}
              y2={trueXY[1]}
              stroke="var(--coral)"
              strokeWidth={2.4}
              strokeLinecap="round"
              strokeDasharray="0.5 9"
            />
          )}
          <TrueMarker x={trueXY[0]} y={trueXY[1]} theme={theme} />
        </g>
      )}

      {/* guess marker + (ring variant) the year ring */}
      {pin && <Marker x={pin.x} y={pin.y} theme={theme} />}
      {pin && controlVariant === 'ring' && (
        <YearRing cx={pin.x} cy={pin.y} year={year} onYear={onYear} toSvg={toSvg} interactive={interactive} />
      )}

      </g>
    </svg>
  );
}
