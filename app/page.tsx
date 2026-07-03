'use client';
/**
 * Daily round controller (US1–US3). Loads the bank, derives today's deterministic
 * 5 (pickDaily by local dateKey), and either plays the round or — if today is
 * already done — shows the existing result (FR-013). Completion persists streak/
 * best/history (US2).
 *
 * Dev/testing: add ?replay to the URL (or set NEXT_PUBLIC_ALLOW_REPLAY=1) to
 * bypass the once-per-day gate. In replay mode rounds are NOT persisted (your real
 * streak stays clean) and a "Play again" button re-rolls a fresh random 5.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Question, QuestionScore } from '../lib/types';
import { loadQuestions } from '../lib/bank';
import { dateKey, pickDaily, pickPractice, roundNumber } from '../lib/daily';
import { roundTotal } from '../lib/scoring';
import { alreadyPlayedToday, load, saveDailyResult, type RoundResult } from '../lib/storage';
import { DEFAULT_THEME, isThemeId, type ThemeId } from '../lib/themes';
import Game from '../components/Game';
import ResultCard from '../components/ResultCard';

type Status = 'loading' | 'ready' | 'error';
const THEME_KEY = 'plotline:theme';

export default function DailyPage() {
  const [status, setStatus] = useState<Status>('loading');
  const [bank, setBank] = useState<Question[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [key, setKey] = useState('');
  const [roundNum, setRoundNum] = useState(0);
  const [streak, setStreak] = useState(0);
  const [result, setResult] = useState<RoundResult | null>(null);
  const [playedAlready, setPlayedAlready] = useState(false);
  const [replay, setReplay] = useState(false);
  const [roundKey, setRoundKey] = useState(0);
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlTheme = params.get('theme');
    const stored = (() => {
      try {
        return localStorage.getItem(THEME_KEY);
      } catch {
        return null;
      }
    })();
    if (isThemeId(urlTheme)) setThemeState(urlTheme);
    else if (isThemeId(stored)) setThemeState(stored);

    // ?replay is a DEV/TEST bypass only: in a production build the flag is inert
    // (NODE_ENV is inlined at build time), so players can't replay the daily or
    // spoof "Plotline #N" shares. NEXT_PUBLIC_ALLOW_REPLAY=1 opts a build in.
    const isReplay =
      (params.has('replay') && process.env.NODE_ENV !== 'production') ||
      process.env.NEXT_PUBLIC_ALLOW_REPLAY === '1';
    setReplay(isReplay);

    loadQuestions()
      .then((all) => {
        const k = dateKey(new Date());
        const progress = load();
        setBank(all);
        setQuestions(pickDaily(all, k));
        setKey(k);
        setRoundNum(roundNumber(k));
        setStreak(progress.streak);
        if (!isReplay && alreadyPlayedToday(k) && progress.todayResult) {
          setResult(progress.todayResult);
          setPlayedAlready(true);
        }
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  function handleComplete(scores: QuestionScore[]) {
    const r: RoundResult = {
      // Replay rounds are practice in all but name: never persisted, and shared
      // as "(practice)" so a re-rolled score can't pass as the day's real result.
      mode: replay ? 'practice' : 'daily',
      dateKey: key,
      roundNumber: roundNum,
      perQuestion: scores,
      total: roundTotal(scores),
    };
    if (!replay) {
      const progress = saveDailyResult(r);
      setStreak(progress.streak);
    }
    setResult(r);
  }

  function handlePlayAgain() {
    setQuestions(pickPractice(bank));
    setResult(null);
    setPlayedAlready(false);
    setRoundKey((k) => k + 1);
  }

  return (
    <main className={`wrap theme-${theme}`}>
      <div className="head">
        <span className="brand">Plotline{replay ? ' · replay' : ''}</span>
        <span>{roundNum > 0 ? `#${roundNum}` : 'daily round'}</span>
      </div>

      {status === 'loading' && <div className="clue">Loading today&apos;s round…</div>}

      {status === 'error' && (
        <div className="clue">
          Couldn&apos;t load today&apos;s questions. Please refresh — your streak is safe.
        </div>
      )}

      {status === 'ready' && result && (
        <>
          <ResultCard
            result={result}
            questions={questions}
            streak={streak}
            alreadyPlayed={playedAlready}
            onPlayAgain={replay ? handlePlayAgain : undefined}
            playAgainLabel="Play again (replay)"
          />
          <div style={{ textAlign: 'center', marginTop: 14, display: 'flex', gap: 18, justifyContent: 'center' }}>
            <Link href="/practice" className="navlink">
              Play practice →
            </Link>
            <Link href="/me" className="navlink">
              Your history →
            </Link>
          </div>
        </>
      )}

      {status === 'ready' && !result && (
        <Game key={roundKey} questions={questions} onComplete={handleComplete} theme={theme} />
      )}

      {/* During play, Game renders the attribution above its sticky footer. */}
      {!(status === 'ready' && !result) && (
        <div className="attribution">
          Historic site data courtesy of the U.S. National Park Service, National Register of Historic Places.
        </div>
      )}
    </main>
  );
}
