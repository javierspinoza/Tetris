'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createBoard,
  isValidPosition,
  rotatePiece,
  lockPiece,
  clearLines,
  calcScore,
  calcLevel,
  dropInterval,
  isGameOver,
  spawnPiece,
  randomPieceType,
} from '../lib/gameEngine'
import PIECES from '../lib/pieces.config'

function initialState() {
  return {
    board: createBoard(),
    active: spawnPiece(randomPieceType()),
    next: randomPieceType(),
    score: 0,
    level: 1,
    lines: 0,
    elapsed: 0,
    status: 'idle', // idle | playing | paused | clearing | gameover
    pieceStats: { I: 0, O: 0, T: 0, S: 0, Z: 0, L: 0, J: 0 },
    lastClear: null,
    flashRows: [],   // rows currently flashing (status === 'clearing')
  }
}

export default function useGameEngine() {
  const [state, setState] = useState(initialState)
  const stateRef = useRef(state)
  stateRef.current = state

  const rafRef = useRef(null)
  const lastDropRef = useRef(null)
  const timerRef = useRef(null)

  // ── Input actions ────────────────────────────────────────────────────────

  const moveLeft = useCallback(() => {
    setState((s) => {
      if (s.status !== 'playing') return s
      const moved = { ...s.active, x: s.active.x - 1 }
      return isValidPosition(s.board, moved) ? { ...s, active: moved } : s
    })
  }, [])

  const moveRight = useCallback(() => {
    setState((s) => {
      if (s.status !== 'playing') return s
      const moved = { ...s.active, x: s.active.x + 1 }
      return isValidPosition(s.board, moved) ? { ...s, active: moved } : s
    })
  }, [])

  const softDrop = useCallback(() => {
    setState((s) => {
      if (s.status !== 'playing') return s
      const moved = { ...s.active, y: s.active.y + 1 }
      if (!isValidPosition(s.board, moved)) return s
      lastDropRef.current = performance.now()
      return { ...s, active: moved }
    })
  }, [])

  const hardDrop = useCallback(() => {
    setState((s) => {
      if (s.status !== 'playing') return s
      let y = s.active.y
      while (isValidPosition(s.board, { ...s.active, y: y + 1 })) y++
      return landPiece(s, { ...s.active, y })
    })
  }, [])

  const rotate = useCallback(() => {
    setState((s) => {
      if (s.status !== 'playing') return s
      return { ...s, active: rotatePiece(s.active, s.board) }
    })
  }, [])

  const togglePause = useCallback(() => {
    setState((s) => {
      if (s.status === 'playing') return { ...s, status: 'paused' }
      if (s.status === 'paused') return { ...s, status: 'playing' }
      return s
    })
  }, [])

  const start = useCallback(() => {
    setState((s) => s.status === 'idle' ? { ...s, status: 'playing' } : s)
  }, [])

  const restart = useCallback(() => {
    setState({ ...initialState(), status: 'playing' })
  }, [])

  const dismissBubble = useCallback(() => {
    setState((s) => ({ ...s, lastClear: null }))
  }, [])

  // ── Land piece ───────────────────────────────────────────────────────────

  function landPiece(s, landed) {
    const lockedBoard = lockPiece(s.board, landed)

    // Find full rows BEFORE clearing
    const fullRows = []
    for (let r = 0; r < 20; r++) {
      if (lockedBoard[r].every((c) => c !== null)) fullRows.push(r)
    }

    if (fullRows.length > 0) {
      // Enter 'clearing' state: show full rows highlighted, then clear them
      return {
        ...s,
        board: lockedBoard,
        active: null,       // hide active piece during flash
        status: 'clearing',
        flashRows: fullRows,
        _clearingMeta: {    // carry data needed after flash
          landed,
          lockedBoard,
          fullRows,
        },
      }
    }

    // No lines — spawn next piece immediately
    const nextType = randomPieceType()
    const newActive = spawnPiece(s.next)

    if (isGameOver(lockedBoard)) {
      return { ...s, board: lockedBoard, status: 'gameover' }
    }

    return { ...s, board: lockedBoard, active: newActive, next: nextType }
  }

  // ── Resolve clearing after flash delay ──────────────────────────────────

  useEffect(() => {
    if (state.status !== 'clearing') return
    const t = setTimeout(() => {
      setState((s) => {
        if (s.status !== 'clearing') return s
        const { lockedBoard, landed } = s._clearingMeta
        const { newBoard: clearedBoard, linesCleared } = clearLines(lockedBoard)
        const newLines = s.lines + linesCleared
        const newLevel = calcLevel(newLines)
        const addedScore = calcScore(linesCleared, s.level)

        const pieceStats = {
          ...s.pieceStats,
          [landed.type]: s.pieceStats[landed.type] + linesCleared,
        }

        const piece = PIECES[landed.type]
        const prevPhrase = s.lastClear?.phrase
        const available = piece.phrases.filter((p) => p !== prevPhrase)
        const phrase = available[Math.floor(Math.random() * available.length)]
        const lastClear = { pieceId: landed.type, phrase, color: piece.color, personality: piece.personality }

        if (isGameOver(clearedBoard)) {
          return {
            ...s, board: clearedBoard, status: 'gameover',
            score: s.score + addedScore, lines: newLines, level: newLevel,
            pieceStats, flashRows: [], _clearingMeta: null,
          }
        }

        const nextType = randomPieceType()
        const newActive = spawnPiece(s.next)

        return {
          ...s,
          board: clearedBoard,
          active: newActive,
          next: nextType,
          score: s.score + addedScore,
          lines: newLines,
          level: newLevel,
          pieceStats,
          lastClear,
          flashRows: [],
          status: 'playing',
          _clearingMeta: null,
        }
      })
    }, 180) // flash duration in ms

    return () => clearTimeout(t)
  }, [state.status === 'clearing' ? state.board : null])

  // ── Game loop ────────────────────────────────────────────────────────────

  useEffect(() => {
    function loop(ts) {
      const s = stateRef.current
      if (s.status !== 'playing') {
        rafRef.current = requestAnimationFrame(loop)
        return
      }

      if (lastDropRef.current === null) lastDropRef.current = ts

      const interval = dropInterval(s.level)
      if (ts - lastDropRef.current >= interval) {
        lastDropRef.current = ts
        setState((cur) => {
          if (cur.status !== 'playing') return cur
          const moved = { ...cur.active, y: cur.active.y + 1 }
          if (!isValidPosition(cur.board, moved)) {
            return landPiece(cur, cur.active)
          }
          return { ...cur, active: moved }
        })
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  // ── Timer ────────────────────────────────────────────────────────────────

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setState((s) => {
        if (s.status !== 'playing') return s
        return { ...s, elapsed: s.elapsed + 1 }
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [])

  return {
    ...state,
    moveLeft,
    moveRight,
    softDrop,
    hardDrop,
    rotate,
    togglePause,
    start,
    restart,
    dismissBubble,
  }
}
