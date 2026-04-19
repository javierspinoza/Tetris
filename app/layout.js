import './globals.css'

export const metadata = {
  title: 'Tetris con Personalidades',
  description: 'Tetris game with personality-driven pieces',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
