# Erid-Speak: Eridian Communication Interface

This is a single-page web app inspired by Andy Weir's book *Project Hail Mary*. It translates English phrases into the musical, chord-based language of the Eridian character Rocky. 

The layout uses a retro 8-bit desktop window theme, featuring pixel-art fonts, sharp borders, cream panel containers, and a light blue grid background.

---

## How It Works

1. **Input text or speak**: Type directly into the unified text input, or click the mic icon to use the browser's speech recognition engine.
2. **Translate to chords**: The app maps inputs against a localized dictionary of Eridian words. If a word isn't in the dictionary, a hashing generator procedurally generates a chord based on its characters.
3. **Listen and visualize**: Hit the "Transmit Message" button to play back the chords sequentially. The pentagram biometric radar and the picture-in-picture oscilloscope will react in real time.
4. **Render staff notation**: The chords are rendered dynamically onto a treble staff sheet.

---

## Core Features

*   **Pixel-Art Theme**: Beige windows with blocky dropshadows and accent title bars (orange/teal), loading Google's `Press Start 2P` and `VT323` fonts.
*   **PIP Oscilloscope**: A tiny visualizer monitor (`75px` x `45px`) nested in the corner of the diagnostics card, showing raw wave patterns or static signal noise.
*   **Pentapod Radar**: An SVG coordinate grid representing Rocky's physical state. Vertices pulse and scale matching active chord vibrations.
*   **Mood Matrix**: Modifies Rocky's vocalizations across 7 scale types (Canon, Scientific, Curious, Excited, Confused, Jazz, and Sleepy).
*   **Dictionary Lookup**: A quick-toggle panel containing base vocabulary chords.
*   **Audio Recording**: Arm the "REC WAV" checkbox to compile your transmission and export it as a downloadable audio file.

---

## Technical Details

### 1. Sound Synthesis & Dynamic Compression
Eridians speak in chords because they have dual vocal cords. In Tone.js, I set up a `PolySynth` using `triangle` oscillators to recreate Rocky's whistling, flute-like tone (similar to the reed instruments and bird cheeps described in the novel).

To prevent digital clipping distortion when multiple notes sum together, the audio path flows as follows:
`Synth -> Vibrato -> Delay -> Reverb -> Compressor -> Analyser -> Limiter -> Destination`

*   **Vibrato**: Modulates pitch frequencies at `5.5Hz` for organic throat flutter.
*   **Compressor**: Automatically balances the dynamic range, keeping single notes and multi-note chords at a loud, consistent level.
*   **Limiter**: Set to a hard `0dB` limit to prevent digital clipping.

### 2. VexFlow inside React Render Cycles
VexFlow renders staff notations as SVG nodes. Because React updates and re-renders components frequently, VexFlow elements can easily duplicate or render incorrectly. 

I solved this by using a React `useRef` container and clearing its inner HTML (`containerRef.current.innerHTML = ''`) at the beginning of each rendering cycle inside `useEffect`, before mounting a fresh stave and formatter.

### 3. SVG Coordinate Glyphs
Eridian writing consists of coordinates drawn on a grid. I mapped the 12 semi-tones of the octave onto the 5 vertices of a pentagon (representing Rocky's pentagonal symmetry):
*   **Pitch Class** (e.g. C, D, E) selects which of the 5 nodes is targeted.
*   **Octave** (e.g. 3, 4, 5) determines the radius extension from the center core.
*   Connecting these points with SVG vector lines creates a unique geometric glyph signature for each translated word.

---

## Local Development

1. Install npm packages:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open your browser and point it to the printed URL (typically `http://localhost:5173`).

3. Open your browser and navigate to the local link (typically `http://localhost:5173`).
4. **Resolution Note**: Keep your browser zoom level set to **100% or 120%** to ensure the panels fit cleanly inside the screen window.

---

## AI Declaration of Usage

This project was built with the assistance of an AI coding assistant (Antigravity). The extent of AI usage is declared below:

*   **AI Contributions**:
    *   Setup and configuration of boilerplate Vite + React structure.
    *   Assistance in wiring the Tone.js effects chain node routing (Vibrato, Delay, Reverb, Compressor).
    *   Help mapping raw pitch strings into VexFlow `StaveNote` key inputs and binding accidental modifiers.
*   **Human Contributions**:
    *   Iterative design of the grid layout and migration from dark CRT dashboard styles to the retro cream pixel-art theme.
    *   Debugging logic state hooks (fixing the async loop synchronization thread that stopped playback at the starting beep).
    *   Resolving CSS scaling bugs and enforcing viewport bounds so the UI fits cleanly on a single page.
    *   Writing and styling the SVG pentapod biometrics animation and canvas visualizer.