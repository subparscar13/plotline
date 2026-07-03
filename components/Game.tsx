'use client';
/**
 * Round orchestrator (US1). Drives the 5-question flow: guess → reveal → next.
 * The combined guess is a map pin (where) + a year set in the sticky bottom
 * "answer bar" (when); one confirm advances. Scored with real haversine.
 */
import { useState } from 'react';
import type { Question, QuestionScore } from '../lib/types';
import { scoreQuestion, scoreYearOnly } from '../lib/scoring';
import GuessMap, { type PinState } from './MapBoard';
import YearControl from './YearControl';
import Reveal from './Reveal';
import Hint from './Hint';
import type { ThemeId } from '../lib/themes';

const DEFAULT_YEAR = 1850;

export default function Game({
  questions,
  onComplete,
  showHint = true,
  theme = 'parchment',
}: {
  questions: Question[];
  onComplete: (scores: QuestionScore[]) => void;
  showHint?: boolean;
  theme?: ThemeId;
}) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'guess' | 'reveal'>('guess');
  const [pin, setPin] = useState<PinState | null>(null);
  const [year, setYear] = useState(DEFAULT_YEAR);
  const [scores, setScores] = useState<QuestionScore[]>([]);
  const [mapFailed, setMapFailed] = useState(false);

  const q = questions[index];
  const runningTotal = scores.reduce((s, x) => s + x.total, 0);
  const isLast = index === questions.length - 1;
  const canConfirm = pin !== null || mapFailed;

  function confirm() {
    if (phase !== 'guess' || !canConfirm) return;
    // FR-023: with no map, the round stays completable — year-only, place scores 0.
    const score = pin ? scoreQuestion({ lon: pin.lon, lat: pin.lat, year }, q) : scoreYearOnly(year, q);
    setScores((prev) => [...prev, score]);
    setPhase('reveal');
  }

  function next() {
    if (isLast) {
      onComplete(scores);
      return;
    }
    setIndex((i) => i + 1);
    setPin(null);
    setYear(DEFAULT_YEAR);
    setPhase('guess');
  }

  const currentScore = scores[index];

  return (
    <>
      <div className="game-content">
        <div className="head">
          <span>
            Question {index + 1} of {questions.length}
          </span>
          <span>Score {runningTotal.toLocaleString()}</span>
        </div>
        {showHint && index === 0 && phase === 'guess' && <Hint />}
        <div className="clue">{q.clue}</div>

        <div className="mapwrap">
          <GuessMap
            pin={pin}
            year={year}
            onPlace={setPin}
            onYear={setYear}
            truePoint={phase === 'reveal' ? [q.lon, q.lat] : null}
            controlVariant="slider"
            interactive={phase === 'guess'}
            theme={theme}
            onMapError={() => setMapFailed(true)}
          />
        </div>

        {phase === 'reveal' && currentScore && <Reveal question={q} score={currentScore} />}

        <div className="attribution">
          Historic site data courtesy of the U.S. National Park Service, National Register of Historic Places.
        </div>
      </div>

      <div className="footer">
        <div className="footer-inner">
          {phase === 'guess' ? (
            <>
              <YearControl year={year} onYear={setYear} />
              <button className="primary" disabled={!canConfirm} onClick={confirm}>
                {pin ? 'Confirm guess' : mapFailed ? 'Confirm year guess' : 'Tap the map to place your guess'}
              </button>
            </>
          ) : (
            <button className="primary" onClick={next}>
              {isLast ? 'See final score' : 'Next question'}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
