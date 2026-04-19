'use client'

import { useEffect, useRef, useState } from 'react'
import useGameEngine from '../hooks/useGameEngine'
import useGameCanvas from '../hooks/useGameCanvas'
import useLineSound from '../hooks/useLineSound'
import useTTS from '../hooks/useTTS'
import LeftPanel from './LeftPanel'
import RightPanel from './RightPanel'
import PIECES from '../lib/pieces.config'

const CELL = 30
const BOARD_W = 10 * CELL
const BOARD_H = 20 * CELL

// Line-clear flash: detect full rows on the PREVIOUS board before they're cleared
function useFlashRows(board) {
  const [flashRows, setFlashRows] = useState([])
  const prevBoardRef = useRef(board)

  useEffect(() => {
    const prev = prevBoardRef.current
    prevBoardRef.current = board

    const fullRows = []
    for (let r = 0; r < 20; r++) {
      if (prev[r].every((c) => c !== null)) fullRows.push(r)
    }
    if (fullRows.length) {
      setFlashRows(fullRows)
      const t = setTimeout(() => setFlashRows([]), 120)
      return () => clearTimeout(t)
    }
  }, [board])

  return flashRows
}

export default function GameBoard() {
  const engine = useGameEngine()
  const canvasRef = useRef(null)
  const wrapperRef = useRef(null)
  const { isMuted, speak, toggleMute } = useTTS()
  const { playLineClear } = useLineSound(isMuted)
  const flashRows = useFlashRows(engine.board)

  useGameCanvas(canvasRef, engine, flashRows)

  // Speak + sound when a line is cleared
  const prevLastClear = useRef(null)
  useEffect(() => {
    if (engine.lastClear && engine.lastClear !== prevLastClear.current) {
      prevLastClear.current = engine.lastClear
      playLineClear(1)
      const voice = PIECES[engine.lastClear.pieceId]?.geminiVoice
      if (voice) speak(engine.lastClear.phrase, voice)
    }
  }, [engine.lastClear, playLineClear, speak])

  // Auto-start on first render
  useEffect(() => {
    if (engine.status === 'idle') engine.start()
  }, [])

  // Keyboard input
  useEffect(() => {
    function onKeyDown(e) {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          engine.moveLeft()
          break
        case 'ArrowRight':
          e.preventDefault()
          engine.moveRight()
          break
        case 'ArrowDown':
          e.preventDefault()
          engine.softDrop()
          break
        case 'ArrowUp':
          e.preventDefault()
          engine.rotate()
          break
        case ' ':
          e.preventDefault()
          engine.hardDrop()
          break
        case 'p':
        case 'P':
          engine.togglePause()
          break
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [engine])

  useEffect(() => {
    wrapperRef.current?.focus()
  }, [])

  return (
    <div
      ref={wrapperRef}
      tabIndex={0}
      className="game-wrapper"
    >
      {/* Left stats panel */}
      <LeftPanel state={engine} />

      {/* Game canvas */}
      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          width={BOARD_W}
          height={BOARD_H}
          className="game-canvas"
        />
        {/* Game over overlay */}
        {engine.status === 'gameover' && (
          <div className="gameover-overlay">
            <div className="gameover-content">
              <div className="gameover-title">GAME OVER</div>
              <div className="gameover-score">{engine.score.toLocaleString()}</div>
              <div className="gameover-label">FINAL SCORE</div>
              <button className="gameover-btn" onClick={engine.restart}>
                Play Again
              </button>
            </div>
          </div>
        )}
        {/* Pause overlay */}
        {engine.status === 'paused' && (
          <div className="pause-overlay">
            <div className="pause-text">PAUSED</div>
          </div>
        )}
      </div>

      {/* Right stats panel */}
      <RightPanel
        state={engine}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onTogglePause={engine.togglePause}
        onRestart={engine.restart}
      />
    </div>
  )
}
