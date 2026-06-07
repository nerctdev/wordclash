import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getWordsByDifficulty, getLanguageInfo } from '../data/words';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function WordMatch({ sourceLang, targetLang, onAnswer, difficulty, feedback, disabled }) {
  const [currentWord, setCurrentWord] = useState(null);
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);

  const sourceInfo = useMemo(() => getLanguageInfo(sourceLang), [sourceLang]);
  const targetInfo = useMemo(() => getLanguageInfo(targetLang), [targetLang]);

  const generateQuestion = useCallback(() => {
    const tier = Math.min(difficulty, 3);
    const sourceWords = getWordsByDifficulty(sourceLang, tier);
    const targetWords = getWordsByDifficulty(targetLang, tier);

    if (sourceWords.length === 0 || targetWords.length === 0) return;

    // Pick a random word index within the tier
    const idx = Math.floor(Math.random() * sourceWords.length);
    const word = sourceWords[idx];
    const correct = targetWords[idx] || targetWords[0];

    // Generate wrong options from same tier
    const wrongPool = targetWords.filter((_, i) => i !== idx);
    const shuffledPool = shuffle(wrongPool);
    const wrongOptions = shuffledPool.slice(0, 3);

    setCurrentWord({ word, index: idx });
    setCorrectAnswer(correct);
    setOptions(shuffle([correct, ...wrongOptions]));
    setSelected(null);
    setLocked(false);
  }, [sourceLang, targetLang, difficulty]);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleSelect = useCallback((option, index) => {
    if (locked || disabled || !currentWord) return;

    setSelected(index);
    setLocked(true);

    const isCorrect = option === correctAnswer;

    // Small delay for visual feedback
    setTimeout(() => {
      onAnswer(isCorrect);
    }, 400);
  }, [locked, disabled, currentWord, correctAnswer, onAnswer]);

  if (!currentWord) {
    return <div className="wordmatch-loading">Loading...</div>;
  }

  return (
    <div className="wordmatch">
      {/* Source language label */}
      <div className="wordmatch-source">
        <span className="lang-tag">{sourceInfo.flag}</span>
        <span className="word-display">{currentWord.word}</span>
      </div>

      {/* Arrow */}
      <div className="wordmatch-arrow" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </div>

      {/* Target language options */}
      <div className="wordmatch-target">
        <span className="lang-tag">{targetInfo.flag}</span>
        <div className="options-grid" role="group" aria-label="Translation options">
          {options.map((option, i) => {
            const isSelected = selected === i;
            const isCorrectOption = option === correctAnswer;

            let btnClass = 'option-btn';
            if (isSelected) {
              btnClass += isCorrectOption ? ' option-correct' : ' option-wrong';
            }
            if (locked && isCorrectOption && !isSelected) {
              btnClass += ' option-reveal';
            }

            return (
              <button
                key={i}
                className={btnClass}
                onClick={() => handleSelect(option, i)}
                disabled={locked || disabled}
                style={{ minHeight: '44px' }}
                aria-pressed={isSelected}
              >
                <span className="option-num">{i + 1}</span>
                <span className="option-text">{option}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
