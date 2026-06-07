import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { getLanguageInfo } from '../data/words';
import { useHighScores } from '../hooks/useHighScores';
import { playCorrect, playWrong, playTick, playGameOver, playCombo } from '../data/audio';
import WordMatch from './WordMatch';
import ScoreBoard from './ScoreBoard';

const ROUND_TIME = 30;
const INITIAL_LIVES = 3;
const POINTS_PER_CORRECT = 10;

export default function GameBoard({ sourceLang, targetLang, onBack }) {
  const sourceInfo = useMemo(() => getLanguageInfo(sourceLang), [sourceLang]);
  const targetInfo = useMemo(() => getLanguageInfo(targetLang), [targetLang]);

  // Game state
  const [gameState, setGameState] = useState('playing'); // playing | paused | gameover
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [round, setRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [feedback, setFeedback] = useState(null); // { type: 'correct'|'wrong', word: string }
  const [difficulty, setDifficulty] = useState(1);
  const [comboCount, setComboCount] = useState(0);

  const timerRef = useRef(null);
  const timerValueRef = useRef(ROUND_TIME);
  const streakRef = useRef(0);
  const difficultyRef = useRef(1);
  const scoreRef = useRef(0);
  const livesRef = useRef(INITIAL_LIVES);
  const gameStateRef = useRef('playing');
  const { getTopScores, addScore } = useHighScores();
  const topScores = useMemo(() => getTopScores(sourceLang, targetLang), [getTopScores, sourceLang, targetLang]);

  // Keep refs in sync with state
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { livesRef.current = lives; }, [lives]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

  // Timer tick — one 30s countdown for the whole game
  const tick = useCallback(() => {
    if (gameStateRef.current !== 'playing') return;
    timerValueRef.current -= 1;
    if (timerValueRef.current <= 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      playTick();
      setGameState('gameover');
      addScore(sourceLang, targetLang, scoreRef.current, streakRef.current, difficultyRef.current);
      playGameOver();
      return;
    }
    setTimeLeft(timerValueRef.current);
    if (timerValueRef.current <= 5) {
      playTick();
    }
  }, [sourceLang, targetLang, addScore]);

  // Start game timer only once when playing begins
  useEffect(() => {
    if (gameState === 'playing') {
      timerValueRef.current = ROUND_TIME;
      setTimeLeft(ROUND_TIME);
      timerRef.current = setInterval(tick, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // Only restart when entering 'playing' from another state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  const handleAnswer = useCallback((isCorrect) => {
    if (gameStateRef.current !== 'playing') return;

    setTotalQuestions(prev => prev + 1);

    if (isCorrect) {
      const newStreak = streakRef.current + 1;
      streakRef.current = newStreak;
      const streakBonus = Math.min(Math.floor(newStreak / 3) * 5, 25);
      const pts = POINTS_PER_CORRECT + streakBonus;

      setScore(prev => prev + pts);
      setStreak(newStreak);
      setCorrectCount(prev => prev + 1);
      setFeedback({ type: 'correct', word: '' });

      if (newStreak > 0 && newStreak % 5 === 0) {
        playCombo();
        setComboCount(prev => prev + 1);
      } else {
        playCorrect();
      }

      // Increase difficulty every 8 correct answers
      if (newStreak > 0 && newStreak % 8 === 0 && difficultyRef.current < 3) {
        difficultyRef.current += 1;
        setDifficulty(difficultyRef.current);
      }
    } else {
      streakRef.current = 0;
      setStreak(0);
      setWrongCount(prev => prev + 1);
      setFeedback({ type: 'wrong', word: '' });
      playWrong();

      const nextLives = livesRef.current - 1;
      livesRef.current = nextLives;
      setLives(nextLives);

      if (nextLives <= 0) {
        setGameState('gameover');
        addScore(sourceLang, targetLang, scoreRef.current, 0, difficultyRef.current);
        playGameOver();
      }
    }

    // Bring in next question
    setFeedback(null);
    setRound(prev => prev + 1);
    setBestStreak(prev => Math.max(prev, streakRef.current));
  }, [sourceLang, targetLang, addScore]);

  const handleRestart = useCallback(() => {
    setGameState('playing');
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setLives(INITIAL_LIVES);
    setRound(1);
    setTimeLeft(ROUND_TIME);
    setCorrectCount(0);
    setWrongCount(0);
    setTotalQuestions(0);
    setFeedback(null);
    setDifficulty(1);
    setComboCount(0);
    streakRef.current = 0;
    difficultyRef.current = 1;
    roundRef.current = ROUND_TIME;
  }, []);

  const handleBack = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameState('playing');
    onBack();
  }, [onBack]);

  // Game over screen
  if (gameState === 'gameover') {
    return (
      <main className="screen gameover-screen" dir={sourceInfo.dir}>
        <div className="gameover-content">
          <h2 className="gameover-title glitch" data-text="GAME OVER">GAME OVER</h2>
          <div className="final-score neon-text">{score}</div>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">{correctCount}</span>
              <span className="stat-label">Correct</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{wrongCount}</span>
              <span className="stat-label">Wrong</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{Math.round((correctCount / Math.max(totalQuestions, 1)) * 100)}%</span>
              <span className="stat-label">Accuracy</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{bestStreak}</span>
              <span className="stat-label">Best Streak</span>
            </div>
          </div>

          {topScores.length > 0 && (
            <div className="highscores">
              <h3>High Scores</h3>
              <ol className="highscore-list">
                {topScores.map((s, i) => (
                  <li key={i} className="highscore-item">
                    <span className="hs-rank">#{i + 1}</span>
                    <span className="hs-score">{s.score}</span>
                    <span className="hs-date">{new Date(s.date).toLocaleDateString()}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="btn-group">
            <button className="btn btn-start" onClick={handleRestart}>
              <span className="btn-text">PLAY AGAIN</span>
              <span className="btn-glow" aria-hidden="true" />
            </button>
            <button className="btn btn-secondary" onClick={handleBack}>
              MAIN MENU
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="screen game-screen" dir={targetInfo.dir}>
      {/* Top bar */}
      <div className="top-bar">
        <button className="btn-icon" onClick={handleBack} aria-label="Back to menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="lang-indicator">
          <span>{sourceInfo.flag}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
          <span>{targetInfo.flag}</span>
        </div>
        <div className="top-bar-spacer" />
      </div>

      {/* Score & status */}
      <ScoreBoard
        score={score}
        streak={streak}
        lives={lives}
        timeLeft={timeLeft}
        difficulty={difficulty}
        totalQuestions={totalQuestions}
        correctCount={correctCount}
      />

      {/* Timer bar */}
      <div className="timer-track">
        <div
          className={`timer-fill ${timeLeft <= 5 ? 'timer-critical' : ''} ${timeLeft <= 10 ? 'timer-warning' : ''}`}
          style={{ width: `${(timeLeft / ROUND_TIME) * 100}%` }}
        />
      </div>

      {/* Word match area */}
      <WordMatch
        key={`${round}-${sourceLang}-${targetLang}`}
        sourceLang={sourceLang}
        targetLang={targetLang}
        onAnswer={handleAnswer}
        difficulty={difficulty}
        feedback={feedback}
        disabled={gameState !== 'playing'}
      />

      {/* Streak combo indicator */}
      {streak >= 3 && (
        <div className="combo-indicator" key={streak}>
          <span className="combo-fire">🔥</span>
          <span className="combo-text">{streak}x streak!</span>
          {streak >= 5 && <span className="combo-bonus">+{Math.min(Math.floor(streak / 3) * 5, 25)} bonus</span>}
        </div>
      )}
    </main>
  );
}
