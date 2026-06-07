import React from 'react';

export default function ScoreBoard({ score, streak, lives, timeLeft, difficulty, totalQuestions, correctCount }) {
  return (
    <div className="scoreboard">
      <div className="score-main">
        <div className="score-value neon-text">{score}</div>
        <div className="score-label">Score</div>
      </div>

      <div className="score-details">
        <div className="sb-item">
          <span className="sb-icon">⏱</span>
          <span className={`sb-value ${timeLeft <= 5 ? 'critical' : timeLeft <= 10 ? 'warning' : ''}`}>
            {timeLeft}s
          </span>
        </div>

        <div className="sb-item">
          <span className="sb-icon">❤️</span>
          <span className="sb-value">{lives}</span>
        </div>

        <div className="sb-item">
          <span className="sb-icon">🔥</span>
          <span className="sb-value">{streak}</span>
        </div>

        <div className="sb-item">
          <span className="sb-icon">🎯</span>
          <span className="sb-value">
            {totalQuestions > 0
              ? `${Math.round((correctCount / totalQuestions) * 100)}%`
              : '—'}
          </span>
        </div>

        <div className="sb-item">
          <span className="sb-icon">⚡</span>
          <span className="sb-value">T{difficulty}</span>
        </div>
      </div>
    </div>
  );
}
