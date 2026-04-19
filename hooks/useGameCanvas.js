'use client'

import { useEffect } from 'react'
import { getGhostY, getPieceCells } from '../lib/gameEngine'
import PIECES from '../lib/pieces.config'
import { CELL, drawCell, drawCellFace, roundRect, rgba } from '../lib/canvasDraw'

// ─── Ghost cell ───────────────────────────────────────────────────────────────

function drawGhostCell(ctx, col, row, color) {
  const x = col * CELL + 1
  const y = row * CELL + 1
  const w = CELL - 2
  const h = CELL - 2
  const R = 4

  ctx.save()
  roundRect(ctx, x, y, w, h, R)
  ctx.strokeStyle = rgba(color, 0.45)
  ctx.lineWidth = 1.5
  ctx.setLineDash([4, 3])
  ctx.stroke()
  ctx.setLineDash([])
  roundRect(ctx, x, y, w, h, R)
  ctx.fillStyle = rgba(color, 0.07)
  ctx.fill()
  ctx.restore()
}

// ─── Board background ─────────────────────────────────────────────────────────

function drawBackground(ctx, w, h) {
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#0a0e1a')
  bg.addColorStop(1, '#060810')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  ctx.lineWidth = 0.5
  for (let r = 0; r <= 20; r++) {
    ctx.strokeStyle = r % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.02)'
    ctx.beginPath(); ctx.moveTo(0, r * CELL); ctx.lineTo(w, r * CELL); ctx.stroke()
  }
  for (let c = 0; c <= 10; c++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.025)'
    ctx.beginPath(); ctx.moveTo(c * CELL, 0); ctx.lineTo(c * CELL, h); ctx.stroke()
  }
}

// ─── Main hook ────────────────────────────────────────────────────────────────

export default function useGameCanvas(canvasRef, state, flashRows) {
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const { board, active, status } = state
    const W = canvas.width
    const H = canvas.height

    drawBackground(ctx, W, H)

    // Landed cells — draw cell then face on each
    for (let r = 0; r < 20; r++) {
      for (let c = 0; c < 10; c++) {
        const cell = board[r][c]
        if (!cell) continue
        drawCell(ctx, c, r, cell.color)
        drawCellFace(ctx, c, r, cell.pieceId, 0.85)
      }
    }

    // Line-clear flash
    if (flashRows?.length) {
      for (const row of flashRows) {
        const grad = ctx.createLinearGradient(0, row * CELL, W, row * CELL)
        grad.addColorStop(0,   'rgba(255,255,220,0.95)')
        grad.addColorStop(0.5, 'rgba(255,255,255,1)')
        grad.addColorStop(1,   'rgba(255,255,220,0.95)')
        ctx.fillStyle = grad
        ctx.fillRect(1, row * CELL + 1, W - 2, CELL - 2)
        ctx.strokeStyle = '#facc15'
        ctx.lineWidth = 2.5
        ctx.strokeRect(1, row * CELL + 1, W - 2, CELL - 2)
      }
    }

    // Active piece + ghost
    if (active && (status === 'playing' || status === 'paused')) {
      const pieceColor = PIECES[active.type].color
      const ghostY = getGhostY(board, active)

      if (ghostY !== active.y) {
        for (const { row, col } of getPieceCells({ ...active, y: ghostY })) {
          if (row >= 0) drawGhostCell(ctx, col, row, pieceColor)
        }
      }

      const activeCells = getPieceCells(active)
      for (const { row, col } of activeCells) {
        if (row >= 0) drawCell(ctx, col, row, pieceColor)
      }
      for (const { row, col } of activeCells) {
        if (row >= 0) drawCellFace(ctx, col, row, active.type)
      }
    }
  })
}
