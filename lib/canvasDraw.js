// Shared canvas drawing utilities used by the game board and piece spotlight.

export const CELL = 30

// ─── Color helpers ────────────────────────────────────────────────────────────

export function hexToRgb(hex) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  }
}

export function lighten(hex, amt) {
  const { r, g, b } = hexToRgb(hex)
  return `rgb(${Math.min(255, r + amt)},${Math.min(255, g + amt)},${Math.min(255, b + amt)})`
}

export function darken(hex, amt) {
  const { r, g, b } = hexToRgb(hex)
  return `rgb(${Math.max(0, r - amt)},${Math.max(0, g - amt)},${Math.max(0, b - amt)})`
}

export function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r},${g},${b},${a})`
}

// ─── Rounded rect ─────────────────────────────────────────────────────────────

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

// ─── Elegant cell ─────────────────────────────────────────────────────────────

export function drawCell(ctx, col, row, color, alpha = 1, cell = CELL, cornerR = 4) {
  const x = col * cell + 1
  const y = row * cell + 1
  const w = cell - 2
  const h = cell - 2

  ctx.save()
  ctx.globalAlpha = alpha

  const grad = ctx.createLinearGradient(x, y, x, y + h)
  grad.addColorStop(0,    lighten(color, 55))
  grad.addColorStop(0.35, lighten(color, 20))
  grad.addColorStop(1,    darken(color, 40))
  roundRect(ctx, x, y, w, h, cornerR)
  ctx.fillStyle = grad
  ctx.fill()

  ctx.save()
  roundRect(ctx, x, y, w, h, cornerR)
  ctx.clip()
  ctx.fillStyle = 'rgba(255,255,255,0.30)'
  ctx.fillRect(x, y, w, 4)
  ctx.fillRect(x, y, 4, h)
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.fillRect(x, y + h - 3, w, 3)
  ctx.fillRect(x + w - 3, y, 3, h)
  ctx.restore()

  const glow = ctx.createRadialGradient(x + w / 2, y + h * 0.35, 1, x + w / 2, y + h * 0.35, w * 0.65)
  glow.addColorStop(0, 'rgba(255,255,255,0.22)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  roundRect(ctx, x, y, w, h, cornerR)
  ctx.fillStyle = glow
  ctx.fill()

  roundRect(ctx, x, y, w, h, cornerR)
  ctx.strokeStyle = darken(color, 60)
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.restore()
}

// ─── Per-cell mini face ───────────────────────────────────────────────────────

export function drawCellFace(ctx, col, row, type, alpha = 1, cell = CELL) {
  const cx = col * cell + cell / 2
  const cy = row * cell + cell / 2

  ctx.save()
  ctx.globalAlpha = alpha

  const ink = 'rgba(0,0,0,0.72)'
  ctx.fillStyle = ink
  ctx.strokeStyle = ink
  ctx.lineWidth = Math.max(1.2, cell * 0.06)

  const eR = cell * 0.10
  const eX = cell * 0.18
  const eY = cell * 0.11

  switch (type) {
    case 'I': {
      ctx.lineWidth = cell * 0.068
      for (const dx of [-eX, eX]) {
        ctx.beginPath()
        ctx.moveTo(cx + dx - eR, cy - eY)
        ctx.lineTo(cx + dx + eR, cy - eY)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(cx - eX - eR, cy + eY + 1)
      ctx.lineTo(cx + eX + eR, cy + eY + 1)
      ctx.stroke()
      break
    }

    case 'O': {
      for (const dx of [-eX, eX]) {
        ctx.beginPath(); ctx.arc(cx + dx, cy - eY, eR, 0, Math.PI * 2); ctx.fill()
      }
      ctx.beginPath()
      ctx.arc(cx, cy + eY * 0.5, eX * 1.1, 0.05 * Math.PI, 0.95 * Math.PI)
      ctx.stroke()
      break
    }

    case 'T': {
      for (const dx of [-eX, eX]) {
        ctx.lineWidth = cell * 0.075
        ctx.beginPath()
        ctx.moveTo(cx + dx - eR * 1.1, cy - eY - eR * 1.3)
        ctx.lineTo(cx + dx + eR * 1.1, cy - eY - eR * 1.3)
        ctx.stroke()
        ctx.lineWidth = 1
        ctx.beginPath(); ctx.arc(cx + dx, cy - eY, eR * 0.85, 0, Math.PI * 2); ctx.fill()
      }
      ctx.lineWidth = cell * 0.06
      ctx.beginPath()
      ctx.arc(cx, cy + eY * 3.5, eX * 1.2, 1.2 * Math.PI, 1.8 * Math.PI)
      ctx.stroke()
      break
    }

    case 'S': {
      ctx.beginPath(); ctx.arc(cx - eX, cy - eY, eR * 1.4, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.arc(cx + eX, cy - eY - eR * 0.4, eR * 0.65, 0, Math.PI * 2); ctx.fill()
      ctx.lineWidth = cell * 0.06
      ctx.beginPath()
      ctx.moveTo(cx - eX, cy + eY * 0.8)
      ctx.quadraticCurveTo(cx, cy + eY * 2.2, cx + eX + eR, cy + eY * 0.4)
      ctx.stroke()
      break
    }

    case 'Z': {
      ctx.beginPath(); ctx.arc(cx - eX, cy - eY, eR, 0, Math.PI * 2); ctx.fill()
      ctx.lineWidth = cell * 0.07
      ctx.beginPath()
      ctx.moveTo(cx + eX - eR, cy - eY + eR * 0.3)
      ctx.quadraticCurveTo(cx + eX, cy - eY - eR * 0.5, cx + eX + eR, cy - eY + eR * 0.3)
      ctx.stroke()
      ctx.lineWidth = cell * 0.06
      ctx.beginPath()
      ctx.moveTo(cx - eX, cy + eY)
      ctx.quadraticCurveTo(cx, cy + eY * 0.5, cx + eX + eR, cy + eY * 1.5)
      ctx.stroke()
      break
    }

    case 'L': {
      for (const dx of [-eX, eX]) {
        ctx.beginPath()
        ctx.ellipse(cx + dx, cy - eY, eR * 1.3, eR * 0.8, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.lineWidth = cell * 0.06
      ctx.beginPath()
      ctx.arc(cx, cy + eY * 0.4, eX * 1.1, 0.05 * Math.PI, 0.95 * Math.PI)
      ctx.stroke()
      ctx.beginPath(); ctx.arc(cx - eX * 1.55, cy + eY * 0.9, eR * 0.45, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.arc(cx + eX * 1.55, cy + eY * 0.9, eR * 0.45, 0, Math.PI * 2); ctx.fill()
      break
    }

    case 'J': {
      for (const dx of [-eX, eX]) {
        ctx.beginPath()
        ctx.arc(cx + dx, cy - eY - eR * 0.3, eR * 1.05, 0, Math.PI)
        ctx.fill()
      }
      ctx.lineWidth = cell * 0.06
      ctx.beginPath()
      ctx.arc(cx, cy + eY * 2.5, eX * 0.9, 1.15 * Math.PI, 1.85 * Math.PI, true)
      ctx.stroke()
      break
    }
  }

  ctx.restore()
}
