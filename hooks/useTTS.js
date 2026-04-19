'use client'

import { useCallback, useRef, useState } from 'react'

// Decode PCM L16 base64 and play via Web Audio API
function playPcm(base64, sampleRate = 24000) {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)

  // L16 = 16-bit signed PCM little-endian
  const samples = bytes.length / 2
  const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext
  const audioCtx = new AudioCtx()
  const buffer = audioCtx.createBuffer(1, samples, sampleRate)
  const channelData = buffer.getChannelData(0)
  const view = new DataView(bytes.buffer)
  for (let i = 0; i < samples; i++) {
    channelData[i] = view.getInt16(i * 2, true) / 32768
  }

  const source = audioCtx.createBufferSource()
  source.buffer = buffer
  source.connect(audioCtx.destination)
  source.start()
  return { source, audioCtx }
}

export default function useTTS() {
  const [isMuted, setIsMuted] = useState(false)
  const isMutedRef = useRef(false)
  const currentRef = useRef(null) // { source, audioCtx }

  const speak = useCallback(async (text, voice) => {
    if (isMutedRef.current) return

    // Stop previous
    if (currentRef.current) {
      try { currentRef.current.source.stop() } catch {}
      try { currentRef.current.audioCtx.close() } catch {}
      currentRef.current = null
    }

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
      })
      if (!res.ok) return
      const { audioBase64, mimeType } = await res.json()
      if (!audioBase64 || isMutedRef.current) return

      // Parse sample rate from mimeType e.g. "audio/L16;codec=pcm;rate=24000"
      const rateMatch = mimeType?.match(/rate=(\d+)/)
      const sampleRate = rateMatch ? parseInt(rateMatch[1]) : 24000

      currentRef.current = playPcm(audioBase64, sampleRate)
    } catch (err) {
      console.error('TTS playback error:', err)
    }
  }, [])

  const toggleMute = useCallback(() => {
    setIsMuted((m) => {
      const next = !m
      isMutedRef.current = next
      if (next && currentRef.current) {
        try { currentRef.current.source.stop() } catch {}
        try { currentRef.current.audioCtx.close() } catch {}
        currentRef.current = null
      }
      return next
    })
  }, [])

  return { isMuted, speak, toggleMute }
}
