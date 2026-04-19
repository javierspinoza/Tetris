'use client'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function LeftPanel({ state }) {
  const { score, level, lines, elapsed } = state

  return (
    <div className="side-panel left-panel">
      {/* Score */}
      <div className="stat-card score-card">
        <div className="stat-label">Score</div>
        <div className="stat-value score-value">{score.toLocaleString()}</div>
      </div>

      {/* Level */}
      <div className="stat-card">
        <div className="stat-label">Level</div>
        <div className="stat-value level-value">{level}</div>
        <div className="level-bar">
          <div
            className="level-bar-fill"
            style={{ width: `${((state.lines % 10) / 10) * 100}%` }}
          />
        </div>
        <div className="level-hint">{10 - (state.lines % 10)} lines to next</div>
      </div>

      {/* Lines */}
      <div className="stat-card">
        <div className="stat-label">Lines</div>
        <div className="stat-value">{lines}</div>
      </div>

      {/* Time */}
      <div className="stat-card">
        <div className="stat-label">Time</div>
        <div className="stat-value time-value">{formatTime(elapsed)}</div>
      </div>

      {/* Controls */}
      <div className="stat-card controls-card">
        <div className="stat-label">Controls</div>
        <div className="controls-list">
          <div className="control-row">
            <kbd className="kbd">←→</kbd>
            <span>Move</span>
          </div>
          <div className="control-row">
            <kbd className="kbd">↑</kbd>
            <span>Rotate</span>
          </div>
          <div className="control-row">
            <kbd className="kbd">↓</kbd>
            <span>Soft drop</span>
          </div>
          <div className="control-row">
            <kbd className="kbd">SPC</kbd>
            <span>Hard drop</span>
          </div>
          <div className="control-row">
            <kbd className="kbd">P</kbd>
            <span>Pause</span>
          </div>
        </div>
      </div>
    </div>
  )
}
