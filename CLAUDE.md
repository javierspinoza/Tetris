# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A Tetris game with personality-driven pieces built with Next.js (App Router), JavaScript (no TypeScript), HTML5 Canvas, and Tailwind CSS. Each piece has a unique color, pixel-art face, and speaks humorous phrases via TTS when completing lines.

## Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run lint     # Run Next.js linter
```

No test framework is configured yet.

## Architecture

- **App Router** (`app/`) — Next.js App Router with JavaScript (`.js`/`.jsx`), not TypeScript
- **HTML5 Canvas** — all game board rendering must use Canvas API, no game libraries (no Phaser, no PixiJS)
- **Tailwind CSS** — UI layout/styling outside the canvas

### Game Requirements

- **Board**: 10×20 grid, 7 classic pieces (I, O, T, S, Z, L, J)
- **Controls**: arrow keys to move/rotate, space for hard drop, pause key/button
- **Levels**: speed increases every 10 lines cleared; game over detection
- **Line clear**: visual + sound effect when lines are destroyed

### Piece Personalities

Each piece has a unique color, pixel-art face (eyes + mouth), and a coherent personality. When a piece completes a line, it says one of ≥5 humorous phrases. The speaking piece gets visual emphasis.

### Stats Panel

- Score, level, lines cleared, elapsed time (MM:SS)
- Per-piece line-contribution counter (only counts the piece just placed)
- Next-piece preview

### TTS

- Gemini API for text-to-speech; each piece personality should sound distinct
- Mute toggle required
- TTS is client-side triggered — keep API key in `.env.local` as `GEMINI_API_KEY`
