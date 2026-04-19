import PIECES, { PIECE_IDS } from '../lib/pieces.config'

const REQUIRED_FIELDS = ['id', 'color', 'personality', 'geminiVoice', 'phrases', 'shapes', 'face']

describe('pieces.config', () => {
  test('exports exactly 7 pieces', () => {
    expect(PIECE_IDS).toHaveLength(7)
    expect(PIECE_IDS.sort()).toEqual(['I', 'J', 'L', 'O', 'S', 'T', 'Z'])
  })

  PIECE_IDS.forEach((id) => {
    describe(`piece ${id}`, () => {
      test('has all required fields', () => {
        const piece = PIECES[id]
        for (const field of REQUIRED_FIELDS) {
          expect(piece).toHaveProperty(field)
        }
      })

      test('id matches key', () => {
        expect(PIECES[id].id).toBe(id)
      })

      test('has at least 5 distinct phrases', () => {
        const { phrases } = PIECES[id]
        expect(phrases.length).toBeGreaterThanOrEqual(5)
        const unique = new Set(phrases)
        expect(unique.size).toBe(phrases.length)
      })

      test('has exactly 4 rotation states', () => {
        expect(PIECES[id].shapes).toHaveLength(4)
      })

      test('each rotation is a 4x4 matrix of 0s and 1s', () => {
        for (const rotation of PIECES[id].shapes) {
          expect(rotation).toHaveLength(4)
          for (const row of rotation) {
            expect(row).toHaveLength(4)
            for (const cell of row) {
              expect([0, 1]).toContain(cell)
            }
          }
        }
      })

      test('color is a valid CSS hex color', () => {
        expect(PIECES[id].color).toMatch(/^#[0-9a-fA-F]{6}$/)
      })

      test('face has eyes and mouth arrays', () => {
        const { face } = PIECES[id]
        expect(Array.isArray(face.eyes)).toBe(true)
        expect(Array.isArray(face.mouth)).toBe(true)
        expect(face.eyes.length).toBeGreaterThanOrEqual(2)
        expect(face.mouth.length).toBeGreaterThanOrEqual(2)
      })
    })
  })
})
