import PIECES from './pieces.config'

export const BOARD_COLS = 10
export const BOARD_ROWS = 20

// ─── Board ───────────────────────────────────────────────────────────────────

export function createBoard() {
  return Array.from({ length: BOARD_ROWS }, () => Array(BOARD_COLS).fill(null))
}

// ─── Piece helpers ───────────────────────────────────────────────────────────

/** Returns the shape matrix for the given piece type and rotation */
export function getShape(type, rotation) {
  return PIECES[type].shapes[rotation]
}

/**
 * Returns an array of { row, col } absolute positions occupied by the piece.
 */
export function getPieceCells(piece) {
  const shape = getShape(piece.type, piece.rotation)
  const cells = []
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 1) {
        cells.push({ row: piece.y + r, col: piece.x + c })
      }
    }
  }
  return cells
}

// ─── Collision ───────────────────────────────────────────────────────────────

/**
 * Returns true if the piece position is valid (no wall, floor, or overlap).
 */
export function isValidPosition(board, piece) {
  const cells = getPieceCells(piece)
  for (const { row, col } of cells) {
    if (col < 0 || col >= BOARD_COLS) return false
    if (row >= BOARD_ROWS) return false
    if (row < 0) continue // allow pieces above the board (spawning)
    if (board[row][col] !== null) return false
  }
  return true
}

// ─── Rotation ────────────────────────────────────────────────────────────────

/** Basic wall kick offsets to try when rotation fails */
const KICK_OFFSETS = [0, -1, 1, -2, 2]

/**
 * Returns a new piece with rotation advanced by 1, applying wall kicks.
 * If no valid position found, returns the original piece (rotation blocked).
 */
export function rotatePiece(piece, board) {
  const nextRotation = (piece.rotation + 1) % 4
  for (const offset of KICK_OFFSETS) {
    const candidate = { ...piece, rotation: nextRotation, x: piece.x + offset }
    if (isValidPosition(board, candidate)) {
      return candidate
    }
  }
  return piece // rotation blocked
}

// ─── Lock piece ──────────────────────────────────────────────────────────────

/**
 * Returns a new board with the piece's cells merged in.
 */
export function lockPiece(board, piece) {
  const newBoard = board.map((row) => [...row])
  const cells = getPieceCells(piece)
  const color = PIECES[piece.type].color
  for (const { row, col } of cells) {
    if (row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS) {
      newBoard[row][col] = { pieceId: piece.type, color }
    }
  }
  return newBoard
}

// ─── Line clearing ───────────────────────────────────────────────────────────

/**
 * Removes full rows, shifts remaining rows down, prepends empty rows.
 * Returns { newBoard, linesCleared }.
 */
export function clearLines(board) {
  const remaining = board.filter((row) => row.some((cell) => cell === null))
  const linesCleared = BOARD_ROWS - remaining.length
  const emptyRows = Array.from({ length: linesCleared }, () =>
    Array(BOARD_COLS).fill(null)
  )
  return {
    newBoard: [...emptyRows, ...remaining],
    linesCleared,
  }
}

// ─── Scoring ─────────────────────────────────────────────────────────────────

const LINE_POINTS = [0, 100, 300, 500, 800]

/**
 * Classic Tetris scoring: base points per line count × level.
 */
export function calcScore(lines, level) {
  const base = LINE_POINTS[Math.min(lines, 4)] ?? 0
  return base * level
}

// ─── Level ───────────────────────────────────────────────────────────────────

/**
 * Level = floor(totalLines / 10) + 1, capped for drop speed calc.
 */
export function calcLevel(totalLines) {
  return Math.floor(totalLines / 10) + 1
}

/**
 * Drop interval in ms for a given level (capped at level 20 = 50ms).
 */
export function dropInterval(level) {
  return Math.max(50, 1000 - (level - 1) * 50)
}

// ─── Game over ───────────────────────────────────────────────────────────────

/**
 * Game over if any cell in the top 2 rows is occupied.
 */
export function isGameOver(board) {
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < BOARD_COLS; col++) {
      if (board[row][col] !== null) return true
    }
  }
  return false
}

// ─── Ghost piece ─────────────────────────────────────────────────────────────

/**
 * Returns the y position where the piece would land (ghost).
 */
export function getGhostY(board, piece) {
  let ghostY = piece.y
  while (isValidPosition(board, { ...piece, y: ghostY + 1 })) {
    ghostY++
  }
  return ghostY
}

// ─── Piece spawn ─────────────────────────────────────────────────────────────

/**
 * Returns a new piece object spawned at the top center.
 */
export function spawnPiece(type) {
  return {
    type,
    rotation: 0,
    x: Math.floor((BOARD_COLS - 4) / 2), // center in 4-wide bounding box
    y: 0,
  }
}

/**
 * Picks a random piece type from the 7 pieces.
 */
export function randomPieceType() {
  const types = ['I', 'O', 'T', 'S', 'Z', 'L', 'J']
  return types[Math.floor(Math.random() * types.length)]
}
