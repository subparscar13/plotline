'use client';
/**
 * The radial year ring (D-007's original hero interaction). The shipped control
 * is the bottom answer-bar slider (YearControl); the ring is kept as the
 * documented alternate — MapBoard renders it when controlVariant="ring".
 * YEAR_MIN/MAX are the canonical guessable range for BOTH variants.
 */
import { useEffect, useState } from 'react';

export const YEAR_MIN = 1700;
export const YEAR_MAX = 2025;

const TWO_PI = Math.PI * 2;
const RING_R = 66;

interface RingProps {
  cx: number;
  cy: number;
  year: number;
  min?: number;
  max?: number;
  onYear: (year: number) => void;
  /** Convert a pointer event's client coords into SVG viewBox coords. */
  toSvg: (clientX: number, clientY: number) => [number, number];
  interactive?: boolean;
}

/** Renders into the map SVG as a <g>. Drag the knob around the pin to set the year. */
export function YearRing({ cx, cy, year, min = YEAR_MIN, max = YEAR_MAX, onYear, toSvg, interactive = true }: RingProps) {
  const [dragging, setDragging] = useState(false);
  const span = max - min;
  const frac = Math.min(1, Math.max(0, (year - min) / span));
  const theta = frac * TWO_PI;
  const knobX = cx + RING_R * Math.sin(theta);
  const knobY = cy - RING_R * Math.cos(theta);

  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => {
      const [px, py] = toSvg(e.clientX, e.clientY);
      let th = Math.atan2(px - cx, -(py - cy));
      if (th < 0) th += TWO_PI;
      const y = Math.round(min + (th / TWO_PI) * span);
      onYear(Math.min(max, Math.max(min, y)));
    };
    const up = () => setDragging(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [dragging, cx, cy, min, max, span, onYear, toSvg]);

  return (
    <g>
      <circle cx={cx} cy={cy} r={RING_R} fill="rgba(216,90,48,0.06)" stroke="var(--coral)" strokeWidth={2} />
      <text x={cx} y={cy + 7} textAnchor="middle" fontSize={22} fontWeight={600} fill="var(--coral-d)">
        {year}
      </text>
      <circle cx={cx} cy={cy} r={3} fill="var(--coral-d)" />
      <circle cx={knobX} cy={knobY} r={9} fill="var(--coral)" stroke="#fff" strokeWidth={2.5} />
      {interactive && (
        <circle
          cx={knobX}
          cy={knobY}
          r={26}
          fill="transparent"
          style={{ cursor: 'grab' }}
          onPointerDown={(e) => {
            e.stopPropagation();
            setDragging(true);
          }}
        />
      )}
    </g>
  );
}

