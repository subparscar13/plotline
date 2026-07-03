'use client';
/** End-of-round result + shareable card (FR-016). Share leaks no answers (lib/share). */
import { useState } from 'react';
import type { Question } from '../lib/types';
import { buildShareText, share } from '../lib/share';
import type { RoundResult as Result } from '../lib/storage';

export default function ResultCard({
  result,
  questions,
  streak,
  alreadyPlayed,
  onPlayAgain,
  playAgainLabel = 'Play again',
}: {
  result: Result;
  questions: Question[];
  streak: number;
  alreadyPlayed?: boolean;
  onPlayAgain?: () => void;
  playAgainLabel?: string;
}) {
  const [shareState, setShareState] = useState<'idle' | 'shared' | 'copied' | 'manual'>('idle');
  const [open, setOpen] = useState<Set<number>>(new Set());

  function toggle(i: number) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  async function onShare() {
    const how = await share(result);
    setShareState(how);
  }

  return (
    <div className="reveal">
      <div className="result-total">
        <div style={{ fontSize: 13, color: 'var(--text-2)' }}>
          {result.mode === 'daily' ? `Plotline #${result.roundNumber}` : 'Practice round'}
          {streak > 0 && ` · 🔥 ${streak}`}
        </div>
        <div className="big">
          {result.total.toLocaleString()}
          <span className="d"> / 5,000</span>
        </div>
        {alreadyPlayed && (
          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>You've already played today — come back tomorrow.</div>
        )}
      </div>

      <div className="recap">
        {result.perQuestion.map((s, i) => {
          const q = questions[i];
          const isOpen = open.has(i);
          return (
            <div className="recap-item" key={i}>
              <button className="recap-row" aria-expanded={isOpen} onClick={() => toggle(i)}>
                <span className="nm">
                  {isOpen ? '▾' : '▸'} {q?.name ?? `Question ${i + 1}`}
                </span>
                <span>{s.total} / 1000</span>
              </button>
              {isOpen && q && (
                <div className="recap-detail">
                  <div className="rd-clue">“{q.clue}”</div>
                  <div className="rd-ans">
                    {q.name} · {q.year}
                  </div>
                  <div className="rd-guess">
                    {(typeof s.guessYear === 'number'
                      ? `You guessed ${s.guessYear} (${s.yearsOff} ${s.yearsOff === 1 ? 'yr' : 'yrs'} off)`
                      : `${s.yearsOff} ${s.yearsOff === 1 ? 'yr' : 'yrs'} off`) +
                      (s.noPin ? ' · no pin (map unavailable)' : ` · pin ${Math.round(s.distanceMiles).toLocaleString()} mi off`)}
                  </div>
                  {q.wiki && (
                    <a className="learnmore" href={q.wiki} target="_blank" rel="noopener noreferrer">
                      Learn more →
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button className="primary" onClick={onShare}>
        Share result
      </button>
      {(shareState === 'shared' || shareState === 'copied') && (
        <div className="toast">{shareState === 'shared' ? 'Shared!' : 'Copied to clipboard!'}</div>
      )}
      {shareState === 'manual' && (
        <div className="manual-share">
          <div className="toast">Couldn&apos;t copy automatically — select and copy your result:</div>
          <pre>{buildShareText(result)}</pre>
        </div>
      )}
      {onPlayAgain && <button onClick={onPlayAgain}>{playAgainLabel}</button>}
    </div>
  );
}
