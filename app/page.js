'use client'

import GameBoard from '../components/GameBoard'

export default function Home() {
  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px 24px',
      backgroundColor: '#0a0f1e',
    }}>
      <GameBoard />
    </main>
  )
}
