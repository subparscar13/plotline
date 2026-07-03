'use client';
/**
 * One-line dismissable first-question hint (FR-018). Never blocks play.
 * Dismissal persists — returning players who tapped "Got it" aren't re-hinted
 * every day. Hidden until the effect checks storage (avoids prerender mismatch).
 */
import { useEffect, useState } from 'react';

const SEEN_KEY = 'plotline:hintSeen';

export default function Hint() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(SEEN_KEY) !== '1') setShow(true);
    } catch {
      setShow(true); // storage unavailable — still show the hint
    }
  }, []);

  function dismiss() {
    setShow(false);
    try {
      localStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
  }

  if (!show) return null;
  return (
    <div className="hint">
      <span>Tap the map to drop a pin, then set the year with the slider below.</span>
      <button onClick={dismiss}>Got it</button>
    </div>
  );
}
