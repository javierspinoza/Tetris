'use client'

import PIECES, { PIECE_IDS } from '../lib/pieces.config'
import NextPiecePreview from './NextPiecePreview'
import PieceSpotlight from './PieceSpotlight'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

const card = {
  backgroundColor: '#1e293b',
  borderRadius: 8,
  padding: '10px 12px',
  marginBottom: 8,
}

const label = {
  fontSize: 10,
  color: '#94a3b8',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  marginBottom: 2,
}

const bigNum = {
  fontSize: 22,
  fontWeight: 700,
  fontVariantNumeric: 'tabular-nums',
  color: '#f1f5f9',
}

const btn = (bg) => ({
  display: 'block',
  width: '100%',
  padding: '8px 0',
  marginBottom: 6,
  backgroundColor: bg,
  color: '#fff',
  fontWeight: 700,
  fontSize: 13,
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
})

export default function StatsPanel({ state, isMuted, onToggleMute, onTogglePause, onRestart }) {
  const { score, level, lines, elapsed, next, pieceStats, status, lastClear } = state

  return (
    <div style={{ width: 180, color: '#e2e8f0', userSelect: 'none', flexShrink: 0 }}>
      {/* Score */}
      <div style={card}>
        <div style={label}>Score</div>
        <div style={bigNum}>{score.toLocaleString()}</div>
      </div>

      {/* Level + Lines */}
      <div style={{ ...card, display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <div style={label}>Level</div>
          <div style={bigNum}>{level}</div>
        </div>
        <div>
          <div style={label}>Lines</div>
          <div style={bigNum}>{lines}</div>
        </div>
      </div>

      {/* Time */}
      <div style={card}>
        <div style={label}>Time</div>
        <div style={{ ...bigNum, fontSize: 18 }}>{formatTime(elapsed)}</div>
      </div>

      {/* Piece spotlight — aparece cuando se elimina una línea */}
      <PieceSpotlight clear={lastClear} />

      {/* Next piece */}
      <div style={card}>
        <div style={label}>Next</div>
        <div style={{ marginTop: 6 }}>
          <NextPiecePreview type={next} />
        </div>
      </div>

      {/* Piece contributions */}
      <div style={card}>
        <div style={{ ...label, marginBottom: 6 }}>Contributions</div>
        {PIECE_IDS.map((id) => (
          <div
            key={id}
            style={{ display: 'flex', alignItems: 'center', fontSize: 12, marginBottom: 4 }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: 2,
                backgroundColor: PIECES[id].color,
                display: 'inline-block',
                marginRight: 6,
                flexShrink: 0,
              }}
            />
            <span style={{ flex: 1, color: '#cbd5e1' }}>
              {PIECES[id].personality.split(' ').pop()}
            </span>
            <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {pieceStats[id]}
            </span>
          </div>
        ))}
      </div>

      {/* Buttons */}
      <div style={{ marginBottom: 8 }}>
        {status === 'idle' && (
          <button style={btn('#16a34a')} onClick={onRestart}>Start</button>
        )}
        {(status === 'playing' || status === 'paused') && (
          <button style={btn('#475569')} onClick={onTogglePause}>
            {status === 'paused' ? 'Resume' : 'Pause'}
          </button>
        )}
        {status === 'gameover' && (
          <button style={btn('#16a34a')} onClick={onRestart}>Restart</button>
        )}
        <button style={btn('#334155')} onClick={onToggleMute}>
          {isMuted ? '🔇 Muted' : '🔊 Sound'}
        </button>
      </div>

      {/* Controls hint */}
      <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.8 }}>
        <div>← → Move</div>
        <div>↑ Rotate</div>
        <div>↓ Soft drop</div>
        <div>Space Hard drop</div>
        <div>P Pause</div>
      </div>
    </div>
  )
}
