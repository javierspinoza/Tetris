import {
  createBoard,
  isValidPosition,
  rotatePiece,
  lockPiece,
  clearLines,
  calcScore,
  isGameOver,
  getGhostY,
} from '../lib/gameEngine'
import PIECES from '../lib/pieces.config'

// Helper: create an empty 20x10 board
function emptyBoard() {
  return createBoard()
}

// Helper: fill a row with a given piece id
function fillRow(board, row, pieceId = 'I') {
  const newBoard = board.map((r) => [...r])
  for (let col = 0; col < 10; col++) {
    newBoard[row][col] = { pieceId, color: '#fff' }
  }
  return newBoard
}

// Helper: place a single cell on the board
function placeCell(board, row, col, pieceId = 'I') {
  const newBoard = board.map((r) => [...r])
  newBoard[row][col] = { pieceId, color: '#fff' }
  return newBoard
}

// ─── createBoard ─────────────────────────────────────────────────────────────

describe('createBoard', () => {
  test('returns a 20-row by 10-col board of nulls', () => {
    const board = emptyBoard()
    expect(board).toHaveLength(20)
    for (const row of board) {
      expect(row).toHaveLength(10)
      for (const cell of row) {
        expect(cell).toBeNull()
      }
    }
  })
})

// ─── isValidPosition ─────────────────────────────────────────────────────────

describe('isValidPosition — wall collisions', () => {
  const piece = { type: 'I', rotation: 0, x: 3, y: 0 }
  // I piece rotation 0: row 1 has cells at cols 0-3 (relative), so absolute cols = x+0..x+3

  test('valid position in the middle of the board', () => {
    expect(isValidPosition(emptyBoard(), piece)).toBe(true)
  })

  test('piece at x=0 is valid (touching left wall)', () => {
    expect(isValidPosition(emptyBoard(), { ...piece, x: 0 })).toBe(true)
  })

  test('piece at x=-1 is invalid (left wall violation)', () => {
    expect(isValidPosition(emptyBoard(), { ...piece, x: -1 })).toBe(false)
  })

  test('piece at x=7 is valid (I fits cols 7..10)', () => {
    // I rotation 0 occupies relative cols 0,1,2,3 — x=6 → cols 6,7,8,9 (valid)
    expect(isValidPosition(emptyBoard(), { ...piece, x: 6 })).toBe(true)
  })

  test('piece at x=7 exceeds right wall (I rotation 0 cols 7,8,9,10 — col 10 invalid)', () => {
    expect(isValidPosition(emptyBoard(), { ...piece, x: 7 })).toBe(false)
  })
})

describe('isValidPosition — floor collision', () => {
  test('I piece at y=19 is valid (fits row 20)', () => {
    // I rotation 0 has active row at relative row index 1 → absolute row y+1
    // y=18 → row 19 (0-based, last row) → valid
    const piece = { type: 'I', rotation: 0, x: 3, y: 18 }
    expect(isValidPosition(emptyBoard(), piece)).toBe(true)
  })

  test('piece below the floor is invalid', () => {
    const piece = { type: 'I', rotation: 0, x: 3, y: 19 }
    expect(isValidPosition(emptyBoard(), piece)).toBe(false)
  })
})

describe('isValidPosition — landed piece collision', () => {
  test('piece cannot overlap an existing cell', () => {
    let board = emptyBoard()
    // Place a cell right where I piece row 1 col 3 would land
    board = placeCell(board, 1, 3)
    const piece = { type: 'I', rotation: 0, x: 3, y: 0 }
    expect(isValidPosition(board, piece)).toBe(false)
  })

  test('piece is valid when nearby cells do not overlap', () => {
    let board = emptyBoard()
    board = placeCell(board, 5, 3)
    const piece = { type: 'I', rotation: 0, x: 3, y: 0 }
    expect(isValidPosition(board, piece)).toBe(true)
  })
})

// ─── rotatePiece ─────────────────────────────────────────────────────────────

describe('rotatePiece', () => {
  test('rotation cycles through 4 states (0→1→2→3→0)', () => {
    let piece = { type: 'T', rotation: 0, x: 3, y: 0 }
    piece = rotatePiece(piece, emptyBoard())
    expect(piece.rotation).toBe(1)
    piece = rotatePiece(piece, emptyBoard())
    expect(piece.rotation).toBe(2)
    piece = rotatePiece(piece, emptyBoard())
    expect(piece.rotation).toBe(3)
    piece = rotatePiece(piece, emptyBoard())
    expect(piece.rotation).toBe(0)
  })

  test('rotation near right wall applies wall kick (shifts left)', () => {
    // Place I piece near the right wall in vertical orientation (rotation 1)
    // rotation 1 of I occupies col 2 of the shape, so x=9 would put it at col 11 (OOB)
    const piece = { type: 'I', rotation: 0, x: 8, y: 0 }
    const rotated = rotatePiece(piece, emptyBoard())
    // Should either succeed with a kick or return original if no kick possible
    expect(rotated).not.toBeNull()
    expect(isValidPosition(emptyBoard(), rotated)).toBe(true)
  })

  test('O piece rotation always stays the same (rotation is a no-op)', () => {
    const piece = { type: 'O', rotation: 0, x: 3, y: 0 }
    const rotated = rotatePiece(piece, emptyBoard())
    // O piece's 4 rotations are identical, so any rotation is valid
    expect(isValidPosition(emptyBoard(), rotated)).toBe(true)
  })

  test('all 7 pieces can rotate through 4 states without error on an empty board', () => {
    for (const id of ['I', 'O', 'T', 'S', 'Z', 'L', 'J']) {
      let piece = { type: id, rotation: 0, x: 3, y: 3 }
      for (let i = 0; i < 4; i++) {
        piece = rotatePiece(piece, emptyBoard())
        expect(piece).not.toBeNull()
      }
    }
  })
})

// ─── lockPiece ───────────────────────────────────────────────────────────────

describe('lockPiece', () => {
  test('merges piece cells onto the board', () => {
    const piece = { type: 'O', rotation: 0, x: 0, y: 0 }
    const board = lockPiece(emptyBoard(), piece)
    // O rotation 0 occupies rows 0-1, cols 1-2
    expect(board[0][1]).not.toBeNull()
    expect(board[0][2]).not.toBeNull()
    expect(board[1][1]).not.toBeNull()
    expect(board[1][2]).not.toBeNull()
  })

  test('locked cells carry the correct pieceId', () => {
    const piece = { type: 'I', rotation: 0, x: 0, y: 0 }
    const board = lockPiece(emptyBoard(), piece)
    const lockedCells = board.flat().filter((c) => c !== null)
    expect(lockedCells.length).toBeGreaterThan(0)
    for (const cell of lockedCells) {
      expect(cell.pieceId).toBe('I')
    }
  })

  test('does not mutate original board', () => {
    const original = emptyBoard()
    const piece = { type: 'T', rotation: 0, x: 3, y: 3 }
    lockPiece(original, piece)
    expect(original[3].every((c) => c === null)).toBe(true)
  })
})

// ─── clearLines ──────────────────────────────────────────────────────────────

describe('clearLines', () => {
  test('returns unchanged board when no lines are full', () => {
    const board = emptyBoard()
    const { newBoard, linesCleared } = clearLines(board)
    expect(linesCleared).toBe(0)
    expect(newBoard.flat().every((c) => c === null)).toBe(true)
  })

  test('removes one full row', () => {
    let board = emptyBoard()
    board = fillRow(board, 19)
    const { newBoard, linesCleared } = clearLines(board)
    expect(linesCleared).toBe(1)
    expect(newBoard[19].every((c) => c === null)).toBe(true)
  })

  test('removes multiple full rows at once', () => {
    let board = emptyBoard()
    board = fillRow(board, 18)
    board = fillRow(board, 19)
    const { newBoard, linesCleared } = clearLines(board)
    expect(linesCleared).toBe(2)
    expect(newBoard[18].every((c) => c === null)).toBe(true)
    expect(newBoard[19].every((c) => c === null)).toBe(true)
  })

  test('shifts rows down after clearing', () => {
    let board = emptyBoard()
    // Place a marker in row 17, then fill rows 18 and 19
    board = placeCell(board, 17, 0, 'T')
    board = fillRow(board, 18)
    board = fillRow(board, 19)
    const { newBoard, linesCleared } = clearLines(board)
    expect(linesCleared).toBe(2)
    // Row 17 marker should have shifted to row 19
    expect(newBoard[19][0]).not.toBeNull()
    expect(newBoard[19][0].pieceId).toBe('T')
  })

  test('board stays 20 rows after clearing', () => {
    let board = emptyBoard()
    board = fillRow(board, 19)
    const { newBoard } = clearLines(board)
    expect(newBoard).toHaveLength(20)
  })
})

// ─── calcScore ───────────────────────────────────────────────────────────────

describe('calcScore', () => {
  test('1 line at level 1 = 100 points', () => {
    expect(calcScore(1, 1)).toBe(100)
  })

  test('2 lines at level 1 = 300 points', () => {
    expect(calcScore(2, 1)).toBe(300)
  })

  test('3 lines at level 1 = 500 points', () => {
    expect(calcScore(3, 1)).toBe(500)
  })

  test('4 lines (Tetris) at level 1 = 800 points', () => {
    expect(calcScore(4, 1)).toBe(800)
  })

  test('score scales with level (1 line level 3 = 300 points)', () => {
    expect(calcScore(1, 3)).toBe(300)
  })

  test('0 lines = 0 points', () => {
    expect(calcScore(0, 1)).toBe(0)
  })
})

// ─── isGameOver ──────────────────────────────────────────────────────────────

describe('isGameOver', () => {
  test('returns false on empty board', () => {
    expect(isGameOver(emptyBoard())).toBe(false)
  })

  test('returns true when cells are in the top 2 rows', () => {
    let board = emptyBoard()
    board = placeCell(board, 0, 5)
    expect(isGameOver(board)).toBe(true)
  })

  test('returns false when cells are only below row 2', () => {
    let board = emptyBoard()
    board = placeCell(board, 3, 5)
    expect(isGameOver(board)).toBe(false)
  })
})

// ─── getGhostY ───────────────────────────────────────────────────────────────

describe('getGhostY', () => {
  test('ghost falls to the bottom on an empty board', () => {
    const piece = { type: 'I', rotation: 0, x: 3, y: 0 }
    const ghostY = getGhostY(emptyBoard(), piece)
    // I rotation 0 active row is row index 1 of the shape
    // So piece lands when row index 1 is at row 19 → y + 1 = 19 → y = 18
    expect(ghostY).toBe(18)
  })

  test('ghost stops above a landed piece', () => {
    let board = emptyBoard()
    board = fillRow(board, 19)
    const piece = { type: 'I', rotation: 0, x: 3, y: 0 }
    const ghostY = getGhostY(board, piece)
    // Can't land on row 19 (filled), so ghost stops one row above
    expect(ghostY).toBe(17)
  })

  test('ghost y is always >= current piece y', () => {
    const piece = { type: 'T', rotation: 0, x: 3, y: 5 }
    const ghostY = getGhostY(emptyBoard(), piece)
    expect(ghostY).toBeGreaterThanOrEqual(5)
  })
})
