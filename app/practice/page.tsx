'use client';
/**
 * Practice mode (US4 / FR-015). Unlimited rounds of a random 5 from the bank.
 * Never touches the daily streak/lastPlayedDate/todayResult — only personal best
 * (recordPracticeBest). Shares the player's chosen theme.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Question, QuestionScore } from '../../lib/types';
import { loadQuestions } from '../../lib/bank';
import { pickPractice } from '../../lib/daily';
import { roundTotal } from '../../lib/scoring';
import { recordPracticeBest, type RoundResult } from '../../lib/storage';
import { DEFAULT_THEME, isThemeId, type ThemeId } from '../../lib/themes';
import Game from '../../components/Game';
import ResultCard from '../../components/ResultCard';

type Status = 'loading' | 'ready' | 'error';
const THEME_KEY = 'plotline:theme';

export default function PracticePage() {
  const [status, setStatus] = useState<Status>('loading');
  const [bank, setBank] = useState<Question[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [result, setResult] = useState<RoundResult | null>(null);
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);
  const [roundKey, setRoundKey] = useState(0);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (isThemeId(stored)) setTheme(stored);
    } catch {
      /* ignore */
    }
    loadQuestions()
      .then((all) => {
        setBank(all);
        setQuestions(pickPractice(all));
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  function handleComplete(scores: QuestionScore[]) {
    const r: RoundResult = {
      mode: 'practice',
      dateKey: '',
      roundNumber: 0,
      perQuestion: scores,
      total: roundTotal(scores),
    };
    recordPracticeBest(r.total); // best only — never the daily streak
    setResult(r);
  }

  function playAgain() {
    setQuestions(pickPractice(bank));
    setResult(null);
    setRoundKey((k) => k + 1);
  }

  return (
    <main className={`wrap theme-${theme}`}>
      <div className="head">
        <span className="brand">Plotline · practice</span>
        <Link href="/" className="navlink">
          Daily round →
        </Link>
      </div>

      {status === 'loading' && <div className="clue">Loading practice round…</div>}

      {status === 'error' && <div className="clue">Couldn&apos;t load questions. Please refresh.</div>}

      {status === 'ready' && result && (
        <ResultCard
          result={result}
          questions={questions}
          streak={0}
          onPlayAgain={playAgain}
          playAgainLabel="New practice round"
        />
      )}

      {status === 'ready' && !result && (
        <Game key={roundKey} questions={questions} onComplete={handleComplete} showHint={false} theme={theme} />
      )}

      {!(status === 'ready' && !result) && (
        <div className="attribution">
          Historic site data courtesy of the U.S. National Park Service, National Register of Historic Places.
        </div>
      )}
    </main>
  );
}
