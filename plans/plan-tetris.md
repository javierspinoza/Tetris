# Plan: Tetris con Personalidades

> Source PRD: [plans/prd-tetris.md](./prd-tetris.md)

## Architectural decisions

- **Rendering**: HTML5 Canvas para todo el tablero y las piezas. UI externa (stats, controles) con Tailwind CSS.
- **Game loop**: `requestAnimationFrame` gestionado dentro de `useGameEngine`.
- **Data model**: tablero como array 2D `[20][10]`, cada celda es `null` o `{ pieceId, color }`.
- **Pieza activa**: objeto `{ type, rotation, x, y }` separado del tablero.
- **Configuración de piezas**: toda la data de personalidades centralizada en `pieces.config.js` (shapes, colores, voces, frases).
- **TTS**: API route interna `POST /api/tts` que llama a Gemini. API key en `.env.local` como `GEMINI_API_KEY`.
- **Estado del juego**: hook `useGameEngine` como fuente única de verdad — `idle | playing | paused | gameover`.

---

## Phase 1: Tablero jugable básico

**User stories**: 1, 2, 3, 4, 5, 13, 14, 15, 16

### What to build

Un juego de Tetris completamente funcional en Canvas, sin audio ni personalidades. El jugador puede mover y rotar piezas con las flechas, hacer hard drop con espacio, pausar con una tecla o botón, y ver el game over con opción de reiniciar. Las líneas completas desaparecen. La velocidad aumenta cada 10 líneas. Las 7 piezas clásicas están implementadas con sus rotaciones correctas.

### Acceptance criteria

- [ ] El tablero de 10×20 se renderiza en Canvas
- [ ] Las 7 piezas (I, O, T, S, Z, L, J) aparecen y caen
- [ ] Flecha izquierda/derecha mueve la pieza horizontalmente
- [ ] Flecha arriba rota la pieza (con wall kick básico)
- [ ] Flecha abajo acelera la caída (soft drop)
- [ ] Espacio hace hard drop instantáneo
- [ ] Las líneas completas desaparecen (sin efectos por ahora)
- [ ] Pausa/reanuda con tecla P o botón en pantalla
- [ ] La velocidad de caída aumenta cada 10 líneas
- [ ] Game over se detecta cuando una pieza no puede colocarse al aparecer
- [ ] Se muestra pantalla/overlay de game over
- [ ] El jugador puede reiniciar la partida

---

## Phase 2: Stats panel y sistema de puntuación

**User stories**: 6, 9, 10, 11, 12, 25

### What to build

Panel lateral con todas las estadísticas de la partida. La puntuación sigue el esquema clásico (escalada por nivel y líneas simultáneas). El preview muestra la siguiente pieza. La tabla de contribuciones registra solo la pieza recién colocada que completó la línea.

### Acceptance criteria

- [ ] Puntuación visible y se actualiza al eliminar líneas
- [ ] Nivel visible y aumenta cada 10 líneas
- [ ] Total de líneas eliminadas visible
- [ ] Temporizador MM:SS visible y corriendo durante la partida (pausado cuando el juego está pausado)
- [ ] Preview de la siguiente pieza visible
- [ ] Tabla con los 7 tipos de piezas mostrando cuántas líneas ha contribuido a eliminar cada una
- [ ] La tabla solo incrementa el contador de la pieza recién colocada, no de todas las piezas en la línea

---

## Phase 3: Personalidades visuales

**User stories**: 17, 18, 22

### What to build

Cada pieza tiene su color distintivo y una cara pixel art (ojos + boca) dibujada sobre ella en el Canvas. Se agrega ghost piece (posición de caída translúcida). Al eliminar líneas, las filas muestran un flash blanco breve antes de desaparecer. Toda la data de personalidades vive en `pieces.config.js`.

### Acceptance criteria

- [ ] Cada pieza se renderiza con su color único
- [ ] Cada pieza activa muestra una cara pixel art (ojos + boca) coherente con su forma
- [ ] `pieces.config.js` centraliza colores, shapes, caras y personalidades de las 7 piezas
- [ ] Ghost piece translúcida visible mostrando dónde caerá la pieza activa
- [ ] Flash blanco (~100ms) en las filas a eliminar antes de que desaparezcan
- [ ] Las piezas ya colocadas en el tablero mantienen su color distintivo

---

## Phase 4: Frases y speech bubble

**User stories**: 19, 22, 23

### What to build

Cuando la pieza recién colocada completa una o más líneas, se selecciona aleatoriamente una de sus ≥5 frases (sin repetir la inmediatamente anterior) y se muestra en un componente `SpeechBubble` superpuesto, con el color de la pieza y su nombre de personalidad. El bubble desaparece automáticamente tras ~3 segundos.

### Acceptance criteria

- [ ] Al completar una línea, aparece un speech bubble con la frase de la pieza protagonista
- [ ] La frase es seleccionada aleatoriamente entre las ≥5 disponibles para esa pieza
- [ ] No se repite la misma frase dos veces seguidas para la misma pieza
- [ ] El speech bubble muestra el color y nombre de la personalidad de la pieza
- [ ] El speech bubble desaparece automáticamente tras ~3 segundos
- [ ] Cada una de las 7 piezas tiene ≥5 frases distintas en `pieces.config.js`

---

## Phase 5: TTS con Gemini

**User stories**: 20, 21, 24

### What to build

La frase del speech bubble se narra con la voz Gemini asignada a esa pieza. Una API route interna recibe `{ text, voice }` y devuelve el audio desde Gemini. Un hook `useTTS` gestiona la reproducción y el estado de mute. Si el TTS falla, el juego continúa sin audio (la frase sigue visible en el bubble).

### Acceptance criteria

- [ ] La frase se reproduce con audio al aparecer el speech bubble
- [ ] Cada pieza usa una voz Gemini distinta
- [ ] Un botón de silencio desactiva/activa el audio TTS
- [ ] Si el TTS falla (red, cuota, etc.), el juego continúa sin interrupciones
- [ ] No se solapan audios: si hay uno en curso y llega otro, el anterior se cancela
- [ ] La API key se lee de `.env.local` como `GEMINI_API_KEY`

---

## Phase 6: Sonido de línea eliminada

**User stories**: 7, 8

### What to build

Un sonido de feedback al eliminar una o más líneas, generado con `AudioContext` (sin assets externos). El sonido respeta el estado de mute del botón de silencio.

### Acceptance criteria

- [ ] Se reproduce un sonido al eliminar una línea
- [ ] El sonido se genera con `AudioContext` (sin archivos de audio externos)
- [ ] El sonido no se reproduce cuando el juego está silenciado
- [ ] El sonido no interfiere con la reproducción del TTS
