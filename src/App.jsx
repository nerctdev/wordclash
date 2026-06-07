import React, { useState, useCallback } from 'react';
import LanguageSelect from './components/LanguageSelect';
import GameBoard from './components/GameBoard';

export default function App() {
  const [screen, setScreen] = useState('menu');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');

  const handleStart = useCallback((source, target) => {
    setSourceLang(source);
    setTargetLang(target);
    setScreen('game');
  }, []);

  const handleBackToMenu = useCallback(() => {
    setScreen('menu');
  }, []);

  return (
    <div className="app">
      {/* Particle background */}
      <div className="particles" aria-hidden="true">
        {Array.from({ length: 30 }).map((_, i) => (
          <span
            key={i}
            className="particle"
            style={{
              '--x': `${Math.random() * 100}%`,
              '--y': `${Math.random() * 100}%`,
              '--delay': `${Math.random() * 8}s`,
              '--size': `${2 + Math.random() * 4}px`,
              '--drift': `${(Math.random() - 0.5) * 200}px`,
            }}
          />
        ))}
      </div>

      {/* Scanline overlay */}
      <div className="scanlines" aria-hidden="true" />

      {screen === 'menu' && (
        <LanguageSelect onStart={handleStart} />
      )}

      {screen === 'game' && (
        <GameBoard
          sourceLang={sourceLang}
          targetLang={targetLang}
          onBack={handleBackToMenu}
        />
      )}
    </div>
  );
}
