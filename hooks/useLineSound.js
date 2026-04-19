'use client'

import { useCallback, useRef } from 'react'

export default function useLineSound(isMuted) {
  const ctxRef = useRef(null)
  const isMutedRef = useRef(isMuted)
  isMutedRef.current = isMuted // always current, no stale closure

  function getCtx() {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      ctxRef.current = new AudioCtx()
    }
    return ctxRef.current
  }

  const playLineClear = useCallback((lines) => {
    if (isMutedRef.current) return
    try {
      const ctx = getCtx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.frequency.value = 300 + lines * 150
      osc.type = 'square'
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)

      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + 0.3)
    } catch {
      // AudioContext unavailable — silent fail
    }
  }, []) // stable — reads isMuted via ref

  return { playLineClear }
}
