'use client';
/** Educational reveal (FR-009/010): name · year · one-line significance, with the
 *  per-axis points counting up as they animate in. */
import { useEffect, useState } from 'react';
import type { Question, QuestionScore } from '../lib/types';

function useCountUp(target: number, duration = 650): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    let raf = 0;
    let start = 0;
    const ease = (t: number) => 1 - (1 - t) * (1 - t);
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * ease(t)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export default function Reveal({ question, score }: { question: Question; score: QuestionScore }) {
  const placeShown = useCountUp(score.placePts);
  const yearShown = useCountUp(score.yearPts);

  return (
    <div className="reveal">
      <div className="revname">
        {question.name} · {question.year}
      </div>
      <div className="revsig">{question.significance}</div>
      <div className="grid">
        <div className="stat">
          <div className="k">
            {score.noPin ? 'Place — map unavailable' : `Place — ${Math.round(score.distanceMiles).toLocaleString()} mi off`}
          </div>
          <div className="v">
            {placeShown}
            <span className="d"> / 500</span>
          </div>
        </div>
        <div className="stat">
          <div className="k">
            Year — {score.yearsOff} {score.yearsOff === 1 ? 'yr' : 'yrs'} off
          </div>
          <div className="v">
            {yearShown}
            <span className="d"> / 500</span>
          </div>
        </div>
      </div>
      {question.wiki && (
        <a className="learnmore" href={question.wiki} target="_blank" rel="noopener noreferrer">
          Learn more →
        </a>
      )}
    </div>
  );
}
