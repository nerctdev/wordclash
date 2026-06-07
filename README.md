# WordClash — Multilingual Word Battle Game

Test your vocabulary across 10+ languages in a neon-cyberpunk arena.

## Game Rules

1. **Select Languages** — Choose a source language and a target language
2. **Timed Rounds** — Each round lasts 30 seconds; pick the correct translation from 4 options
3. **Scoring** — +10 points per correct answer, +5 streak bonus per consecutive correct
4. **Lives** — 3 hearts. Wrong answers cost one heart. Game over at 0.
5. **Difficulty** — Start with common words; correct streaks unlock less common vocabulary
6. **High Scores** — Top 5 scores saved locally per language pair

## Tech Stack

- React 18 + Vite
- Web Audio API (no external sound files)
- CSS custom properties with neon-cyberpunk theme
- localStorage for high scores
- PWA-ready with manifest

## Supported Languages

English, Spanish, French, German, Italian, Portuguese, Russian, Japanese, Chinese, Arabic, Hindi

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

---

Built by [nerct.dev](https://nerct.dev) — collection of useful tools.
