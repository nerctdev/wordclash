import { useState, useCallback } from 'react';

const STORAGE_KEY = 'wordclash-highscores';

export function useHighScores() {
  const [scores, setScores] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const getTopScores = useCallback((sourceLang, targetLang) => {
    const key = `${sourceLang}-${targetLang}`;
    return (scores[key] || []).slice(0, 5);
  }, [scores]);

  const addScore = useCallback((sourceLang, targetLang, score, streak, difficulty, date) => {
    const key = `${sourceLang}-${targetLang}`;
    const entry = { score, streak, difficulty, date: date || new Date().toISOString() };
    const list = [...(scores[key] || []), entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const updated = { ...scores, [key]: list };
    setScores(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Storage full or unavailable
    }
  }, [scores]);

  const clearScores = useCallback(() => {
    setScores({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage unavailable
    }
  }, []);

  return { scores, getTopScores, addScore, clearScores };
}
