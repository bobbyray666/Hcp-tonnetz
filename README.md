# HCP Tonnetz

**3D Hexagonal Close-Packed Harmonic Lattice, Spatial Synthesizer, and Music Theory Studio**

Bobby Ray Crisler’s HCP Tonnetz maps pitch onto an ABAB hexagonal close-packed lattice using a parity-dependent formula and implements the model as an interactive spatial instrument. Tetrahedral and octahedral cells represent live chord voicings, with spatial audio, Web MIDI, recording, voice-leading tools, ear training, tuning systems, and downloadable exports.

**Author:** Bobby Ray Crisler  
**Canonical repository:** https://github.com/bobbyray666/hcp-tonnetz  
**License:** Apache-2.0 — see [NOTICE](NOTICE), [CITATION.cff](CITATION.cff), and [DISCOVERY_DISCLOSURE.md](DISCOVERY_DISCLOSURE.md)

## What changed and why

- **Cell navigation.** Two octahedra can share a triangular face in this HCP lattice. The old rule looked only for a tetrahedron on the other side of an octahedron's face, which hid some valid direct moves. The traversal now checks every face for both cell types using the original nearest-neighbor offsets. It checks a shared triangle for a fourth vertex to complete a tetrahedron, or a second triangle to complete an octahedron.
- **Local geometry.** Cell face orientation now uses relative displacements computed from lattice-index differences and parity changes. Subtracting already-rounded absolute positions can lose the difference between nearby points at large indices. `toCartesian` continues to provide absolute floating-point positions for rendering. Use `cartesianDisplacement(from, to)` to measure local distances.
- **GitHub Pages.** One workflow publishes the Next.js static export. The duplicate Jekyll template could send a different artifact to the same site. The Next.js workflow uses the repository name to set the asset path for a project site and uses the root path for a `.github.io` repository. For a custom domain serving the app at its root, set the GitHub Actions variable `PAGES_BASE_PATH` to `/`. The workflow uses actions already allowed by the repository. In the repository's **Settings → Pages**, select **GitHub Actions** as the source. The December 6 automatic runs stopped before any job started. A later manual CI run passed on the same revision, and the original startup cause remains unconfirmed.

Bobby Ray Crisler's original HCP coordinate map, nearest-neighbor offsets, and harmonic mapping define the model. The pitch formula remains `7*ix + (7*s + iy + k*pz)/2 + 12*floor(iz/2)`, with `s = (iy + iz) mod 2`, `pz = iz mod 2`, and `k = 11, 13, or 15` for the three modes. The [mathematical disclosure](DISCOVERY_DISCLOSURE.md) gives the Cartesian formula and its derivation.

Run `bun test lib/hcp.test.ts` to check reciprocal octahedron navigation, bounds, and the large-coordinate geometry case.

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
- A* voice-leading bridge finder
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

The suite covers HCP geometry, harmonic algorithms, MIDI parsing/export, chord spectra, recorders, platform detection, song data, world features, and provenance watermarking.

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

Edward Gollin’s 1998 three-dimensional Tonnetz uses a face-centered cubic lattice and tetrahedra for seventh chords. The [prior work comparison](DISCOVERY_DISCLOSURE.md#prior-work-on-three-dimensional-tonnetze) explains the overlap and how the lattice and pitch mapping differ.

**Research status:** The current code and tests provide a computational model and finite regression checks. A global gap-free, non-overlapping tetrahedral–octahedral tiling theorem, broad novelty claims, and comparative superiority claims are not asserted as established results; they require independent proof and literature review.

For the current pitch map, the smallest repeating block under translations that preserve pitch class contains 24 lattice sites. In a separate comparison on the default 75-site grid, the [Peano research traversal](https://github.com/bobbyray666/Hcp-tonnetz/tree/41f102995ea889a72004912acee3665d746a4cf5) took 69 nearest-neighbor steps out of 74, and a back-and-forth traversal took 74 out of 74. Those counts measure consecutive nearest-neighbor moves on that grid.

See [walkthrough.md](walkthrough.md) for the repository security audit and verification report.

## Citation

Use [CITATION.cff](CITATION.cff) for a software citation. Attribution requirements and provenance notices are also documented in [NOTICE](NOTICE).

## License

Apache-2.0. Copyright (c) 2026 Bobby Ray Crisler.
