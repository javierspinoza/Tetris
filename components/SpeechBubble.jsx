'use client'

import { useEffect } from 'react'

export default function SpeechBubble({ clear, onDismiss }) {
  useEffect(() => {
    if (!clear) return
    const t = setTimeout(onDismiss, 3000)
    return () => clearTimeout(t)
  }, [clear, onDismiss])

  if (!clear) return null

  return (
    <div
      className="absolute bottom-4 left-1/2 -translate-x-1/2 max-w-[260px] w-full z-20 pointer-events-none"
      style={{ animation: 'fadeInUp 0.2s ease' }}
    >
      <div
        className="rounded-xl px-4 py-3 shadow-lg text-sm font-medium text-white"
        style={{ backgroundColor: clear.color, border: `2px solid rgba(255,255,255,0.3)` }}
      >
        <span className="block text-xs font-bold uppercase opacity-70 mb-1">
          {clear.personality}
        </span>
        <span className="block leading-snug">&ldquo;{clear.phrase}&rdquo;</span>
      </div>
      {/* Triangle pointer */}
      <div
        className="w-0 h-0 mx-auto"
        style={{
          borderLeft: '8px solid transparent',
          borderRight: '8px solid transparent',
          borderTop: `8px solid ${clear.color}`,
        }}
      />
    </div>
  )
}
