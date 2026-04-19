# Ejercicio: Tetris con Personalidades

## Objetivo
Construir un juego de **Tetris funcional en Next.js** (JavaScript) donde cada pieza tenga personalidad propia: color, cara pixel art, y frases humorísticas habladas al eliminar líneas.

---

## Requerimientos

### El Juego
- Tablero de **10x20** con las **7 piezas clásicas** (I, O, T, S, Z, L, J)
- Controles: flechas para mover/rotar, espacio para hard drop, botón/tecla de pausa
- Eliminación de líneas completas con algún **efecto visual y sonoro** al destruirse
- Niveles progresivos (la velocidad aumenta cada 10 líneas)
- Detección de game over

### Personalidades
- Cada pieza tiene **color único, cara con ojos y boca** (pixel art) y una **personalidad** coherente con su forma geométrica
- Al eliminar una línea, la pieza que la completó debe **decir una frase** con humor (mínimo 5 frases distintas por pieza)
- La frase se muestra visualmente en pantalla y se reproduce con **voz** (TTS)
- La pieza protagonista debe tener visibilidad destacada al momento de hablar

### Panel de Estadísticas
- Puntuación, nivel, líneas eliminadas, tiempo transcurrido (MM:SS)
- Contador de **cuántas veces cada tipo de pieza** ha contribuido a eliminar una línea (solo cuenta la pieza que se acaba de colocar)
- Preview de la siguiente pieza

### TTS (Text-to-Speech)
- Usar un servicio de TTS para reproducir las frases con audio (Gemini API)
- Cada personalidad debería sonar diferente
- Incluir opción para silenciar la voz

---

## Restricciones Técnicas
- **Next.js** con App Router, JavaScript (no TypeScript)
- **HTML5 Canvas** para renderizar el tablero
- **Tailwind CSS** para la UI
- Sin librerías de juegos (no Phaser, no PixiJS)
- Debe ejecutarse con `npm install && npm run dev`

