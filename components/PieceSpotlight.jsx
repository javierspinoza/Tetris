'use client'

import { useEffect, useRef } from 'react'
import PIECES from '../lib/pieces.config'
import { drawCell, drawCellFace } from '../lib/canvasDraw'

const CELL = 28   // slightly smaller than board for the preview

export default function PieceSpotlight({ clear }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (!clear) return

    const piece = PIECES[clear.pieceId]
    const shape = piece.shapes[0]

    let minR = 4, maxR = -1, minC = 4, maxC = -1
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++)
        if (shape[r][c]) {
          minR = Math.min(minR, r); maxR = Math.max(maxR, r)
          minC = Math.min(minC, c); maxC = Math.max(maxC, c)
        }

    const cols = maxC - minC + 1
    const rows = maxR - minR + 1
    const offsetX = Math.floor((4 - cols) / 2) - minC
    const offsetY = Math.floor((4 - rows) / 2) - minR

    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++)
        if (shape[r][c]) {
          const dc = c + offsetX
          const dr = r + offsetY
          drawCell(ctx, dc, dr, piece.color, 1, CELL, 3)
          drawCellFace(ctx, dc, dr, clear.pieceId, 0.9, CELL)
        }
  }, [clear])

  if (!clear) return null

  const piece = PIECES[clear.pieceId]

  return (
    <div
      className="spotlight-card"
      style={{
        backgroundColor: '#0a0f1e',
        borderColor: piece.color,
        boxShadow: `0 0 12px ${piece.color}33`,
      }}
    >
      <div style={{ fontSize: 9, color: piece.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
        ★ {piece.personality}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <canvas
          ref={canvasRef}
          width={4 * CELL}
          height={4 * CELL}
          style={{ flexShrink: 0 }}
        />
        <p style={{ fontSize: 10, color: '#cbd5e1', lineHeight: 1.4, margin: 0, fontStyle: 'italic' }}>
          &ldquo;{clear.phrase}&rdquo;
        </p>
      </div>
    </div>
  )
}
