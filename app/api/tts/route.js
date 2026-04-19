import { NextResponse } from 'next/server'

export async function POST(request) {
  const { text, voice } = await request.json()

  if (!text || !voice) {
    return NextResponse.json({ error: 'Missing text or voice' }, { status: 400 })
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 })
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro-preview-tts:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: voice },
              },
            },
          },
        }),
      }
    )

    if (!response.ok) {
      const err = await response.text()
      console.error('Gemini TTS error:', err)
      return NextResponse.json({ error: 'TTS upstream error' }, { status: 502 })
    }

    const data = await response.json()
    const part = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData
    if (!part?.data) {
      return NextResponse.json({ error: 'No audio in response' }, { status: 502 })
    }

    return NextResponse.json({ audioBase64: part.data, mimeType: part.mimeType })
  } catch (err) {
    console.error('TTS route error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
