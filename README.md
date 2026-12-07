# HCP Tonnetz

**3D Hexagonal Close-Packed Harmonic Lattice, Spatial Synthesizer, and Music Theory Studio**

HCP Tonnetz is an interactive web instrument that maps harmonic structures onto a 3D Hexagonal Close-Packed lattice. Tetrahedral and octahedral cells represent live chord voicings, with spatial audio, Web MIDI, recording, voice-leading tools, ear training, tuning systems, and downloadable exports.

**Author:** Bobby Ray Crisler  
**Canonical repository:** https://github.com/bobbyray666/hcp-tonnetz  
**License:** Apache-2.0 — see [NOTICE](NOTICE), [CITATION.cff](CITATION.cff), and [DISCOVERY_DISCLOSURE.md](DISCOVERY_DISCLOSURE.md)

## Features

- Interactive 3D HCP lattice rendered with Three.js
- Tetrahedral and octahedral harmonic cells
- Diatonic, jazz, and major-seventh harmonic modes
- Three.js orbit, zoom, reset, focus, and active-cell following controls
- Real-time Web Audio polyphonic synthesis
- Spatial panning and filter behavior based on lattice position
- Crystal, warm, bright, bass, atmospheric, and custom synth presets
- Euclidean arpeggiator and vertex-level note plucking
- Full chord-spectrum exploration and spectrum sweeps
- Peano-guided traversal ordering for the finite HCP node lattice, with adjacency and jump metrics\n- A* voice-leading bridge finder
- Negative-harmony mirror and cadence progression builder
- Built-in song sequencer across jazz, rap, electronic, and other genres
- Scale overlays, interval vectors, octave transposition, and lattice-size controls
- Alternating and historical tuning systems with adjustable concert pitch
- Ear-training exercises and performance statistics
- Web MIDI input, device selection, sustain handling, and harmonic mapping
- State-based performance recording and playback
- JSON progression exports and Standard MIDI file exports
- Watermarked PNG lattice snapshots
- PWA installation support, an offline service worker, and mobile controls
- Keyboard shortcuts for walking, muting, zooming, camera controls, and note plucking

## Tech Stack

- Next.js 15 App Router
- React 19
- TypeScript
- Three.js
- Tailwind CSS 4
- Web Audio API
- Web MIDI API
- Progressive Web App support
- Bun package lock

## Run Locally

### Prerequisites

- Node.js 20 or newer
- A modern browser with WebGL support
- Bun is recommended because the repository includes a `bun.lock`

### Install and start

```bash
bun install
bun run dev
```

Open http://localhost:3000.

A first pointer, touch, or keyboard interaction may be required to unlock browser audio.

### npm alternative

```bash
npm install
npm run dev
```

No Gemini API key or server-side secret is required by the application itself.

## Production Build

```bash
bun run build
bun run start
```

The Next.js configuration uses standalone output and includes security headers and a local-only Content Security Policy.

## Tests

The unit and integrity tests are stored alongside implementation modules in `lib/*.test.ts`.

```bash
npx --yes tsx --test lib/*.test.ts
```

The suite covers HCP geometry and Peano-guided traversal, harmonic algorithms, MIDI parsing/export, chord spectra, recorders, platform detection, song data, world features, and provenance watermarking.

## Linting

```bash
bun run lint
```

## Browser Requirements

- WebGL is required for the 3D lattice view.
- Web Audio is used for synthesis and works in modern Chromium, Safari, and Firefox releases.
- Web MIDI is browser/permission dependent and is most consistently available in Chromium-based browsers.
- Haptic controls use the Web Vibration API and may not appear on desktop or unsupported devices.
- PWA installation support varies by browser and platform.

## Basic Controls

- **Left-drag:** Orbit the 3D lattice
- **Right-drag:** Pan
- **Scroll/pinch:** Zoom
- **Double-click:** Focus the active cell
- **Click an adjacent ghost cell:** Move to that harmonic cell
- **Click a vertex:** Pluck its individual note

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Toggle automatic lattice walking |
| `Right Arrow` | Step to the next cell |
| `H` | Toggle zen mode |
| `F` | Focus the active cell |
| `+` / `-` | Zoom in / out |
| `M` | Toggle mute |
| `R` | Reset the camera |
| `1`–`8` | Jump to an adjacent cell |
| `Z X C V B N` | Pluck the active cell's first six voices |

Keyboard shortcuts do not trigger while focus is inside a form input, select, or textarea.

## Repository Structure

```text
app/          Next.js routes, metadata, PWA manifest, and global styles
components/   Main app, Three.js lattice, HUD, studio, and PWA components
hooks/        PWA installation and responsive hooks
lib/          HCP geometry, synthesis, MIDI, exports, algorithms, tests, and data
public/       Icons, PWA assets, service worker, and supporting media/documentation
```

## Mathematical and Research Documentation

See [DISCOVERY_DISCLOSURE.md](DISCOVERY_DISCLOSURE.md) for the HCP coordinate definitions, parity formulation, unit-distance derivation, local tetrahedral/octahedral cell construction, pitch mapping, spatial audio projection, verification scope, and open mathematical questions.

**Peano traversal:** `lib/hcp-peano.ts` adds a deterministic, discrete traversal over the existing HCP lattice. It uses a stagger-aware 2D coordinate address and a recursive ternary serpentine rank to guide a graph walk that prefers unvisited HCP nearest neighbors. The result visits each finite in-bounds lattice node exactly once and reports adjacent-transition ratio, forced jumps, and Euclidean step lengths. This is a Peano-inspired discrete ordering—not a claim that the finite HCP lattice is an exact continuous Peano curve or that the ordering is globally optimal.\n\n**Research status:** The current code and tests provide a computational model and finite regression checks. A global gap-free, non-overlapping tetrahedral–octahedral tiling theorem, broad novelty claims, and comparative superiority claims are not asserted as established results; they require independent proof and literature review.

See [walkthrough.md](walkthrough.md) for the repository security audit and verification report.

## Citation

Use [CITATION.cff](CITATION.cff) for a software citation. Attribution requirements and provenance notices are also documented in [NOTICE](NOTICE).

## License

Apache-2.0. Copyright (c) 2026 Bobby Ray Crisler.
