'use client';
/**
 * Bottom "answer bar" year control: a large readout, −/+ nudge buttons for exact
 * landing, and a wide slider with century tick marks. Lives in the sticky footer
 * (thumb zone). Range is wide (1000–2025), so nudges + ticks give precision a bare
 * slider can't on a phone.
 */
import { YEAR_MIN, YEAR_MAX } from './CombinedControl';

const TICKS: number[] = [];
for (let y = Math.ceil(YEAR_MIN / 100) * 100; y <= YEAR_MAX; y += 100) TICKS.push(y);
const LABELLED = new Set([1700, 1800, 1900, 2000]);

export default function YearControl({
  year,
  min = YEAR_MIN,
  max = YEAR_MAX,
  onYear,
}: {
  year: number;
  min?: number;
  max?: number;
  onYear: (year: number) => void;
}) {
  const clamp = (y: number) => Math.min(max, Math.max(min, y));
  const pct = (y: number) => ((y - min) / (max - min)) * 100;

  return (
    <div className="yearctl">
      <div className="yearctl-top">
        <span className="yearctl-label">Year</span>
        <div className="yearctl-readout">
          <button type="button" className="nudge" aria-label="Earlier year" onClick={() => onYear(clamp(year - 1))}>
            −
          </button>
          <span className="yearout">{year}</span>
          <button type="button" className="nudge" aria-label="Later year" onClick={() => onYear(clamp(year + 1))}>
            +
          </button>
        </div>
      </div>
      <div className="yearctl-track">
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={year}
          aria-label="Guess the year"
          onChange={(e) => onYear(parseInt(e.target.value, 10))}
        />
        <div className="ticks" aria-hidden="true">
          {TICKS.map((t) => (
            <span
              key={t}
              className={LABELLED.has(t) ? 'tick maj' : 'tick'}
              style={{ left: `${pct(t)}%` }}
            />
          ))}
        </div>
        <div className="ticklabels" aria-hidden="true">
          {[...LABELLED].map((t) => (
            <span key={t} style={{ left: `${pct(t)}%` }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
