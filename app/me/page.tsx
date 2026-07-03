'use client';
/**
 * History page (P1, /me): personal stats + a bar chart of recent daily scores,
 * read from localStorage. Read-only, anonymous.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { load, type PlayerProgress } from '../../lib/storage';
import { DEFAULT_THEME, isThemeId, type ThemeId } from '../../lib/themes';

const THEME_KEY = 'plotline:theme';
const MAX = 5000;

function mmdd(dateKey: string): string {
  const [, m, d] = dateKey.split('-');
  return `${Number(m)}/${Number(d)}`;
}

export default function MePage() {
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);
  const [progress, setProgress] = useState<PlayerProgress | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (isThemeId(stored)) setTheme(stored);
    } catch {
      /* ignore */
    }
    setProgress(load());
  }, []);

  const history = (progress?.history ?? []).slice(-14);
  const W = 340;
  const H = 168;
  const padL = 30;
  const padR = 8;
  const padTop = 16;
  const baseline = H - 22;
  const plotW = W - padL - padR;
  const barGap = 6;
  const barW = history.length ? Math.max(6, (plotW - barGap * (history.length - 1)) / history.length) : 0;

  return (
    <main className={`wrap theme-${theme}`}>
      <div className="head">
        <span className="brand">Plotline · history</span>
        <Link href="/" className="navlink">
          Daily round →
        </Link>
      </div>

      {progress && (
        <>
          <div className="grid">
            <div className="stat">
              <div className="k">Streak</div>
              <div className="v">{progress.streak}</div>
            </div>
            <div className="stat">
              <div className="k">Daily rounds</div>
              <div className="v">{progress.history.length}</div>
            </div>
            <div className="stat">
              <div className="k">Best daily</div>
              <div className="v">{progress.bestScore.toLocaleString()}</div>
            </div>
            <div className="stat">
              <div className="k">Best practice</div>
              <div className="v">{progress.bestPractice.toLocaleString()}</div>
            </div>
          </div>

          {history.length === 0 ? (
            <div className="clue" style={{ marginTop: 16 }}>
              Play a daily round to start your history. <Link href="/" className="navlink">Today&apos;s round →</Link>
            </div>
          ) : (
            <div className="panel">
              <div className="panel-title">Recent daily scores</div>
              <svg width="100%" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Bar chart of recent daily scores">
                {/* max + zero reference lines */}
                <line x1={padL} y1={padTop} x2={W - padR} y2={padTop} stroke="var(--border)" strokeWidth={0.5} strokeDasharray="3 3" />
                <line x1={padL} y1={baseline} x2={W - padR} y2={baseline} stroke="var(--border-2)" strokeWidth={0.5} />
                <text x={padL - 4} y={padTop + 3} textAnchor="end" fontSize="8" fill="var(--text-3)">
                  5k
                </text>
                <text x={padL - 4} y={baseline} textAnchor="end" fontSize="8" fill="var(--text-3)">
                  0
                </text>
                {history.map((h, i) => {
                  const x = padL + i * (barW + barGap);
                  const bh = Math.max(1, (h.total / MAX) * (baseline - padTop));
                  const y = baseline - bh;
                  const last = i === history.length - 1;
                  return (
                    <g key={h.dateKey + i}>
                      <rect x={x} y={y} width={barW} height={bh} rx={2} fill={last ? 'var(--coral-d)' : 'var(--coral)'} />
                      {(history.length <= 10 || i % 2 === 0) && (
                        <text x={x + barW / 2} y={baseline + 11} textAnchor="middle" fontSize="8" fill="var(--text-3)">
                          {mmdd(h.dateKey)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <div className="panel-foot">
                Last {history.length} {history.length === 1 ? 'round' : 'rounds'} · most recent in darker bar
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: 14 }}>
            <Link href="/practice" className="navlink">
              Play unlimited practice →
            </Link>
          </div>
        </>
      )}

      <div className="attribution">
        Historic site data courtesy of the U.S. National Park Service, National Register of Historic Places.
      </div>
    </main>
  );
}
