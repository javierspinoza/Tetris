# PRD: Tetris con Personalidades

## Problem Statement

Quiero un juego de Tetris completamente funcional que vaya más allá del juego clásico: cada pieza debe tener su propia personalidad visual y de audio, hablando con frases humorísticas cuando contribuye a eliminar una línea. El juego debe ejecutarse en el navegador con Next.js, renderizado en Canvas, y sin librerías de juego externas.

## Solution

Construir un juego de Tetris en Next.js (App Router, JavaScript) donde el tablero se renderiza en HTML5 Canvas, cada pieza tiene color único, cara pixel art y personalidad narrativa, y cuando elimina una línea reproduce una frase de voz generada por la API de Gemini TTS. El juego incluye panel de estadísticas, sistema de niveles y efectos visuales/sonoros.

---

## User Stories

1. Como jugador, quiero ver un tablero de Tetris de 10×20 para tener la experiencia clásica del juego.
2. Como jugador, quiero mover las piezas con las flechas del teclado para controlar su posición horizontal.
3. Como jugador, quiero rotar las piezas con la flecha arriba para ajustar su orientación.
4. Como jugador, quiero hacer hard drop con la barra espaciadora para colocar piezas rápidamente.
5. Como jugador, quiero pausar y reanudar el juego con una tecla o botón para interrumpir la partida.
6. Como jugador, quiero ver la siguiente pieza en un panel de preview para planificar mi estrategia.
7. Como jugador, quiero que las líneas completas desaparezcan con un efecto visual para recibir retroalimentación clara.
8. Como jugador, quiero escuchar un sonido al eliminar una línea para reforzar la sensación de logro.
9. Como jugador, quiero ver la puntuación actual en pantalla para saber cómo voy.
10. Como jugador, quiero ver el nivel actual para saber a qué velocidad estoy jugando.
11. Como jugador, quiero ver el total de líneas eliminadas para medir mi progreso.
12. Como jugador, quiero ver el tiempo transcurrido en formato MM:SS para saber cuánto llevo jugando.
13. Como jugador, quiero que la velocidad de caída aumente cada 10 líneas para que el juego sea progresivamente más desafiante.
14. Como jugador, quiero que el juego detecte game over cuando las piezas llegan arriba para saber cuándo terminó la partida.
15. Como jugador, quiero ver una pantalla de game over con mi puntuación final para conocer mi resultado.
16. Como jugador, quiero reiniciar el juego después del game over para jugar de nuevo.
17. Como jugador, quiero que cada pieza tenga un color distintivo para distinguirlas visualmente.
18. Como jugador, quiero que cada pieza tenga una cara pixel art (ojos y boca) para sentir que tienen personalidad.
19. Como jugador, quiero que cuando una pieza complete una línea aparezca una frase de humor en pantalla para entretenimiento.
20. Como jugador, quiero que la frase sea narrada por voz (TTS) para una experiencia más inmersiva.
21. Como jugador, quiero que cada pieza tenga una voz distinta en el TTS para que las personalidades sean diferenciables.
22. Como jugador, quiero ver qué pieza está hablando de forma destacada en pantalla para identificar la protagonista.
23. Como jugador, quiero que haya al menos 5 frases distintas por pieza para que no sea repetitivo.
24. Como jugador, quiero un botón de silencio para desactivar el TTS si no quiero audio.
25. Como jugador, quiero ver cuántas veces cada tipo de pieza ha contribuido a eliminar una línea para conocer estadísticas de mis piezas favoritas.

---

## Implementation Decisions

### Módulos a construir

#### 1. `pieces.config.js` — Datos de personalidades (archivo de datos separado)
- Exporta un objeto con los 7 tetrominos (I, O, T, S, Z, L, J)
- Cada pieza define: `id`, `color`, `shape` (matrices de rotación), `face` (posición de ojos/boca en pixels), `personality` (nombre del personaje), `geminiVoice` (nombre de voz Gemini), `phrases` (array de ≥5 strings)
- Personalidades propuestas:
  - **I** — "El Estoico": azul cian, seria y minimalista. Voz grave. ("La línea recta es la forma más pura de existir.")
  - **O** — "La Perfecta": amarilla, vanidosa y feliz consigo misma. Voz aguda y alegre. ("Soy un cuadrado perfecto. ¿Y tú?")
  - **T** — "El Jefe": morada, mandona y carismática. Voz autoritaria. ("Yo coordiné todo esto.")
  - **S** — "El Caótico": verde, impulsivo y dramático. Voz rápida. ("¡Eso estuvo muy cerca!")
  - **Z** — "El Sarcástico": roja, irónica y cínica. Voz nasal. ("Claro, fue pura suerte. No.")
  - **L** — "El Aventurero": naranja, optimista e imprudente. Voz energética. ("¡Doblar es mi superpoder!")
  - **J** — "El Melancólico": azul oscuro, reflexivo y poético. Voz pausada. ("Cada línea eliminada es un adiós.")

#### 2. `useGameEngine` — Hook principal del juego
- Estado del tablero (array 2D 10×20)
- Pieza activa y siguiente pieza
- Lógica de colisión, rotación (wall kicks básicos), movimiento
- Detección de líneas completas y qué pieza las completó
- Sistema de puntuación (10 pts × línea × nivel, bonificación por múltiples líneas)
- Gestión de niveles (velocidad aumenta cada 10 líneas)
- Game loop con `requestAnimationFrame` o `setInterval`
- Estados: `idle`, `playing`, `paused`, `gameover`

#### 3. `useGameCanvas` — Hook de renderizado Canvas
- Recibe el estado del motor y una ref al `<canvas>`
- Dibuja: tablero, celdas ocupadas, pieza activa, ghost piece (posición de caída)
- Dibuja caras pixel art sobre la pieza activa
- Animación de flash/disappear en líneas completadas (1-2 frames de flash blanco antes de eliminar)
- Limpia y redibuja en cada frame

#### 4. `useTTS` — Hook de Text-to-Speech via Gemini
- Recibe `{ phrase, voice }` y dispara petición a la ruta API interna
- Gestiona el estado `isMuted`
- Reproduce el audio usando `AudioContext` o `<audio>` tag
- Evita solapamiento de frases (cancela la anterior si hay una nueva)

#### 5. `app/api/tts/route.js` — API Route para Gemini TTS
- Recibe `{ text, voice }` en el body
- Llama a Gemini API con el modelo de TTS correspondiente
- Devuelve el audio como base64 o stream
- Lee `GEMINI_API_KEY` del entorno (`.env.local`)

#### 6. `GameBoard` — Componente principal
- Renderiza el `<canvas>` del tablero
- Conecta `useGameEngine` + `useGameCanvas`
- Escucha eventos de teclado (keydown) y los mapea a acciones del motor
- Muestra el overlay de frase hablante cuando una pieza habla

#### 7. `StatsPanel` — Componente de estadísticas
- Muestra: puntuación, nivel, líneas, tiempo MM:SS
- Preview de siguiente pieza (mini canvas o CSS)
- Tabla de contribuciones por pieza (icono coloreado + contador)
- Botón de silencio y botón de pausa

#### 8. `SpeechBubble` — Componente de frase hablada
- Aparece superpuesto al canvas cuando una pieza habla
- Muestra avatar/color de la pieza + frase
- Auto-desaparece tras ~3 segundos

### Decisiones técnicas clave

- **API key**: en `.env.local` como `GEMINI_API_KEY`. El usuario la coloca manualmente antes de ejecutar.
- **Voces Gemini**: asignar una voz del catálogo de Gemini por pieza (ej. Puck, Kore, Charon, Fenrir, Aoede, Leda, Orus).
- **Canvas size**: cada celda = 30px → canvas de 300×600px. Escalable via CSS.
- **Ghost piece**: pieza translúcida mostrando dónde caerá, dibujada antes de la pieza activa.
- **Sonido de línea**: un único archivo de audio (Web Audio API o `<audio>` tag) reproducido al eliminar líneas. Puede ser un beep generado con `AudioContext` para no requerir assets externos.
- **Frases en archivo separado**: toda la data de personalidades en `pieces.config.js`, no dispersa en componentes.
- **Selección de frase**: aleatoria entre las ≥5 disponibles por pieza, sin repetir la misma dos veces seguidas.
- **Efecto visual línea**: flash blanco de 2 frames (≈100ms) antes de colapsar las filas.

---

## Testing Decisions

Un buen test verifica comportamiento observable desde afuera del módulo, no detalles internos de implementación. Se prefieren tests de integración sobre tests unitarios de internals.

### Módulos a testear

- **`useGameEngine`** (lógica pura): es el más crítico y más testeable en aislamiento.
  - Colisión: pieza no atraviesa paredes ni el suelo
  - Rotación: rotación correcta de cada tetromino en sus 4 estados
  - Detección de línea completa: identifica correctamente qué filas están llenas
  - Puntuación: calcula correctamente los puntos según líneas × nivel
  - Game over: detecta correctamente cuando el tablero está lleno

- **`pieces.config.js`**: validar que cada pieza tiene exactamente los campos requeridos y ≥5 frases.

### Prior art
No hay tests previos en el repositorio. Se recomienda Jest + React Testing Library cuando se configure el framework de tests.

---

## Out of Scope

- Multijugador o modo versus
- Tabla de puntuaciones persistente (leaderboard)
- Soporte táctil/móvil
- Animaciones de introducción o pantalla de inicio elaborada
- Música de fondo
- Sonidos de rotación, colocación o movimiento (solo sonido de línea eliminada)
- Wall kicks avanzados (SRS completo)
- Guardado de partida

---

## Further Notes

- La API key de Gemini debe colocarse en `.env.local` como `GEMINI_API_KEY=tu_clave_aqui` antes de correr `npm run dev`.
- Si el TTS falla (red, cuota, etc.), el juego debe continuar sin audio — la frase sigue mostrándose visualmente.
- El canvas debe ser responsivo dentro de su contenedor pero con proporciones fijas (10:20).
- Prioridad de implementación sugerida: motor del juego → renderizado Canvas → UI/stats → personalidades visuales → TTS.
