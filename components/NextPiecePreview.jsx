'use client'

import { useEffect, useRef } from 'react'
import PIECES from '../lib/pieces.config'

const CELL = 24

export default function NextPiecePreview({ type }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !type) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const piece = PIECES[type]
    const shape = piece.shapes[0]
    const color = piece.color

    // Center the shape in the 4x4 canvas
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (shape[r][c]) {
          ctx.fillStyle = color
          ctx.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2)
          ctx.fillStyle = 'rgba(255,255,255,0.2)'
          ctx.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, 3)
        }
      }
    }
  }, [type])

  return (
    <canvas
      ref={canvasRef}
      width={4 * CELL}
      height={4 * CELL}
      className="rounded"
    />
  )
}
