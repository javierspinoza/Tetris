'use client'

import PIECES, { PIECE_IDS } from '../lib/pieces.config'
import NextPiecePreview from './NextPiecePreview'
import PieceSpotlight from './PieceSpotlight'

export default function RightPanel({ state, isMuted, onToggleMute, onTogglePause, onRestart }) {
  const { next, pieceStats, status, lastClear } = state

  return (
    <div className="side-panel right-panel">
      {/* Next piece */}
      <div className="stat-card">
        <div className="stat-label">Next</div>
        <div className="next-preview-wrap">
          <NextPiecePreview type={next} />
        </div>
      </div>

      {/* Piece spotlight — appears when a line is cleared */}
      <PieceSpotlight clear={lastClear} />

      {/* Piece contributions */}
      <div className="stat-card contributions-card">
        <div className="stat-label">Contributions</div>
        <div className="contributions-list">
          {PIECE_IDS.map((id) => (
            <div key={id} className="contribution-row">
              <span
                className="piece-dot"
                style={{ backgroundColor: PIECES[id].color }}
              />
              <span className="piece-name">
                {PIECES[id].personality.split(' ').pop()}
              </span>
              <span className="piece-count">
                {pieceStats[id]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="button-group">
        {status === 'idle' && (
          <button className="action-btn btn-start" onClick={onRestart}>
            ▶ Start
          </button>
        )}
        {(status === 'playing' || status === 'paused') && (
          <button className="action-btn btn-pause" onClick={onTogglePause}>
            {status === 'paused' ? '▶ Resume' : '⏸ Pause'}
          </button>
        )}
        {status === 'gameover' && (
          <button className="action-btn btn-start" onClick={onRestart}>
            ↺ Restart
          </button>
        )}
        <button className="action-btn btn-mute" onClick={onToggleMute}>
          {isMuted ? '🔇 Muted' : '🔊 Sound'}
        </button>
      </div>
    </div>
  )
}
