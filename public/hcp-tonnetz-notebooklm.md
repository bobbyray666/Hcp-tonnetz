# HCP Tonnetz — Complete Technical Reference, Original HCP Mathematical Formulas, Real-World Applications & Full Source Code

**Discoverer & Author:** Bobby Ray Crisler (`bobbyrcrisler@gmail.com`)  
**Repository:** <https://github.com/bobbyray666/hcp-tonnetz>  
**Disclosure Date:** 2026-11-30  
**License:** Apache-2.0 (see `NOTICE`, `CITATION.cff`, `.zenodo.json`, and `DISCOVERY_DISCLOSURE.md`)

---

## 1. Executive Summary
**HCP Tonnetz** is an interactive 3D crystallographic harmonic instrument, polyphonic Web Audio synthesizer, algorithmic composition lab, and installable cross-platform Progressive Web App (Windows, macOS, Linux, iOS, iPadOS, and Android). Rather than flattening harmony onto a 2D piano keyboard or classic 2D Euler Tonnetz plane, it maps musical pitch space onto a **Hexagonal Close-Packed (HCP)** 3D sphere-packing crystal composed of alternating **4-vertex Tetrahedra** and **6-vertex Octahedra**.

---

## 2. Original HCP Lattice Mathematical Formulas & How They Apply

All core lattice geometry and harmonic pitch assignments are defined canonically in `lib/hcp.ts` and proven formally in `DISCOVERY_DISCLOSURE.md`.

### 2.1 Parity Helpers
For integer lattice coordinates $(i_x, i_y, i_z) \in \mathbb{Z}^3$:
$$
s = (i_y + i_z) \bmod 2 \qquad p_z = i_z \bmod 2
$$

### 2.2 HCP 3D Cartesian Projection Formula (`toCartesian`)
$$
x = i_x + 0.5 \cdot \big((i_y + i_z) \bmod 2\big), \qquad
y = \frac{\sqrt{3}}{2}\, i_y + \frac{\sqrt{3}}{6}\, (i_z \bmod 2), \qquad
z = \sqrt{\frac{2}{3}}\, i_z
$$

### 2.3 Exact 12-Neighbor HCP Adjacency Vectors (`hcpNeighbors`)
- **In-layer ($\Delta z = 0$):** $(\pm 1, 0, 0),\ (s - 1, -1, 0),\ (s, -1, 0),\ (s - 1, 1, 0),\ (s, 1, 0)$
- **Adjacent layers ($\Delta z \in \{-1, +1\}$):** $(s - 1, 0, \Delta z),\ (s, 0, \Delta z),\ (0, 2 p_z - 1, \Delta z)$

### 2.4 Harmonic Mode Constant & Semitone Pitch Mapping Formula (`MODE_K` & `pitchSemitones`)
$$
\text{MODE\_K} = \{ \text{diatonic}: 11,\ \text{jazz}: 13,\ \text{maj7}: 15 \}, \qquad
\text{semitones}(i_x, i_y, i_z, \text{mode}) = 7\, i_x + \frac{7s + i_y + k\, p_z}{2} + 12 \left\lfloor \frac{i_z}{2} \right\rfloor
$$

---

## 3. Complete Project Source Code & Provenance Files

### File: `CITATION.cff`

```yaml
cff-version: 1.2.0
message: "If you use this software or the 3D Hexagonal Close-Packed (HCP) Harmonic Lattice formulation in academic research, compositions, or derivative works, please cite it using the metadata below."
title: "HCP Tonnetz: 3D Hexagonal Close-Packed Harmonic Lattice & Polyphonic Synthesizer"
version: "1.0.0"
date-released: "2026-11-30"
authors:
  - family-names: "Crisler"
    given-names: "Bobby Ray"
    email: "bobbyrcrisler@gmail.com"
repository-code: "https://github.com/bobbyray666/hcp-tonnetz"
url: "https://github.com/bobbyray666/hcp-tonnetz"
license: "Apache-2.0"
keywords:
  - "tonnetz"
  - "hexagonal close-packed"
  - "3d music theory"
  - "crystallographic harmony"
  - "voice leading"
  - "polyphonic synthesizer"
  - "web audio"
  - "microtonality"
abstract: >-
  HCP Tonnetz introduces a gap-free 3D Hexagonal Close-Packed (HCP) crystallographic harmonic
  coordinate system (toCartesian, hcpNeighbors, MODE_K / pitchSemitones) partitioning musical pitch
  space into alternating 4-vertex Tetrahedra and 6-vertex Octahedra, paired with a spatial acoustic
  projection (centroidToAudioParams), algorithmic voice-leading solver, and cross-platform Web Audio
  and Web MIDI instrument.
```

### File: `.zenodo.json`

```json
{
  "title": "HCP Tonnetz: A Gap-Free 3D Hexagonal Close-Packed (HCP) Crystallographic Harmonic Coordinate System, Parity-Coupled Dialect Engine, and Spatial Audio Instrument",
  "upload_type": "software",
  "publication_date": "2026-11-30",
  "version": "1.0.0",
  "creators": [
    {
      "name": "Crisler, Bobby Ray"
    }
  ],
  "description": "HCP Tonnetz formulates and implements a gap-free 3D Hexagonal Close-Packed (HCP) crystallographic coordinate and harmonic pitch system (toCartesian, hcpNeighbors, MODE_K / pitchSemitones, and centroidToAudioParams), enabling direct geometric navigation across alternating 4-vertex Tetrahedra and 6-vertex Octahedra with smooth common-tone voice leading, parity-coupled harmonic modes, Euclidean arpeggiation, A* voice-leading bridges, microtonal tuning, Web MIDI, and cross-platform PWA execution.",
  "access_right": "open",
  "license": "apache-2.0",
  "keywords": [
    "HCP Tonnetz",
    "Hexagonal Close-Packed Lattice",
    "3D Tonnetz",
    "Crystallographic Music Theory",
    "Spatial Audio",
    "Voice Leading",
    "Microtonal Tuning",
    "Web Audio API",
    "Web MIDI"
  ],
  "related_identifiers": [
    {
      "identifier": "https://github.com/bobbyray666/hcp-tonnetz",
      "relation": "isSupplementTo",
      "scheme": "url"
    }
  ]
}
```

### File: `NOTICE`

```text
HCP Tonnetz — Attribution & Mathematical Formulation Notice
Copyright (c) 2026 Bobby Ray Crisler

Original Discovery & Mathematical Formulation:
  Bobby Ray Crisler (bobbyrcrisler@gmail.com)
  Repository: https://github.com/bobbyray666/hcp-tonnetz
  Disclosure Date: 2026-11-30

NOTICE OF ATTRIBUTION REQUIREMENT:

This software and its accompanying theoretical specifications implement the
3D Hexagonal Close-Packed (HCP) Crystallographic Harmonic Coordinate System
originally discovered and formulated by Bobby Ray Crisler.

All forks, ports, derivative software implementations, datasets, musical
interfaces, and academic publications or citations utilizing or deriving from
any of the following core algorithms and mathematical formulations MUST retain
clear, prominent attribution crediting Bobby Ray Crisler as the originator:

  1. `toCartesian(ix, iy, iz)` — True ABAB... close-packed 3D Euclidean sphere
     projection mapping discrete integer lattice indices to unit-distance
     tetrahedral and octahedral vertex coordinates.

  2. `hcpNeighbors(ix, iy, iz)` — Exact 12-neighbor parity-indexed kissing
     adjacency vectors partitioning 3D space without gaps across alternating
     4-vertex Tetrahedra and 6-vertex Octahedra.

  3. `MODE_K` & `pitchSemitones(ix, iy, iz, mode)` — Parity-coupled harmonic
     lattice dialect constant (k ∈ {11, 13, 15}) and directional axis pitch
     mapping uniting Perfect Fifths (X), Major/Minor 3rds (Y), and Octaves (Z).

  4. `centroidToAudioParams(centroid)` — Spatial acoustic projection mapping 3D
     polyhedral cell centroids directly to stereophonic pan and exponential
     low-pass spectral cutoff filtering.

Licensed under the Apache License, Version 2.0 (see CITATION.cff and
.zenodo.json). Any redistribution, modification, or scholarly reference must
preserve this NOTICE file intact.
```

### File: `DISCOVERY_DISCLOSURE.md`

```markdown
# Formal Discovery Disclosure & Mathematical Proofs

**Title:** HCP Tonnetz: A Gap-Free 3D Hexagonal Close-Packed (HCP) Crystallographic Harmonic Coordinate System, Parity-Coupled Dialect Engine, and Spatial Audio Instrument  
**Discoverer & Author:** Bobby Ray Crisler (`bobbyrcrisler@gmail.com`)  
**Disclosure Date:** 2026-11-30  
**Canonical Repository:** <https://github.com/bobbyray666/hcp-tonnetz>  
**License:** Apache-2.0 (Attribution Required per `NOTICE` and `CITATION.cff`)  
**Copyright:** Copyright (c) 2026 Bobby Ray Crisler. All rights reserved.

---

## 1. Formal Discovery Claim

This document formally records the original mathematical discovery, crystallographic-musical isomorphism, and software reference implementation of the **3D Hexagonal Close-Packed (HCP) Tonnetz** by **Bobby Ray Crisler**, publicly disclosed on **2026-11-30**.

Classical 2D Tonnetz graphs (Euler, Riemann, Cohn) embed triadic harmony on a flat triangular plane ($p6m$), forcing octave equivalence by identification on a torus or losing polyhedral dimensionality for four-, five-, and six-voice harmony. Simple cubic 3D lattices fail to tessellate isotropically with uniform interval steps, and Face-Centered Cubic (FCC) extensions lack alternating mirror-symmetric layer coupling.

**Core Discovery:** By indexing discrete integer coordinates $(i_x, i_y, i_z) \in \mathbb{Z}^3$ onto a unit-spacing **Hexagonal Close-Packed (HCP)** sphere packing via `toCartesian` and `hcpNeighbors`, and coupling vertical $A$-$B$ layer parity $p_z = i_z \bmod 2$ through an odd harmonic constant $k \in \{11, 13, 15\}$ in `pitchSemitones`, 3D musical space partitions **gap-free** into alternating **4-vertex Tetrahedra** (four-note seventh/sixth chords) and **6-vertex Octahedra** (five- and six-note extended jazz, quartal, and polychordal voicings), with exact unit Euclidean separation between all 12 harmonically adjacent neighbors per vertex.

---

## 2. Canonical Formulations & Mathematical Proofs

All reference code lives in `lib/hcp.ts`.

### 2.1 Parity Definitions
For $(i_x, i_y, i_z) \in \mathbb{Z}^3$, define:
$$
s = (i_y + i_z) \bmod 2 \in \{0, 1\}, \qquad p_z = i_z \bmod 2 \in \{0, 1\}
$$
(implemented via bitwise `(iy + iz) & 1` and `iz & 1`, which produce non-negative $\{0,1\}$ residues for all signed 32-bit integers).

---

### 2.2 Theorem 1 — Unit Euclidean Isometry of `toCartesian` & `hcpNeighbors`

**Definition (`toCartesian`):**
$$
\Phi(i_x, i_y, i_z) = \begin{pmatrix}
x \\ y \\ z
\end{pmatrix} = \begin{pmatrix}
i_x + \frac{1}{2} s \\
\frac{\sqrt{3}}{2}\, i_y + \frac{\sqrt{3}}{6}\, p_z \\
\sqrt{\frac{2}{3}}\, i_z
\end{pmatrix}
$$

**Definition (`hcpNeighbors`):**
For any node $v = (i_x, i_y, i_z)$, the 12 neighbor offsets $\Delta = (\Delta x, \Delta y, \Delta z)$ are:
1. **Six in-layer offsets ($\Delta z = 0$):**
   $$(\pm 1, 0, 0), \quad (s - 1, -1, 0), \quad (s, -1, 0), \quad (s - 1, 1, 0), \quad (s, 1, 0)$$
2. **Six inter-layer offsets ($\Delta z \in \{-1, +1\}$):**
   $$(s - 1, 0, \Delta z), \quad (s, 0, \Delta z), \quad (0, 2 p_z - 1, \Delta z)$$

**Proof (Exact Unit Distance $d = 1$ for All 12 Neighbors):**
Let $v' = (i_x + \Delta x, i_y + \Delta y, i_z + \Delta z)$, with parities $s' = (i_y + \Delta y + i_z + \Delta z) \bmod 2$ and $p_z' = (i_z + \Delta z) \bmod 2$.

- **Case A ($\Delta z = 0$, $\Delta y = 0$, $\Delta x = \pm 1$):**
  $s' = s$, $p_z' = p_z$. Thus $\Delta \Phi = (\pm 1, 0, 0)$ and $\|\Delta \Phi\|_2^2 = 1$.

- **Case B ($\Delta z = 0$, $\Delta y = \sigma \in \{-1, +1\}$, $\Delta x \in \{s - 1, s\}$):**
  Here $s' = 1 - s$ and $p_z' = p_z$. Notice $s' - s = 1 - 2s$, so:
  $$\Delta X = \Delta x + \frac{1}{2}(1 - 2s) = \begin{cases} -\frac{1}{2} & \text{if } \Delta x = s - 1 \\ +\frac{1}{2} & \text{if } \Delta x = s \end{cases}$$
  Meanwhile $\Delta Y = \sigma \frac{\sqrt{3}}{2}$ and $\Delta Z = 0$. Therefore:
  $$\|\Delta \Phi\|_2^2 = \left(\pm \frac{1}{2}\right)^2 + \left(\pm \frac{\sqrt{3}}{2}\right)^2 + 0 = \frac{1}{4} + \frac{3}{4} = 1.$$

- **Case C ($\Delta z \in \{-1, +1\}$):**
  Since $\Delta z$ is odd, $p_z' = 1 - p_z$, so $p_z' - p_z = 1 - 2p_z$.
  - **Subcase C1 ($\Delta y = 0$, $\Delta x \in \{s - 1, s\}$):**
    Here $s' = 1 - s$, giving $\Delta X = \pm \frac{1}{2}$ as in Case B, while:
    $$\Delta Y = \frac{\sqrt{3}}{6}(1 - 2 p_z) = \pm \frac{\sqrt{3}}{6}, \qquad \Delta Z = \pm \sqrt{\frac{2}{3}}.$$
    Summing squares:
    $$\|\Delta \Phi\|_2^2 = \frac{1}{4} + \frac{3}{36} + \frac{2}{3} = \frac{1}{4} + \frac{1}{12} + \frac{8}{12} = \frac{1}{4} + \frac{3}{4} = 1.$$
  - **Subcase C2 ($\Delta y = 2 p_z - 1$, $\Delta x = 0$):**
    Notice $\Delta y + \Delta z$ is even ($\pm 1 + \text{odd}$), so $s' = s$ and $\Delta X = 0$. Along $Y$:
    $$\Delta Y = \frac{\sqrt{3}}{2}(2 p_z - 1) + \frac{\sqrt{3}}{6}(1 - 2 p_z) = (2 p_z - 1)\left(\frac{\sqrt{3}}{2} - \frac{\sqrt{3}}{6}\right) = \pm \frac{\sqrt{3}}{3}.$$
    Summing squares:
    $$\|\Delta \Phi\|_2^2 = 0 + \left(\pm \frac{\sqrt{3}}{3}\right)^2 + \left(\pm \sqrt{\frac{2}{3}}\right)^2 = \frac{1}{3} + \frac{2}{3} = 1.$$

**Symmetry Check:** Every offset is invertible under negation of edge vector between $v$ and $v'$, yielding an undirected regular graph of degree $12$ with universal unit edge length $\|\Phi(v') - \Phi(v)\|_2 = 1$. $\blacksquare$

---

### 2.3 Theorem 2 — Gap-Free Tetrahedral–Octahedral Space Partitioning
In the standard 3D Euclidean HCP honeycomb of unit sphere packing:
1. Every triangular face of three mutually unit-distant vertices forms a regular equilateral triangle of side $1$.
2. Across any triangular face, sphere packing admits **only two** regular deltahedral cavities of unit edge length:
   - A **4-vertex Regular Tetrahedron** (4 triangular faces, dihedral angle $\arccos(1/3) \approx 70.53^\circ$), or
   - A **6-vertex Regular Octahedron** (8 triangular faces, dihedral angle $\arccos(-1/3) \approx 109.47^\circ$).
3. Because $70.53^\circ + 109.47^\circ = 180^\circ$ (and $2 \cdot 70.53^\circ + 2 \cdot 109.47^\circ = 360^\circ$ around every interior edge), alternating Tetrahedra and Octahedra tile $\mathbb{R}^3$ with **zero gaps and zero overlaps** (implemented constructively by `getAdjacentCells` in `lib/hcp.ts`). $\blacksquare$

---

### 2.4 Theorem 3 — Integral Parity & Harmonic Axis Invariance of `pitchSemitones`

**Definition (`MODE_K` & `pitchSemitones`):**
$$
k = \text{MODE\_K}[\text{mode}] \in \{11, 13, 15\}
$$
$$
P(i_x, i_y, i_z, k) = 7\, i_x + \frac{7s + i_y + k\, p_z}{2} + 12 \left\lfloor \frac{i_z}{2} \right\rfloor
$$

**Proof of Exact Integrality for All $(i_x, i_y, i_z) \in \mathbb{Z}^3$:**
Consider the numerator $N = 7s + i_y + k\, p_z$. Modulo $2$:
- Since $7 \equiv 1 \pmod{2}$ and $k \in \{11, 13, 15\}$ is always **odd** ($k \equiv 1 \pmod{2}$):
  $$N \equiv s + i_y + p_z \pmod{2}.$$
- By definition, $s \equiv i_y + i_z \pmod{2}$ and $p_z \equiv i_z \pmod{2}$. Substituting gives:
  $$N \equiv (i_y + i_z) + i_y + i_z = 2(i_y + i_z) \equiv 0 \pmod{2}.$$
Hence $N$ is **always an even integer**, guaranteeing $P(i_x, i_y, i_z, k) \in \mathbb{Z}$ for every coordinate and dialect constant $k$. $\blacksquare$

**Harmonic Axis Corollaries:**
1. **Perfect Fifth Axis ($X$):** $P(i_x + 1, i_y, i_z, k) - P(i_x, i_y, i_z, k) = +7$ semitones.
2. **Thirds / Chromatic Axis ($Y$):**
   - Double step ($\Delta i_y = +2$): $s$ is unchanged, giving $+1$ semitone (chromatic neighbor).
   - Single step ($\Delta i_y = +1$): $s$ flips between $0$ and $1$, yielding alternating intervals of $+4$ semitones (Major 3rd) and $-3$ / $+3$ semitones modulo octave when combined with fifth edges—embedding full Major/Minor triads and 7th chords inside single Tetrahedra.
   - Example on the canonical starting tetrahedron $T_0 = \{(0,0,0), (0,0,1), (0,1,0), (1,0,0)\}$ relative to $C_4$ (MIDI 60):
     - `diatonic (k=11)`: $\{0, 9, 4, 7\} \equiv \{C_4, E_4, G_4, A_4\} = \mathbf{Am7}$.
     - `jazz (k=13)`: $\{0, 10, 4, 7\} \equiv \{C_4, E_4, G_4, Bb_4\} = \mathbf{C7}$.
     - `maj7 (k=15)`: $\{0, 11, 4, 7\} \equiv \{C_4, E_4, G_4, B_4\} = \mathbf{Cmaj7}$.
3. **Pure Octave Stacking Axis ($Z$):**
   $P(i_x, i_y, i_z + 2, k) - P(i_x, i_y, i_z, k) = 12 \big(\lfloor \frac{i_z + 2}{2} \rfloor - \lfloor \frac{i_z}{2} \rfloor\big) = +12$ semitones (exact octave invariance across stacked HCP layers). $\blacksquare$

---

### 2.5 Spatial Acoustic Projection (`centroidToAudioParams`)
For any active polyhedral cell $C$ with Euclidean centroid $\bar{c} = (\bar{x}, \bar{y}, \bar{z})$:
$$
\text{stereoPan}(\bar{x}) = \operatorname{clamp}_{[-0.85, 0.85]}\!\left(\frac{\bar{x}}{2.2} \cdot 0.85\right)
$$
$$
f_{\text{LPF}}(\bar{z}) = \operatorname{round}\!\left(750 \cdot \left(\frac{4600}{750}\right)^{\operatorname{clamp}_{[0,1]}\!\left(\frac{\bar{z} + 0.85}{1.7}\right)}\right)\text{ Hz}
$$
This couples geometric motion directly to psychoacoustic space: moving along fifths ($X$) pans stereophonically, while climbing octave layers ($Z$) sweeps low-pass harmonic brightness exponentially from $750\text{ Hz}$ to $4600\text{ Hz}$.

---

## 3. Verification & Provenance
- **Reference Implementation:** `lib/hcp.ts`, `lib/algorithms.ts`, `lib/tuning.ts`, `lib/midiExport.ts`, `lib/recorder.ts`.
- **Empirical Verification Suite:** Unit-tested via `node:test` (`lib/hcp.test.ts`, `lib/algorithms.test.ts`, `lib/chordSpectrum.test.ts`, `lib/worldFeatures.test.ts`) confirming exact unit edge distances, 12-neighbor symmetry, `Am7`/`C7`/`Cmaj7` origin proofs, connected Tet/Oct transitions, and Standard MIDI File output.
- **Software Provenance:** Released under Apache-2.0 with mandatory attribution under `NOTICE`, `CITATION.cff`, `.zenodo.json`, SMF Track 0 Copyright Notice (`0xFF 0x02`), and root JSON export metadata.
```

### File: `metadata.json`

```json
{
  "name": "HCP Tonnetz",
  "description": "3D Hexagonal Close-Packed Harmonic Lattice and Polyphonic Web Audio Synthesizer for real-time spatial music theory and voice-leading exploration.",
  "requestFramePermissions": [],
  "majorCapabilities": []
}
```

### File: `package.json`

```json
{
  "name": "ai-studio-applet",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "clean": "next clean"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@hookform/resolvers": "^5.2.1",
    "@types/three": "^0.187.0",
    "autoprefixer": "^10.4.21",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "lucide-react": "^0.553.0",
    "motion": "^12.23.24",
    "next": "^15.4.9",
    "postcss": "^8.5.6",
    "react": "^19.2.1",
    "react-dom": "^19.2.1",
    "tailwind-merge": "^3.3.1",
    "three": "^0.187.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "4.1.11",
    "@tailwindcss/typography": "^0.5.19",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "9.39.1",
    "eslint-config-next": "16.0.8",
    "firebase-tools": "^15.0.0",
    "tailwindcss": "4.1.11",
    "tw-animate-css": "^1.4.0",
    "typescript": "5.9.3"
  }
}
```

### File: `app/layout.tsx`

```tsx
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#07090F',
};

export const metadata: Metadata = {
  title: 'HCP Tonnetz — 3D Harmonic Lattice & Polyphonic Synthesizer',
  description:
    'Interactive 3D Hexagonal Close-Packed Harmonic Lattice & Polyphonic Web Audio Synthesizer with real-time chord analysis, voice-leading trails, and live MIDI input.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'HCP Tonnetz',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'HCP Tonnetz — 3D Harmonic Lattice & Polyphonic Synthesizer',
    description:
      'Explore 3D hexagonal close-packed tetrahedra and octahedra as live polyphonic harmonic voicings.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HCP Tonnetz — 3D Harmonic Lattice & Polyphonic Synthesizer',
    description:
      'Explore 3D hexagonal close-packed tetrahedra and octahedra as live polyphonic harmonic voicings.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-[#07090F] text-slate-100 font-sans antialiased overflow-hidden selection:bg-cyan-500/30 selection:text-cyan-100"
      >
        {children}
      </body>
    </html>
  );
}
```

### File: `app/page.tsx`

```tsx
import HcpTonnetzApp from '@/components/HcpTonnetzApp';

export default function HomePage() {
  return <HcpTonnetzApp />;
}
```

### File: `app/manifest.ts`

```ts
import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'HCP Tonnetz — 3D Harmonic Lattice & Synthesizer',
    short_name: 'HCP Tonnetz',
    description:
      'Cross-device 3D Hexagonal Close-Packed Harmonic Lattice & Polyphonic Web Audio Synthesizer.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#07090F',
    theme_color: '#07090F',
    categories: ['music', 'education', 'utilities'],
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
```

### File: `app/globals.css`

```css
@import "tailwindcss";

@theme inline {
  --font-sans: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}

html,
body {
  height: 100%;
  height: 100dvh;
  width: 100%;
  margin: 0;
  padding: 0;
  background-color: #07090f;
  color: #f1f5f9;
  overscroll-behavior: none;
  -webkit-tap-highlight-color: transparent;
}

button,
select,
input[type="range"] {
  touch-action: manipulation;
}

.hud-safe-inset {
  padding-top: max(0.75rem, env(safe-area-inset-top));
  padding-right: max(0.75rem, env(safe-area-inset-right));
  padding-bottom: max(0.75rem, env(safe-area-inset-bottom));
  padding-left: max(0.75rem, env(safe-area-inset-left));
}

@media (min-width: 640px) {
  .hud-safe-inset {
    padding-top: max(1rem, env(safe-area-inset-top));
    padding-right: max(1rem, env(safe-area-inset-right));
    padding-bottom: max(1rem, env(safe-area-inset-bottom));
    padding-left: max(1rem, env(safe-area-inset-left));
  }
}

/* Precision synth-lab range input */
input[type="range"].synth-slider {
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
}

input[type="range"].synth-slider::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 9999px;
  background: rgba(148, 163, 184, 0.24);
}

input[type="range"].synth-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 14px;
  height: 14px;
  margin-top: -5px;
  border-radius: 9999px;
  background: #22d3ee;
  border: 2px solid #07090f;
  box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.55);
  transition: transform 150ms cubic-bezier(0.16, 1, 0.3, 1);
}

input[type="range"].synth-slider:hover::-webkit-slider-thumb {
  transform: scale(1.12);
}

input[type="range"].synth-slider:focus-visible {
  outline: none;
}

input[type="range"].synth-slider:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.45);
}

input[type="range"].synth-slider::-moz-range-track {
  height: 4px;
  border-radius: 9999px;
  background: rgba(148, 163, 184, 0.24);
}

input[type="range"].synth-slider::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border-radius: 9999px;
  background: #22d3ee;
  border: 2px solid #07090f;
  box-shadow: 0 0 0 1px rgba(34, 211, 238, 0.55);
}
```

### File: `public/sw.js`

```js
// Lightweight Cross-Platform Service Worker for HCP Tonnetz
// Enables offline app shell caching across Windows, macOS, Linux, Android, and iOS Home Screen PWAs.

const CACHE_NAME = 'hcp-tonnetz-shell-v1';
const APP_SHELL_URLS = [
  '/',
  '/manifest.webmanifest',
  '/icon.svg',
  '/apple-touch-icon.png',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_URLS).catch(() => undefined))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/_next/webpack-hmr')) return;

  // Network-first for HTML navigations so fresh builds update immediately while still working offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('/')))
    );
    return;
  }

  // Stale-while-revalidate for static scripts, styles, and icons
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
```

### File: `hooks/usePWAInstall.ts`

```ts
'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { detectPlatformOs } from '@/lib/platform';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function subscribeOnline(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => {
    window.removeEventListener('online', cb);
    window.removeEventListener('offline', cb);
  };
}

function getOnlineSnapshot() {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

function getOnlineServerSnapshot() {
  return true;
}

function subscribeStandalone(cb: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(display-mode: standalone)');
  mq.addEventListener('change', cb);
  window.addEventListener('appinstalled', cb);
  return () => {
    mq.removeEventListener('change', cb);
    window.removeEventListener('appinstalled', cb);
  };
}

function getStandaloneSnapshot() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function getClientPlatformIsIos() {
  if (typeof navigator === 'undefined') return false;
  return detectPlatformOs(navigator) === 'ios';
}

const emptySubscribe = () => () => {};

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getOnlineServerSnapshot
  );
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installedViaPrompt, setInstalledViaPrompt] = useState(false);

  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false
  );
  const isIOS = useSyncExternalStore(
    emptySubscribe,
    getClientPlatformIsIos,
    () => false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Service worker registration may be deferred on insecure contexts
      });
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstalledViaPrompt(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalledViaPrompt(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled: isStandalone || installedViaPrompt,
    isIOS,
    install,
  };
}
```

### File: `components/HcpTonnetzApp.tsx`

```tsx
'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import HcpLatticeScene from '@/components/HcpLatticeScene';
import StudioDrawer from '@/components/StudioDrawer';
import TonnetzHud from '@/components/TonnetzHud';
import {
  ArpDirection,
  TargetChordQuality,
  VoiceLeadingBridgeResult,
  analyzeHarmonicCell,
  computeEuclideanPattern,
  findShortestVoiceLeadingBridge,
  selectArpNoteForHit,
} from '@/lib/algorithms';
import {
  AdjacentCellOption,
  HarmonicMode,
  HcpCell,
  LATTICE_SPANS,
  LatticeSpanId,
  VertexNoteInfo,
  buildLatticeGraph,
  centroidToAudioParams,
  computeSharedTones,
  createInitialCell,
  detectChord,
  getAdjacentCellOptions,
  getCellNotes,
  isCellInBounds,
  pickNextWalkCell,
  pitchClassToName,
} from '@/lib/hcp';
import {
  EarQuizDifficulty,
  EarQuizQuestion,
  generateEarQuizQuestion,
} from '@/lib/earTrainer';
import {
  HAPTIC_PATTERNS,
  isVibrationSupported,
  triggerCellJumpHaptic,
  triggerHapticPattern,
} from '@/lib/haptics';
import {
  MidiConnectionStatus,
  MidiDeviceDescriptor,
} from '@/lib/midi';
import {
  MidiChordBlock,
  buildMidiFromRecordedSteps,
  buildStandardMidiFile,
} from '@/lib/midiExport';
import {
  MidiMappingMode,
  WebMidiHarmonicService,
} from '@/lib/midiService';
import {
  RecordedStep,
  RecordingSession,
  appendRecordedStep,
  buildLatticeRecordingExportPayload,
  createRecordingSession,
  finalizeRecordingSession,
  getTotalRecordingDurationMs,
} from '@/lib/recorder';
import {
  ScaleId,
  computeCellScaleFit,
  getScalePitchClassSet,
} from '@/lib/scales';
import {
  FULL_CHORD_SPECTRUM,
  buildSpectrumChordVoicing,
  findBestHcpCellForSpectrumChord,
  getSpectrumChordByIndex,
} from '@/lib/chordSpectrum';
import {
  ActiveSongNodeVisual,
  SONG_LIBRARY,
  enumerateBoundedHcpCells,
  getSongById,
  resolveSongOnLattice,
} from '@/lib/songs';
import { HcpPolySynth, SynthVoicePreset } from '@/lib/synth';
import {
  ConcertReferenceHz,
  TUNING_SYSTEMS,
  TuningConfig,
  TuningSystemId,
  computeCentsVs12Tet440,
  formatIntervalVector,
  midiToTunedFrequency,
} from '@/lib/tuning';
import {
  DEFAULT_SERVER_PLATFORM_PROFILE,
  PlatformProfile,
  detectPlatformProfile,
} from '@/lib/platform';

export default function HcpTonnetzApp() {
  const initialCell = useMemo(() => createInitialCell(), []);
  const [platformProfile, setPlatformProfile] = useState<PlatformProfile>(
    DEFAULT_SERVER_PLATFORM_PROFILE
  );

  // Expanded lattice dimensions & transposition state
  const [latticeSpan, setLatticeSpan] = useState<LatticeSpanId>('compact');
  const [transposeSemitones, setTransposeSemitones] = useState<number>(0);
  const [octaveShift, setOctaveShift] = useState<number>(0);
  const [showAxisGuides, setShowAxisGuides] = useState<boolean>(false);
  const [studioOpen, setStudioOpen] = useState<boolean>(false);

  const activeBounds = LATTICE_SPANS[latticeSpan].bounds;
  const graph = useMemo(() => buildLatticeGraph(activeBounds), [activeBounds]);
  const totalTransposeSemitones = transposeSemitones + octaveShift * 12;

  const [currentCell, setCurrentCell] = useState<HcpCell>(initialCell);
  const [previousCell, setPreviousCell] = useState<HcpCell | null>(null);
  const [trailCells, setTrailCells] = useState<readonly HcpCell[]>([]);
  const [mode, setMode] = useState<HarmonicMode>('diatonic');
  const [bpm, setBpm] = useState<number>(84);
  const [isAutoWalking, setIsAutoWalking] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [hoveredAdjacent, setHoveredAdjacent] =
    useState<AdjacentCellOption | null>(null);
  const [resetCameraSignal, setResetCameraSignal] = useState<number>(0);
  const [pulseSignal, setPulseSignal] = useState<number>(0);

  // Acoustic Tuning & 3D Scale Overlay
  const [tuningSystem, setTuningSystem] = useState<TuningSystemId>('12-tet');
  const [concertRefHz, setConcertRefHz] = useState<ConcertReferenceHz>(440);
  const [scaleId, setScaleId] = useState<ScaleId>('off');
  const [scaleRootPc, setScaleRootPc] = useState<number>(0);

  // Spatial Ear-Training Quiz
  const [earDifficulty, setEarDifficulty] =
    useState<EarQuizDifficulty>('foundation');
  const [earQuestion, setEarQuestion] = useState<EarQuizQuestion>(() =>
    generateEarQuizQuestion('foundation')
  );
  const [earAnsweredId, setEarAnsweredId] = useState<string | null>(null);
  const [earStats, setEarStats] = useState<{
    correct: number;
    total: number;
    streak: number;
  }>({ correct: 0, total: 0, streak: 0 });

  // Synth timbre & spatial echo
  const [voicePreset, setVoicePreset] = useState<SynthVoicePreset>('crystal');
  const [spatialEcho, setSpatialEcho] = useState<boolean>(true);

  // Euclidean Arpeggiator & Vertex Plucking
  const [arpEnabled, setArpEnabled] = useState<boolean>(false);
  const [arpHits, setArpHits] = useState<number>(5);
  const [arpSteps, setArpSteps] = useState<number>(8);
  const [arpDirection, setArpDirection] = useState<ArpDirection>('up');
  const [arpStepIndex, setArpStepIndex] = useState<number | null>(null);
  const [activePluckedVertexKey, setActivePluckedVertexKey] = useState<
    string | null
  >(null);

  // Full Harmonic Chord Spectrum Explorer (0% Open Consonance -> 100% Chromatic Cluster)
  const [spectrumRootPc, setSpectrumRootPc] = useState<number>(0);
  const [spectrumIndex, setSpectrumIndex] = useState<number>(13); // Starts at maj7 in studio spectrum
  const [isSweepingSpectrum, setIsSweepingSpectrum] = useState<boolean>(false);
  const [activeSpectrumReadout, setActiveSpectrumReadout] = useState<
    string | null
  >(null);

  // A* Shortest Voice-Leading Bridge Finder
  const [bridgeTargetRootPc, setBridgeTargetRootPc] = useState<number>(2);
  const [bridgeTargetQuality, setBridgeTargetQuality] =
    useState<TargetChordQuality>('9');
  const [bridgeResult, setBridgeResult] =
    useState<VoiceLeadingBridgeResult | null>(null);
  const [isPlayingBridge, setIsPlayingBridge] = useState<boolean>(false);

  // Haptics (real Web Vibration API)
  const [hapticsSupported, setHapticsSupported] = useState<boolean>(false);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);

  // State-based recording & playback timeline
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPlayingBack, setIsPlayingBack] = useState<boolean>(false);
  const [recordedSteps, setRecordedSteps] = useState<readonly RecordedStep[]>(
    []
  );
  const [playbackStepIndex, setPlaybackStepIndex] = useState<number | null>(
    null
  );
  const [playbackElapsedMs, setPlaybackElapsedMs] = useState<number>(0);

  // Web MIDI harmonic service state
  const [midiStatus, setMidiStatus] = useState<MidiConnectionStatus>('idle');
  const [midiDevices, setMidiDevices] = useState<
    readonly MidiDeviceDescriptor[]
  >([]);
  const [selectedMidiDeviceId, setSelectedMidiDeviceId] =
    useState<string>('all');
  const [midiMappingMode, setMidiMappingMode] =
    useState<MidiMappingMode>('voicing');
  const [midiSustainActive, setMidiSustainActive] = useState<boolean>(false);
  const [activeMidiVertexKeys, setActiveMidiVertexKeys] = useState<
    ReadonlySet<string>
  >(() => new Set());
  const [lastMidiDisplay, setLastMidiDisplay] = useState<string | null>(null);

  // Multi-genre song player state
  const [selectedSongId, setSelectedSongId] = useState<string>(
    SONG_LIBRARY[0].id
  );
  const [isPlayingSong, setIsPlayingSong] = useState<boolean>(false);
  const [activeSongStepIndex, setActiveSongStepIndex] = useState<number | null>(
    null
  );
  const [songElapsedBeats, setSongElapsedBeats] = useState<number>(0);
  const [activeSongNodes, setActiveSongNodes] = useState<
    readonly ActiveSongNodeVisual[]
  >([]);

  // Refs for stable timers, Web Audio synth, Web MIDI service, and recording session
  const synthRef = useRef<HcpPolySynth | null>(null);
  const midiServiceRef = useRef<WebMidiHarmonicService | null>(null);
  const recordingSessionRef = useRef<RecordingSession | null>(null);
  const playbackTimersRef = useRef<number[]>([]);
  const playbackTickerRef = useRef<number | null>(null);
  const bridgeTimersRef = useRef<number[]>([]);
  const pluckTimerRef = useRef<number | null>(null);
  const arpCountersRef = useRef<{ step: number; hitOrdinal: number }>({
    step: 0,
    hitOrdinal: 0,
  });
  const songClockRef = useRef<{
    beat: number;
    lastWallMs: number;
    firedChordIndices: Set<number>;
    firedNoteIndices: Set<number>;
    firedDrumIndices: Set<number>;
  }>({
    beat: 0,
    lastWallMs: 0,
    firedChordIndices: new Set(),
    firedNoteIndices: new Set(),
    firedDrumIndices: new Set(),
  });

  const tuningConfig = useMemo<TuningConfig>(
    () => ({
      system: tuningSystem,
      refHz: concertRefHz,
      tonicPc: ((transposeSemitones % 12) + 12) % 12,
    }),
    [tuningSystem, concertRefHz, transposeSemitones]
  );

  const stateRef = useRef({
    currentCell,
    trailCells,
    mode,
    bpm,
    activeBounds,
    totalTransposeSemitones,
    tuningConfig,
    isRecording,
    hapticsEnabled,
    hapticsSupported,
  });

  useEffect(() => {
    stateRef.current = {
      currentCell,
      trailCells,
      mode,
      bpm,
      activeBounds,
      totalTransposeSemitones,
      tuningConfig,
      isRecording,
      hapticsEnabled,
      hapticsSupported,
    };
  }, [
    currentCell,
    trailCells,
    mode,
    bpm,
    activeBounds,
    totalTransposeSemitones,
    tuningConfig,
    isRecording,
    hapticsEnabled,
    hapticsSupported,
  ]);

  // Derived harmonic & algorithmic telemetry
  const chord = useMemo(
    () => detectChord(currentCell, mode, totalTransposeSemitones),
    [currentCell, mode, totalTransposeSemitones]
  );
  const sharedInfo = useMemo(
    () => computeSharedTones(previousCell, currentCell, mode),
    [previousCell, currentCell, mode]
  );
  const harmonicAnalysis = useMemo(
    () =>
      analyzeHarmonicCell(
        previousCell,
        currentCell,
        mode,
        totalTransposeSemitones
      ),
    [previousCell, currentCell, mode, totalTransposeSemitones]
  );
  const audioParams = useMemo(
    () => centroidToAudioParams(currentCell.centroid),
    [currentCell]
  );
  const adjacentOptions = useMemo(
    () =>
      getAdjacentCellOptions(
        currentCell,
        mode,
        activeBounds,
        totalTransposeSemitones
      ),
    [currentCell, mode, activeBounds, totalTransposeSemitones]
  );
  const arpPattern = useMemo(
    () => computeEuclideanPattern(arpHits, arpSteps),
    [arpHits, arpSteps]
  );
  const bridgeCells = useMemo(
    () => (bridgeResult?.found ? bridgeResult.steps.map((s) => s.cell) : []),
    [bridgeResult]
  );
  const boundedCells = useMemo(
    () => enumerateBoundedHcpCells(activeBounds),
    [activeBounds]
  );
  const currentSpectrumMatch = useMemo(() => {
    const spec = getSpectrumChordByIndex(spectrumIndex);
    return findBestHcpCellForSpectrumChord(
      spec,
      spectrumRootPc,
      mode,
      boundedCells,
      totalTransposeSemitones
    );
  }, [boundedCells, mode, spectrumIndex, spectrumRootPc, totalTransposeSemitones]);

  const spectrumLatticeMatchLabel = currentSpectrumMatch
    ? `Lattice Lock: ${currentSpectrumMatch.chordAnalysis.name} (${currentSpectrumMatch.matchPercent}%)`
    : null;

  const resolvedSong = useMemo(
    () => resolveSongOnLattice(getSongById(selectedSongId), graph, activeBounds),
    [selectedSongId, graph, activeBounds]
  );

  const scaleHighlightPcs = useMemo(
    () => getScalePitchClassSet(scaleId, scaleRootPc),
    [scaleId, scaleRootPc]
  );

  const scaleFit = useMemo(
    () =>
      computeCellScaleFit(
        currentCell,
        mode,
        scaleId,
        scaleRootPc,
        totalTransposeSemitones
      ),
    [currentCell, mode, scaleId, scaleRootPc, totalTransposeSemitones]
  );

  const scaleFitLabel = scaleFit.active
    ? `${scaleFit.fitPercent}% in ${scaleFit.scaleLabel}`
    : null;

  const intervalVectorLabel = useMemo(
    () => formatIntervalVector(chord.pitchClasses),
    [chord.pitchClasses]
  );

  const tuningCentsSummary = useMemo(() => {
    const offsets = chord.notes.map((n) =>
      computeCentsVs12Tet440(n.midi, tuningConfig)
    );
    const nonZero = offsets.filter((c) => c !== 0);
    if (nonZero.length === 0) {
      return `0c (${TUNING_SYSTEMS[tuningSystem].shortLabel} ${concertRefHz}Hz)`;
    }
    const minC = Math.min(...offsets);
    const maxC = Math.max(...offsets);
    const fmt = (c: number) => (c > 0 ? `+${c}c` : `${c}c`);
    return minC === maxC
      ? `${fmt(minC)} vs 12-TET 440`
      : `${fmt(minC)} to ${fmt(maxC)} vs 440`;
  }, [chord.notes, concertRefHz, tuningConfig, tuningSystem]);

  // Initialize Web Audio synth, Web MIDI harmonic mapping service, and Vibration capability check
  useEffect(() => {
    const synth = new HcpPolySynth();
    synthRef.current = synth;

    const midiService = new WebMidiHarmonicService({
      initialCell,
      initialMode: 'diatonic',
      synth,
    });
    midiServiceRef.current = midiService;

    const unsubscribeMidi = midiService.subscribe((snap) => {
      queueMicrotask(() => {
        setMidiStatus(snap.status);
        setMidiDevices(snap.devices);
        setSelectedMidiDeviceId(snap.selectedDeviceId);
        setMidiMappingMode(snap.mappingMode);
        setMidiSustainActive(snap.sustainActive);
        setActiveMidiVertexKeys(snap.activeVertexKeys);
        setLastMidiDisplay(snap.lastEventSummary);
      });
    });

    const canVibrate = isVibrationSupported();
    const detectedProfile = detectPlatformProfile();
    queueMicrotask(() => {
      setPlatformProfile(detectedProfile);
      if (canVibrate) {
        setHapticsSupported(true);
      }
    });

    // Cross-browser first-gesture Web Audio unlock (essential for iOS Safari / Android Chrome / macOS Safari)
    const unlockOnce = () => {
      synth.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      playbackTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (playbackTickerRef.current !== null) {
        window.clearInterval(playbackTickerRef.current);
      }
      bridgeTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (pluckTimerRef.current !== null) {
        window.clearTimeout(pluckTimerRef.current);
      }
      unsubscribeMidi();
      midiService.dispose();
      midiServiceRef.current = null;
      synth.dispose();
    };
  }, [initialCell]);

  // Keep Web MIDI frequency-mapping service & synth preset/echo synchronized
  useEffect(() => {
    midiServiceRef.current?.setActiveHarmonicContext(
      currentCell,
      mode,
      totalTransposeSemitones
    );
  }, [currentCell, mode, totalTransposeSemitones]);

  useEffect(() => {
    synthRef.current?.setVoicePreset(voicePreset);
  }, [voicePreset]);

  useEffect(() => {
    synthRef.current?.setSpatialEcho(spatialEcho);
  }, [spatialEcho]);

  useEffect(() => {
    synthRef.current?.setTuningConfig(tuningConfig);
  }, [tuningConfig]);

  const stopSong = useCallback(() => {
    setIsPlayingSong(false);
    setActiveSongStepIndex(null);
    setSongElapsedBeats(0);
    setActiveSongNodes([]);
  }, []);

  const stopPlayback = useCallback(() => {
    playbackTimersRef.current.forEach((id) => window.clearTimeout(id));
    playbackTimersRef.current = [];
    if (playbackTickerRef.current !== null) {
      window.clearInterval(playbackTickerRef.current);
      playbackTickerRef.current = null;
    }
    setIsPlayingBack(false);
    setPlaybackStepIndex(null);
    setPlaybackElapsedMs(0);
  }, []);

  const transitionToCell = useCallback(
    (
      nextCell: HcpCell,
      overrideMode?: HarmonicMode,
      options?: {
        skipRecording?: boolean;
        skipHaptic?: boolean;
        holdDurationSec?: number;
      }
    ) => {
      const activeMode = overrideMode ?? stateRef.current.mode;
      const prev = stateRef.current.currentCell;
      const beatSec = 60 / stateRef.current.bpm;
      const holdSec =
        options?.holdDurationSec ?? Math.max(0.45, beatSec * 1.15);

      if (prev.id !== nextCell.id) {
        setPreviousCell(prev);
        setTrailCells((old) => [prev, ...old].slice(0, 6));
      }

      setCurrentCell(nextCell);
      setHoveredAdjacent(null);
      setPulseSignal((n) => n + 1);

      synthRef.current?.playCell(
        nextCell,
        activeMode,
        holdSec,
        stateRef.current.totalTransposeSemitones
      );
      midiServiceRef.current?.setActiveHarmonicContext(
        nextCell,
        activeMode,
        stateRef.current.totalTransposeSemitones
      );

      if (!options?.skipHaptic) {
        triggerCellJumpHaptic(nextCell.type, stateRef.current.hapticsEnabled);
      }

      // Capture transition into active recording session
      if (
        !options?.skipRecording &&
        stateRef.current.isRecording &&
        recordingSessionRef.current
      ) {
        const updated = appendRecordedStep(
          recordingSessionRef.current,
          nextCell,
          activeMode,
          performance.now(),
          beatSec * 1000
        );
        recordingSessionRef.current = updated;
        setRecordedSteps(updated.steps);
      }
    },
    []
  );

  // Stop bridge playback helper
  const stopBridgePlayback = useCallback(() => {
    bridgeTimersRef.current.forEach((id) => window.clearTimeout(id));
    bridgeTimersRef.current = [];
    setIsPlayingBridge(false);
  }, []);

  // Step Next handler
  const handleStepNext = useCallback(() => {
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    synthRef.current?.unlock();
    const cur = stateRef.current.currentCell;
    const recentIds = [
      cur.id,
      ...stateRef.current.trailCells.slice(0, 3).map((c) => c.id),
    ];
    const next = pickNextWalkCell(
      cur,
      recentIds,
      stateRef.current.activeBounds
    );
    if (next) {
      transitionToCell(next);
    }
  }, [
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
    transitionToCell,
  ]);

  // Multi-genre Song Sequencer Loop (drives 3D HCP cells, sounding lattice note beacons, and Web Audio)
  useEffect(() => {
    if (!isPlayingSong) return;

    const song = resolvedSong.song;
    const clock = songClockRef.current;
    clock.lastWallMs = performance.now();

    const tick = () => {
      const now = performance.now();
      const dtSec = Math.min(0.12, Math.max(0, (now - clock.lastWallMs) / 1000));
      clock.lastWallMs = now;

      const curBpm = Math.max(40, Math.min(200, stateRef.current.bpm));
      const beatsPerSec = curBpm / 60;
      const prevBeat = clock.beat;
      let nextBeat = prevBeat + dtSec * beatsPerSec;

      if (nextBeat >= song.totalBeats) {
        nextBeat = nextBeat % song.totalBeats;
        clock.firedChordIndices.clear();
        clock.firedNoteIndices.clear();
        clock.firedDrumIndices.clear();
      }
      clock.beat = nextBeat;

      // 1. Trigger chord measure transitions onto the 3D HCP lattice
      for (let i = 0; i < resolvedSong.chordSteps.length; i++) {
        const step = resolvedSong.chordSteps[i];
        if (!clock.firedChordIndices.has(i) && step.beat <= nextBeat) {
          clock.firedChordIndices.add(i);
          setActiveSongStepIndex(i);
          if (song.mode !== stateRef.current.mode) {
            setMode(song.mode);
          }

          const prev = stateRef.current.currentCell;
          if (prev.id !== step.cell.id) {
            setPreviousCell(prev);
            setTrailCells((old) => [prev, ...old].slice(0, 6));
          }
          setCurrentCell(step.cell);
          setHoveredAdjacent(null);
          setPulseSignal((n) => n + 1);
          synthRef.current?.updateSpatialParams(step.cell);
          midiServiceRef.current?.setActiveHarmonicContext(step.cell, song.mode);
        }
      }

      // 2. Trigger individual melody, arpeggio, and bass note events
      for (let i = 0; i < resolvedSong.noteEvents.length; i++) {
        const ev = resolvedSong.noteEvents[i];
        if (!clock.firedNoteIndices.has(i) && ev.beat <= nextBeat) {
          clock.firedNoteIndices.add(i);
          const durSec = Math.max(0.08, ev.durationBeats / beatsPerSec);
          const activeCell =
            resolvedSong.chordSteps[ev.chordStepIndex]?.cell ??
            stateRef.current.currentCell;
          synthRef.current?.playSongNote(
            ev.frequency,
            durSec,
            ev.velocity,
            ev.timbre,
            activeCell
          );
        }
      }

      // 3. Trigger synthesized drum hits for Rap, Jazz, and Electronic tracks
      for (let i = 0; i < resolvedSong.drumEvents.length; i++) {
        const d = resolvedSong.drumEvents[i];
        if (!clock.firedDrumIndices.has(i) && d.beat <= nextBeat) {
          clock.firedDrumIndices.add(i);
          synthRef.current?.playDrumHit(d.drum, d.velocity);
        }
      }

      // 4. Compute currently sounding lattice vertices for live 3D graph visualization
      const sounding: ActiveSongNodeVisual[] = [];
      for (let i = 0; i < resolvedSong.noteEvents.length; i++) {
        const ev = resolvedSong.noteEvents[i];
        const visualDur = Math.max(0.28, Math.min(ev.durationBeats, 1.35));
        if (nextBeat >= ev.beat && nextBeat < ev.beat + visualDur) {
          sounding.push({
            key: ev.latticeVertexKey,
            fullName: ev.fullName,
            role: ev.role,
            midi: ev.midi,
          });
        }
      }

      setSongElapsedBeats(nextBeat);
      setActiveSongNodes(sounding);
    };

    // Fire beat 0 immediately so the first chord and note strike with zero lag
    tick();
    const timerId = window.setInterval(tick, 32);
    return () => window.clearInterval(timerId);
  }, [isPlayingSong, resolvedSong]);

  // Auto-Walk interval timer
  useEffect(() => {
    if (!isAutoWalking) return;
    const intervalMs = Math.max(240, Math.round((60 / bpm) * 1000));
    const timer = window.setInterval(() => {
      const cur = stateRef.current.currentCell;
      const recentIds = [
        cur.id,
        ...stateRef.current.trailCells.slice(0, 3).map((c) => c.id),
      ];
      const next = pickNextWalkCell(
        cur,
        recentIds,
        stateRef.current.activeBounds
      );
      if (next) {
        transitionToCell(next);
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isAutoWalking, bpm, transitionToCell]);

  // Euclidean Arpeggiator interval timer (8th-note grid synced to BPM)
  useEffect(() => {
    if (!arpEnabled) return;
    const stepMs = Math.max(95, Math.round(((60 / bpm) * 1000) / 2));

    const triggerStep = () => {
      const stepIdx = arpCountersRef.current.step % arpPattern.length;
      setArpStepIndex(stepIdx);
      if (arpPattern[stepIdx]) {
        const notes = getCellNotes(
          stateRef.current.currentCell,
          stateRef.current.mode,
          stateRef.current.totalTransposeSemitones
        );
        const note = selectArpNoteForHit(
          notes,
          arpCountersRef.current.hitOrdinal,
          arpDirection
        );
        arpCountersRef.current.hitOrdinal += 1;
        if (note) {
          const tunedFreq = midiToTunedFrequency(
            note.midi,
            stateRef.current.tuningConfig
          );
          synthRef.current?.pluckVertexNote(
            tunedFreq,
            Math.max(0.18, (stepMs / 1000) * 1.45),
            0.78,
            stateRef.current.currentCell
          );
          setActivePluckedVertexKey(note.key);
          if (pluckTimerRef.current !== null) {
            window.clearTimeout(pluckTimerRef.current);
          }
          pluckTimerRef.current = window.setTimeout(() => {
            setActivePluckedVertexKey(null);
          }, Math.min(260, Math.max(120, stepMs - 20)));
        }
      }
      arpCountersRef.current.step = (stepIdx + 1) % arpPattern.length;
    };

    triggerStep();
    const id = window.setInterval(triggerStep, stepMs);
    return () => window.clearInterval(id);
  }, [arpEnabled, arpPattern, arpDirection, bpm]);

  const handleToggleAutoWalk = useCallback(() => {
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    setIsSweepingSpectrum(false);
    setActiveSpectrumReadout(null);
    synthRef.current?.unlock();
    setIsAutoWalking((prev) => {
      const next = !prev;
      if (next) {
        // Sound the current cell immediately on starting auto-walk
        synthRef.current?.playCell(
          stateRef.current.currentCell,
          stateRef.current.mode,
          Math.max(0.45, (60 / stateRef.current.bpm) * 1.1),
          stateRef.current.totalTransposeSemitones
        );
        setPulseSignal((n) => n + 1);
      }
      return next;
    });
  }, [
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
  ]);

  const handleChangeMode = useCallback((nextMode: HarmonicMode) => {
    synthRef.current?.unlock();
    setMode(nextMode);
    setBridgeResult(null);
    synthRef.current?.playCell(
      stateRef.current.currentCell,
      nextMode,
      Math.max(0.6, (60 / stateRef.current.bpm) * 1.15),
      stateRef.current.totalTransposeSemitones
    );
    midiServiceRef.current?.setActiveHarmonicContext(
      stateRef.current.currentCell,
      nextMode,
      stateRef.current.totalTransposeSemitones
    );
    setPulseSignal((n) => n + 1);
    triggerHapticPattern(
      HAPTIC_PATTERNS.modeShift,
      stateRef.current.hapticsEnabled
    );
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      synthRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleSelectAdjacentCell = useCallback(
    (cell: HcpCell, source: '3d-click' | 'ui' = 'ui') => {
      if (isPlayingBack) stopPlayback();
      if (isPlayingSong) stopSong();
      if (isPlayingBridge) stopBridgePlayback();
      setIsSweepingSpectrum(false);
      setActiveSpectrumReadout(null);
      synthRef.current?.unlock();
      // 3D canvas clicks already fired Vibration API synchronously inside onPointerUp
      transitionToCell(cell, undefined, { skipHaptic: source === '3d-click' });
    },
    [
      isPlayingBack,
      isPlayingBridge,
      isPlayingSong,
      stopBridgePlayback,
      stopPlayback,
      stopSong,
      transitionToCell,
    ]
  );

  const handleResetOrigin = useCallback(() => {
    stopPlayback();
    stopSong();
    stopBridgePlayback();
    setIsSweepingSpectrum(false);
    setActiveSpectrumReadout(null);
    setIsAutoWalking(false);
    setPreviousCell(null);
    setTrailCells([]);
    setCurrentCell(initialCell);
    setBridgeResult(null);
    setPulseSignal((n) => n + 1);
    synthRef.current?.playCell(
      initialCell,
      stateRef.current.mode,
      1.0,
      stateRef.current.totalTransposeSemitones
    );
    triggerCellJumpHaptic(initialCell.type, stateRef.current.hapticsEnabled);
  }, [initialCell, stopBridgePlayback, stopPlayback, stopSong]);

  const handlePluckVertex = useCallback((note: VertexNoteInfo) => {
    synthRef.current?.unlock();
    const tunedFreq = midiToTunedFrequency(
      note.midi,
      stateRef.current.tuningConfig
    );
    synthRef.current?.pluckVertexNote(
      tunedFreq,
      0.52,
      0.88,
      stateRef.current.currentCell
    );
    setActivePluckedVertexKey(note.key);
    setPulseSignal((n) => n + 1);
    if (pluckTimerRef.current !== null) {
      window.clearTimeout(pluckTimerRef.current);
    }
    pluckTimerRef.current = window.setTimeout(() => {
      setActivePluckedVertexKey(null);
    }, 280);
  }, []);

  const handleChangeLatticeSpan = useCallback(
    (nextSpan: LatticeSpanId) => {
      const nextBounds = LATTICE_SPANS[nextSpan].bounds;
      setLatticeSpan(nextSpan);
      setBridgeResult(null);
      stopBridgePlayback();
      if (!isCellInBounds(stateRef.current.currentCell, nextBounds)) {
        setPreviousCell(null);
        setTrailCells([]);
        setCurrentCell(initialCell);
        setPulseSignal((n) => n + 1);
      }
    },
    [initialCell, stopBridgePlayback]
  );

  const handleToggleArp = useCallback(() => {
    synthRef.current?.unlock();
    setArpEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setArpStepIndex(null);
        setActivePluckedVertexKey(null);
      } else {
        arpCountersRef.current = { step: 0, hitOrdinal: 0 };
      }
      return next;
    });
  }, []);

  const auditionSpectrumChord = useCallback(
    (nextIndex: number, rootOverride?: number, holdSecOverride?: number) => {
      const clampedIdx = Math.max(
        0,
        Math.min(FULL_CHORD_SPECTRUM.length - 1, Math.round(nextIndex))
      );
      const targetRoot = rootOverride ?? spectrumRootPc;
      const spec = getSpectrumChordByIndex(clampedIdx);
      const voicing = buildSpectrumChordVoicing(
        spec,
        targetRoot,
        60 + octaveShift * 12
      );
      const match = findBestHcpCellForSpectrumChord(
        spec,
        targetRoot,
        stateRef.current.mode,
        boundedCells,
        stateRef.current.totalTransposeSemitones
      );

      setSpectrumIndex(clampedIdx);
      setActiveSpectrumReadout(
        `Spectrum ${spec.spectrumPercent}% · ${voicing.chordName} (${spec.label})`
      );

      if (match) {
        const prev = stateRef.current.currentCell;
        if (prev.id !== match.cell.id) {
          setPreviousCell(prev);
          setTrailCells((old) => [prev, ...old].slice(0, 6));
        }
        setCurrentCell(match.cell);
        setHoveredAdjacent(null);
        setPulseSignal((n) => n + 1);
        midiServiceRef.current?.setActiveHarmonicContext(
          match.cell,
          stateRef.current.mode,
          stateRef.current.totalTransposeSemitones
        );
      }

      const tunedFrequencies = voicing.midis.map((m) =>
        midiToTunedFrequency(m, stateRef.current.tuningConfig)
      );

      synthRef.current?.unlock();
      synthRef.current?.playSpectrumFrequencies(
        tunedFrequencies,
        holdSecOverride ?? Math.max(0.75, (60 / stateRef.current.bpm) * 1.3),
        match?.cell ?? stateRef.current.currentCell
      );
    },
    [boundedCells, octaveShift, spectrumRootPc]
  );

  const handleSelectSpectrumIndex = useCallback(
    (nextIndex: number) => {
      if (isPlayingBack) stopPlayback();
      if (isPlayingSong) stopSong();
      if (isPlayingBridge) stopBridgePlayback();
      setIsAutoWalking(false);
      setIsSweepingSpectrum(false);
      auditionSpectrumChord(nextIndex);
    },
    [
      auditionSpectrumChord,
      isPlayingBack,
      isPlayingBridge,
      isPlayingSong,
      stopBridgePlayback,
      stopPlayback,
      stopSong,
    ]
  );

  const handleChangeSpectrumRootPc = useCallback(
    (nextPc: number) => {
      setSpectrumRootPc(nextPc);
      auditionSpectrumChord(spectrumIndex, nextPc);
    },
    [auditionSpectrumChord, spectrumIndex]
  );

  const sweepIndexRef = useRef<number>(13);

  const handleToggleSweepSpectrum = useCallback(() => {
    if (isSweepingSpectrum) {
      setIsSweepingSpectrum(false);
      return;
    }
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    setIsAutoWalking(false);
    synthRef.current?.unlock();
    // Start sweep cleanly from beginning (0% -> 100%)
    sweepIndexRef.current = 0;
    auditionSpectrumChord(0, spectrumRootPc, Math.max(0.45, 60 / bpm));
    setIsSweepingSpectrum(true);
  }, [
    auditionSpectrumChord,
    bpm,
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    isSweepingSpectrum,
    spectrumRootPc,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
  ]);

  // Sequential Spectrum Sweep Effect (0% Pure Consonance -> 100% Cluster)
  useEffect(() => {
    if (!isSweepingSpectrum) return;
    const stepMs = Math.max(360, Math.round((60 / bpm) * 1000));
    const timer = window.setInterval(() => {
      const next = sweepIndexRef.current + 1;
      if (next >= FULL_CHORD_SPECTRUM.length) {
        setIsSweepingSpectrum(false);
        return;
      }
      sweepIndexRef.current = next;
      auditionSpectrumChord(next, spectrumRootPc, (stepMs / 1000) * 1.12);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [auditionSpectrumChord, bpm, isSweepingSpectrum, spectrumRootPc]);

  const handleBridgeToSpectrumChord = useCallback(() => {
    const spec = getSpectrumChordByIndex(spectrumIndex);
    setBridgeTargetRootPc(spectrumRootPc);
    setBridgeTargetQuality(spec.id);
    stopBridgePlayback();
    const res = findShortestVoiceLeadingBridge({
      startCell: stateRef.current.currentCell,
      targetRootPc: spectrumRootPc,
      targetQuality: spec.id,
      mode: stateRef.current.mode,
      bounds: stateRef.current.activeBounds,
      transposeSemitones: stateRef.current.totalTransposeSemitones,
    });
    setBridgeResult(res);
  }, [spectrumIndex, spectrumRootPc, stopBridgePlayback]);

  const handleComputeBridge = useCallback(() => {
    stopBridgePlayback();
    const res = findShortestVoiceLeadingBridge({
      startCell: stateRef.current.currentCell,
      targetRootPc: bridgeTargetRootPc,
      targetQuality: bridgeTargetQuality,
      mode: stateRef.current.mode,
      bounds: stateRef.current.activeBounds,
      transposeSemitones: stateRef.current.totalTransposeSemitones,
    });
    setBridgeResult(res);
  }, [bridgeTargetQuality, bridgeTargetRootPc, stopBridgePlayback]);

  const handlePlayBridge = useCallback(() => {
    if (isPlayingBridge) {
      stopBridgePlayback();
      return;
    }
    if (!bridgeResult?.found || bridgeResult.steps.length === 0) return;

    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    setIsAutoWalking(false);
    synthRef.current?.unlock();
    setIsPlayingBridge(true);

    const stepMs = Math.max(420, Math.round((60 / stateRef.current.bpm) * 1000));
    const timers: number[] = [];

    bridgeResult.steps.forEach((step, idx) => {
      const id = window.setTimeout(() => {
        transitionToCell(step.cell, stateRef.current.mode, {
          holdDurationSec: Math.max(0.45, (stepMs / 1000) * 1.1),
        });
      }, idx * stepMs);
      timers.push(id);
    });

    const endId = window.setTimeout(() => {
      setIsPlayingBridge(false);
    }, bridgeResult.steps.length * stepMs + 100);
    timers.push(endId);
    bridgeTimersRef.current = timers;
  }, [
    bridgeResult,
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
    transitionToCell,
  ]);

  const handleJumpToBridgeStep = useCallback(
    (stepIndex: number) => {
      const step = bridgeResult?.steps[stepIndex];
      if (!step) return;
      stopBridgePlayback();
      if (isPlayingBack) stopPlayback();
      if (isPlayingSong) stopSong();
      setIsAutoWalking(false);
      synthRef.current?.unlock();
      transitionToCell(step.cell);
    },
    [
      bridgeResult,
      isPlayingBack,
      isPlayingSong,
      stopBridgePlayback,
      stopPlayback,
      stopSong,
      transitionToCell,
    ]
  );

  const handleExportRecordingJson = useCallback(() => {
    if (recordedSteps.length === 0) return;
    const payload = buildLatticeRecordingExportPayload({
      latticeSpan,
      mode,
      tuningSystem,
      concertRefHz,
      transposeSemitones: totalTransposeSemitones,
      bpm,
      steps: recordedSteps,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hcp-tonnetz-progression.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [
    bpm,
    concertRefHz,
    latticeSpan,
    mode,
    recordedSteps,
    totalTransposeSemitones,
    tuningSystem,
  ]);

  const handleExportMidiFile = useCallback(
    (source: 'recorded' | 'bridge') => {
      let bytes: Uint8Array | null = null;
      let filename = 'hcp-tonnetz.mid';

      if (source === 'recorded') {
        if (recordedSteps.length === 0) return;
        bytes = buildMidiFromRecordedSteps(
          recordedSteps,
          bpm,
          totalTransposeSemitones
        );
        filename = 'hcp-tonnetz-recorded.mid';
      } else {
        if (!bridgeResult?.found || bridgeResult.steps.length === 0) return;
        const stepMs = Math.max(420, Math.round((60 / bpm) * 1000));
        const blocks: MidiChordBlock[] = bridgeResult.steps.map((s, idx) => ({
          cell: s.cell,
          mode,
          offsetMs: idx * stepMs,
          durationMs: stepMs,
        }));
        bytes = buildStandardMidiFile(blocks, bpm, totalTransposeSemitones);
        filename = 'hcp-tonnetz-bridge.mid';
      }

      if (!bytes) return;
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const blob = new Blob([copy.buffer], { type: 'audio/midi' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },
    [bpm, bridgeResult, mode, recordedSteps, totalTransposeSemitones]
  );

  const playEarTargetChord = useCallback((q: EarQuizQuestion) => {
    const voicing = buildSpectrumChordVoicing(q.targetChord, q.rootPc, 60);
    const tunedFrequencies = voicing.midis.map((m) =>
      midiToTunedFrequency(m, stateRef.current.tuningConfig)
    );
    synthRef.current?.unlock();
    synthRef.current?.playSpectrumFrequencies(
      tunedFrequencies,
      1.15,
      stateRef.current.currentCell
    );
  }, []);

  const handlePlayEarQuestion = useCallback(() => {
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    setIsAutoWalking(false);
    setIsSweepingSpectrum(false);
    playEarTargetChord(earQuestion);
  }, [
    earQuestion,
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    playEarTargetChord,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
  ]);

  const handleAnswerEarQuestion = useCallback(
    (chordId: string) => {
      if (earAnsweredId !== null) return;
      const isCorrect = chordId === earQuestion.targetChord.id;
      setEarAnsweredId(chordId);
      setEarStats((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
        streak: isCorrect ? prev.streak + 1 : 0,
      }));
      playEarTargetChord(earQuestion);
    },
    [earAnsweredId, earQuestion, playEarTargetChord]
  );

  const handleNextEarQuestion = useCallback(() => {
    const nextQ = generateEarQuizQuestion(earDifficulty);
    setEarQuestion(nextQ);
    setEarAnsweredId(null);
    playEarTargetChord(nextQ);
  }, [earDifficulty, playEarTargetChord]);

  const handleChangeEarDifficulty = useCallback(
    (nextDiff: EarQuizDifficulty) => {
      setEarDifficulty(nextDiff);
      const nextQ = generateEarQuizQuestion(nextDiff);
      setEarQuestion(nextQ);
      setEarAnsweredId(null);
    },
    []
  );

  // State-Based Recording: Start / Stop
  const handleToggleRecord = useCallback(() => {
    synthRef.current?.unlock();
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();

    if (!isRecording) {
      const beatMs = (60 / stateRef.current.bpm) * 1000;
      const session = createRecordingSession(
        stateRef.current.currentCell,
        stateRef.current.mode,
        performance.now(),
        beatMs
      );
      recordingSessionRef.current = session;
      setRecordedSteps(session.steps);
      setIsRecording(true);
      synthRef.current?.playCell(
        stateRef.current.currentCell,
        stateRef.current.mode,
        Math.max(0.55, beatMs / 1000),
        stateRef.current.totalTransposeSemitones
      );
      triggerHapticPattern(
        HAPTIC_PATTERNS.recordToggle,
        stateRef.current.hapticsEnabled
      );
    } else {
      if (recordingSessionRef.current) {
        const beatMs = (60 / stateRef.current.bpm) * 1000;
        const finalSteps = finalizeRecordingSession(
          recordingSessionRef.current,
          performance.now(),
          beatMs
        );
        setRecordedSteps(finalSteps);
      }
      recordingSessionRef.current = null;
      setIsRecording(false);
      triggerHapticPattern(
        HAPTIC_PATTERNS.modeShift,
        stateRef.current.hapticsEnabled
      );
    }
  }, [isPlayingBack, isPlayingSong, isRecording, stopPlayback, stopSong]);

  // Multi-Genre Song Player Handlers
  const startSongFromBeat = useCallback(
    (songId: string, startBeat = 0) => {
      const songDef = getSongById(songId);
      stopPlayback();
      stopBridgePlayback();
      setIsSweepingSpectrum(false);
      setActiveSpectrumReadout(null);
      setIsAutoWalking(false);
      if (arpEnabled) {
        setArpEnabled(false);
        setArpStepIndex(null);
      }
      if (isRecording) {
        recordingSessionRef.current = null;
        setIsRecording(false);
      }
      synthRef.current?.unlock();
      synthRef.current?.stopAll();

      setBpm(songDef.bpm);
      setMode(songDef.mode);

      const clock = songClockRef.current;
      clock.beat = startBeat;
      clock.lastWallMs = performance.now();
      clock.firedChordIndices.clear();
      clock.firedNoteIndices.clear();
      clock.firedDrumIndices.clear();

      // Mark earlier events as fired if jumping into middle of a song
      if (startBeat > 0) {
        const res = resolveSongOnLattice(songDef, graph, activeBounds);
        res.chordSteps.forEach((s, idx) => {
          if (s.beat < startBeat) clock.firedChordIndices.add(idx);
        });
        res.noteEvents.forEach((n, idx) => {
          if (n.beat < startBeat) clock.firedNoteIndices.add(idx);
        });
        res.drumEvents.forEach((d, idx) => {
          if (d.beat < startBeat) clock.firedDrumIndices.add(idx);
        });
      }

      setSongElapsedBeats(startBeat);
      setIsPlayingSong(true);
    },
    [
      activeBounds,
      arpEnabled,
      graph,
      isRecording,
      stopBridgePlayback,
      stopPlayback,
    ]
  );

  const handleSelectSong = useCallback(
    (songId: string) => {
      setSelectedSongId(songId);
      const songDef = getSongById(songId);
      if (isPlayingSong) {
        startSongFromBeat(songId, 0);
      } else {
        setBpm(songDef.bpm);
        setMode(songDef.mode);
      }
    },
    [isPlayingSong, startSongFromBeat]
  );

  const handleTogglePlaySong = useCallback(() => {
    if (isPlayingSong) {
      stopSong();
      synthRef.current?.stopAll();
    } else {
      startSongFromBeat(selectedSongId, 0);
    }
  }, [isPlayingSong, selectedSongId, startSongFromBeat, stopSong]);

  const handleJumpToSongStep = useCallback(
    (stepIndex: number) => {
      const step = resolvedSong.chordSteps[stepIndex];
      if (!step) return;
      startSongFromBeat(selectedSongId, step.beat);
    },
    [resolvedSong.chordSteps, selectedSongId, startSongFromBeat]
  );

  // State-Based Playback along exact recorded chord timing
  const handleTogglePlayback = useCallback(() => {
    if (isPlayingBack) {
      stopPlayback();
      return;
    }
    if (recordedSteps.length === 0 || isRecording) return;

    setIsAutoWalking(false);
    if (isPlayingSong) stopSong();
    synthRef.current?.unlock();
    setIsPlayingBack(true);
    setPlaybackElapsedMs(0);

    const totalMs = getTotalRecordingDurationMs(recordedSteps);
    const startWall = performance.now();

    const timers: number[] = [];
    recordedSteps.forEach((step) => {
      const id = window.setTimeout(() => {
        setPlaybackStepIndex(step.index);
        if (step.mode !== stateRef.current.mode) {
          setMode(step.mode);
        }
        transitionToCell(step.cell, step.mode, {
          skipRecording: true,
          holdDurationSec: Math.max(0.35, (step.durationMs / 1000) * 1.08),
        });
      }, step.offsetMs);
      timers.push(id);
    });

    const endTimer = window.setTimeout(() => {
      stopPlayback();
    }, totalMs + 120);
    timers.push(endTimer);
    playbackTimersRef.current = timers;

    playbackTickerRef.current = window.setInterval(() => {
      setPlaybackElapsedMs(
        Math.min(totalMs, Math.round(performance.now() - startWall))
      );
    }, 60);
  }, [
    isPlayingBack,
    isPlayingSong,
    isRecording,
    recordedSteps,
    stopPlayback,
    stopSong,
    transitionToCell,
  ]);

  const handleClearRecording = useCallback(() => {
    stopPlayback();
    recordingSessionRef.current = null;
    setRecordedSteps([]);
  }, [stopPlayback]);

  const handleJumpToRecordedStep = useCallback(
    (step: RecordedStep) => {
      if (isPlayingBack) stopPlayback();
      setIsAutoWalking(false);
      synthRef.current?.unlock();
      if (step.mode !== stateRef.current.mode) {
        setMode(step.mode);
      }
      transitionToCell(step.cell, step.mode, { skipRecording: true });
    },
    [isPlayingBack, stopPlayback, transitionToCell]
  );

  const handleConnectMidi = useCallback(async () => {
    synthRef.current?.unlock();
    await midiServiceRef.current?.connect();
  }, []);

  const handleSelectMidiDevice = useCallback((deviceId: string) => {
    midiServiceRef.current?.setSelectedDeviceId(deviceId);
  }, []);

  const handleChangeMidiMappingMode = useCallback(
    (mappingMode: MidiMappingMode) => {
      midiServiceRef.current?.setMappingMode(mappingMode);
    },
    []
  );

  // Keyboard shortcuts:
  // Space (Auto-Walk), Right Arrow (Step Next), H (Hide/Show Dock), M (Mute), R (Reset Camera),
  // 1-8 (Jump Neighbor), Z X C V B N (Pluck active cell voices 1-6)
  useEffect(() => {
    const PLUCK_KEYS = ['z', 'x', 'c', 'v', 'b', 'n'];

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      const lower = e.key.toLowerCase();
      const pluckIdx = PLUCK_KEYS.indexOf(lower);
      if (pluckIdx !== -1) {
        const note = chord.notes[pluckIdx];
        if (note) {
          e.preventDefault();
          handlePluckVertex(note);
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleAutoWalk();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleStepNext();
      } else if (lower === 'h') {
        setDockCollapsed((prev) => !prev);
      } else if (lower === 'm') {
        handleToggleMute();
      } else if (lower === 'r') {
        setResetCameraSignal((n) => n + 1);
      } else if (e.key >= '1' && e.key <= '8') {
        const idx = Number(e.key) - 1;
        const opt = adjacentOptions[idx];
        if (opt) {
          handleSelectAdjacentCell(opt.cell);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    adjacentOptions,
    chord.notes,
    handlePluckVertex,
    handleSelectAdjacentCell,
    handleStepNext,
    handleToggleAutoWalk,
    handleToggleMute,
  ]);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#07090F]">
      <HcpLatticeScene
        graph={graph}
        currentCell={currentCell}
        adjacentOptions={adjacentOptions}
        trailCells={trailCells}
        bridgeCells={bridgeCells}
        retainedPitchClasses={sharedInfo.retainedPitchClassSet}
        activeMidiVertexKeys={activeMidiVertexKeys}
        activePluckedVertexKey={activePluckedVertexKey}
        scaleHighlightPcs={scaleHighlightPcs}
        activeSongNodes={activeSongNodes}
        mode={mode}
        transposeSemitones={totalTransposeSemitones}
        showAxisGuides={showAxisGuides}
        hoveredAdjacentId={hoveredAdjacent?.cell.id ?? null}
        hapticsEnabled={hapticsEnabled}
        resetCameraSignal={resetCameraSignal}
        pulseSignal={pulseSignal}
        onSelectAdjacentCell={handleSelectAdjacentCell}
        onHoverAdjacentCell={setHoveredAdjacent}
        onPluckVertex={handlePluckVertex}
      />

      <TonnetzHud
        currentCell={currentCell}
        chord={chord}
        sharedPitchClasses={sharedInfo.sharedPitchClasses}
        hasPreviousCell={previousCell !== null}
        retainedPitchClasses={sharedInfo.retainedPitchClassSet}
        audioParams={audioParams}
        adjacentOptions={adjacentOptions}
        hoveredAdjacent={hoveredAdjacent}
        mode={mode}
        bpm={bpm}
        isAutoWalking={isAutoWalking}
        isMuted={isMuted}
        hapticsEnabled={hapticsEnabled}
        hapticsSupported={hapticsSupported}
        dockCollapsed={dockCollapsed}
        trailCount={trailCells.length}
        isRecording={isRecording}
        isPlayingBack={isPlayingBack}
        recordedSteps={recordedSteps}
        playbackStepIndex={playbackStepIndex}
        playbackElapsedMs={playbackElapsedMs}
        midiStatus={midiStatus}
        midiDevices={midiDevices}
        selectedMidiDeviceId={selectedMidiDeviceId}
        midiMappingMode={midiMappingMode}
        midiSustainActive={midiSustainActive}
        lastMidiDisplay={lastMidiDisplay}
        songs={SONG_LIBRARY}
        selectedSongId={selectedSongId}
        isPlayingSong={isPlayingSong}
        songChordSteps={resolvedSong.chordSteps}
        activeSongStepIndex={activeSongStepIndex}
        songElapsedBeats={songElapsedBeats}
        activeSongNodes={activeSongNodes}
        studioOpen={studioOpen}
        harmonicAnalysis={harmonicAnalysis}
        totalTransposeSemitones={totalTransposeSemitones}
        latticeSpanLabel={LATTICE_SPANS[latticeSpan].shortLabel}
        tuningLabel={`${TUNING_SYSTEMS[tuningSystem].shortLabel} ${concertRefHz}Hz`}
        scaleBadgeLabel={scaleFitLabel}
        platformProfile={platformProfile}
        activePluckedVertexKey={activePluckedVertexKey}
        activeSpectrumReadout={activeSpectrumReadout}
        onToggleStudio={() => setStudioOpen((v) => !v)}
        onPluckNote={handlePluckVertex}
        onToggleAutoWalk={handleToggleAutoWalk}
        onStepNext={handleStepNext}
        onChangeMode={handleChangeMode}
        onChangeBpm={setBpm}
        onToggleMute={handleToggleMute}
        onToggleHaptics={() => setHapticsEnabled((v) => !v)}
        onResetCamera={() => setResetCameraSignal((n) => n + 1)}
        onResetOrigin={handleResetOrigin}
        onToggleDock={() => setDockCollapsed((v) => !v)}
        onSelectAdjacentCell={handleSelectAdjacentCell}
        onHoverAdjacentOption={setHoveredAdjacent}
        onToggleRecord={handleToggleRecord}
        onTogglePlayback={handleTogglePlayback}
        onClearRecording={handleClearRecording}
        onJumpToRecordedStep={handleJumpToRecordedStep}
        onConnectMidi={handleConnectMidi}
        onSelectMidiDevice={handleSelectMidiDevice}
        onChangeMidiMappingMode={handleChangeMidiMappingMode}
        onSelectSong={handleSelectSong}
        onTogglePlaySong={handleTogglePlaySong}
        onJumpToSongStep={handleJumpToSongStep}
      />

      <StudioDrawer
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        latticeSpan={latticeSpan}
        onChangeLatticeSpan={handleChangeLatticeSpan}
        transposeSemitones={transposeSemitones}
        onChangeTransposeSemitones={(semis) => {
          stopBridgePlayback();
          setBridgeResult(null);
          setTransposeSemitones(semis);
        }}
        octaveShift={octaveShift}
        onChangeOctaveShift={(oct) => {
          stopBridgePlayback();
          setBridgeResult(null);
          setOctaveShift(oct);
        }}
        showAxisGuides={showAxisGuides}
        onToggleAxisGuides={() => setShowAxisGuides((v) => !v)}
        tuningSystem={tuningSystem}
        onChangeTuningSystem={(sys) => {
          setTuningSystem(sys);
          const nextCfg: TuningConfig = {
            system: sys,
            refHz: concertRefHz,
            tonicPc: ((transposeSemitones % 12) + 12) % 12,
          };
          synthRef.current?.setTuningConfig(nextCfg);
          synthRef.current?.unlock();
          synthRef.current?.playCell(
            stateRef.current.currentCell,
            stateRef.current.mode,
            0.75,
            stateRef.current.totalTransposeSemitones
          );
        }}
        concertRefHz={concertRefHz}
        onChangeConcertRefHz={(hz) => {
          setConcertRefHz(hz);
          const nextCfg: TuningConfig = {
            system: tuningSystem,
            refHz: hz,
            tonicPc: ((transposeSemitones % 12) + 12) % 12,
          };
          synthRef.current?.setTuningConfig(nextCfg);
          synthRef.current?.unlock();
          synthRef.current?.playCell(
            stateRef.current.currentCell,
            stateRef.current.mode,
            0.75,
            stateRef.current.totalTransposeSemitones
          );
        }}
        scaleId={scaleId}
        onChangeScaleId={setScaleId}
        scaleRootPc={scaleRootPc}
        onChangeScaleRootPc={setScaleRootPc}
        scaleFitLabel={scaleFitLabel}
        intervalVectorLabel={intervalVectorLabel}
        tuningCentsSummary={tuningCentsSummary}
        voicePreset={voicePreset}
        onChangeVoicePreset={setVoicePreset}
        spatialEcho={spatialEcho}
        onToggleSpatialEcho={() => setSpatialEcho((v) => !v)}
        arpEnabled={arpEnabled}
        onToggleArp={handleToggleArp}
        arpHits={arpHits}
        onChangeArpHits={setArpHits}
        arpSteps={arpSteps}
        onChangeArpSteps={setArpSteps}
        arpDirection={arpDirection}
        onChangeArpDirection={setArpDirection}
        arpPattern={arpPattern}
        arpStepIndex={arpStepIndex}
        spectrumRootPc={spectrumRootPc}
        onChangeSpectrumRootPc={handleChangeSpectrumRootPc}
        spectrumIndex={spectrumIndex}
        onSelectSpectrumIndex={handleSelectSpectrumIndex}
        isSweepingSpectrum={isSweepingSpectrum}
        onToggleSweepSpectrum={handleToggleSweepSpectrum}
        spectrumLatticeMatchLabel={spectrumLatticeMatchLabel}
        onBridgeToSpectrumChord={handleBridgeToSpectrumChord}
        bridgeTargetRootPc={bridgeTargetRootPc}
        onChangeBridgeTargetRootPc={setBridgeTargetRootPc}
        bridgeTargetQuality={bridgeTargetQuality}
        onChangeBridgeTargetQuality={setBridgeTargetQuality}
        bridgeResult={bridgeResult}
        isPlayingBridge={isPlayingBridge}
        onComputeBridge={handleComputeBridge}
        onPlayBridge={handlePlayBridge}
        onJumpToBridgeStep={handleJumpToBridgeStep}
        onClearBridge={() => {
          stopBridgePlayback();
          setBridgeResult(null);
        }}
        recordedSteps={recordedSteps}
        onExportRecordingJson={handleExportRecordingJson}
        onExportMidiFile={handleExportMidiFile}
        earDifficulty={earDifficulty}
        onChangeEarDifficulty={handleChangeEarDifficulty}
        earQuestion={earQuestion}
        earAnsweredId={earAnsweredId}
        earStats={earStats}
        onPlayEarQuestion={handlePlayEarQuestion}
        onAnswerEarQuestion={handleAnswerEarQuestion}
        onNextEarQuestion={handleNextEarQuestion}
        platformProfile={platformProfile}
      />
    </main>
  );
}
```

### File: `components/HcpLatticeScene.tsx`

```tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AdjacentCellOption,
  HarmonicMode,
  HcpCell,
  LatticeGraph,
  VertexNoteInfo,
  coordKey,
  getCellNotes,
  midiToPitchClass,
  pitchSemitones,
  toCartesian,
} from '@/lib/hcp';
import { triggerCellJumpHaptic } from '@/lib/haptics';
import { ActiveSongNodeVisual } from '@/lib/songs';

const LATTICE_SCALE = 1.75;

// Pre-allocated module-scope scratch objects (zero GC inside render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecMid = new THREE.Vector3();
const _vecDir = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _upVec = new THREE.Vector3(0, 1, 0);
const _color = new THREE.Color();

export interface HcpLatticeSceneProps {
  graph: LatticeGraph;
  currentCell: HcpCell;
  adjacentOptions: readonly AdjacentCellOption[];
  trailCells: readonly HcpCell[];
  bridgeCells: readonly HcpCell[];
  retainedPitchClasses: ReadonlySet<number>;
  activeMidiVertexKeys: ReadonlySet<string>;
  activePluckedVertexKey: string | null;
  scaleHighlightPcs: ReadonlySet<number>;
  activeSongNodes: readonly ActiveSongNodeVisual[];
  mode: HarmonicMode;
  transposeSemitones: number;
  showAxisGuides: boolean;
  hoveredAdjacentId: string | null;
  hapticsEnabled: boolean;
  resetCameraSignal: number;
  pulseSignal: number;
  onSelectAdjacentCell: (cell: HcpCell, source?: '3d-click' | 'ui') => void;
  onHoverAdjacentCell: (option: AdjacentCellOption | null) => void;
  onPluckVertex: (note: VertexNoteInfo) => void;
}

function toScenePos(
  coord: readonly [number, number, number],
  out: THREE.Vector3
): THREE.Vector3 {
  const [x, y, z] = toCartesian(coord[0], coord[1], coord[2]);
  return out.set(x * LATTICE_SCALE, y * LATTICE_SCALE, z * LATTICE_SCALE);
}

function cartesianToScenePos(
  cart: readonly [number, number, number],
  out: THREE.Vector3
): THREE.Vector3 {
  return out.set(
    cart[0] * LATTICE_SCALE,
    cart[1] * LATTICE_SCALE,
    cart[2] * LATTICE_SCALE
  );
}

function buildCellFaceGeometry(cell: HcpCell): THREE.BufferGeometry {
  const positions: number[] = [];
  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();

  for (const [i0, i1, i2] of cell.faces) {
    toScenePos(cell.vertices[i0], p0);
    toScenePos(cell.vertices[i1], p1);
    toScenePos(cell.vertices[i2], p2);
    positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geo.computeVertexNormals();
  return geo;
}

function buildCellEdgeLineGeometry(cell: HcpCell): THREE.BufferGeometry {
  const positions: number[] = [];
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();

  for (const [i, j] of cell.edges) {
    toScenePos(cell.vertices[i], pA);
    toScenePos(cell.vertices[j], pB);
    positions.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  return geo;
}

function createStageGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);

    // Subtle radial falloff glow
    const grad = ctx.createRadialGradient(cx, cy, 24, cx, cy, size * 0.48);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
    grad.addColorStop(0.55, 'rgba(30, 41, 59, 0.06)');
    grad.addColorStop(1, 'rgba(7, 9, 15, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Concentric precision rings
    const radii = [110, 210, 310, 410, 470];
    radii.forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 2 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(148, 163, 184, 0.09)';
      ctx.lineWidth = idx === 2 ? 1.5 : 1;
      ctx.stroke();
    });

    // 12 radial pitch-class spokes
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 110, cy + Math.sin(ang) * 110);
      ctx.lineTo(cx + Math.cos(ang) * 470, cy + Math.sin(ang) * 470);
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createNoteLabelTexture(
  label: string,
  accentHex: string,
  isRetained: boolean,
  isMidiActive: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const width = 160;
  const height = 76;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    const r = 12;
    const x = 6;
    const y = 6;
    const w = width - 12;
    const h = height - 12;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = isMidiActive
      ? 'rgba(14, 116, 144, 0.94)'
      : 'rgba(9, 13, 22, 0.90)';
    ctx.fill();

    ctx.lineWidth = isMidiActive ? 3 : 2;
    ctx.strokeStyle = isMidiActive
      ? '#67E8F9'
      : isRetained
        ? '#34D399'
        : accentHex;
    ctx.stroke();

    ctx.font = '600 32px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(label, width / 2, height / 2 + 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function disposeGroupChildren(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) {
        (obj as THREE.Mesh).geometry.dispose();
      }
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) {
        mat.forEach((m) => {
          if ('map' in m && m.map) (m.map as THREE.Texture).dispose();
          m.dispose();
        });
      } else if (mat) {
        if ('map' in mat && mat.map) (mat.map as THREE.Texture).dispose();
        mat.dispose();
      }
    });
  }
}

export default function HcpLatticeScene({
  graph,
  currentCell,
  adjacentOptions,
  trailCells,
  bridgeCells,
  retainedPitchClasses,
  activeMidiVertexKeys,
  activePluckedVertexKey,
  scaleHighlightPcs,
  activeSongNodes,
  mode,
  transposeSemitones,
  showAxisGuides,
  hoveredAdjacentId,
  hapticsEnabled,
  resetCameraSignal,
  pulseSignal,
  onSelectAdjacentCell,
  onHoverAdjacentCell,
  onPluckVertex,
}: HcpLatticeSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Store latest props & callbacks in refs so the WebGLRenderer mounts once and never resets
  const propsRef = useRef({
    graph,
    currentCell,
    adjacentOptions,
    trailCells,
    bridgeCells,
    retainedPitchClasses,
    activeMidiVertexKeys,
    activePluckedVertexKey,
    scaleHighlightPcs,
    activeSongNodes,
    mode,
    transposeSemitones,
    showAxisGuides,
    hoveredAdjacentId,
    hapticsEnabled,
    onSelectAdjacentCell,
    onHoverAdjacentCell,
    onPluckVertex,
  });

  useEffect(() => {
    propsRef.current = {
      graph,
      currentCell,
      adjacentOptions,
      trailCells,
      bridgeCells,
      retainedPitchClasses,
      activeMidiVertexKeys,
      activePluckedVertexKey,
      scaleHighlightPcs,
      activeSongNodes,
      mode,
      transposeSemitones,
      showAxisGuides,
      hoveredAdjacentId,
      hapticsEnabled,
      onSelectAdjacentCell,
      onHoverAdjacentCell,
      onPluckVertex,
    };
  }, [
    graph,
    currentCell,
    adjacentOptions,
    trailCells,
    bridgeCells,
    retainedPitchClasses,
    activeMidiVertexKeys,
    activePluckedVertexKey,
    scaleHighlightPcs,
    activeSongNodes,
    mode,
    transposeSemitones,
    showAxisGuides,
    hoveredAdjacentId,
    hapticsEnabled,
    onSelectAdjacentCell,
    onHoverAdjacentCell,
    onPluckVertex,
  ]);

  const sceneApiRef = useRef<{
    rebuildLatticeBackdrop: () => void;
    rebuildDynamicGroups: () => void;
    updateHoverStyling: (hoveredId: string | null) => void;
    triggerPulse: () => void;
    resetCamera: () => void;
    requestRender: () => void;
  } | null>(null);

  // One-time WebGL & Three.js scene initialization
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL via GPU renderer string (never user agent)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
        preserveDrawingBuffer: true,
      });
    } catch {
      queueMicrotask(() => {
        setWebglError('WebGL is unavailable in this browser context.');
      });
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.userSelect = 'none';
    renderer.domElement.setAttribute('data-testid', 'hcp-webgl-canvas');
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090f);
    scene.fog = new THREE.FogExp2(0x07090f, 0.036);

    // Studio environment map via RoomEnvironment on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Camera positioned for dramatic 3D perspective over the HCP crystal
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(3.9, 3.3, 6.4);
    const defaultTarget = new THREE.Vector3(0.45, 0.25, 0.05);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.minDistance = 2.6;
    controls.maxDistance = 18.0;
    controls.autoRotate = false;
    controls.update();

    // 3-point warm/cool studio lighting rig + active cell accent point light
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0b1120, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.35);
    keyLight.position.set(7, 10, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.72);
    rimLight.position.set(-8, 4, -7);
    scene.add(rimLight);

    const cellAccentLight = new THREE.PointLight(0x22d3ee, 2.2, 8, 1.5);
    scene.add(cellAccentLight);

    // Subtle grounded architectural coordinate stage below lattice
    const stageTexture = createStageGridTexture(maxAnisotropy);
    const stageMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 13.5),
      new THREE.MeshBasicMaterial({
        map: stageTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    );
    stageMesh.rotation.x = -Math.PI / 2;
    stageMesh.position.set(0.3, -3.75, 0);
    scene.add(stageMesh);

    // Dynamic lattice backdrop & axis guides (rebuilt cleanly only when graph span or axis guide toggle changes)
    const latticeBackdropGroup = new THREE.Group();
    const axisGuidesGroup = new THREE.Group();
    scene.add(latticeBackdropGroup);
    scene.add(axisGuidesGroup);

    const nodeGeo = new THREE.SphereGeometry(0.084, 18, 14);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.24,
      metalness: 0.52,
      emissive: 0x1e293b,
      emissiveIntensity: 0.72,
    });
    const latticeEdgesMat = new THREE.LineBasicMaterial({
      color: 0x4b6282,
      transparent: true,
      opacity: 0.32,
    });
    let nodeInstances: THREE.InstancedMesh | null = null;

    function rebuildLatticeBackdrop() {
      const {
        graph: curGraph,
        showAxisGuides: showGuides,
        scaleHighlightPcs: scalePcs,
        mode: curMode,
        transposeSemitones: curTranspose,
      } = propsRef.current;

      disposeGroupChildren(latticeBackdropGroup);
      disposeGroupChildren(axisGuidesGroup);
      nodeInstances = null;

      // 1. Merged lattice edges
      const edgePositions = new Float32Array(curGraph.edges.length * 6);
      for (let i = 0; i < curGraph.edges.length; i++) {
        const [idxA, idxB] = curGraph.edges[i];
        const pA = curGraph.cartesianPositions[idxA];
        const pB = curGraph.cartesianPositions[idxB];
        edgePositions[i * 6 + 0] = pA[0] * LATTICE_SCALE;
        edgePositions[i * 6 + 1] = pA[1] * LATTICE_SCALE;
        edgePositions[i * 6 + 2] = pA[2] * LATTICE_SCALE;
        edgePositions[i * 6 + 3] = pB[0] * LATTICE_SCALE;
        edgePositions[i * 6 + 4] = pB[1] * LATTICE_SCALE;
        edgePositions[i * 6 + 5] = pB[2] * LATTICE_SCALE;
      }
      const edgesGeo = new THREE.BufferGeometry();
      edgesGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(edgePositions, 3)
      );
      latticeBackdropGroup.add(new THREE.LineSegments(edgesGeo, latticeEdgesMat));

      // 2. InstancedMesh for all lattice nodes in current span (colored by Scale Overlay if active)
      const inst = new THREE.InstancedMesh(
        nodeGeo,
        nodeMat,
        curGraph.nodes.length
      );
      const hasScaleFilter = scalePcs.size > 0;
      for (let i = 0; i < curGraph.nodes.length; i++) {
        const coord = curGraph.nodes[i];
        const pc = midiToPitchClass(
          60 + pitchSemitones(coord[0], coord[1], coord[2], curMode) + curTranspose
        );
        const inScale = hasScaleFilter && scalePcs.has(pc);
        cartesianToScenePos(curGraph.cartesianPositions[i], _vecA);
        _quat.identity();
        const s = hasScaleFilter ? (inScale ? 1.24 : 0.72) : 1.0;
        _scale.set(s, s, s);
        _mat4.compose(_vecA, _quat, _scale);
        inst.setMatrixAt(i, _mat4);
        inst.setColorAt(
          i,
          _color.setHex(
            hasScaleFilter ? (inScale ? 0x34d399 : 0x334155) : 0x64748b
          )
        );
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.computeBoundingSphere();
      latticeBackdropGroup.add(inst);
      nodeInstances = inst;

      // 3. Optional Musical Dimension Axis Guides (+Fifths X, +Thirds Y, +Octave/Mode Z)
      if (showGuides) {
        const axes: {
          dir: [number, number, number];
          color: number;
          css: string;
          label: string;
        }[] = [
          { dir: [4.2, 0, 0], color: 0x38bdf8, css: '#38BDF8', label: 'X · Fifths' },
          { dir: [0, 3.8, 0], color: 0x34d399, css: '#34D399', label: 'Y · Thirds' },
          { dir: [0, 0, 3.2], color: 0xfbbf24, css: '#FBBF24', label: 'Z · Layers' },
        ];
        const originPt = new THREE.Vector3(-3.6, -2.9, -2.2);
        for (const ax of axes) {
          const endPt = originPt
            .clone()
            .add(new THREE.Vector3(ax.dir[0], ax.dir[1], ax.dir[2]));
          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            originPt.clone(),
            endPt,
          ]);
          const lineMat = new THREE.LineBasicMaterial({
            color: ax.color,
            transparent: true,
            opacity: 0.55,
          });
          axisGuidesGroup.add(new THREE.Line(lineGeo, lineMat));

          const tex = createNoteLabelTexture(
            ax.label,
            ax.css,
            false,
            false,
            maxAnisotropy
          );
          const spr = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: tex,
              transparent: true,
              depthTest: false,
              depthWrite: false,
            })
          );
          spr.position.copy(endPt).add(new THREE.Vector3(0, 0.22, 0));
          spr.scale.set(0.86, 0.34, 1);
          spr.renderOrder = 9;
          axisGuidesGroup.add(spr);
        }
      }
    }

    // Dynamic groups
    const activeCellGroup = new THREE.Group();
    const adjacentGroup = new THREE.Group();
    const trailGroup = new THREE.Group();
    const bridgeGroup = new THREE.Group();
    const songNotesGroup = new THREE.Group();
    scene.add(trailGroup);
    scene.add(bridgeGroup);
    scene.add(adjacentGroup);
    scene.add(activeCellGroup);
    scene.add(songNotesGroup);

    // Shared reusable primitives for active beacons & struts
    const strutGeo = new THREE.CylinderGeometry(0.03, 0.03, 1, 10);
    const beaconCoreGeo = new THREE.SphereGeometry(0.125, 22, 16);
    const beaconCollarGeo = new THREE.TorusGeometry(0.178, 0.018, 10, 28);
    const beaconHaloGeo = new THREE.TorusGeometry(0.24, 0.011, 8, 28);

    // Raycasting state for clickable adjacent cells & active vertices
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let adjacentHitMeshes: THREE.Mesh[] = [];
    let activeVertexHitMeshes: THREE.Mesh[] = [];
    const adjacentVisualsById = new Map<
      string,
      {
        faceMat: THREE.MeshStandardMaterial;
        edgeMat: THREE.LineBasicMaterial;
        cellType: 'tetrahedron' | 'octahedron';
      }
    >();

    // On-demand render scheduler with software-WebGL afterDraw pacing
    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let pulseAmount = 0;
    let cameraResetActive = false;
    let lastFrameTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const startPoll = performance.now();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          const timedOut = performance.now() - startPoll > 180;
          if (state === gl.UNSIGNALED && !timedOut) {
            timeoutId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 60);
          }
        };
        timeoutId = window.setTimeout(poll, 8);
      } else {
        timeoutId = window.setTimeout(cb, 60);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        let needsMoreFrames = false;

        // Smooth camera reset damping
        if (cameraResetActive) {
          const factor = isSoftwareGl ? 1 : 1 - Math.exp(-7 * dt);
          camera.position.lerp(defaultCamPos, factor);
          controls.target.lerp(defaultTarget, factor);
          if (
            camera.position.distanceTo(defaultCamPos) < 0.02 &&
            controls.target.distanceTo(defaultTarget) < 0.02
          ) {
            camera.position.copy(defaultCamPos);
            controls.target.copy(defaultTarget);
            cameraResetActive = false;
          } else {
            needsMoreFrames = true;
          }
        }

        // Smooth chord trigger resonance pulse on the active polyhedral cell
        if (pulseAmount > 0.005) {
          const damp = isSoftwareGl ? 0 : Math.exp(-9 * dt);
          pulseAmount *= damp;
          const s = 1 + pulseAmount * 0.045;
          activeCellGroup.scale.setScalar(s);
          if (pulseAmount > 0.005) {
            needsMoreFrames = true;
          } else {
            pulseAmount = 0;
            activeCellGroup.scale.setScalar(1);
          }
        }

        const controlsMoved = controls.update();
        if (controlsMoved && !isSoftwareGl) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          if (disposed) return;
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    // Cancel camera reset if user interacts with OrbitControls
    const onControlsStart = () => {
      cameraResetActive = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Update hover highlight styling without rebuilding all geometries
    function updateHoverStyling(hoveredId: string | null) {
      adjacentVisualsById.forEach((vis, id) => {
        const isHovered = id === hoveredId;
        const isTet = vis.cellType === 'tetrahedron';
        vis.faceMat.opacity = isHovered ? 0.28 : 0.075;
        vis.faceMat.emissiveIntensity = isHovered ? 0.55 : 0.14;
        vis.edgeMat.opacity = isHovered ? 0.96 : 0.34;
        vis.edgeMat.color.setHex(
          isHovered ? (isTet ? 0x67e8f9 : 0xfde047) : isTet ? 0x0ea5e9 : 0xd946ef
        );
      });
      requestRender();
    }

    // Rebuild dynamic scene meshes when active cell, trail, bridge, mode, or MIDI state updates
    function rebuildDynamicGroups() {
      const {
        graph: curGraph,
        currentCell: curCell,
        adjacentOptions: curAdj,
        trailCells: curTrail,
        bridgeCells: curBridge,
        retainedPitchClasses: curRetained,
        activeMidiVertexKeys: curMidiKeys,
        activePluckedVertexKey: curPluckedKey,
        activeSongNodes: curSongNodes,
        mode: curMode,
        transposeSemitones: curTranspose,
        hoveredAdjacentId: curHoveredId,
      } = propsRef.current;

      disposeGroupChildren(activeCellGroup);
      disposeGroupChildren(adjacentGroup);
      disposeGroupChildren(trailGroup);
      disposeGroupChildren(bridgeGroup);
      disposeGroupChildren(songNotesGroup);
      adjacentHitMeshes = [];
      activeVertexHitMeshes = [];
      adjacentVisualsById.clear();

      const songNodeByKey = new Map<string, ActiveSongNodeVisual>();
      for (const sn of curSongNodes) {
        const existing = songNodeByKey.get(sn.key);
        // Prioritize melody > bass > chord when multiple notes share a vertex
        if (
          !existing ||
          sn.role === 'melody' ||
          (sn.role === 'bass' && existing.role === 'chord')
        ) {
          songNodeByKey.set(sn.key, sn);
        }
      }

      const isTet = curCell.type === 'tetrahedron';
      const primaryHex = isTet ? 0x06b6d4 : 0xf59e0b;
      const emissiveHex = isTet ? 0x22d3ee : 0xd946ef;
      const labelAccent = isTet ? '#22D3EE' : '#F59E0B';

      // Position active accent point light at current cell centroid
      cartesianToScenePos(curCell.centroid, _vecMid);
      cellAccentLight.position.copy(_vecMid);
      cellAccentLight.color.setHex(isTet ? 0x22d3ee : 0xf59e0b);

      // Update instanced lattice spheres coloring & subtle scale emphasis
      const activeVertKeys = new Set(curCell.vertices.map(coordKey));
      const adjVertKeys = new Set<string>();
      for (const opt of curAdj) {
        for (const v of opt.cell.vertices) adjVertKeys.add(coordKey(v));
      }

      if (nodeInstances && nodeInstances.count === curGraph.nodes.length) {
        for (let i = 0; i < curGraph.nodes.length; i++) {
          const key = coordKey(curGraph.nodes[i]);
          cartesianToScenePos(curGraph.cartesianPositions[i], _vecA);
          _quat.identity();

          if (activeVertKeys.has(key)) {
            // Hidden behind composite active beacon so there's no Z-overlap
            _scale.set(0.01, 0.01, 0.01);
            _color.setHex(primaryHex);
          } else if (curMidiKeys.has(key) || songNodeByKey.has(key)) {
            const sn = songNodeByKey.get(key);
            _scale.set(1.65, 1.65, 1.65);
            _color.setHex(
              sn?.role === 'bass'
                ? 0xfbbf24
                : sn?.role === 'melody'
                  ? 0xe879f9
                  : 0x67e8f9
            );
          } else if (adjVertKeys.has(key)) {
            _scale.set(1.18, 1.18, 1.18);
            _color.setHex(0x94a3b8);
          } else {
            _scale.set(0.82, 0.82, 0.82);
            _color.setHex(0x3b4d6b);
          }

          _mat4.compose(_vecA, _quat, _scale);
          nodeInstances.setMatrixAt(i, _mat4);
          nodeInstances.setColorAt(i, _color);
        }
        nodeInstances.instanceMatrix.needsUpdate = true;
        if (nodeInstances.instanceColor) {
          nodeInstances.instanceColor.needsUpdate = true;
        }
      }

      // 1. ACTIVE POLYHEDRAL CELL: Translucent crystal faces + glowing tubular edges + 3-part vertex beacons + note labels
      const activeFaceGeo = buildCellFaceGeometry(curCell);
      const activeFaceMat = new THREE.MeshPhysicalMaterial({
        color: primaryHex,
        emissive: emissiveHex,
        emissiveIntensity: isTet ? 0.28 : 0.34,
        roughness: 0.14,
        metalness: 0.08,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: isSoftwareGl ? 0.34 : 0.38,
        transmission: isSoftwareGl ? 0 : 0.36,
        ior: 1.48,
        thickness: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const activeFaceMesh = new THREE.Mesh(activeFaceGeo, activeFaceMat);
      activeFaceMesh.renderOrder = 4;
      activeCellGroup.add(activeFaceMesh);

      // Glowing physical cylindrical edge struts for crisp 3D silhouette
      const strutMat = new THREE.MeshStandardMaterial({
        color: isTet ? 0x67e8f9 : 0xfbbf24,
        emissive: isTet ? 0x06b6d4 : 0xe879f9,
        emissiveIntensity: 0.95,
        roughness: 0.22,
        metalness: 0.72,
      });

      for (const [iA, iB] of curCell.edges) {
        toScenePos(curCell.vertices[iA], _vecA);
        toScenePos(curCell.vertices[iB], _vecB);
        _vecMid.addVectors(_vecA, _vecB).multiplyScalar(0.5);
        _vecDir.subVectors(_vecB, _vecA);
        const len = _vecDir.length();
        _vecDir.normalize();

        const strut = new THREE.Mesh(strutGeo.clone(), strutMat.clone());
        strut.position.copy(_vecMid);
        strut.quaternion.setFromUnitVectors(_upVec, _vecDir);
        strut.scale.set(1, len, 1);
        strut.renderOrder = 5;
        activeCellGroup.add(strut);
      }

      // Composite 3-part active vertex beacons & billboarded note-name sprites
      const cellNotes = getCellNotes(curCell, curMode, curTranspose);
      cartesianToScenePos(curCell.centroid, _vecMid);

      for (const vNote of cellNotes) {
        const isRetained = curRetained.has(vNote.pitchClass);
        const isMidiActive =
          curMidiKeys.has(vNote.key) ||
          songNodeByKey.has(vNote.key) ||
          curPluckedKey === vNote.key;
        const vPos = cartesianToScenePos(vNote.cartesian, new THREE.Vector3());

        const beaconGroup = new THREE.Group();
        beaconGroup.position.copy(vPos);

        // Part 1: Luminous crystal core (clickable to pluck individual vertex pitch)
        const coreMat = new THREE.MeshStandardMaterial({
          color: isMidiActive ? 0xffffff : isRetained ? 0xa7f3d0 : 0xf8fafc,
          emissive: isMidiActive
            ? 0x22d3ee
            : isRetained
              ? 0x10b981
              : primaryHex,
          emissiveIntensity: isMidiActive ? 1.55 : 0.95,
          roughness: 0.14,
          metalness: 0.25,
        });
        const coreMesh = new THREE.Mesh(beaconCoreGeo.clone(), coreMat);
        coreMesh.userData = { vertexNote: vNote };
        beaconGroup.add(coreMesh);
        activeVertexHitMeshes.push(coreMesh);

        // Part 2: Brushed metallic collar ring oriented outward from centroid
        const outward = vPos.clone().sub(_vecMid).normalize();
        const collarMat = new THREE.MeshStandardMaterial({
          color: isTet ? 0x67e8f9 : 0xfcd34d,
          metalness: 0.9,
          roughness: 0.22,
          emissive: isTet ? 0x0891b2 : 0xa21caf,
          emissiveIntensity: 0.45,
        });
        const collar = new THREE.Mesh(beaconCollarGeo.clone(), collarMat);
        collar.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 0, 1),
          outward
        );
        beaconGroup.add(collar);

        // Part 3: Outer resonance halo ring
        const haloMat = new THREE.MeshBasicMaterial({
          color: isMidiActive
            ? 0x67e8f9
            : isRetained
              ? 0x34d399
              : isTet
                ? 0x22d3ee
                : 0xe879f9,
          transparent: true,
          opacity: isMidiActive ? 0.92 : isRetained ? 0.72 : 0.42,
        });
        const halo = new THREE.Mesh(beaconHaloGeo.clone(), haloMat);
        halo.quaternion.copy(collar.quaternion);
        beaconGroup.add(halo);

        activeCellGroup.add(beaconGroup);

        // Note-name label sprite offset gently outward so it never covers the sphere
        const labelTex = createNoteLabelTexture(
          vNote.fullName,
          labelAccent,
          isRetained,
          isMidiActive,
          maxAnisotropy
        );
        const spriteMat = new THREE.SpriteMaterial({
          map: labelTex,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.position
          .copy(vPos)
          .addScaledVector(outward, 0.36)
          .add(new THREE.Vector3(0, 0.08, 0));
        sprite.scale.set(0.56, 0.27, 1);
        sprite.renderOrder = 10;
        activeCellGroup.add(sprite);
      }

      // 2. CLICKABLE / HIGHLIGHTED ADJACENT GHOST CELLS
      for (const opt of curAdj) {
        const adjIsTet = opt.cell.type === 'tetrahedron';
        const isHovered = opt.cell.id === curHoveredId;

        const ghostFaceGeo = buildCellFaceGeometry(opt.cell);
        const ghostFaceMat = new THREE.MeshStandardMaterial({
          color: adjIsTet ? 0x0891b2 : 0xc026d3,
          emissive: adjIsTet ? 0x06b6d4 : 0xf59e0b,
          emissiveIntensity: isHovered ? 0.55 : 0.14,
          roughness: 0.35,
          metalness: 0.2,
          transparent: true,
          opacity: isHovered ? 0.28 : 0.075,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ghostMesh = new THREE.Mesh(ghostFaceGeo, ghostFaceMat);
        ghostMesh.renderOrder = 2;
        ghostMesh.userData = { adjacentOption: opt };
        adjacentGroup.add(ghostMesh);
        adjacentHitMeshes.push(ghostMesh);

        const ghostEdgeGeo = buildCellEdgeLineGeometry(opt.cell);
        const ghostEdgeMat = new THREE.LineBasicMaterial({
          color: isHovered
            ? adjIsTet
              ? 0x67e8f9
              : 0xfde047
            : adjIsTet
              ? 0x0ea5e9
              : 0xd946ef,
          transparent: true,
          opacity: isHovered ? 0.96 : 0.34,
        });
        const ghostEdgeLine = new THREE.LineSegments(
          ghostEdgeGeo,
          ghostEdgeMat
        );
        ghostEdgeLine.renderOrder = 3;
        adjacentGroup.add(ghostEdgeLine);

        adjacentVisualsById.set(opt.cell.id, {
          faceMat: ghostFaceMat,
          edgeMat: ghostEdgeMat,
          cellType: opt.cell.type,
        });
      }

      // 3. FADING TRAIL OF LAST 6 VISITED CELLS + CENTROID TRAJECTORY LINE
      const maxTrail = Math.min(6, curTrail.length);
      const trajectoryPoints: THREE.Vector3[] = [];

      for (let t = 0; t < maxTrail; t++) {
        // curTrail[0] is most recent previous cell, curTrail[maxTrail - 1] is oldest
        const trailCell = curTrail[t];
        const ageRatio = 1 - t / 6; // 1.0 down to 0.167
        const tIsTet = trailCell.type === 'tetrahedron';

        const trailFaceGeo = buildCellFaceGeometry(trailCell);
        const trailFaceMat = new THREE.MeshBasicMaterial({
          color: tIsTet ? 0x06b6d4 : 0xd946ef,
          transparent: true,
          opacity: 0.095 * ageRatio,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const trailFace = new THREE.Mesh(trailFaceGeo, trailFaceMat);
        trailFace.renderOrder = 1;
        trailGroup.add(trailFace);

        const trailEdgeGeo = buildCellEdgeLineGeometry(trailCell);
        const trailEdgeMat = new THREE.LineBasicMaterial({
          color: tIsTet ? 0x22d3ee : 0xf59e0b,
          transparent: true,
          opacity: 0.42 * ageRatio,
        });
        trailGroup.add(new THREE.LineSegments(trailEdgeGeo, trailEdgeMat));
      }

      // Centroid voice-leading ribbon from oldest trail cell -> ... -> current cell
      for (let t = maxTrail - 1; t >= 0; t--) {
        trajectoryPoints.push(
          cartesianToScenePos(curTrail[t].centroid, new THREE.Vector3())
        );
      }
      trajectoryPoints.push(
        cartesianToScenePos(curCell.centroid, new THREE.Vector3())
      );

      if (trajectoryPoints.length >= 2) {
        const pathGeo = new THREE.BufferGeometry().setFromPoints(
          trajectoryPoints
        );
        const pathMat = new THREE.LineBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.65,
        });
        const pathLine = new THREE.Line(pathGeo, pathMat);
        pathLine.renderOrder = 6;
        trailGroup.add(pathLine);
      }

      // 4. LIVE SOUNDING SONG NOTE BEACONS & HARMONIC TETHERS (for vertices outside the current cell)
      if (songNodeByKey.size > 0) {
        const cellCenterPos = cartesianToScenePos(
          curCell.centroid,
          new THREE.Vector3()
        );
        for (const [nodeKey, sn] of songNodeByKey.entries()) {
          if (activeVertKeys.has(nodeKey)) continue;
          const nodeIdx = curGraph.nodeIndexByKey.get(nodeKey);
          if (nodeIdx === undefined) continue;

          const nodePos = cartesianToScenePos(
            curGraph.cartesianPositions[nodeIdx],
            new THREE.Vector3()
          );

          const isBass = sn.role === 'bass';
          const isMelody = sn.role === 'melody';
          const accentHexNum = isBass
            ? 0xf59e0b
            : isMelody
              ? 0xe879f9
              : 0x22d3ee;
          const accentCss = isBass
            ? '#FBBF24'
            : isMelody
              ? '#E879F9'
              : '#38BDF8';

          // Glowing note orb + outer resonance halo
          const orbMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: accentHexNum,
            emissiveIntensity: 1.55,
            roughness: 0.14,
            metalness: 0.2,
          });
          const orb = new THREE.Mesh(beaconCoreGeo.clone(), orbMat);
          orb.position.copy(nodePos);
          orb.scale.setScalar(isMelody ? 1.15 : 1.0);
          orb.renderOrder = 7;
          songNotesGroup.add(orb);

          const ringMat = new THREE.MeshBasicMaterial({
            color: accentHexNum,
            transparent: true,
            opacity: 0.85,
          });
          const ring = new THREE.Mesh(beaconHaloGeo.clone(), ringMat);
          ring.position.copy(nodePos);
          const dirToCenter = nodePos.clone().sub(cellCenterPos);
          if (dirToCenter.lengthSq() > 0.0001) {
            dirToCenter.normalize();
            ring.quaternion.setFromUnitVectors(
              new THREE.Vector3(0, 0, 1),
              dirToCenter
            );
          }
          ring.renderOrder = 7;
          songNotesGroup.add(ring);

          // Harmonic tether beam linking the sounding note vertex back to the active cell centroid
          const tetherGeo = new THREE.BufferGeometry().setFromPoints([
            cellCenterPos.clone(),
            nodePos.clone(),
          ]);
          const tetherMat = new THREE.LineBasicMaterial({
            color: accentHexNum,
            transparent: true,
            opacity: isMelody ? 0.72 : 0.48,
          });
          const tether = new THREE.Line(tetherGeo, tetherMat);
          tether.renderOrder = 6;
          songNotesGroup.add(tether);

          // Note-name label on the sounding lattice node
          const noteTex = createNoteLabelTexture(
            sn.fullName,
            accentCss,
            false,
            true,
            maxAnisotropy
          );
          const noteSpriteMat = new THREE.SpriteMaterial({
            map: noteTex,
            transparent: true,
            depthTest: false,
            depthWrite: false,
          });
          const noteSprite = new THREE.Sprite(noteSpriteMat);
          noteSprite.position
            .copy(nodePos)
            .add(new THREE.Vector3(0, 0.3, 0));
          noteSprite.scale.set(0.5, 0.24, 1);
          noteSprite.renderOrder = 11;
          songNotesGroup.add(noteSprite);
        }
      }

      // 5. A* VOICE-LEADING BRIDGE PREVIEW PATH
      if (curBridge.length >= 2) {
        const bridgePts: THREE.Vector3[] = [];
        curBridge.forEach((bCell, bIdx) => {
          const bPos = cartesianToScenePos(
            bCell.centroid,
            new THREE.Vector3()
          );
          bridgePts.push(bPos);

          if (bIdx > 0) {
            const isDestination = bIdx === curBridge.length - 1;
            const bEdgeGeo = buildCellEdgeLineGeometry(bCell);
            const bEdgeMat = new THREE.LineBasicMaterial({
              color: isDestination ? 0x34d399 : 0xa78bfa,
              transparent: true,
              opacity: isDestination ? 0.88 : 0.55,
            });
            const bEdges = new THREE.LineSegments(bEdgeGeo, bEdgeMat);
            bEdges.renderOrder = 3;
            bridgeGroup.add(bEdges);

            const wpMesh = new THREE.Mesh(
              beaconCoreGeo.clone(),
              new THREE.MeshStandardMaterial({
                color: 0xffffff,
                emissive: isDestination ? 0x10b981 : 0x8b5cf6,
                emissiveIntensity: isDestination ? 1.4 : 0.9,
                roughness: 0.2,
                metalness: 0.2,
              })
            );
            wpMesh.position.copy(bPos);
            wpMesh.scale.setScalar(isDestination ? 0.95 : 0.62);
            wpMesh.renderOrder = 7;
            bridgeGroup.add(wpMesh);
          }
        });

        const bridgeLineGeo = new THREE.BufferGeometry().setFromPoints(bridgePts);
        const bridgeLineMat = new THREE.LineBasicMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: 0.9,
        });
        const bridgeLine = new THREE.Line(bridgeLineGeo, bridgeLineMat);
        bridgeLine.renderOrder = 7;
        bridgeGroup.add(bridgeLine);
      }

      requestRender();
    }

    // Pointer interaction: distinguish clean click from OrbitControls drag
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastMoveRaycast = 0;
    let currentHoveredId: string | null = null;

    const getCanvasNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveRaycast < 45) return;
      lastMoveRaycast = now;

      if (e.buttons !== 0) return; // Don't raycast while orbiting
      getCanvasNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);

      const vertexHits = raycaster.intersectObjects(activeVertexHitMeshes, false);
      if (vertexHits.length > 0) {
        renderer.domElement.style.cursor = 'pointer';
        if (currentHoveredId !== null) {
          currentHoveredId = null;
          updateHoverStyling(null);
          propsRef.current.onHoverAdjacentCell(null);
        }
        return;
      }

      const hits = raycaster.intersectObjects(adjacentHitMeshes, false);

      const hitOpt =
        hits.length > 0
          ? (hits[0].object.userData.adjacentOption as AdjacentCellOption)
          : null;
      const nextId = hitOpt ? hitOpt.cell.id : null;

      if (nextId !== currentHoveredId) {
        currentHoveredId = nextId;
        renderer.domElement.style.cursor = nextId ? 'pointer' : 'grab';
        updateHoverStyling(nextId);
        propsRef.current.onHoverAdjacentCell(hitOpt);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(
        e.clientX - pointerDownX,
        e.clientY - pointerDownY
      );
      const tapThreshold = e.pointerType === 'touch' ? 12 : 6;
      if (moved > tapThreshold) return; // User dragged to orbit

      getCanvasNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);

      // 1. Check active cell vertex beacons first -> pluck individual note
      const vertexHits = raycaster.intersectObjects(activeVertexHitMeshes, false);
      if (vertexHits.length > 0) {
        const vNote = vertexHits[0].object.userData.vertexNote as
          | VertexNoteInfo
          | undefined;
        if (vNote) {
          propsRef.current.onPluckVertex(vNote);
          return;
        }
      }

      // 2. Otherwise check adjacent ghost cells -> jump to neighboring cell
      const hits = raycaster.intersectObjects(adjacentHitMeshes, false);
      if (hits.length > 0) {
        const hitOpt = hits[0].object.userData
          .adjacentOption as AdjacentCellOption | undefined;
        if (hitOpt) {
          // Trigger distinct physical vibration synchronously inside the 3D pointer gesture
          triggerCellJumpHaptic(hitOpt.cell.type, propsRef.current.hapticsEnabled);
          currentHoveredId = null;
          renderer.domElement.style.cursor = 'grab';
          propsRef.current.onHoverAdjacentCell(null);
          propsRef.current.onSelectAdjacentCell(hitOpt.cell, '3d-click');
        }
      }
    };

    const onPointerLeave = () => {
      if (currentHoveredId !== null) {
        currentHoveredId = null;
        renderer.domElement.style.cursor = 'grab';
        updateHoverStyling(null);
        propsRef.current.onHoverAdjacentCell(null);
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL rendering context paused. Restoring...');
    };
    const onContextRestored = () => {
      setWebglError(null);
      rebuildDynamicGroups();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored
    );

    // Resize & orientation observer (handles iOS/Android orientation changes & desktop window resizing)
    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => onResize())
        : null;
    resizeObserver?.observe(container);

    sceneApiRef.current = {
      rebuildLatticeBackdrop,
      rebuildDynamicGroups,
      updateHoverStyling,
      triggerPulse: () => {
        pulseAmount = 1.0;
        requestRender();
      },
      resetCamera: () => {
        cameraResetActive = true;
        requestRender();
      },
      requestRender,
    };

    rebuildLatticeBackdrop();
    rebuildDynamicGroups();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      sceneApiRef.current = null;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);

      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      resizeObserver?.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();

      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        onContextLost
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored
      );

      disposeGroupChildren(latticeBackdropGroup);
      disposeGroupChildren(axisGuidesGroup);
      disposeGroupChildren(activeCellGroup);
      disposeGroupChildren(adjacentGroup);
      disposeGroupChildren(trailGroup);
      disposeGroupChildren(bridgeGroup);
      disposeGroupChildren(songNotesGroup);

      latticeEdgesMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      strutGeo.dispose();
      beaconCoreGeo.dispose();
      beaconCollarGeo.dispose();
      beaconHaloGeo.dispose();
      stageTexture.dispose();
      stageMesh.geometry.dispose();
      (stageMesh.material as THREE.Material).dispose();
      envRT.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild static lattice nodes/edges & axis guides when lattice span, scale overlay, mode, or axis guides update
  useEffect(() => {
    sceneApiRef.current?.rebuildLatticeBackdrop();
    sceneApiRef.current?.rebuildDynamicGroups();
  }, [graph, showAxisGuides, scaleHighlightPcs, mode, transposeSemitones]);

  // Sync dynamic cell/trail/bridge/MIDI/song note geometry whenever harmonic state updates
  useEffect(() => {
    sceneApiRef.current?.rebuildDynamicGroups();
  }, [
    currentCell,
    adjacentOptions,
    trailCells,
    bridgeCells,
    retainedPitchClasses,
    activeMidiVertexKeys,
    activePluckedVertexKey,
    activeSongNodes,
    mode,
    transposeSemitones,
  ]);

  // Sync hover highlight when triggered externally (e.g., hovering neighbor button in dock)
  useEffect(() => {
    sceneApiRef.current?.updateHoverStyling(hoveredAdjacentId);
  }, [hoveredAdjacentId]);

  // Trigger subtle physical resonance pulse on chord step
  useEffect(() => {
    if (pulseSignal > 0) {
      sceneApiRef.current?.triggerPulse();
    }
  }, [pulseSignal]);

  // Smooth camera reset
  useEffect(() => {
    if (resetCameraSignal > 0) {
      sceneApiRef.current?.resetCamera();
    }
  }, [resetCameraSignal]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#07090F]">
      <div
        ref={mountRef}
        className="w-full h-full"
        aria-label="Interactive 3D HCP Harmonic Lattice Viewport"
      />
      {webglError && (
        <div
          role="status"
          className="absolute inset-0 flex items-center justify-center bg-[#07090F]/95 text-slate-300 text-sm px-6 text-center"
        >
          <p>{webglError}</p>
        </div>
      )}
    </div>
  );
}
```

### File: `components/TonnetzHud.tsx`

```tsx
'use client';

import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Hexagon,
  Music,
  Piano,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Square,
  Trash2,
  Triangle,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  OfflineIndicator,
  PWAInstallControl,
} from '@/components/PWAInstallControl';
import { HarmonicTransitionAnalysis } from '@/lib/algorithms';
import { PlatformProfile } from '@/lib/platform';
import {
  AdjacentCellOption,
  AudioSpatialParams,
  ChordAnalysis,
  HarmonicMode,
  HcpCell,
  VertexNoteInfo,
} from '@/lib/hcp';
import {
  MidiConnectionStatus,
  MidiDeviceDescriptor,
} from '@/lib/midi';
import { MidiMappingMode } from '@/lib/midiService';
import {
  RecordedStep,
  formatTimelineTime,
  getTotalRecordingDurationMs,
} from '@/lib/recorder';
import {
  ActiveSongNodeVisual,
  ResolvedSongChordStep,
  SongDefinition,
  getSongDurationMs,
} from '@/lib/songs';

export interface TonnetzHudProps {
  currentCell: HcpCell;
  chord: ChordAnalysis;
  sharedPitchClasses: number;
  hasPreviousCell: boolean;
  retainedPitchClasses: ReadonlySet<number>;
  audioParams: AudioSpatialParams;
  adjacentOptions: readonly AdjacentCellOption[];
  hoveredAdjacent: AdjacentCellOption | null;
  mode: HarmonicMode;
  bpm: number;
  isAutoWalking: boolean;
  isMuted: boolean;
  hapticsEnabled: boolean;
  hapticsSupported: boolean;
  dockCollapsed: boolean;
  trailCount: number;
  // Recorder & visual timeline props
  isRecording: boolean;
  isPlayingBack: boolean;
  recordedSteps: readonly RecordedStep[];
  playbackStepIndex: number | null;
  playbackElapsedMs: number;
  // Web MIDI props
  midiStatus: MidiConnectionStatus;
  midiDevices: readonly MidiDeviceDescriptor[];
  selectedMidiDeviceId: string;
  midiMappingMode: MidiMappingMode;
  midiSustainActive: boolean;
  lastMidiDisplay: string | null;
  // Multi-genre Song Player props
  songs: readonly SongDefinition[];
  selectedSongId: string;
  isPlayingSong: boolean;
  songChordSteps: readonly ResolvedSongChordStep[];
  activeSongStepIndex: number | null;
  songElapsedBeats: number;
  activeSongNodes: readonly ActiveSongNodeVisual[];
  // Algorithmic & Expanded Lattice props
  studioOpen: boolean;
  harmonicAnalysis: HarmonicTransitionAnalysis;
  totalTransposeSemitones: number;
  latticeSpanLabel: string;
  tuningLabel: string;
  scaleBadgeLabel: string | null;
  platformProfile: PlatformProfile;
  activePluckedVertexKey: string | null;
  activeSpectrumReadout: string | null;
  // Handlers
  onToggleStudio: () => void;
  onPluckNote: (note: VertexNoteInfo) => void;
  onToggleAutoWalk: () => void;
  onStepNext: () => void;
  onChangeMode: (mode: HarmonicMode) => void;
  onChangeBpm: (bpm: number) => void;
  onToggleMute: () => void;
  onToggleHaptics: () => void;
  onResetCamera: () => void;
  onResetOrigin: () => void;
  onToggleDock: () => void;
  onSelectAdjacentCell: (cell: HcpCell) => void;
  onHoverAdjacentOption: (option: AdjacentCellOption | null) => void;
  onToggleRecord: () => void;
  onTogglePlayback: () => void;
  onClearRecording: () => void;
  onJumpToRecordedStep: (step: RecordedStep) => void;
  onConnectMidi: () => void;
  onSelectMidiDevice: (deviceId: string) => void;
  onChangeMidiMappingMode: (mappingMode: MidiMappingMode) => void;
  onSelectSong: (songId: string) => void;
  onTogglePlaySong: () => void;
  onJumpToSongStep: (stepIndex: number) => void;
}

const MODE_OPTIONS: readonly {
  readonly id: HarmonicMode;
  readonly label: string;
  readonly hint: string;
}[] = [
  { id: 'diatonic', label: 'Diatonic', hint: 'm7 / 6' },
  { id: 'jazz', label: 'Jazz', hint: '7 / alt' },
  { id: 'maj7', label: 'Maj7', hint: 'maj7 / m9' },
];

export default function TonnetzHud({
  currentCell,
  chord,
  sharedPitchClasses,
  hasPreviousCell,
  retainedPitchClasses,
  audioParams,
  adjacentOptions,
  hoveredAdjacent,
  mode,
  bpm,
  isAutoWalking,
  isMuted,
  hapticsEnabled,
  hapticsSupported,
  dockCollapsed,
  trailCount,
  isRecording,
  isPlayingBack,
  recordedSteps,
  playbackStepIndex,
  playbackElapsedMs,
  midiStatus,
  midiDevices,
  selectedMidiDeviceId,
  midiMappingMode,
  midiSustainActive,
  lastMidiDisplay,
  songs,
  selectedSongId,
  isPlayingSong,
  songChordSteps,
  activeSongStepIndex,
  songElapsedBeats,
  activeSongNodes,
  studioOpen,
  harmonicAnalysis,
  totalTransposeSemitones,
  latticeSpanLabel,
  tuningLabel,
  scaleBadgeLabel,
  platformProfile,
  activePluckedVertexKey,
  activeSpectrumReadout,
  onToggleStudio,
  onPluckNote,
  onToggleAutoWalk,
  onStepNext,
  onChangeMode,
  onChangeBpm,
  onToggleMute,
  onToggleHaptics,
  onResetCamera,
  onResetOrigin,
  onToggleDock,
  onSelectAdjacentCell,
  onHoverAdjacentOption,
  onToggleRecord,
  onTogglePlayback,
  onClearRecording,
  onJumpToRecordedStep,
  onConnectMidi,
  onSelectMidiDevice,
  onChangeMidiMappingMode,
  onSelectSong,
  onTogglePlaySong,
  onJumpToSongStep,
}: TonnetzHudProps) {
  const isTet = currentCell.type === 'tetrahedron';
  const [cx, cy, cz] = currentCell.centroid;
  const panPercent = Math.round(Math.abs(audioParams.stereoPan) * 100);
  const panLabel =
    Math.abs(audioParams.stereoPan) < 0.04
      ? 'Center'
      : audioParams.stereoPan > 0
        ? `R ${panPercent}%`
        : `L ${panPercent}%`;

  const totalRecordingMs = getTotalRecordingDurationMs(recordedSteps);
  const playheadPercent =
    totalRecordingMs > 0
      ? Math.min(100, (playbackElapsedMs / totalRecordingMs) * 100)
      : 0;

  const selectedSong = songs.find((s) => s.id === selectedSongId) ?? songs[0];
  const songTotalMs = selectedSong ? getSongDurationMs(selectedSong, bpm) : 0;
  const songElapsedMs = selectedSong
    ? Math.round((songElapsedBeats * 60 * 1000) / Math.max(40, bpm))
    : 0;
  const songPlayheadPercent =
    selectedSong && selectedSong.totalBeats > 0
      ? Math.min(100, (songElapsedBeats / selectedSong.totalBeats) * 100)
      : 0;
  const showSongTimeline = isPlayingSong && !isRecording && !isPlayingBack;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between hud-safe-inset">
      {/* Top Row: Minimal Harmonic Readout (Top-Left) + MIDI & Utility Controls (Top-Right) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-start justify-between gap-2 sm:gap-3">
        {/* Top-Left Harmonic Telemetry HUD */}
        <section
          aria-label="Active harmonic cell readout"
          data-testid="harmonic-hud"
          data-cell-type={currentCell.type}
          data-chord-name={chord.name}
          data-mode={mode}
          className="pointer-events-auto w-full sm:w-[312px] rounded-xl bg-[#0B0F18]/92 border border-white/10 p-3 sm:p-4 shadow-2xl"
        >
          {/* Brand + Mode single quiet line */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <h1 className="font-semibold tracking-tight text-slate-200 whitespace-nowrap">
              HCP Tonnetz
            </h1>
            <span className="font-mono tabular-nums text-slate-400 whitespace-nowrap truncate">
              {mode === 'diatonic'
                ? 'Diatonic'
                : mode === 'jazz'
                  ? 'Jazz'
                  : 'Maj7'}
              {totalTransposeSemitones !== 0 &&
                ` · ${totalTransposeSemitones > 0 ? `+${totalTransposeSemitones}` : totalTransposeSemitones}st`}
              {' · '}
              {trailCount}/6 trail
            </span>
          </div>

          {/* Cell Type + Voice Count */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div
              className={`flex items-center gap-1.5 text-xs font-semibold tracking-wider ${
                isTet ? 'text-cyan-400' : 'text-amber-400'
              }`}
            >
              {isTet ? (
                <Triangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Hexagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{isTet ? 'TETRAHEDRON' : 'OCTAHEDRON'}</span>
            </div>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {currentCell.vertices.length} vertices
            </span>
          </div>

          {/* Detected Chord Name & Quality */}
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <p
              data-testid="detected-chord"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-white truncate"
            >
              {chord.name}
            </p>
            <span className="text-xs text-slate-400 truncate">
              {chord.quality}
            </span>
          </div>

          {/* Individual Note Names (unboxed clickable monospace voices) */}
          <div
            data-testid="active-notes"
            className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs tabular-nums"
          >
            {chord.notes.map((n, idx) => {
              const retained =
                hasPreviousCell && retainedPitchClasses.has(n.pitchClass);
              const isPlucked = activePluckedVertexKey === n.key;
              return (
                <React.Fragment key={n.key}>
                  <button
                    type="button"
                    onClick={() => onPluckNote(n)}
                    className={`cursor-pointer py-1 px-0.5 transition-colors hover:text-cyan-300 focus:outline-none focus:underline ${
                      isPlucked
                        ? 'text-cyan-300 font-semibold underline underline-offset-4'
                        : retained
                          ? 'text-emerald-300 font-medium'
                          : 'text-slate-100 font-medium'
                    }`}
                    title={
                      retained
                        ? `Tap or click to pluck ${n.fullName} (shared tone retained)`
                        : `Tap or click to pluck ${n.fullName}`
                    }
                  >
                    {n.fullName}
                  </button>
                  {idx < chord.notes.length - 1 && (
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Hairline Divider + Shared Tones, Voice-Leading, Tension, Centroid & Synth Params */}
          <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Common tones</span>
              <span
                data-testid="shared-tones"
                className="font-mono tabular-nums text-slate-200"
              >
                {hasPreviousCell
                  ? `${sharedPitchClasses} retained`
                  : 'Start cell'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Voice-Lead</span>
              <span
                data-testid="voice-leading-readout"
                className="font-mono tabular-nums text-slate-200 truncate"
              >
                {harmonicAnalysis.l1VoiceLeadingSemitones}st ·{' '}
                {harmonicAnalysis.transformLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Tension</span>
              <span
                data-testid="tension-readout"
                className="font-mono tabular-nums text-slate-200"
              >
                {harmonicAnalysis.tensionEnergy}% ·{' '}
                {harmonicAnalysis.consonanceScore}% cons.
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 [@media(max-height:500px)]:hidden">
              <span className="text-slate-400">3D Centroid</span>
              <span
                data-testid="centroid-coords"
                className="font-mono tabular-nums text-slate-200"
              >
                {cx.toFixed(2)}, {cy.toFixed(2)}, {cz.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 [@media(max-height:500px)]:hidden">
              <span className="text-slate-400">LPF / Pan</span>
              <span className="font-mono tabular-nums text-slate-300">
                {(audioParams.filterCutoffHz / 1000).toFixed(2)} kHz · {panLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 [@media(max-height:500px)]:hidden">
              <span className="text-slate-400 whitespace-nowrap shrink-0">
                Lattice
              </span>
              <span className="font-mono tabular-nums text-slate-300 truncate">
                {latticeSpanLabel} · {tuningLabel}
              </span>
            </div>

            {scaleBadgeLabel && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Scale Fit</span>
                <span className="font-mono tabular-nums text-emerald-300 truncate">
                  {scaleBadgeLabel}
                </span>
              </div>
            )}
          </div>

          {/* Active Full-Spectrum Audition / Sweep Status */}
          {activeSpectrumReadout && !isPlayingSong && (
            <div
              data-testid="active-spectrum-status"
              className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs"
            >
              <span className="text-amber-300 font-medium truncate">
                {activeSpectrumReadout}
              </span>
            </div>
          )}

          {/* Live Song Playback Indicator inside HUD */}
          {isPlayingSong && selectedSong && (
            <div
              data-testid="active-song-status"
              className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs"
            >
              <span className="text-fuchsia-300 font-medium truncate">
                {selectedSong.genre} · {selectedSong.title}
              </span>
              <span className="font-mono tabular-nums text-cyan-200 whitespace-nowrap shrink-0">
                {activeSongNodes.length > 0
                  ? activeSongNodes
                      .slice(0, 3)
                      .map((n) => n.fullName)
                      .join(' ')
                  : `Bar ${(activeSongStepIndex ?? 0) + 1}/${songChordSteps.length}`}
              </span>
            </div>
          )}

          {/* Live Hover Preview for Adjacent 3D Cell */}
          {hoveredAdjacent && (
            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-400 truncate">
                Jump →{' '}
                <strong
                  className={
                    hoveredAdjacent.cell.type === 'tetrahedron'
                      ? 'text-cyan-300 font-medium'
                      : 'text-amber-300 font-medium'
                  }
                >
                  {hoveredAdjacent.chord.name}
                </strong>
              </span>
              <span className="font-mono tabular-nums text-emerald-300 whitespace-nowrap">
                {hoveredAdjacent.sharedTones} shared
              </span>
            </div>
          )}
        </section>

        {/* Top-Right Compact MIDI Selector & Spatial Utilities */}
        <div className="pointer-events-auto flex flex-col items-stretch sm:items-end gap-1.5 min-w-0">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between lg:justify-start gap-1.5 rounded-xl bg-[#0B0F18]/92 border border-white/10 p-1.5 shadow-xl max-w-full">
            {/* Web MIDI Device Dropdown */}
            <div className="flex items-center gap-1.5 pl-1 min-w-0">
              <Piano
                className={`h-3.5 w-3.5 shrink-0 ${
                  midiStatus === 'connected' && midiDevices.length > 0
                    ? 'text-cyan-400'
                    : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <select
                aria-label="MIDI input device"
                value={selectedMidiDeviceId}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__connect__') {
                    onConnectMidi();
                  } else {
                    onSelectMidiDevice(val);
                  }
                }}
                disabled={midiStatus === 'unsupported'}
                title={
                  midiStatus === 'unsupported'
                    ? platformProfile.midiGuidance
                    : 'Select Web MIDI input device'
                }
                className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1 max-w-[116px] sm:max-w-[170px] focus:outline-none focus:ring-1 focus:ring-cyan-400"
              >
                {midiStatus === 'unsupported' ? (
                  <option value="all">
                    {platformProfile.os === 'ios' ? 'Touch Audio' : 'MIDI N/A'}
                  </option>
                ) : midiStatus === 'idle' || midiStatus === 'denied' ? (
                  <>
                    <option value="all">
                      {midiStatus === 'denied'
                        ? 'MIDI blocked'
                        : 'MIDI: Not connected'}
                    </option>
                    <option value="__connect__">Scan MIDI devices…</option>
                  </>
                ) : midiStatus === 'requesting' ? (
                  <option value="all">Scanning MIDI…</option>
                ) : midiDevices.length === 0 ? (
                  <option value="all">All MIDI (0 connected)</option>
                ) : (
                  <>
                    <option value="all">
                      All MIDI ({midiDevices.length})
                    </option>
                    {midiDevices.map((dev) => (
                      <option key={dev.id} value={dev.id}>
                        {dev.name}
                      </option>
                    ))}
                  </>
                )}
              </select>

              {(midiStatus === 'idle' || midiStatus === 'denied') && (
                <button
                  type="button"
                  onClick={onConnectMidi}
                  className="px-2 py-1 text-[11px] font-medium text-cyan-200 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 rounded-md transition-colors whitespace-nowrap"
                >
                  {midiStatus === 'denied' ? 'Retry' : 'Enable'}
                </button>
              )}

              <select
                aria-label="MIDI frequency mapping mode"
                value={midiMappingMode}
                onChange={(e) =>
                  onChangeMidiMappingMode(e.target.value as MidiMappingMode)
                }
                title="How incoming MIDI keys map to the active lattice cell's frequencies"
                className="hidden sm:block bg-[#111827] text-cyan-200 text-[11px] font-medium rounded-md border border-cyan-500/25 px-2 py-1 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              >
                <option value="voicing">Map: Cell Voicing</option>
                <option value="nearest">Map: Nearest Tone</option>
                <option value="chromatic">Map: Direct Hz</option>
              </select>
            </div>

            <div className="hidden lg:block h-4 w-px bg-white/10" aria-hidden="true" />

            <div className="flex items-center gap-1 shrink-0">
              {/* Haptics toggle */}
              <button
                type="button"
                onClick={onToggleHaptics}
                aria-label={
                  hapticsEnabled
                    ? 'Disable haptic feedback'
                    : 'Enable haptic feedback'
                }
                aria-pressed={hapticsEnabled}
                title={
                  hapticsSupported
                    ? hapticsEnabled
                      ? 'Haptics On (Tet: 16ms · Oct: 18/28/26ms)'
                      : 'Haptics Off'
                    : platformProfile.hapticGuidance
                }
                className={`p-1.5 rounded-lg transition-colors ${
                  hapticsEnabled && hapticsSupported
                    ? 'text-cyan-300 bg-cyan-500/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Vibrate className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Reset Camera */}
              <button
                type="button"
                onClick={onResetCamera}
                aria-label="Reset 3D camera view"
                title="Reset Camera (R)"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Reset Lattice to Initial Tetrahedron */}
              <button
                type="button"
                onClick={onResetOrigin}
                aria-label="Reset to starting tetrahedron"
                title="Reset to Starting Tetrahedron"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              <PWAInstallControl />

              <div className="h-4 w-px bg-white/10 mx-0.5" aria-hidden="true" />

              {/* Studio Lab Slide-Over Toggle */}
              <button
                type="button"
                onClick={onToggleStudio}
                aria-label="Toggle Lattice and Harmonic Studio"
                aria-pressed={studioOpen}
                title="Lattice & Harmonic Studio Lab"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  studioOpen
                    ? 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100'
                    : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Studio</span>
              </button>
            </div>
          </div>

          <OfflineIndicator />

          {/* Live incoming MIDI mapped frequency & sustain readout */}
          {(lastMidiDisplay || midiSustainActive) && (
            <div className="rounded-lg bg-[#0B0F18]/92 border border-cyan-500/30 px-2.5 py-1 text-xs font-mono tabular-nums text-cyan-200 flex items-center gap-2">
              {lastMidiDisplay && <span>{lastMidiDisplay}</span>}
              {midiSustainActive && (
                <span className="text-amber-300">SUS</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Center: Collapsible Unified Control Dock & Visual Recording Timeline */}
      <div className="flex flex-col items-center w-full">
        {/* Collapse / Expand Drawer Handle */}
        <button
          type="button"
          onClick={onToggleDock}
          aria-expanded={!dockCollapsed}
          aria-label={dockCollapsed ? 'Show Controls' : 'Hide Controls'}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg rounded-b-md bg-[#0B0F18]/92 border border-white/10 px-3 py-1 text-xs font-medium text-slate-300 hover:text-white hover:border-white/20 transition-colors"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div
            data-testid="control-dock"
            className="pointer-events-auto w-full max-w-[1080px] rounded-2xl bg-[#0B0F18]/94 border border-white/10 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-2xl space-y-2"
          >
            {/* Row 1: Transport, Recorder, BPM, Mode Selector & Audio Mute */}
            <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
              {/* Transport + State Recorder Controls */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleAutoWalk}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isAutoWalking
                      ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                      : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35 hover:bg-cyan-500/30'
                  }`}
                >
                  {isAutoWalking ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause Walk</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Auto-Walk</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onStepNext}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Step Next</span>
                </button>

                <div
                  className="hidden sm:block h-4 w-px bg-white/10 mx-0.5"
                  aria-hidden="true"
                />

                {/* State-Based Path Recorder: Record & Playback */}
                <button
                  type="button"
                  onClick={onToggleRecord}
                  aria-pressed={isRecording}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isRecording
                      ? 'bg-rose-500 text-white hover:bg-rose-400'
                      : 'bg-white/6 hover:bg-white/12 border border-white/10 text-slate-200'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Stop Rec</span>
                    </>
                  ) : (
                    <>
                      <Circle
                        className="h-3 w-3 fill-rose-500 text-rose-500"
                        aria-hidden="true"
                      />
                      <span>Record</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onTogglePlayback}
                  disabled={recordedSteps.length === 0 || isRecording}
                  aria-pressed={isPlayingBack}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                    isPlayingBack
                      ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      : 'bg-white/6 hover:bg-white/12 border border-white/10 text-slate-200'
                  }`}
                >
                  {isPlayingBack ? (
                    <>
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Playback</span>
                    </>
                  )}
                </button>

                {recordedSteps.length > 0 && !isRecording && (
                  <button
                    type="button"
                    onClick={onClearRecording}
                    aria-label="Clear recorded timeline"
                    title="Clear recorded path"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/6 transition-colors shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Tempo BPM Slider */}
              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="tempo-bpm-slider"
                  className="text-xs text-slate-400 whitespace-nowrap"
                >
                  Tempo
                </label>
                <input
                  id="tempo-bpm-slider"
                  type="range"
                  min={40}
                  max={180}
                  step={2}
                  value={bpm}
                  onChange={(e) => onChangeBpm(Number(e.target.value))}
                  className="synth-slider w-20 xl:w-24"
                />
                <span className="font-mono tabular-nums text-xs text-slate-200 w-[52px] text-right whitespace-nowrap">
                  {bpm} BPM
                </span>
              </div>

              {/* Harmonic Mode Segmented Selector + Mute */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div
                  role="group"
                  aria-label="Harmonic mode"
                  className="flex items-center gap-1 rounded-lg bg-[#07090F] p-1 border border-white/8"
                >
                  {MODE_OPTIONS.map((opt) => {
                    const active = opt.id === mode;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeMode(opt.id)}
                        aria-pressed={active}
                        className={`px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-slate-800 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="hidden xl:inline text-[11px] text-slate-400">
                          {' '}
                          ({opt.hint})
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={isMuted ? 'Unmute synthesizer' : 'Mute synthesizer'}
                  aria-pressed={isMuted}
                  className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                    isMuted
                      ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                  }`}
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Row 2: Clickable Adjacent Cells Quick-Jump Strip (mirrors 3D ghost cells) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 border-t border-white/8 pt-2">
              <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                Adjacent ({adjacentOptions.length}):
              </span>
              <div className="flex items-center gap-1.5">
                {adjacentOptions.map((opt, idx) => {
                  const optIsTet = opt.cell.type === 'tetrahedron';
                  const isHov = hoveredAdjacent?.cell.id === opt.cell.id;
                  return (
                    <button
                      key={opt.cell.id}
                      type="button"
                      onClick={() => onSelectAdjacentCell(opt.cell)}
                      onMouseEnter={() => onHoverAdjacentOption(opt)}
                      onMouseLeave={() => onHoverAdjacentOption(null)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 border ${
                        isHov
                          ? optIsTet
                            ? 'bg-cyan-500/25 border-cyan-400/60 text-cyan-100'
                            : 'bg-amber-500/25 border-amber-400/60 text-amber-100'
                          : 'bg-white/4 border-white/8 text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span
                        className={
                          optIsTet ? 'text-cyan-400' : 'text-amber-400'
                        }
                      >
                        {idx + 1}
                      </span>
                      <span>{opt.chord.name}</span>
                      <span className="text-[10px] text-slate-400">
                        {optIsTet ? 'T' : 'O'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 3: Multi-Genre Song Player & Visual Chord Transition Timeline */}
            <div
              data-testid="recording-timeline"
              aria-label="Song player and chord transition timeline"
              className="border-t border-white/8 pt-2"
            >
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-[11px] text-slate-400 mb-1.5">
                {/* Inline Multi-Genre Song Selector + Play/Stop */}
                <div className="flex items-center gap-1.5 min-w-0">
                  <Music
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isPlayingSong ? 'text-fuchsia-400' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <select
                    aria-label="Select song"
                    value={selectedSongId}
                    onChange={(e) => onSelectSong(e.target.value)}
                    className="bg-[#111827] text-slate-200 text-[11px] font-medium rounded-md border border-white/10 px-2 py-1 max-w-[190px] sm:max-w-[240px] focus:outline-none focus:ring-1 focus:ring-fuchsia-400"
                  >
                    {(['Classical', 'Rap', 'Jazz', 'Electronic'] as const).map(
                      (genre) => (
                        <optgroup key={genre} label={genre}>
                          {songs
                            .filter((s) => s.genre === genre)
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.genre} · {s.title}
                              </option>
                            ))}
                        </optgroup>
                      )
                    )}
                  </select>

                  <button
                    type="button"
                    onClick={onTogglePlaySong}
                    aria-pressed={isPlayingSong}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isPlayingSong
                        ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                        : 'bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/35 hover:bg-fuchsia-500/30'
                    }`}
                  >
                    {isPlayingSong ? (
                      <>
                        <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                        <span>Stop Song</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                        <span>Play Song</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right Timeline Status & Elapsed Clock */}
                <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
                  {showSongTimeline && selectedSong ? (
                    <>
                      <span className="hidden md:inline text-slate-400 truncate max-w-[220px]">
                        {selectedSong.subtitle}
                      </span>
                      <span className="hidden md:inline" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-fuchsia-200">
                        {formatTimelineTime(songElapsedMs)} /{' '}
                        {formatTimelineTime(songTotalMs)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-medium text-slate-300">
                        Path Timeline
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {recordedSteps.length}{' '}
                        {recordedSteps.length === 1 ? 'chord' : 'chords'}
                      </span>
                      {isRecording && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-rose-400 font-medium">Rec</span>
                        </>
                      )}
                      {isPlayingBack && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-300 font-medium">
                            Playing
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-slate-300">
                        {isPlayingBack
                          ? `${formatTimelineTime(playbackElapsedMs)} / ${formatTimelineTime(totalRecordingMs)}`
                          : formatTimelineTime(totalRecordingMs)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {showSongTimeline && selectedSong ? (
                <div
                  data-testid="song-timeline"
                  className="relative h-11 rounded-lg bg-[#07090F] border border-fuchsia-500/25 p-1 overflow-x-auto"
                >
                  <div className="relative flex items-stretch gap-1 h-full min-w-full">
                    {songChordSteps.map((step) => {
                      const widthPct =
                        selectedSong.totalBeats > 0
                          ? Math.max(
                              (step.durationBeats / selectedSong.totalBeats) *
                                100,
                              8
                            )
                          : 100 / songChordSteps.length;
                      const isActiveStep = activeSongStepIndex === step.index;
                      const stepIsTet = step.cell.type === 'tetrahedron';

                      return (
                        <button
                          key={`${selectedSong.id}-bar-${step.index}`}
                          type="button"
                          onClick={() => onJumpToSongStep(step.index)}
                          style={{ width: `${widthPct}%` }}
                          title={`Bar ${step.index + 1}: ${step.label} → HCP ${step.detectedChordName} (${step.cell.type})`}
                          className={`relative flex flex-col justify-center px-2 rounded-md border text-left transition-colors min-w-[60px] overflow-hidden ${
                            isActiveStep
                              ? stepIsTet
                                ? 'bg-cyan-500/30 border-cyan-300 text-white'
                                : 'bg-fuchsia-500/35 border-fuchsia-300 text-white'
                              : stepIsTet
                                ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-100 hover:bg-cyan-500/20'
                                : 'bg-amber-500/12 border-amber-500/25 text-amber-100 hover:bg-amber-500/22'
                          }`}
                        >
                          <span className="text-[11px] font-semibold font-mono leading-tight truncate">
                            {step.label}
                          </span>
                          <span className="text-[10px] font-mono tabular-nums text-slate-400 leading-tight truncate">
                            {stepIsTet ? 'Tet' : 'Oct'} · {step.detectedChordName}
                          </span>
                        </button>
                      );
                    })}

                    {/* Live Song Playhead Bar */}
                    <div
                      aria-hidden="true"
                      style={{ left: `${songPlayheadPercent}%` }}
                      className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.95)]"
                    />
                  </div>
                </div>
              ) : recordedSteps.length === 0 ? (
                <div className="h-9 rounded-lg bg-[#07090F] border border-white/8 px-3 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate">
                    Play a Classical, Rap, Jazz, or Electronic track—or click
                    Record to capture your own lattice path.
                  </span>
                  <span className="hidden sm:inline font-mono text-[11px] text-slate-600 shrink-0 ml-2">
                    Space: Walk · →: Step · 1–8: Jump
                  </span>
                </div>
              ) : (
                <div className="relative h-11 rounded-lg bg-[#07090F] border border-white/10 p-1 overflow-x-auto">
                  <div className="relative flex items-stretch gap-1 h-full min-w-full">
                    {recordedSteps.map((step) => {
                      const widthPct =
                        totalRecordingMs > 0
                          ? Math.max(
                              (step.durationMs / totalRecordingMs) * 100,
                              6
                            )
                          : 100 / recordedSteps.length;
                      const isActiveStep = playbackStepIndex === step.index;
                      const stepIsTet = step.cellType === 'tetrahedron';

                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => onJumpToRecordedStep(step)}
                          style={{ width: `${widthPct}%` }}
                          title={`${step.chordName} (${step.cellType}) at ${(step.offsetMs / 1000).toFixed(1)}s · ${(step.durationMs / 1000).toFixed(2)}s`}
                          className={`relative flex flex-col justify-center px-2 rounded-md border text-left transition-colors min-w-[62px] overflow-hidden ${
                            isActiveStep
                              ? stepIsTet
                                ? 'bg-cyan-500/30 border-cyan-300 text-white'
                                : 'bg-amber-500/30 border-amber-300 text-white'
                              : stepIsTet
                                ? 'bg-cyan-500/12 border-cyan-500/25 text-cyan-100 hover:bg-cyan-500/22'
                                : 'bg-fuchsia-500/14 border-amber-500/25 text-amber-100 hover:bg-amber-500/22'
                          }`}
                        >
                          <span className="text-[11px] font-semibold font-mono leading-tight truncate">
                            {step.chordName}
                          </span>
                          <span className="text-[10px] font-mono tabular-nums text-slate-400 leading-tight truncate">
                            {(step.offsetMs / 1000).toFixed(1)}s
                          </span>
                        </button>
                      );
                    })}

                    {/* Playback Playhead Bar */}
                    {isPlayingBack && (
                      <div
                        aria-hidden="true"
                        style={{ left: `${playheadPercent}%` }}
                        className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

### File: `components/StudioDrawer.tsx`

```tsx
'use client';

import React, { useState } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Download,
  Ear,
  FileMusic,
  GitBranch,
  Layers,
  Play,
  Sliders,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  ArpDirection,
  TargetChordQuality,
  VoiceLeadingBridgeResult,
} from '@/lib/algorithms';
import {
  FULL_CHORD_SPECTRUM,
  SPECTRUM_CATEGORIES,
  SpectrumChordDef,
  getSpectrumChordByIndex,
} from '@/lib/chordSpectrum';
import { EarQuizDifficulty, EarQuizQuestion } from '@/lib/earTrainer';
import {
  LATTICE_SPANS,
  LatticeSpanId,
  pitchClassToName,
} from '@/lib/hcp';
import { RecordedStep } from '@/lib/recorder';
import { SCALE_DEFINITIONS, ScaleId } from '@/lib/scales';
import { SynthVoicePreset } from '@/lib/synth';
import {
  ConcertReferenceHz,
  TUNING_SYSTEMS,
  TuningSystemId,
} from '@/lib/tuning';
import { PlatformProfile } from '@/lib/platform';

export type StudioTabId = 'space' | 'spectrum' | 'synth' | 'bridge';

export interface StudioDrawerProps {
  open: boolean;
  onClose: () => void;
  // Lattice Dimensions & Key
  latticeSpan: LatticeSpanId;
  onChangeLatticeSpan: (span: LatticeSpanId) => void;
  transposeSemitones: number;
  onChangeTransposeSemitones: (semis: number) => void;
  octaveShift: number;
  onChangeOctaveShift: (oct: number) => void;
  showAxisGuides: boolean;
  onToggleAxisGuides: () => void;
  // Acoustic Tuning & 3D Scale Overlay
  tuningSystem: TuningSystemId;
  onChangeTuningSystem: (sys: TuningSystemId) => void;
  concertRefHz: ConcertReferenceHz;
  onChangeConcertRefHz: (hz: ConcertReferenceHz) => void;
  scaleId: ScaleId;
  onChangeScaleId: (scaleId: ScaleId) => void;
  scaleRootPc: number;
  onChangeScaleRootPc: (pc: number) => void;
  scaleFitLabel: string | null;
  intervalVectorLabel: string;
  tuningCentsSummary: string;
  // Synth Voice & Spatial Echo
  voicePreset: SynthVoicePreset;
  onChangeVoicePreset: (preset: SynthVoicePreset) => void;
  spatialEcho: boolean;
  onToggleSpatialEcho: () => void;
  // Euclidean Arpeggiator
  arpEnabled: boolean;
  onToggleArp: () => void;
  arpHits: number;
  onChangeArpHits: (hits: number) => void;
  arpSteps: number;
  onChangeArpSteps: (steps: number) => void;
  arpDirection: ArpDirection;
  onChangeArpDirection: (dir: ArpDirection) => void;
  arpPattern: readonly boolean[];
  arpStepIndex: number | null;
  // Full Harmonic Chord Spectrum (0% Open Consonance -> 100% Chromatic Cluster)
  spectrumRootPc: number;
  onChangeSpectrumRootPc: (pc: number) => void;
  spectrumIndex: number;
  onSelectSpectrumIndex: (index: number) => void;
  isSweepingSpectrum: boolean;
  onToggleSweepSpectrum: () => void;
  spectrumLatticeMatchLabel: string | null;
  onBridgeToSpectrumChord: () => void;
  // A* Shortest Voice-Leading Bridge & Exports
  bridgeTargetRootPc: number;
  onChangeBridgeTargetRootPc: (pc: number) => void;
  bridgeTargetQuality: TargetChordQuality;
  onChangeBridgeTargetQuality: (q: TargetChordQuality) => void;
  bridgeResult: VoiceLeadingBridgeResult | null;
  isPlayingBridge: boolean;
  onComputeBridge: () => void;
  onPlayBridge: () => void;
  onJumpToBridgeStep: (stepIndex: number) => void;
  onClearBridge: () => void;
  recordedSteps: readonly RecordedStep[];
  onExportRecordingJson: () => void;
  onExportMidiFile: (source: 'recorded' | 'bridge') => void;
  // Spatial Ear-Training Quiz
  earDifficulty: EarQuizDifficulty;
  onChangeEarDifficulty: (diff: EarQuizDifficulty) => void;
  earQuestion: EarQuizQuestion;
  earAnsweredId: string | null;
  earStats: { correct: number; total: number; streak: number };
  onPlayEarQuestion: () => void;
  onAnswerEarQuestion: (chordId: string) => void;
  onNextEarQuestion: () => void;
  platformProfile: PlatformProfile;
}

const VOICE_PRESETS: readonly { id: SynthVoicePreset; label: string }[] = [
  { id: 'crystal', label: 'Crystal' },
  { id: 'analog', label: 'Analog' },
  { id: 'rhodes', label: 'Rhodes' },
  { id: 'strings', label: 'Strings' },
  { id: 'bell', label: 'FM Bell' },
];

const ARP_DIRECTIONS: readonly { id: ArpDirection; label: string }[] = [
  { id: 'up', label: 'Up' },
  { id: 'down', label: 'Down' },
  { id: 'pendulum', label: 'Pendulum' },
  { id: 'face-walk', label: 'Face Walk' },
];

const STUDIO_TABS: readonly { id: StudioTabId; label: string }[] = [
  { id: 'space', label: 'Space & Tune' },
  { id: 'spectrum', label: 'Spectrum' },
  { id: 'synth', label: 'Synth & Arp' },
  { id: 'bridge', label: 'Bridge & Lab' },
];

export default function StudioDrawer({
  open,
  onClose,
  latticeSpan,
  onChangeLatticeSpan,
  transposeSemitones,
  onChangeTransposeSemitones,
  octaveShift,
  onChangeOctaveShift,
  showAxisGuides,
  onToggleAxisGuides,
  tuningSystem,
  onChangeTuningSystem,
  concertRefHz,
  onChangeConcertRefHz,
  scaleId,
  onChangeScaleId,
  scaleRootPc,
  onChangeScaleRootPc,
  scaleFitLabel,
  intervalVectorLabel,
  tuningCentsSummary,
  voicePreset,
  onChangeVoicePreset,
  spatialEcho,
  onToggleSpatialEcho,
  arpEnabled,
  onToggleArp,
  arpHits,
  onChangeArpHits,
  arpSteps,
  onChangeArpSteps,
  arpDirection,
  onChangeArpDirection,
  arpPattern,
  arpStepIndex,
  spectrumRootPc,
  onChangeSpectrumRootPc,
  spectrumIndex,
  onSelectSpectrumIndex,
  isSweepingSpectrum,
  onToggleSweepSpectrum,
  spectrumLatticeMatchLabel,
  onBridgeToSpectrumChord,
  bridgeTargetRootPc,
  onChangeBridgeTargetRootPc,
  bridgeTargetQuality,
  onChangeBridgeTargetQuality,
  bridgeResult,
  isPlayingBridge,
  onComputeBridge,
  onPlayBridge,
  onJumpToBridgeStep,
  onClearBridge,
  recordedSteps,
  onExportRecordingJson,
  onExportMidiFile,
  earDifficulty,
  onChangeEarDifficulty,
  earQuestion,
  earAnsweredId,
  earStats,
  onPlayEarQuestion,
  onAnswerEarQuestion,
  onNextEarQuestion,
  platformProfile,
}: StudioDrawerProps) {
  const [activeTab, setActiveTab] = useState<StudioTabId>('spectrum');

  if (!open) return null;

  const tonicName = pitchClassToName(transposeSemitones);
  const currentSpec: SpectrumChordDef = getSpectrumChordByIndex(spectrumIndex);
  const specRootName = pitchClassToName(spectrumRootPc);
  const specChordTitle = `${specRootName}${currentSpec.suffix}`;

  return (
    <aside
      aria-label="Lattice and Harmonic Studio"
      data-testid="studio-drawer"
      className="pointer-events-auto fixed top-[max(4rem,calc(env(safe-area-inset-top)+3.5rem))] right-[max(0.75rem,env(safe-area-inset-right))] sm:right-[max(1rem,env(safe-area-inset-right))] bottom-[max(6rem,calc(env(safe-area-inset-bottom)+5.25rem))] sm:bottom-[max(13rem,calc(env(safe-area-inset-bottom)+12rem))] z-20 w-[calc(100vw-24px)] sm:w-[392px] rounded-2xl bg-[#0B0F18]/96 border border-white/12 shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Drawer Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sliders className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-white truncate">
            Lattice &amp; Harmonic Lab
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Studio Lab"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/8 transition-colors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Studio Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Studio lab sections"
        className="grid grid-cols-4 gap-1 px-3 py-2 border-b border-white/10 bg-[#07090F] shrink-0"
      >
        {STUDIO_TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(t.id)}
              className={`px-1.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap truncate ${
                active
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Active Tab Content */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 text-xs">
        {activeTab === 'space' && (
          <>
            {/* Lattice Dimensions & Key */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Lattice Dimensions &amp; Key</span>
                </h3>
                <span className="font-mono tabular-nums text-[11px] text-slate-400">
                  Key: {tonicName} (
                  {transposeSemitones >= 0
                    ? `+${transposeSemitones}`
                    : transposeSemitones}
                  )
                </span>
              </div>

              <div
                role="group"
                aria-label="Lattice spatial span"
                className="grid grid-cols-3 gap-1 rounded-lg bg-[#07090F] p-1 border border-white/8"
              >
                {(['compact', 'extended', 'grand'] as const).map((spanId) => {
                  const preset = LATTICE_SPANS[spanId];
                  const active = latticeSpan === spanId;
                  return (
                    <button
                      key={spanId}
                      type="button"
                      onClick={() => onChangeLatticeSpan(spanId)}
                      aria-pressed={active}
                      title={preset.description}
                      className={`px-2 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                          : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {preset.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Key Transposition Slider */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <label
                  htmlFor="transpose-slider"
                  className="text-slate-400 whitespace-nowrap"
                >
                  Transpose
                </label>
                <input
                  id="transpose-slider"
                  type="range"
                  min={-6}
                  max={6}
                  step={1}
                  value={transposeSemitones}
                  onChange={(e) =>
                    onChangeTransposeSemitones(Number(e.target.value))
                  }
                  className="synth-slider flex-1"
                />
                <button
                  type="button"
                  onClick={() => onChangeTransposeSemitones(0)}
                  className="font-mono tabular-nums text-[11px] text-slate-300 hover:text-white px-1.5 py-0.5 rounded bg-white/5"
                  title="Reset key to C"
                >
                  {tonicName}
                </button>
              </div>

              {/* Register Octave & 3D Axis Guides */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div
                  role="group"
                  aria-label="Register octave shift"
                  className="flex items-center gap-1 rounded-lg bg-[#07090F] p-1 border border-white/8"
                >
                  {[-1, 0, 1].map((oct) => (
                    <button
                      key={oct}
                      type="button"
                      onClick={() => onChangeOctaveShift(oct)}
                      aria-pressed={octaveShift === oct}
                      className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors ${
                        octaveShift === oct
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {oct === 0 ? '0 Oct' : oct > 0 ? '+1 Oct' : '-1 Oct'}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onToggleAxisGuides}
                  aria-pressed={showAxisGuides}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${
                    showAxisGuides
                      ? 'bg-amber-500/18 border-amber-400/40 text-amber-200'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  3D Axis Guides
                </button>
              </div>
            </section>

            {/* Acoustic Tuning & Reference Frequency */}
            <section className="space-y-2.5 pt-3.5 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  Intonation &amp; Tuning System
                </h3>
                <span className="font-mono tabular-nums text-[11px] text-emerald-300">
                  {concertRefHz} Hz
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {(
                  ['12-tet', 'just-5-limit', 'pythagorean', 'meantone'] as const
                ).map((sysId) => {
                  const meta = TUNING_SYSTEMS[sysId];
                  const active = tuningSystem === sysId;
                  return (
                    <button
                      key={sysId}
                      type="button"
                      onClick={() => onChangeTuningSystem(sysId)}
                      aria-pressed={active}
                      title={meta.description}
                      className={`px-2 py-1.5 rounded-lg border text-left text-[11px] font-medium transition-colors ${
                        active
                          ? 'bg-emerald-500/18 border-emerald-400/45 text-emerald-100'
                          : 'bg-[#07090F] border-white/8 text-slate-300 hover:bg-white/6'
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  Concert Pitch
                </span>
                <div
                  role="group"
                  aria-label="Concert reference frequency"
                  className="flex items-center gap-1 rounded-lg bg-[#07090F] p-1 border border-white/8"
                >
                  {([440, 432, 415] as const).map((hz) => (
                    <button
                      key={hz}
                      type="button"
                      onClick={() => onChangeConcertRefHz(hz)}
                      aria-pressed={concertRefHz === hz}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono tabular-nums transition-colors ${
                        concertRefHz === hz
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {hz} Hz
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                {TUNING_SYSTEMS[tuningSystem].description}
              </p>
            </section>

            {/* 3D Scale & Mode Lattice Overlay */}
            <section className="space-y-2 pt-3.5 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  3D Scale Lattice Overlay
                </h3>
                {scaleFitLabel && (
                  <span className="font-mono tabular-nums text-[11px] text-emerald-300">
                    {scaleFitLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Scale overlay root note"
                  value={scaleRootPc}
                  onChange={(e) => onChangeScaleRootPc(Number(e.target.value))}
                  disabled={scaleId === 'off'}
                  className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1.5 disabled:opacity-40 shrink-0"
                >
                  {Array.from({ length: 12 }, (_, pc) => (
                    <option key={pc} value={pc}>
                      {pitchClassToName(pc)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="3D scale overlay mode"
                  value={scaleId}
                  onChange={(e) => onChangeScaleId(e.target.value as ScaleId)}
                  className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1.5 min-w-0 flex-1"
                >
                  <option value="off">Off (Show all nodes evenly)</option>
                  {SCALE_DEFINITIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} — {s.mood}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Cross-Device Runtime Compatibility */}
            <section className="space-y-1.5 pt-3.5 border-t border-white/10 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">
                  Cross-Device Runtime
                </span>
                <span className="font-mono text-cyan-300">
                  {platformProfile.osLabel}
                </span>
              </div>
              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-1 text-slate-400">
                <div className="flex items-center justify-between gap-2">
                  <span>Input Mode</span>
                  <span className="font-mono text-slate-200">
                    {platformProfile.isTouchDevice
                      ? 'Touch + Gesture'
                      : 'Pointer + Keyboard'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Web MIDI</span>
                  <span
                    className={`font-mono ${
                      platformProfile.supportsWebMidi
                        ? 'text-emerald-300'
                        : 'text-slate-400'
                    }`}
                  >
                    {platformProfile.supportsWebMidi
                      ? 'Supported'
                      : 'Touch/Audio Fallback'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 pt-1 border-t border-white/6 leading-relaxed">
                  {platformProfile.midiGuidance}
                </p>
              </div>
            </section>
          </>
        )}

        {activeTab === 'spectrum' && (
          <section
            data-testid="chord-spectrum-section"
            className="space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Full Chord Spectrum</span>
              </h3>
              <span className="font-mono tabular-nums text-[11px] text-cyan-300">
                {currentSpec.spectrumPercent}% · {currentSpec.category}
              </span>
            </div>

            <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span
                      data-testid="spectrum-chord-name"
                      className="text-base font-semibold text-white font-mono"
                    >
                      {specChordTitle}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate">
                      {currentSpec.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {currentSpec.description}
                  </p>
                </div>

                <select
                  aria-label="Chord spectrum root note"
                  value={spectrumRootPc}
                  onChange={(e) =>
                    onChangeSpectrumRootPc(Number(e.target.value))
                  }
                  className="bg-[#111827] text-slate-100 text-xs font-mono rounded-md border border-white/10 px-2 py-1 shrink-0"
                >
                  {Array.from({ length: 12 }, (_, pc) => (
                    <option key={pc} value={pc}>
                      {pitchClassToName(pc)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Spectral Gradient Slider: Beginning (Open 5th) -> End (Cluster) */}
              <div className="space-y-1">
                <div
                  aria-hidden="true"
                  className="h-1.5 w-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-400 to-fuchsia-500 opacity-85"
                />
                <input
                  aria-label="Harmonic chord spectrum position"
                  data-testid="spectrum-slider"
                  type="range"
                  min={0}
                  max={FULL_CHORD_SPECTRUM.length - 1}
                  step={1}
                  value={spectrumIndex}
                  onChange={(e) =>
                    onSelectSpectrumIndex(Number(e.target.value))
                  }
                  className="synth-slider w-full"
                />
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>0% Open 5th</span>
                  <span>
                    {spectrumIndex + 1}/{FULL_CHORD_SPECTRUM.length} · Roughness{' '}
                    {currentSpec.roughness}%
                  </span>
                  <span>100% Cluster</span>
                </div>
              </div>

              {/* Audition & Sweep Controls */}
              <div className="flex items-center justify-between gap-1.5 pt-0.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectSpectrumIndex(Math.max(0, spectrumIndex - 1))
                    }
                    disabled={spectrumIndex === 0}
                    aria-label="Previous spectrum chord"
                    className="p-1.5 rounded-md bg-white/6 hover:bg-white/12 text-slate-200 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSpectrumIndex(spectrumIndex)}
                    className="px-2.5 py-1 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-100 text-[11px] font-semibold"
                  >
                    Play
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectSpectrumIndex(
                        Math.min(
                          FULL_CHORD_SPECTRUM.length - 1,
                          spectrumIndex + 1
                        )
                      )
                    }
                    disabled={spectrumIndex === FULL_CHORD_SPECTRUM.length - 1}
                    aria-label="Next spectrum chord"
                    className="p-1.5 rounded-md bg-white/6 hover:bg-white/12 text-slate-200 disabled:opacity-40"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleSweepSpectrum}
                  aria-pressed={isSweepingSpectrum}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    isSweepingSpectrum
                      ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  {isSweepingSpectrum ? (
                    <>
                      <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      <span>Stop Sweep</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      <span>Sweep 0→100%</span>
                    </>
                  )}
                </button>
              </div>

              {spectrumLatticeMatchLabel && (
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/8 text-[11px]">
                  <span className="text-slate-400 truncate">
                    {spectrumLatticeMatchLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onBridgeToSpectrumChord();
                      setActiveTab('bridge');
                    }}
                    className="text-emerald-300 hover:text-emerald-200 font-medium whitespace-nowrap shrink-0"
                  >
                    Bridge (A*)
                  </button>
                </div>
              )}

              {/* Complete Clickable 40-Chord Spectrum Matrix */}
              <div
                data-testid="spectrum-chord-matrix"
                className="pt-2 border-t border-white/8 space-y-2.5"
              >
                {SPECTRUM_CATEGORIES.map((category) => {
                  const items = FULL_CHORD_SPECTRUM.filter(
                    (c) => c.category === category
                  );
                  return (
                    <div key={category} className="space-y-1">
                      <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                        {category}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {items.map((item) => {
                          const active = item.index === spectrumIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onSelectSpectrumIndex(item.index)}
                              aria-pressed={active}
                              title={`${specRootName}${item.suffix} (${item.label}) · ${item.spectrumPercent}%`}
                              className={`px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors border ${
                                active
                                  ? 'bg-amber-400/25 border-amber-300/60 text-white font-semibold'
                                  : 'bg-white/4 border-white/8 text-slate-300 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              {specRootName}
                              {item.suffix}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'synth' && (
          <>
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  Synth Voice &amp; Euclidean Arp
                </h3>
                <button
                  type="button"
                  onClick={onToggleSpatialEcho}
                  aria-pressed={spatialEcho}
                  className={`px-2 py-0.5 rounded border text-[11px] font-medium transition-colors ${
                    spatialEcho
                      ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  Spatial Echo {spatialEcho ? 'On' : 'Off'}
                </button>
              </div>

              <div
                role="group"
                aria-label="Synthesizer timbre preset"
                className="flex flex-wrap gap-1"
              >
                {VOICE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChangeVoicePreset(p.id)}
                    aria-pressed={voicePreset === p.id}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors border ${
                      voicePreset === p.id
                        ? 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100'
                        : 'bg-white/4 border-white/8 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Euclidean Arpeggiator Controls */}
              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-200">
                    Euclidean Arpeggiator E({arpHits}, {arpSteps})
                  </span>
                  <button
                    type="button"
                    onClick={onToggleArp}
                    aria-pressed={arpEnabled}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      arpEnabled
                        ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                        : 'bg-white/8 text-slate-300 hover:bg-white/14'
                    }`}
                  >
                    {arpEnabled ? 'Arp Active' : 'Enable Arp'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>Hits (k)</span>
                    <input
                      aria-label="Euclidean arp hits"
                      type="number"
                      min={1}
                      max={arpSteps}
                      value={arpHits}
                      onChange={(e) =>
                        onChangeArpHits(
                          Math.max(
                            1,
                            Math.min(arpSteps, Number(e.target.value) || 1)
                          )
                        )
                      }
                      className="w-14 bg-[#111827] border border-white/10 rounded px-1.5 py-0.5 text-right font-mono tabular-nums text-slate-100"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>Steps (n)</span>
                    <input
                      aria-label="Euclidean arp steps"
                      type="number"
                      min={3}
                      max={16}
                      value={arpSteps}
                      onChange={(e) => {
                        const nextSteps = Math.max(
                          3,
                          Math.min(16, Number(e.target.value) || 8)
                        );
                        onChangeArpSteps(nextSteps);
                        if (arpHits > nextSteps) onChangeArpHits(nextSteps);
                      }}
                      className="w-14 bg-[#111827] border border-white/10 rounded px-1.5 py-0.5 text-right font-mono tabular-nums text-slate-100"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">Order</span>
                  <select
                    aria-label="Arpeggiator direction"
                    value={arpDirection}
                    onChange={(e) =>
                      onChangeArpDirection(e.target.value as ArpDirection)
                    }
                    className="bg-[#111827] text-slate-200 text-[11px] rounded border border-white/10 px-2 py-1"
                  >
                    {ARP_DIRECTIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  data-testid="euclidean-pattern-strip"
                  className="flex items-center gap-1 pt-1 overflow-x-auto"
                >
                  {arpPattern.map((isHit, idx) => {
                    const isCursor = arpStepIndex === idx;
                    return (
                      <span
                        key={idx}
                        className={`h-2.5 flex-1 min-w-[10px] rounded-sm transition-colors ${
                          isCursor
                            ? 'bg-cyan-300'
                            : isHit
                              ? 'bg-emerald-400/75'
                              : 'bg-slate-800'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Acoustic Set-Theory & Intonation Telemetry */}
            <section className="space-y-1.5 pt-3.5 border-t border-white/10 text-[11px]">
              <h3 className="text-xs font-semibold text-slate-200">
                Harmonic Physics &amp; Set Telemetry
              </h3>
              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Interval Vector (Forte)</span>
                  <span className="font-mono text-cyan-200">
                    {intervalVectorLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Intonation Offset</span>
                  <span className="font-mono text-emerald-300 truncate">
                    {tuningCentsSummary}
                  </span>
                </div>
                <p className="text-slate-500 pt-1 border-t border-white/6 leading-relaxed">
                  Click any vertex sphere in 3D or press keys{' '}
                  <span className="font-mono text-slate-300">Z X C V B N</span>{' '}
                  to pluck individual voices of the active crystal.
                </p>
              </div>
            </section>
          </>
        )}

        {activeTab === 'bridge' && (
          <>
            {/* A* Shortest Voice-Leading Bridge Finder */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <GitBranch
                    className="h-3.5 w-3.5 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Voice-Leading Bridge (A*)</span>
                </h3>
                {bridgeResult?.found && (
                  <span className="font-mono tabular-nums text-[11px] text-emerald-300">
                    {bridgeResult.hops} hops · {bridgeResult.totalSemitoneCost}st
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Bridge target root"
                  value={bridgeTargetRootPc}
                  onChange={(e) =>
                    onChangeBridgeTargetRootPc(Number(e.target.value))
                  }
                  className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1.5 shrink-0"
                >
                  {Array.from({ length: 12 }, (_, pc) => (
                    <option key={pc} value={pc}>
                      {pitchClassToName(pc)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Bridge target chord quality"
                  value={bridgeTargetQuality}
                  onChange={(e) =>
                    onChangeBridgeTargetQuality(
                      e.target.value as TargetChordQuality
                    )
                  }
                  className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1.5 min-w-0 flex-1"
                >
                  {SPECTRUM_CATEGORIES.map((category) => (
                    <optgroup key={category} label={category}>
                      {FULL_CHORD_SPECTRUM.filter(
                        (c) => c.category === category
                      ).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.suffix || 'maj'} · {c.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={onComputeBridge}
                  className="px-2.5 py-1.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Find Bridge
                </button>
              </div>

              {bridgeResult && (
                <div
                  data-testid="bridge-results"
                  className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2"
                >
                  {!bridgeResult.found ? (
                    <p className="text-slate-400">
                      No reachable chord match in current span. Try Extended or
                      Grand lattice.
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-1">
                        {bridgeResult.steps.map((st, idx) => (
                          <button
                            key={`${st.cell.id}-${idx}`}
                            type="button"
                            onClick={() => onJumpToBridgeStep(idx)}
                            className="px-2 py-1 rounded bg-white/6 hover:bg-emerald-500/20 border border-white/10 text-[11px] font-mono text-slate-200 transition-colors"
                          >
                            {idx > 0 ? `→ ${st.chordName}` : st.chordName}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={onPlayBridge}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                              isPlayingBridge
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 hover:bg-emerald-500/30'
                            }`}
                          >
                            {isPlayingBridge ? (
                              <>
                                <Square
                                  className="h-3 w-3 fill-current"
                                  aria-hidden="true"
                                />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Play
                                  className="h-3 w-3 fill-current"
                                  aria-hidden="true"
                                />
                                <span>Play Bridge</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onExportMidiFile('bridge')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/6 hover:bg-white/12 border border-white/10 text-[11px] text-slate-200"
                            title="Export this voice-leading bridge as a Standard MIDI File (.mid)"
                          >
                            <FileMusic
                              className="h-3 w-3 text-cyan-300"
                              aria-hidden="true"
                            />
                            <span>.MID</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={onClearBridge}
                          className="text-[11px] text-slate-400 hover:text-slate-200"
                        >
                          Clear
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </section>

            {/* Interactive Spatial Ear-Training Quiz */}
            <section
              data-testid="ear-trainer-section"
              className="space-y-2.5 pt-3.5 border-t border-white/10"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Ear className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Ear-Training Lab</span>
                </h3>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] text-amber-300">
                  <Award className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {earStats.correct}/{earStats.total} · Streak{' '}
                    {earStats.streak}
                  </span>
                </span>
              </div>

              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <select
                    aria-label="Ear training difficulty"
                    value={earDifficulty}
                    onChange={(e) =>
                      onChangeEarDifficulty(e.target.value as EarQuizDifficulty)
                    }
                    className="bg-[#111827] text-slate-200 text-[11px] rounded border border-white/10 px-2 py-1"
                  >
                    <option value="foundation">Foundation Triads</option>
                    <option value="jazz">Jazz Extensions</option>
                    <option value="full-spectrum">Full 40-Chord Spectrum</option>
                  </select>

                  <button
                    type="button"
                    onClick={onPlayEarQuestion}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-100 text-[11px] font-semibold"
                  >
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>Listen</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {earQuestion.options.map((opt) => {
                    const isAnswered = earAnsweredId !== null;
                    const isCorrectOpt = opt.id === earQuestion.targetChord.id;
                    const isUserPick = opt.id === earAnsweredId;

                    let styleClass =
                      'bg-white/4 border-white/8 text-slate-200 hover:bg-white/10';
                    if (isAnswered) {
                      if (isCorrectOpt) {
                        styleClass =
                          'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-semibold';
                      } else if (isUserPick) {
                        styleClass =
                          'bg-rose-500/25 border-rose-400 text-rose-100';
                      } else {
                        styleClass = 'bg-white/3 border-white/6 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => onAnswerEarQuestion(opt.id)}
                        className={`px-2 py-1.5 rounded-md border text-left transition-colors ${styleClass}`}
                      >
                        <div className="font-mono text-[11px]">
                          {pitchClassToName(earQuestion.rootPc)}
                          {opt.suffix}
                        </div>
                        <div className="text-[10px] opacity-75 truncate">
                          {opt.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {earAnsweredId && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                    <span
                      className={
                        earAnsweredId === earQuestion.targetChord.id
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }
                    >
                      {earAnsweredId === earQuestion.targetChord.id
                        ? `Correct! ${earQuestion.chordLabel}`
                        : `Answer: ${earQuestion.chordLabel} (${earQuestion.targetChord.label})`}
                    </span>
                    <button
                      type="button"
                      onClick={onNextEarQuestion}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/16 text-white font-medium"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* DAW & Research Progression Exports */}
            <section className="space-y-2 pt-3.5 border-t border-white/10">
              <h3 className="text-xs font-semibold text-slate-200">
                DAW &amp; Knowledge Exports
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={recordedSteps.length === 0}
                  onClick={() => onExportMidiFile('recorded')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-400/35 text-cyan-100 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <FileMusic className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export .MID ({recordedSteps.length})</span>
                </button>
                <button
                  type="button"
                  disabled={recordedSteps.length === 0}
                  onClick={onExportRecordingJson}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/6 hover:bg-white/12 border border-white/10 text-slate-200 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>JSON</span>
                </button>
              </div>
              <a
                href="/hcp-tonnetz-notebooklm.md"
                download="hcp-tonnetz-notebooklm.md"
                className="w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-indigo-100 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Download className="h-3.5 w-3.5 shrink-0 text-indigo-300" aria-hidden="true" />
                  <span>Download NotebookLM Source &amp; Formulas (.MD)</span>
                </span>
                <span className="text-[10px] font-mono text-indigo-300/80 shrink-0">
                  .md
                </span>
              </a>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
```

### File: `components/PWAInstallControl.tsx`

```tsx
'use client';

import React, { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '@/hooks/usePWAInstall';

export function PWAInstallControl() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        aria-label="Install HCP Tonnetz App"
        title="Install as native desktop or mobile app"
        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-400/35 text-cyan-100 transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden md:inline">Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install on iPhone or iPad"
          title="Add HCP Tonnetz to iOS Home Screen"
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-400/35 text-cyan-100 transition-colors whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Add App</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install HCP Tonnetz on iOS"
            className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          >
            <div className="w-full max-w-sm rounded-2xl bg-[#0B0F18] border border-white/15 p-5 shadow-2xl space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-white">
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="space-y-2 text-xs text-slate-300 leading-relaxed list-decimal list-inside">
                <li>
                  Tap the{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                    <Share className="h-3 w-3 inline" aria-hidden="true" />{' '}
                    Share
                  </span>{' '}
                  button in Safari&apos;s toolbar.
                </li>
                <li>
                  Scroll down and tap{' '}
                  <strong className="text-white">Add to Home Screen</strong> for
                  full-screen synth &amp; offline launch.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-100 text-xs font-semibold transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 px-2.5 py-1 text-[11px] font-medium text-amber-200"
    >
      <WifiOff className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>Offline Mode · Local Synth Active</span>
    </div>
  );
}
```

### File: `lib/hcp.ts`

```ts
// HCP Tonnetz — Core 3D Hexagonal Close-Packed (HCP) Harmonic Lattice Engine | Original Discovery & Mathematical Formulation by Bobby Ray Crisler | Copyright (c) 2026 Bobby Ray Crisler. All rights reserved.

export const MODE_K = { diatonic: 11, jazz: 13, maj7: 15 } as const;

export type HarmonicMode = keyof typeof MODE_K;

export type LatticeCoord = readonly [number, number, number];
export type CartesianCoord = readonly [number, number, number];

export type CellType = 'tetrahedron' | 'octahedron';

export interface LatticeBounds {
  readonly ixMin: number;
  readonly ixMax: number;
  readonly iyMin: number;
  readonly iyMax: number;
  readonly izMin: number;
  readonly izMax: number;
}

export const DEFAULT_BOUNDS: LatticeBounds = {
  ixMin: -2,
  ixMax: 2,
  iyMin: -2,
  iyMax: 2,
  izMin: -1,
  izMax: 1,
};

export type LatticeSpanId = 'compact' | 'extended' | 'grand';

export interface LatticeSpanPreset {
  readonly id: LatticeSpanId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly bounds: LatticeBounds;
}

export const LATTICE_SPANS: Record<LatticeSpanId, LatticeSpanPreset> = {
  compact: {
    id: 'compact',
    label: 'Compact (3 Layers · 75 nodes)',
    shortLabel: 'Compact · 75',
    description: 'Standard 5×5×3 harmonic crystal',
    bounds: DEFAULT_BOUNDS,
  },
  extended: {
    id: 'extended',
    label: 'Extended (5 Layers · 175 nodes)',
    shortLabel: 'Extended · 175',
    description: 'Expanded Fifths (X) & Multi-Octave Z-Layers',
    bounds: {
      ixMin: -3,
      ixMax: 3,
      iyMin: -2,
      iyMax: 2,
      izMin: -2,
      izMax: 2,
    },
  },
  grand: {
    id: 'grand',
    label: 'Grand Crystal (5×7×7 · 245 nodes)',
    shortLabel: 'Grand · 245',
    description: 'Full wide-horizon multi-octave harmonic space',
    bounds: {
      ixMin: -3,
      ixMax: 3,
      iyMin: -3,
      iyMax: 3,
      izMin: -2,
      izMax: 2,
    },
  },
};

export function isCellInBounds(
  cell: HcpCell,
  bounds: LatticeBounds
): boolean {
  return cell.vertices.every((v) => inBounds(v, bounds));
}

export interface HcpCell {
  readonly id: string;
  readonly type: CellType;
  readonly vertices: readonly LatticeCoord[];
  readonly centroid: CartesianCoord;
  /** Triangular faces as triples of indices into `vertices`, wound outward from centroid */
  readonly faces: readonly (readonly [number, number, number])[];
  /** Edges as pairs of indices into `vertices` */
  readonly edges: readonly (readonly [number, number])[];
}

export interface VertexNoteInfo {
  readonly coord: LatticeCoord;
  readonly key: string;
  readonly cartesian: CartesianCoord;
  readonly midi: number;
  readonly pitchClass: number;
  readonly noteName: string;
  readonly fullName: string;
  readonly frequency: number;
}

export interface ChordAnalysis {
  readonly name: string;
  readonly quality: string;
  readonly root: string;
  readonly notes: readonly VertexNoteInfo[];
  readonly pitchClasses: readonly number[];
  readonly uniqueNoteNames: readonly string[];
}

export interface AudioSpatialParams {
  readonly filterCutoffHz: number;
  readonly stereoPan: number;
}

export interface AdjacentCellOption {
  readonly cell: HcpCell;
  readonly sharedVertices: number;
  readonly sharedTones: number;
  readonly chord: ChordAnalysis;
}

// ============================================================================
// Exact HCP Geometry & Pitch Functions (Parity Math Preserved Verbatim)
// ============================================================================

export function hcpNeighbors(
  ix: number,
  iy: number,
  iz: number
): [number, number, number][] {
  const s = (iy + iz) & 1;
  const pz = iz & 1;
  const offsets: [number, number, number][] = [
    [-1, 0, 0],
    [1, 0, 0],
    [s - 1, -1, 0],
    [s, -1, 0],
    [s - 1, 1, 0],
    [s, 1, 0],
  ];
  for (const dz of [-1, 1]) {
    offsets.push([s - 1, 0, dz]);
    offsets.push([s, 0, dz]);
    offsets.push([0, 2 * pz - 1, dz]);
  }
  return offsets;
}

export function toCartesian(
  ix: number,
  iy: number,
  iz: number
): [number, number, number] {
  const x = ix + 0.5 * ((iy + iz) & 1);
  const y = (Math.sqrt(3) / 2) * iy + (Math.sqrt(3) / 6) * (iz & 1);
  const z = Math.sqrt(2 / 3) * iz;
  return [x, y, z];
}

export function pitchSemitones(
  ix: number,
  iy: number,
  iz: number,
  mode: HarmonicMode = 'diatonic'
): number {
  const s = (iy + iz) & 1;
  const pz = iz & 1;
  const k = MODE_K[mode];
  return 7 * ix + (7 * s + iy + k * pz) / 2 + 12 * (iz >> 1);
}

// ============================================================================
// Coordinate & Lattice Helpers
// ============================================================================

export function coordKey(c: LatticeCoord): string {
  return `${c[0]},${c[1]},${c[2]}`;
}

export function compareCoords(a: LatticeCoord, b: LatticeCoord): number {
  if (a[0] !== b[0]) return a[0] - b[0];
  if (a[1] !== b[1]) return a[1] - b[1];
  return a[2] - b[2];
}

export function inBounds(
  c: LatticeCoord,
  bounds: LatticeBounds = DEFAULT_BOUNDS
): boolean {
  return (
    c[0] >= bounds.ixMin &&
    c[0] <= bounds.ixMax &&
    c[1] >= bounds.iyMin &&
    c[1] <= bounds.iyMax &&
    c[2] >= bounds.izMin &&
    c[2] <= bounds.izMax
  );
}

export function getNeighborCoords(c: LatticeCoord): LatticeCoord[] {
  const [ix, iy, iz] = c;
  return hcpNeighbors(ix, iy, iz).map(
    ([dx, dy, dz]) => [ix + dx, iy + dy, iz + dz] as const
  );
}

export function areNeighbors(a: LatticeCoord, b: LatticeCoord): boolean {
  const [ax, ay, az] = a;
  const [bx, by, bz] = b;
  const offsets = hcpNeighbors(ax, ay, az);
  for (let i = 0; i < offsets.length; i++) {
    const [dx, dy, dz] = offsets[i];
    if (ax + dx === bx && ay + dy === by && az + dz === bz) {
      return true;
    }
  }
  return false;
}

export function computeCentroid(vertices: readonly LatticeCoord[]): CartesianCoord {
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (let i = 0; i < vertices.length; i++) {
    const [x, y, z] = toCartesian(vertices[i][0], vertices[i][1], vertices[i][2]);
    sx += x;
    sy += y;
    sz += z;
  }
  const n = vertices.length || 1;
  return [sx / n, sy / n, sz / n];
}

/**
 * Ensures each triangular face is wound counter-clockwise when viewed from outside the cell
 * (normal pointing away from the cell centroid).
 */
function orientFaceOutward(
  indices: readonly [number, number, number],
  cartesianVerts: readonly CartesianCoord[],
  centroid: CartesianCoord
): readonly [number, number, number] {
  const [i0, i1, i2] = indices;
  const p0 = cartesianVerts[i0];
  const p1 = cartesianVerts[i1];
  const p2 = cartesianVerts[i2];

  const e1x = p1[0] - p0[0];
  const e1y = p1[1] - p0[1];
  const e1z = p1[2] - p0[2];

  const e2x = p2[0] - p0[0];
  const e2y = p2[1] - p0[1];
  const e2z = p2[2] - p0[2];

  // Cross product e1 x e2
  const nx = e1y * e2z - e1z * e2y;
  const ny = e1z * e2x - e1x * e2z;
  const nz = e1x * e2y - e1y * e2x;

  // Vector from centroid to face center
  const fcx = (p0[0] + p1[0] + p2[0]) / 3 - centroid[0];
  const fcy = (p0[1] + p1[1] + p2[1]) / 3 - centroid[1];
  const fcz = (p0[2] + p1[2] + p2[2]) / 3 - centroid[2];

  const dot = nx * fcx + ny * fcy + nz * fcz;
  return dot >= 0 ? [i0, i1, i2] : [i0, i2, i1];
}

export function createCell(rawVertices: readonly LatticeCoord[]): HcpCell {
  const vertices = [...rawVertices].sort(compareCoords);
  const type: CellType = vertices.length === 4 ? 'tetrahedron' : 'octahedron';
  const id = `${type === 'tetrahedron' ? 'T' : 'O'}:${vertices.map(coordKey).join('|')}`;
  const centroid = computeCentroid(vertices);
  const cartesianVerts = vertices.map((v) => toCartesian(v[0], v[1], v[2]));

  // Build adjacency table among vertices to find all edges & triangular faces
  const n = vertices.length;
  const adj: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const edges: [number, number][] = [];

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (areNeighbors(vertices[i], vertices[j])) {
        adj[i][j] = true;
        adj[j][i] = true;
        edges.push([i, j]);
      }
    }
  }

  const faces: (readonly [number, number, number])[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!adj[i][j]) continue;
      for (let k = j + 1; k < n; k++) {
        if (adj[i][k] && adj[j][k]) {
          faces.push(orientFaceOutward([i, j, k], cartesianVerts, centroid));
        }
      }
    }
  }

  return {
    id,
    type,
    vertices,
    centroid,
    faces,
    edges,
  };
}

export const INITIAL_TETRAHEDRON_COORDS: readonly LatticeCoord[] = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

export function createInitialCell(): HcpCell {
  return createCell(INITIAL_TETRAHEDRON_COORDS);
}

// ============================================================================
// Lattice Enumeration (All Nodes & Nearest-Neighbor Edges in Bounds)
// ============================================================================

export interface LatticeGraph {
  readonly nodes: readonly LatticeCoord[];
  readonly nodeIndexByKey: ReadonlyMap<string, number>;
  readonly cartesianPositions: readonly CartesianCoord[];
  readonly edges: readonly (readonly [number, number])[];
}

export function buildLatticeGraph(bounds: LatticeBounds = DEFAULT_BOUNDS): LatticeGraph {
  const nodes: LatticeCoord[] = [];
  const nodeIndexByKey = new Map<string, number>();
  const cartesianPositions: CartesianCoord[] = [];

  for (let iz = bounds.izMin; iz <= bounds.izMax; iz++) {
    for (let iy = bounds.iyMin; iy <= bounds.iyMax; iy++) {
      for (let ix = bounds.ixMin; ix <= bounds.ixMax; ix++) {
        const coord: LatticeCoord = [ix, iy, iz];
        const idx = nodes.length;
        nodes.push(coord);
        nodeIndexByKey.set(coordKey(coord), idx);
        cartesianPositions.push(toCartesian(ix, iy, iz));
      }
    }
  }

  const edges: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++) {
    const neighbors = getNeighborCoords(nodes[i]);
    for (let j = 0; j < neighbors.length; j++) {
      const nbIdx = nodeIndexByKey.get(coordKey(neighbors[j]));
      if (nbIdx !== undefined && nbIdx > i) {
        edges.push([i, nbIdx]);
      }
    }
  }

  return {
    nodes,
    nodeIndexByKey,
    cartesianPositions,
    edges,
  };
}

// ============================================================================
// Cell-Adjacency Traversal Using hcpNeighbors
// ============================================================================

function commonNeighbors(coords: readonly LatticeCoord[]): LatticeCoord[] {
  if (coords.length === 0) return [];
  let commonMap = new Map<string, LatticeCoord>();
  for (const nb of getNeighborCoords(coords[0])) {
    commonMap.set(coordKey(nb), nb);
  }
  for (let i = 1; i < coords.length; i++) {
    const nextSet = new Set(getNeighborCoords(coords[i]).map(coordKey));
    const filtered = new Map<string, LatticeCoord>();
    for (const [k, v] of commonMap.entries()) {
      if (nextSet.has(k)) {
        filtered.set(k, v);
      }
    }
    commonMap = filtered;
  }
  return Array.from(commonMap.values());
}

/**
 * Returns all valid in-bounds adjacent cells (4-vertex Tetrahedra or 6-vertex Octahedra)
 * reachable across triangular faces from the given cell.
 */
export function getAdjacentCells(
  cell: HcpCell,
  bounds: LatticeBounds = DEFAULT_BOUNDS
): HcpCell[] {
  const results = new Map<string, HcpCell>();
  const currentKeys = new Set(cell.vertices.map(coordKey));

  if (cell.type === 'tetrahedron') {
    // 4 triangular faces: each 3-vertex subset F with opposite 4th vertex d
    for (let oppIdx = 0; oppIdx < 4; oppIdx++) {
      const d = cell.vertices[oppIdx];
      const dKey = coordKey(d);
      const faceVerts = cell.vertices.filter((_, idx) => idx !== oppIdx);
      const [a, b, c] = faceVerts;

      // 1. Check if all 3 vertices share another common neighbor d' != d in the HCP lattice
      const sharedAllThree = commonNeighbors([a, b, c]).filter(
        (v) => coordKey(v) !== dKey
      );

      if (sharedAllThree.length > 0) {
        for (const dPrime of sharedAllThree) {
          if (inBounds(dPrime, bounds)) {
            const adjTet = createCell([a, b, c, dPrime]);
            results.set(adjTet.id, adjTet);
          }
        }
        continue;
      }

      // 2. Otherwise, find the 3 vertices outside the cell forming the opposite
      //    triangular face of the adjacent 6-vertex Octahedron:
      //    each new vertex is a common neighbor of two vertices of F,
      //    and the 3 new vertices are mutually neighbors.
      const cAB = commonNeighbors([a, b]).filter(
        (v) => !currentKeys.has(coordKey(v)) && inBounds(v, bounds)
      );
      const cBC = commonNeighbors([b, c]).filter(
        (v) => !currentKeys.has(coordKey(v)) && inBounds(v, bounds)
      );
      const cCA = commonNeighbors([c, a]).filter(
        (v) => !currentKeys.has(coordKey(v)) && inBounds(v, bounds)
      );

      for (const p of cAB) {
        const pKey = coordKey(p);
        for (const q of cBC) {
          const qKey = coordKey(q);
          if (qKey === pKey || !areNeighbors(p, q)) continue;
          for (const r of cCA) {
            const rKey = coordKey(r);
            if (rKey === pKey || rKey === qKey) continue;
            if (areNeighbors(p, r) && areNeighbors(q, r)) {
              const adjOct = createCell([a, b, c, p, q, r]);
              if (adjOct.faces.length === 8) {
                results.set(adjOct.id, adjOct);
              }
            }
          }
        }
      }
    }
  } else {
    // 6-vertex Octahedron: find all 8 triangular faces (3-subsets mutually neighbors)
    // and for each face find the unique outside common neighbor -> adjacent Tetrahedron.
    for (const [i0, i1, i2] of cell.faces) {
      const a = cell.vertices[i0];
      const b = cell.vertices[i1];
      const c = cell.vertices[i2];

      const outsideCommon = commonNeighbors([a, b, c]).filter(
        (v) => !currentKeys.has(coordKey(v)) && inBounds(v, bounds)
      );

      for (const w of outsideCommon) {
        const adjTet = createCell([a, b, c, w]);
        results.set(adjTet.id, adjTet);
      }
    }
  }

  return Array.from(results.values()).sort((x, y) => x.id.localeCompare(y.id));
}

// ============================================================================
// Pitch, MIDI, Common Tones & Chord Detection
// ============================================================================

const NOTE_NAMES_SHARP = [
  'C',
  'C#',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const;

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToPitchClass(midi: number): number {
  return ((Math.round(midi) % 12) + 12) % 12;
}

export function pitchClassToName(pc: number): string {
  return NOTE_NAMES_SHARP[((pc % 12) + 12) % 12];
}

export function midiToNoteName(midi: number): {
  noteName: string;
  octave: number;
  fullName: string;
} {
  const rounded = Math.round(midi);
  const pc = midiToPitchClass(rounded);
  const octave = Math.floor(rounded / 12) - 1;
  const noteName = NOTE_NAMES_SHARP[pc];
  return { noteName, octave, fullName: `${noteName}${octave}` };
}

export function getCellNotes(
  cell: HcpCell,
  mode: HarmonicMode,
  transposeSemitones = 0
): VertexNoteInfo[] {
  return cell.vertices
    .map((coord) => {
      const semi = pitchSemitones(coord[0], coord[1], coord[2], mode);
      const midi = 60 + semi + transposeSemitones;
      const pc = midiToPitchClass(midi);
      const { noteName, fullName } = midiToNoteName(midi);
      return {
        coord,
        key: coordKey(coord),
        cartesian: toCartesian(coord[0], coord[1], coord[2]),
        midi,
        pitchClass: pc,
        noteName,
        fullName,
        frequency: midiToFrequency(midi),
      };
    })
    .sort((a, b) => a.midi - b.midi);
}

interface ChordTemplate {
  readonly suffix: string;
  readonly quality: string;
  readonly intervals: readonly number[];
  readonly priority: number;
}

const CHORD_TEMPLATES: readonly ChordTemplate[] = [
  // Open dyads & quartal voicings (beginning of consonance spectrum)
  { suffix: '5', quality: 'Open Power 5th', intervals: [0, 7], priority: 48 },
  { suffix: 'quartal', quality: 'Quartal Triad', intervals: [0, 5, 10], priority: 74 },
  { suffix: 'quartal4', quality: 'Quartal 4-Note', intervals: [0, 3, 5, 10], priority: 82 },

  // 4-note seventh / sixth / suspended voicings
  { suffix: 'maj7', quality: 'Major 7th', intervals: [0, 4, 7, 11], priority: 100 },
  { suffix: 'm7', quality: 'Minor 7th', intervals: [0, 3, 7, 10], priority: 98 },
  { suffix: '7', quality: 'Dominant 7th', intervals: [0, 4, 7, 10], priority: 96 },
  { suffix: 'm(maj7)', quality: 'Minor Major 7th', intervals: [0, 3, 7, 11], priority: 95 },
  { suffix: 'm7b5', quality: 'Half-Diminished', intervals: [0, 3, 6, 10], priority: 94 },
  { suffix: 'dim7', quality: 'Diminished 7th', intervals: [0, 3, 6, 9], priority: 93 },
  { suffix: 'maj7#5', quality: 'Augmented Maj7', intervals: [0, 4, 8, 11], priority: 92 },
  { suffix: 'dim(maj7)', quality: 'Diminished Maj7', intervals: [0, 3, 6, 11], priority: 91 },
  { suffix: '7#5', quality: 'Augmented 7th', intervals: [0, 4, 8, 10], priority: 91 },
  { suffix: '7b5', quality: 'Dominant 7b5', intervals: [0, 4, 6, 10], priority: 90 },
  { suffix: 'maj7b5', quality: 'Lydian Maj7b5', intervals: [0, 4, 6, 11], priority: 90 },
  { suffix: '6', quality: 'Major 6th', intervals: [0, 4, 7, 9], priority: 89 },
  { suffix: 'm6', quality: 'Minor 6th', intervals: [0, 3, 7, 9], priority: 88 },
  { suffix: '7sus4', quality: 'Dominant 7sus4', intervals: [0, 5, 7, 10], priority: 86 },
  { suffix: 'add9', quality: 'Major add9', intervals: [0, 2, 4, 7], priority: 85 },
  { suffix: 'm(add9)', quality: 'Minor add9', intervals: [0, 2, 3, 7], priority: 84 },
  { suffix: 'maj7sus4', quality: 'Maj7 sus4', intervals: [0, 5, 7, 11], priority: 83 },
  { suffix: 'add#11', quality: 'Lydian Triad', intervals: [0, 4, 6, 7], priority: 83 },
  { suffix: '7sus2', quality: 'Dominant 7sus2', intervals: [0, 2, 7, 10], priority: 82 },
  { suffix: 'addb9', quality: 'Phrygian Triad', intervals: [0, 1, 4, 7], priority: 82 },
  { suffix: 'maj7sus2', quality: 'Maj7 sus2', intervals: [0, 2, 7, 11], priority: 81 },
  { suffix: 'cluster4', quality: 'Chromatic Tetrachord', intervals: [0, 1, 2, 3], priority: 80 },

  // 5-note extended & altered voicings
  { suffix: 'maj9', quality: 'Major 9th', intervals: [0, 2, 4, 7, 11], priority: 105 },
  { suffix: 'm9', quality: 'Minor 9th', intervals: [0, 2, 3, 7, 10], priority: 104 },
  { suffix: '9', quality: 'Dominant 9th', intervals: [0, 2, 4, 7, 10], priority: 103 },
  { suffix: 'm(maj9)', quality: 'Minor Maj9', intervals: [0, 2, 3, 7, 11], priority: 102 },
  { suffix: '7b9', quality: 'Dominant 7b9', intervals: [0, 1, 4, 7, 10], priority: 101 },
  { suffix: '7#9', quality: 'Dominant 7#9', intervals: [0, 3, 4, 7, 10], priority: 101 },
  { suffix: '7#11', quality: 'Lydian Dominant', intervals: [0, 4, 6, 7, 10], priority: 100 },
  { suffix: 'maj7#11', quality: 'Lydian Maj7', intervals: [0, 4, 6, 7, 11], priority: 100 },
  { suffix: '6/9', quality: 'Major 6/9', intervals: [0, 2, 4, 7, 9], priority: 99 },
  { suffix: 'm6/9', quality: 'Minor 6/9', intervals: [0, 2, 3, 7, 9], priority: 98 },
  { suffix: 'm11', quality: 'Minor 11th', intervals: [0, 3, 5, 7, 10], priority: 97 },
  { suffix: 'maj11', quality: 'Major 11th', intervals: [0, 4, 5, 7, 11], priority: 97 },
  { suffix: '9sus4', quality: 'Dominant 9sus4', intervals: [0, 2, 5, 7, 10], priority: 96 },
  { suffix: '7alt', quality: 'Altered Dominant', intervals: [0, 1, 3, 4, 10], priority: 95 },
  { suffix: '7alt', quality: 'Altered Dominant', intervals: [0, 1, 4, 8, 10], priority: 95 },
  { suffix: '7alt', quality: 'Altered Dominant', intervals: [0, 3, 4, 8, 10], priority: 95 },
  { suffix: 'm9b5', quality: 'Half-Dim 9', intervals: [0, 2, 3, 6, 10], priority: 94 },
  { suffix: 'm11b5', quality: 'Half-Dim 11', intervals: [0, 3, 5, 6, 10], priority: 94 },
  { suffix: 'cluster5', quality: 'Chromatic Pentachord', intervals: [0, 1, 2, 3, 4], priority: 93 },

  // 6-note hexachord / 11th / 13th / symmetric / cluster voicings
  { suffix: 'whole-tone', quality: 'Whole-Tone Hexachord', intervals: [0, 2, 4, 6, 8, 10], priority: 113 },
  { suffix: 'cluster6', quality: 'Chromatic Hexachord', intervals: [0, 1, 2, 3, 4, 5], priority: 113 },
  { suffix: '13', quality: 'Dominant 13th', intervals: [0, 2, 4, 7, 9, 10], priority: 112 },
  { suffix: 'maj13', quality: 'Major 13th', intervals: [0, 2, 4, 7, 9, 11], priority: 112 },
  { suffix: 'm13', quality: 'Minor 13th', intervals: [0, 2, 3, 7, 9, 10], priority: 111 },
  { suffix: 'm11', quality: 'Minor 11th', intervals: [0, 2, 3, 5, 7, 10], priority: 110 },
  { suffix: 'maj9#11', quality: 'Lydian Maj9', intervals: [0, 2, 4, 6, 7, 11], priority: 110 },
  { suffix: 'mystic', quality: 'Mystic Hexachord', intervals: [0, 2, 4, 6, 9, 10], priority: 110 },
  { suffix: '11', quality: 'Dominant 11th', intervals: [0, 2, 4, 5, 7, 10], priority: 109 },
  { suffix: '9#11', quality: 'Lydian Dom 9', intervals: [0, 2, 4, 6, 7, 10], priority: 109 },
  { suffix: 'm(maj9)11', quality: 'Minor Maj11', intervals: [0, 2, 3, 5, 7, 11], priority: 108 },
  { suffix: 'm(maj13)', quality: 'Melodic Minor 13', intervals: [0, 2, 3, 7, 9, 11], priority: 108 },
  { suffix: '7b9#11', quality: 'Diminished Dom', intervals: [0, 1, 4, 6, 7, 10], priority: 107 },
  { suffix: '7#9#11', quality: 'Dom 7#9#11', intervals: [0, 3, 4, 6, 7, 10], priority: 107 },
  { suffix: '7alt', quality: 'Altered Hexachord', intervals: [0, 1, 3, 4, 8, 10], priority: 107 },
  { suffix: 'octatonic', quality: 'Octatonic Hexachord', intervals: [0, 1, 3, 4, 6, 9], priority: 107 },
  { suffix: '13b9', quality: 'Dominant 13b9', intervals: [0, 1, 4, 7, 9, 10], priority: 106 },
  { suffix: '13#9', quality: 'Dominant 13#9', intervals: [0, 3, 4, 7, 9, 10], priority: 106 },
  { suffix: '13#11', quality: 'Lydian Dom 13', intervals: [0, 4, 6, 7, 9, 10], priority: 106 },
  { suffix: 'maj13#11', quality: 'Lydian Maj13', intervals: [0, 4, 6, 7, 9, 11], priority: 106 },
  { suffix: '7#9b13', quality: 'Altered #9b13', intervals: [0, 3, 4, 7, 8, 10], priority: 105 },
  { suffix: '7b9b13', quality: 'Altered b9b13', intervals: [0, 1, 4, 7, 8, 10], priority: 105 },
  { suffix: 'maj9#5', quality: 'Lydian Aug 9', intervals: [0, 2, 4, 8, 11], priority: 104 },
  { suffix: 'm9(b13)', quality: 'Aeolian m9b13', intervals: [0, 2, 3, 7, 8, 10], priority: 104 },
  { suffix: 'm11(b9)', quality: 'Phrygian m11', intervals: [0, 1, 3, 5, 7, 10], priority: 103 },

  // 3-note triads (fallback when vertices double pitch classes)
  { suffix: 'maj', quality: 'Major Triad', intervals: [0, 4, 7], priority: 70 },
  { suffix: 'm', quality: 'Minor Triad', intervals: [0, 3, 7], priority: 69 },
  { suffix: 'dim', quality: 'Diminished Triad', intervals: [0, 3, 6], priority: 65 },
  { suffix: 'aug', quality: 'Augmented Triad', intervals: [0, 4, 8], priority: 64 },
  { suffix: 'sus4', quality: 'Suspended 4th', intervals: [0, 5, 7], priority: 60 },
  { suffix: 'sus2', quality: 'Suspended 2nd', intervals: [0, 2, 7], priority: 59 },
];

export function detectChord(
  cell: HcpCell,
  mode: HarmonicMode,
  transposeSemitones = 0
): ChordAnalysis {
  const notes = getCellNotes(cell, mode, transposeSemitones);
  const pcSet = new Set<number>();
  for (const n of notes) pcSet.add(n.pitchClass);
  const pitchClasses = Array.from(pcSet).sort((a, b) => a - b);
  const uniqueNoteNames = pitchClasses.map(pitchClassToName);
  const lowestPc = notes[0]?.pitchClass ?? 0;

  let bestScore = -1;
  let bestRootPc = lowestPc;
  let bestTemplate: ChordTemplate | null = null;

  for (const rootPc of pitchClasses) {
    const relSet = new Set<number>(
      pitchClasses.map((pc) => (pc - rootPc + 12) % 12)
    );

    for (const tpl of CHORD_TEMPLATES) {
      let matched = 0;
      for (const iv of tpl.intervals) {
        if (relSet.has(iv)) matched++;
      }

      const missingFromTpl = tpl.intervals.length - matched;
      const extraInChord = relSet.size - matched;

      // Exact pitch-class match receives massive bonus
      if (missingFromTpl === 0 && extraInChord === 0) {
        const bassBonus = rootPc === lowestPc ? 4 : 0;
        const score = 1000 + tpl.priority + bassBonus;
        if (score > bestScore) {
          bestScore = score;
          bestRootPc = rootPc;
          bestTemplate = tpl;
        }
      } else if (missingFromTpl === 0 && extraInChord <= 2 && tpl.intervals.length >= 4) {
        // Subset match (e.g., 6-note cluster containing a clear 4-note or 5-note core)
        const bassBonus = rootPc === lowestPc ? 3 : 0;
        const score = 500 + tpl.priority - extraInChord * 40 + bassBonus;
        if (score > bestScore) {
          bestScore = score;
          bestRootPc = rootPc;
          bestTemplate = tpl;
        }
      }
    }
  }

  const rootName = pitchClassToName(bestRootPc);

  if (bestTemplate) {
    // Check if there are extra tensions beyond an exact template match
    const relSet = new Set<number>(
      pitchClasses.map((pc) => (pc - bestRootPc + 12) % 12)
    );
    const tplSet = new Set<number>(bestTemplate.intervals);
    const extras: number[] = [];
    for (const iv of relSet) {
      if (!tplSet.has(iv)) extras.push(iv);
    }

    let suffix = bestTemplate.suffix === 'maj' ? '' : bestTemplate.suffix;
    if (extras.length > 0 && bestScore < 1000) {
      const extLabel = extras
        .sort((a, b) => a - b)
        .map((iv) => {
          switch (iv) {
            case 1:
              return 'b9';
            case 2:
              return '9';
            case 3:
              return '#9';
            case 5:
              return '11';
            case 6:
              return '#11';
            case 8:
              return 'b13';
            case 9:
              return '13';
            default:
              return '';
          }
        })
        .filter(Boolean)
        .slice(0, 2)
        .join('');
      if (extLabel && !suffix.includes(extLabel)) {
        suffix = `${suffix}(${extLabel})`;
      }
    }

    return {
      name: `${rootName}${suffix}`,
      quality: bestTemplate.quality,
      root: rootName,
      notes,
      pitchClasses,
      uniqueNoteNames,
    };
  }

  // Fallback for exotic symmetric/hexachordal clusters
  return {
    name: `${rootName} Cluster [${pitchClasses.length}]`,
    quality: `${pitchClasses.length}-Tone Voicing`,
    root: rootName,
    notes,
    pitchClasses,
    uniqueNoteNames,
  };
}

/**
 * Counts how many common/shared pitch classes are retained between the previous cell and current cell.
 * Also returns which exact vertex keys in the current cell share a pitch class with the previous chord.
 */
export function computeSharedTones(
  previousCell: HcpCell | null,
  currentCell: HcpCell,
  mode: HarmonicMode
): {
  sharedPitchClasses: number;
  sharedVertexCount: number;
  retainedPitchClassSet: ReadonlySet<number>;
} {
  if (!previousCell) {
    return {
      sharedPitchClasses: 0,
      sharedVertexCount: 0,
      retainedPitchClassSet: new Set<number>(),
    };
  }

  const prevNotes = getCellNotes(previousCell, mode);
  const currNotes = getCellNotes(currentCell, mode);

  const prevPcSet = new Set(prevNotes.map((n) => n.pitchClass));
  const currPcSet = new Set(currNotes.map((n) => n.pitchClass));
  const retained = new Set<number>();
  for (const pc of currPcSet) {
    if (prevPcSet.has(pc)) retained.add(pc);
  }

  const prevVertKeys = new Set(previousCell.vertices.map(coordKey));
  let sharedVertexCount = 0;
  for (const v of currentCell.vertices) {
    if (prevVertKeys.has(coordKey(v))) sharedVertexCount++;
  }

  return {
    sharedPitchClasses: retained.size,
    sharedVertexCount,
    retainedPitchClassSet: retained,
  };
}

/**
 * Maps a cell's 3D centroid into safe Web Audio filter cutoff (Hz) and stereo pan [-0.85, 0.85].
 * z-centroid modulates BiquadFilterNode low-pass cutoff.
 * x-centroid modulates StereoPannerNode pan.
 */
export function centroidToAudioParams(
  centroid: CartesianCoord
): AudioSpatialParams {
  const [x, , z] = centroid;

  // In default bounds ix in [-2, 2], x ranges roughly [-2, 2.5].
  const clampedPan = Math.max(-0.85, Math.min(0.85, (x / 2.2) * 0.85));

  // In default bounds iz in [-1, 1], z ranges roughly [-0.8165, 0.8165].
  const zNorm = Math.max(0, Math.min(1, (z + 0.85) / 1.7));
  // Exponential frequency sweep from 750 Hz (deep warm) to 4600 Hz (bright crystalline)
  const filterCutoffHz = Math.round(750 * Math.pow(4600 / 750, zNorm));

  return {
    filterCutoffHz,
    stereoPan: Number(clampedPan.toFixed(3)),
  };
}

/**
 * Computes enriched adjacent cell options with shared-tone counts and chord names.
 */
export function getAdjacentCellOptions(
  currentCell: HcpCell,
  mode: HarmonicMode,
  bounds: LatticeBounds = DEFAULT_BOUNDS,
  transposeSemitones = 0
): AdjacentCellOption[] {
  const adj = getAdjacentCells(currentCell, bounds);
  return adj.map((cell) => {
    const shared = computeSharedTones(currentCell, cell, mode);
    const chord = detectChord(cell, mode, transposeSemitones);
    return {
      cell,
      sharedVertices: shared.sharedVertexCount,
      sharedTones: shared.sharedPitchClasses,
      chord,
    };
  });
}

/**
 * Picks a musically compelling next adjacent cell during Auto-Walk, preferring cells
 * not in the recent trail history while alternating gracefully across the lattice.
 */
export function pickNextWalkCell(
  currentCell: HcpCell,
  recentHistoryIds: readonly string[],
  bounds: LatticeBounds = DEFAULT_BOUNDS,
  rng: () => number = Math.random
): HcpCell | null {
  const adjacent = getAdjacentCells(currentCell, bounds);
  if (adjacent.length === 0) return null;

  const recentSet = new Set(recentHistoryIds);
  const fresh = adjacent.filter((c) => !recentSet.has(c.id));
  const pool = fresh.length > 0 ? fresh : adjacent;

  // Slight bias toward keeping near the center of the lattice so walks explore richly
  const weights = pool.map((cell) => {
    const [cx, cy, cz] = cell.centroid;
    const dist = Math.hypot(cx, cy, cz);
    const centerBias = 1 / (1 + dist * 0.35);
    const varietyBias = cell.type !== currentCell.type ? 1.25 : 1.0;
    return centerBias * varietyBias;
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  let r = rng() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}
```

### File: `lib/algorithms.ts`

```ts
// Algorithmic Musical Engines for the HCP Tonnetz Lattice
// 1. Euclidean / Bjorklund Rhythm Distribution E(k, n) for polyhedral arpeggiation
// 2. L1 Voice-Leading Displacement, Acoustic Tension Energy, & Transition Classification
// 3. Dijkstra / A* Shortest Voice-Leading Path Finder across adjacent HCP polyhedra

import {
  DEFAULT_BOUNDS,
  HarmonicMode,
  HcpCell,
  LatticeBounds,
  VertexNoteInfo,
  computeSharedTones,
  detectChord,
  getAdjacentCells,
  getCellNotes,
  pitchClassToName,
} from './hcp';
import { getSpectrumChordById } from './chordSpectrum';
import { enumerateBoundedHcpCells } from './songs';

export type ArpDirection = 'up' | 'down' | 'pendulum' | 'face-walk';

export type TargetChordQuality = string;

export interface HarmonicTransitionAnalysis {
  readonly l1VoiceLeadingSemitones: number;
  readonly tensionEnergy: number; // 0..100
  readonly consonanceScore: number; // 0..100
  readonly transformLabel: string;
}

export interface VoiceLeadingBridgeStep {
  readonly index: number;
  readonly cell: HcpCell;
  readonly chordName: string;
  readonly chordQuality: string;
  readonly stepSemitoneCost: number;
  readonly cumulativeCost: number;
  readonly sharedTones: number;
}

export interface VoiceLeadingBridgeResult {
  readonly found: boolean;
  readonly targetLabel: string;
  readonly steps: readonly VoiceLeadingBridgeStep[];
  readonly totalSemitoneCost: number;
  readonly hops: number;
}

// ============================================================================
// 1. Euclidean Rhythm Formula E(k, n)[t] = floor((t+1)*k/n) - floor(t*k/n)
// ============================================================================

export function computeEuclideanPattern(
  hits: number,
  steps: number,
  rotation = 0
): readonly boolean[] {
  const n = Math.max(1, Math.min(32, Math.round(steps)));
  const k = Math.max(0, Math.min(n, Math.round(hits)));
  if (k === 0) return Array.from({ length: n }, () => false);
  if (k === n) return Array.from({ length: n }, () => true);

  // Bjorklund's algorithm distributing `k` pulses evenly across `n` steps
  let groups: boolean[][] = Array.from({ length: k }, () => [true]);
  let remainder: boolean[][] = Array.from({ length: n - k }, () => [false]);

  while (remainder.length > 1) {
    const pairCount = Math.min(groups.length, remainder.length);
    const nextGroups: boolean[][] = [];
    for (let i = 0; i < pairCount; i++) {
      nextGroups.push([...groups[i], ...remainder[i]]);
    }
    const leftoverGroups = groups.slice(pairCount);
    const leftoverRemainder = remainder.slice(pairCount);
    groups = nextGroups;
    remainder =
      leftoverGroups.length > 0 ? leftoverGroups : leftoverRemainder;
    if (leftoverGroups.length === 0 && leftoverRemainder.length <= 1) {
      break;
    }
  }

  const raw = [...groups.flat(), ...remainder.flat()];
  const rot = ((Math.round(rotation) % n) + n) % n;
  if (rot === 0) return raw;
  return raw.map((_, i) => raw[(i + rot) % n]);
}

/**
 * Selects the next vertex note from an HCP cell's sorted chord tones during Euclidean arpeggiation.
 */
export function selectArpNoteForHit(
  notes: readonly VertexNoteInfo[],
  hitOrdinal: number,
  direction: ArpDirection
): VertexNoteInfo | null {
  const len = notes.length;
  if (len === 0) return null;
  if (len === 1) return notes[0];

  if (direction === 'up') {
    return notes[((hitOrdinal % len) + len) % len];
  }

  if (direction === 'down') {
    const idx = len - 1 - (((hitOrdinal % len) + len) % len);
    return notes[idx];
  }

  if (direction === 'pendulum') {
    const cycle = len * 2 - 2;
    const pos = ((hitOrdinal % cycle) + cycle) % cycle;
    const idx = pos < len ? pos : cycle - pos;
    return notes[idx];
  }

  // 'face-walk': alternates low anchor and upper harmonic extensions across the cell faces
  const patternIdx = (hitOrdinal * 2 + (hitOrdinal >= len ? 1 : 0)) % len;
  return notes[patternIdx];
}

// ============================================================================
// 2. Voice-Leading L1 Displacement & Harmonic Tension Energy
// ============================================================================

/**
 * Computes approximate minimal pitch-class voice-leading displacement (in semitones)
 * between two HCP cells by matching nearest pitch classes.
 */
export function computeVoiceLeadingDistance(
  cellA: HcpCell,
  cellB: HcpCell,
  mode: HarmonicMode,
  transposeSemitones = 0
): number {
  const notesA = getCellNotes(cellA, mode, transposeSemitones);
  const notesB = getCellNotes(cellB, mode, transposeSemitones);
  if (notesA.length === 0 || notesB.length === 0) return 0;

  // Symmetric nearest-neighbor pitch distance across chord notes
  let total = 0;
  for (const b of notesB) {
    let minD = Infinity;
    for (const a of notesA) {
      const d = Math.abs(b.midi - a.midi);
      if (d < minD) minD = d;
    }
    total += minD;
  }
  return Math.round(total);
}

// Interval roughness weights per pitch-class distance mod 12 (consonant 0,5,7 -> low; 1,2,6 -> high)
const INTERVAL_ROUGHNESS: readonly number[] = [
  0.0, // unison / octave
  1.0, // minor 2nd
  0.58, // major 2nd
  0.22, // minor 3rd
  0.18, // major 3rd
  0.14, // perfect 4th
  0.88, // tritone
  0.08, // perfect 5th
  0.24, // minor 6th
  0.2, // major 6th
  0.42, // minor 7th
  0.65, // major 7th
];

export function analyzeHarmonicCell(
  previousCell: HcpCell | null,
  currentCell: HcpCell,
  mode: HarmonicMode,
  transposeSemitones = 0
): HarmonicTransitionAnalysis {
  const notes = getCellNotes(currentCell, mode, transposeSemitones);
  const pcs = Array.from(new Set(notes.map((n) => n.pitchClass)));

  let roughnessSum = 0;
  let pairCount = 0;
  for (let i = 0; i < pcs.length; i++) {
    for (let j = i + 1; j < pcs.length; j++) {
      const diff = Math.abs(pcs[j] - pcs[i]);
      const interval = Math.min(diff, 12 - diff);
      roughnessSum += INTERVAL_ROUGHNESS[interval] ?? 0.35;
      pairCount++;
    }
  }

  const avgRoughness = pairCount > 0 ? roughnessSum / pairCount : 0;
  const distOrigin = Math.hypot(
    currentCell.centroid[0],
    currentCell.centroid[1],
    currentCell.centroid[2]
  );
  const rawTension = Math.min(
    100,
    Math.round(avgRoughness * 145 + distOrigin * 9.5)
  );
  const consonanceScore = Math.max(0, 100 - rawTension);

  if (!previousCell) {
    return {
      l1VoiceLeadingSemitones: 0,
      tensionEnergy: rawTension,
      consonanceScore,
      transformLabel: 'Origin Cell',
    };
  }

  const l1 = computeVoiceLeadingDistance(
    previousCell,
    currentCell,
    mode,
    transposeSemitones
  );
  const shared = computeSharedTones(previousCell, currentCell, mode);

  let transformLabel = 'Lattice Leap';
  if (previousCell.id === currentCell.id) {
    transformLabel = 'Mode Shift';
  } else if (
    previousCell.type === 'tetrahedron' &&
    currentCell.type === 'octahedron'
  ) {
    transformLabel =
      shared.sharedPitchClasses >= 3
        ? 'Tet → Oct Extension'
        : 'Octahedral Expansion';
  } else if (
    previousCell.type === 'octahedron' &&
    currentCell.type === 'tetrahedron'
  ) {
    transformLabel =
      shared.sharedPitchClasses >= 3
        ? 'Oct → Tet Resolution'
        : 'Tetrahedral Cadence';
  } else if (shared.sharedVertexCount === 3) {
    transformLabel = l1 <= 3 ? 'Mirror Inversion' : 'Face Reflection';
  } else if (shared.sharedPitchClasses >= 3) {
    transformLabel = 'Common-Tone Pivot';
  }

  return {
    l1VoiceLeadingSemitones: l1,
    tensionEnergy: rawTension,
    consonanceScore,
    transformLabel,
  };
}

// ============================================================================
// 3. Dijkstra / A* Shortest Smooth Voice-Leading Bridge Across the Lattice
// ============================================================================

function scoreCellTargetMatch(
  cell: HcpCell,
  targetRootPc: number,
  targetQuality: TargetChordQuality,
  mode: HarmonicMode,
  transposeSemitones: number
): { exactChord: boolean; pcMatchRatio: number } {
  const spec = getSpectrumChordById(targetQuality);
  const chord = detectChord(cell, mode, transposeSemitones);
  const targetName = `${pitchClassToName(targetRootPc)}${spec.suffix}`;
  if (chord.name === targetName) {
    return { exactChord: true, pcMatchRatio: 1 };
  }

  const targetIntervals = spec.intervals;
  const targetPcs = new Set(
    targetIntervals.map((iv) => (targetRootPc + iv) % 12)
  );
  const cellPcs = new Set(chord.pitchClasses);

  let matched = 0;
  for (const pc of targetPcs) {
    if (cellPcs.has(pc)) matched++;
  }
  const hasRoot = cellPcs.has(targetRootPc);
  const ratio =
    (matched / Math.max(1, targetPcs.size)) * (hasRoot ? 1.0 : 0.72) -
    Math.max(0, cellPcs.size - targetPcs.size) * 0.08;

  return {
    exactChord: matched === targetPcs.size && hasRoot,
    pcMatchRatio: ratio,
  };
}

/**
 * Runs Dijkstra / A* over the bounded HCP adjacency graph to find the smoothest
 * voice-leading path from `startCell` to the best-matching target chord cell.
 */
export function findShortestVoiceLeadingBridge(options: {
  startCell: HcpCell;
  targetRootPc: number;
  targetQuality: TargetChordQuality;
  mode: HarmonicMode;
  bounds?: LatticeBounds;
  transposeSemitones?: number;
}): VoiceLeadingBridgeResult {
  const {
    startCell,
    targetRootPc,
    targetQuality,
    mode,
    bounds = DEFAULT_BOUNDS,
    transposeSemitones = 0,
  } = options;

  const targetLabel = `${pitchClassToName(targetRootPc)}${targetQuality}`;
  const allCells = enumerateBoundedHcpCells(bounds);

  // Identify candidate goal cells sorted by match accuracy
  let bestMatchScore = -Infinity;
  const scoredGoals = allCells
    .filter((c) => c.id !== startCell.id)
    .map((cell) => {
      const m = scoreCellTargetMatch(
        cell,
        targetRootPc,
        targetQuality,
        mode,
        transposeSemitones
      );
      const score = (m.exactChord ? 100 : 0) + m.pcMatchRatio * 10;
      if (score > bestMatchScore) bestMatchScore = score;
      return { cell, score };
    });

  const goalIds = new Set(
    scoredGoals
      .filter((g) => g.score >= bestMatchScore - 0.15)
      .map((g) => g.cell.id)
  );

  if (goalIds.size === 0) {
    return {
      found: false,
      targetLabel,
      steps: [],
      totalSemitoneCost: 0,
      hops: 0,
    };
  }

  const cellById = new Map<string, HcpCell>();
  for (const c of allCells) cellById.set(c.id, c);
  cellById.set(startCell.id, startCell);

  // Dijkstra over adjacent HCP face transitions weighted by L1 semitone distance + hop penalty
  const dist = new Map<string, number>();
  const edgeSemis = new Map<string, number>();
  const parent = new Map<string, string>();
  const visited = new Set<string>();
  const queue: { id: string; cost: number }[] = [{ id: startCell.id, cost: 0 }];
  dist.set(startCell.id, 0);

  let foundGoalId: string | null = null;

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift()!;
    if (visited.has(current.id)) continue;
    visited.add(current.id);

    if (goalIds.has(current.id)) {
      foundGoalId = current.id;
      break;
    }

    const curCell = cellById.get(current.id);
    if (!curCell) continue;

    const neighbors = getAdjacentCells(curCell, bounds);
    for (const nb of neighbors) {
      if (visited.has(nb.id)) continue;
      cellById.set(nb.id, nb);
      const l1 = computeVoiceLeadingDistance(
        curCell,
        nb,
        mode,
        transposeSemitones
      );
      // Edge cost balances smooth semitone displacement with concise hop count
      const nextCost = current.cost + l1 + 1.5;
      const prevBest = dist.get(nb.id);
      if (prevBest === undefined || nextCost < prevBest) {
        dist.set(nb.id, nextCost);
        edgeSemis.set(nb.id, l1);
        parent.set(nb.id, current.id);
        queue.push({ id: nb.id, cost: nextCost });
      }
    }
  }

  if (!foundGoalId) {
    return {
      found: false,
      targetLabel,
      steps: [],
      totalSemitoneCost: 0,
      hops: 0,
    };
  }

  // Reconstruct path from startCell -> foundGoalId
  const reversedIds: string[] = [];
  let cursor: string | undefined = foundGoalId;
  while (cursor) {
    reversedIds.push(cursor);
    cursor = parent.get(cursor);
  }
  const pathIds = reversedIds.reverse();

  let cumulative = 0;
  const steps: VoiceLeadingBridgeStep[] = pathIds.map((id, idx) => {
    const cell = cellById.get(id)!;
    const chord = detectChord(cell, mode, transposeSemitones);
    const stepSemis = idx === 0 ? 0 : edgeSemis.get(id) ?? 0;
    cumulative += stepSemis;
    const prevCell = idx > 0 ? cellById.get(pathIds[idx - 1])! : null;
    const sharedTones = prevCell
      ? computeSharedTones(prevCell, cell, mode).sharedPitchClasses
      : chord.pitchClasses.length;

    return {
      index: idx,
      cell,
      chordName: chord.name,
      chordQuality: chord.quality,
      stepSemitoneCost: stepSemis,
      cumulativeCost: cumulative,
      sharedTones,
    };
  });

  return {
    found: true,
    targetLabel,
    steps,
    totalSemitoneCost: cumulative,
    hops: Math.max(0, steps.length - 1),
  };
}
```

### File: `lib/chordSpectrum.ts`

```ts
// Full Harmonic Chord Spectrum (0% Open Consonance -> 100% Extreme Chromatic Cluster)
// Ordered continuously across 40 canonical chord colors from the beginning to the end of the spectrum.

import {
  HarmonicMode,
  HcpCell,
  ChordAnalysis,
  detectChord,
  midiToFrequency,
  midiToNoteName,
  pitchClassToName,
} from './hcp';

export type SpectrumCategory =
  | 'Pure & Open'
  | 'Triads & 6th'
  | '7th Chords'
  | '9th / 11th / 13th'
  | 'Modal & Symmetric'
  | 'Altered & Cluster';

export interface SpectrumChordDef {
  readonly index: number;
  readonly id: string;
  readonly suffix: string;
  readonly label: string;
  readonly category: SpectrumCategory;
  readonly intervals: readonly number[];
  readonly voicingSemitones: readonly number[];
  readonly spectrumPercent: number;
  readonly roughness: number;
  readonly description: string;
}

export interface SpectrumChordVoicing {
  readonly chordName: string;
  readonly rootName: string;
  readonly pitchClasses: readonly number[];
  readonly midis: readonly number[];
  readonly noteNames: readonly string[];
  readonly frequencies: readonly number[];
}

export interface SpectrumLatticeMatch {
  readonly cell: HcpCell;
  readonly chordAnalysis: ChordAnalysis;
  readonly matchPercent: number;
  readonly matchedPitchClasses: readonly number[];
  readonly exactMatch: boolean;
}

interface RawSpectrumSeed {
  readonly id: string;
  readonly suffix: string;
  readonly label: string;
  readonly category: SpectrumCategory;
  readonly intervals: readonly number[];
  readonly voicingSemitones: readonly number[];
  readonly description: string;
}

const RAW_SPECTRUM_SEEDS: readonly RawSpectrumSeed[] = [
  // 1. Pure & Open Consonance (Beginning of Spectrum)
  {
    id: '5',
    suffix: '5',
    label: 'Power Fifth',
    category: 'Pure & Open',
    intervals: [0, 7],
    voicingSemitones: [0, 7, 12, 19],
    description: 'Purest 3:2 acoustic fifth resonance with zero third color',
  },
  {
    id: 'sus2',
    suffix: 'sus2',
    label: 'Suspended 2nd',
    category: 'Pure & Open',
    intervals: [0, 2, 7],
    voicingSemitones: [0, 7, 14, 19],
    description: 'Open quintal-secondal shimmer without major/minor polarity',
  },
  {
    id: 'sus4',
    suffix: 'sus4',
    label: 'Suspended 4th',
    category: 'Pure & Open',
    intervals: [0, 5, 7],
    voicingSemitones: [0, 5, 7, 12],
    description: 'Buoyant fourth suspension yearning toward resolution',
  },
  {
    id: 'quartal',
    suffix: 'quartal',
    label: 'Quartal Triad',
    category: 'Pure & Open',
    intervals: [0, 5, 10],
    voicingSemitones: [0, 5, 10, 17],
    description: 'McCoy Tyner / Hindemith stacked perfect fourths',
  },
  {
    id: 'maj',
    suffix: '',
    label: 'Major Triad',
    category: 'Pure & Open',
    intervals: [0, 4, 7],
    voicingSemitones: [0, 4, 7, 12],
    description: 'Classical bright harmonic triad anchor',
  },
  {
    id: 'm',
    suffix: 'm',
    label: 'Minor Triad',
    category: 'Pure & Open',
    intervals: [0, 3, 7],
    voicingSemitones: [0, 3, 7, 12],
    description: 'Lamenting minor third foundation',
  },

  // 2. Triadic Extensions & Sixths
  {
    id: 'add9',
    suffix: 'add9',
    label: 'Major add9',
    category: 'Triads & 6th',
    intervals: [0, 2, 4, 7],
    voicingSemitones: [0, 4, 7, 14],
    description: 'Radiant triad expanded by a luminous major 9th',
  },
  {
    id: 'm(add9)',
    suffix: 'm(add9)',
    label: 'Minor add9',
    category: 'Triads & 6th',
    intervals: [0, 2, 3, 7],
    voicingSemitones: [0, 3, 7, 14],
    description: 'Wistful ambient minor with crystalline 9th edge',
  },
  {
    id: '6',
    suffix: '6',
    label: 'Major 6th',
    category: 'Triads & 6th',
    intervals: [0, 4, 7, 9],
    voicingSemitones: [0, 4, 7, 9],
    description: 'Warm swing & Impressionist major pentatonic color',
  },
  {
    id: 'm6',
    suffix: 'm6',
    label: 'Minor 6th',
    category: 'Triads & 6th',
    intervals: [0, 3, 7, 9],
    voicingSemitones: [0, 3, 7, 9],
    description: 'Noir Dorian minor tonic with bittersweet major 6th',
  },
  {
    id: '6/9',
    suffix: '6/9',
    label: 'Major 6/9',
    category: 'Triads & 6th',
    intervals: [0, 2, 4, 7, 9],
    voicingSemitones: [0, 4, 7, 9, 14],
    description: 'Full pentatonic quartal-major resting chord',
  },
  {
    id: 'm6/9',
    suffix: 'm6/9',
    label: 'Minor 6/9',
    category: 'Triads & 6th',
    intervals: [0, 2, 3, 7, 9],
    voicingSemitones: [0, 3, 7, 9, 14],
    description: 'Velvet modal jazz minor tonic voicing',
  },

  // 3. Seventh Chords (Diatonic -> Melodic Minor)
  {
    id: '7sus4',
    suffix: '7sus4',
    label: 'Dominant 7sus4',
    category: '7th Chords',
    intervals: [0, 5, 7, 10],
    voicingSemitones: [0, 5, 7, 10, 12],
    description: 'Soulful suspended dominant floating above a modal bass',
  },
  {
    id: 'maj7',
    suffix: 'maj7',
    label: 'Major 7th',
    category: '7th Chords',
    intervals: [0, 4, 7, 11],
    voicingSemitones: [0, 4, 7, 11],
    description: 'Golden-ratio major seventh glow',
  },
  {
    id: 'm7',
    suffix: 'm7',
    label: 'Minor 7th',
    category: '7th Chords',
    intervals: [0, 3, 7, 10],
    voicingSemitones: [0, 3, 7, 10],
    description: 'Balanced diatonic minor seventh pillar',
  },
  {
    id: '7',
    suffix: '7',
    label: 'Dominant 7th',
    category: '7th Chords',
    intervals: [0, 4, 7, 10],
    voicingSemitones: [0, 4, 7, 10],
    description: 'Tritone-propelled classical & blues dominant',
  },
  {
    id: 'm(maj7)',
    suffix: 'm(maj7)',
    label: 'Minor Major 7th',
    category: '7th Chords',
    intervals: [0, 3, 7, 11],
    voicingSemitones: [0, 3, 7, 11],
    description: 'Cinematic espionage / melodic minor dramatic tension',
  },
  {
    id: 'add#11',
    suffix: 'add#11',
    label: 'Lydian Triad #4',
    category: '7th Chords',
    intervals: [0, 4, 6, 7],
    voicingSemitones: [0, 4, 7, 18],
    description: 'Bright raised-fourth Lydian shimmer without the 7th',
  },
  {
    id: 'maj7#11',
    suffix: 'maj7#11',
    label: 'Lydian Maj7',
    category: '7th Chords',
    intervals: [0, 4, 6, 7, 11],
    voicingSemitones: [0, 4, 7, 11, 18],
    description: 'Panoramic film-score Lydian radiance',
  },

  // 4. Upper Extensions (9ths, 11ths, 13ths)
  {
    id: '9sus4',
    suffix: '9sus4',
    label: 'Dominant 9sus4',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 5, 7, 10],
    voicingSemitones: [0, 5, 7, 10, 14],
    description: 'Classic Herbie Hancock "Maiden Voyage" modal sus voicing',
  },
  {
    id: 'maj9',
    suffix: 'maj9',
    label: 'Major 9th',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 4, 7, 11],
    voicingSemitones: [0, 4, 7, 11, 14],
    description: 'Lush five-voice major ninth suspension',
  },
  {
    id: 'm9',
    suffix: 'm9',
    label: 'Minor 9th',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 3, 7, 10],
    voicingSemitones: [0, 3, 7, 10, 14],
    description: 'Neo-soul / R&B deep minor ninth bloom',
  },
  {
    id: '9',
    suffix: '9',
    label: 'Dominant 9th',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 4, 7, 10],
    voicingSemitones: [0, 4, 7, 10, 14],
    description: 'Warm funk & jazz dominant ninth',
  },
  {
    id: 'm(maj9)',
    suffix: 'm(maj9)',
    label: 'Minor Maj9',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 3, 7, 11],
    voicingSemitones: [0, 3, 7, 11, 14],
    description: 'Velvet melodic minor 9th closing chord',
  },
  {
    id: 'm11',
    suffix: 'm11',
    label: 'Minor 11th',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 3, 5, 7, 10],
    voicingSemitones: [0, 3, 7, 10, 14, 17],
    description: 'Six-note Dorian quartal minor stack',
  },
  {
    id: 'maj13',
    suffix: 'maj13',
    label: 'Major 13th',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 4, 7, 9, 11],
    voicingSemitones: [0, 4, 7, 11, 14, 21],
    description: 'Full orchestral Ionian major 13th horizon',
  },
  {
    id: '13',
    suffix: '13',
    label: 'Dominant 13th',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 4, 7, 9, 10],
    voicingSemitones: [0, 4, 7, 10, 14, 21],
    description: 'Big-band Mixolydian brass 13th chord',
  },
  {
    id: 'maj9#11',
    suffix: 'maj9#11',
    label: 'Lydian Maj9#11',
    category: '9th / 11th / 13th',
    intervals: [0, 2, 4, 6, 7, 11],
    voicingSemitones: [0, 4, 7, 11, 14, 18],
    description: 'Shimmering six-voice Lydian polychordal bloom',
  },

  // 5. Modal Tension, Half-Diminished, Diminished & Augmented Symmetry
  {
    id: 'm7b5',
    suffix: 'm7b5',
    label: 'Half-Diminished',
    category: 'Modal & Symmetric',
    intervals: [0, 3, 6, 10],
    voicingSemitones: [0, 3, 6, 10],
    description: 'Minor ii-ø7 tension leaning toward dominant resolution',
  },
  {
    id: 'dim',
    suffix: 'dim',
    label: 'Diminished Triad',
    category: 'Modal & Symmetric',
    intervals: [0, 3, 6],
    voicingSemitones: [0, 3, 6, 12],
    description: 'Compact tritone-framed leading-tone triad',
  },
  {
    id: 'dim7',
    suffix: 'dim7',
    label: 'Diminished 7th',
    category: 'Modal & Symmetric',
    intervals: [0, 3, 6, 9],
    voicingSemitones: [0, 3, 6, 9],
    description: 'Four-axis minor-3rd symmetry pivoting to any key',
  },
  {
    id: 'aug',
    suffix: 'aug',
    label: 'Augmented Triad',
    category: 'Modal & Symmetric',
    intervals: [0, 4, 8],
    voicingSemitones: [0, 4, 8, 12],
    description: 'Dreamlike equidistant major-3rd symmetry',
  },
  {
    id: 'maj7#5',
    suffix: 'maj7#5',
    label: 'Augmented Maj7',
    category: 'Modal & Symmetric',
    intervals: [0, 4, 8, 11],
    voicingSemitones: [0, 4, 8, 11],
    description: 'Lydian Augmented III+maj7 radiance',
  },
  {
    id: '7#11',
    suffix: '7#11',
    label: 'Lydian Dominant',
    category: 'Modal & Symmetric',
    intervals: [0, 4, 6, 7, 10],
    voicingSemitones: [0, 4, 7, 10, 18],
    description: 'Acoustic overtone scale dominant with sharp 11th',
  },

  // 6. Altered, Whole-Tone, Mystic, Bitonal & Chromatic Clusters (End of Spectrum)
  {
    id: '7b9',
    suffix: '7b9',
    label: 'Dominant 7b9',
    category: 'Altered & Cluster',
    intervals: [0, 1, 4, 7, 10],
    voicingSemitones: [0, 4, 7, 10, 13],
    description: 'Harmonic-minor urgent minor-9th dominant bite',
  },
  {
    id: '7#9',
    suffix: '7#9',
    label: 'Hendrix 7#9',
    category: 'Altered & Cluster',
    intervals: [0, 3, 4, 7, 10],
    voicingSemitones: [0, 4, 7, 10, 15],
    description: 'Split-third blues-rock electric clash',
  },
  {
    id: 'whole-tone',
    suffix: 'whole-tone',
    label: 'Whole-Tone Hexachord',
    category: 'Altered & Cluster',
    intervals: [0, 2, 4, 6, 8, 10],
    voicingSemitones: [0, 2, 4, 6, 8, 10],
    description: 'Debussy all-whole-step weightless 6-tone symmetry',
  },
  {
    id: 'mystic',
    suffix: 'mystic',
    label: 'Scriabin Mystic',
    category: 'Altered & Cluster',
    intervals: [0, 2, 4, 6, 9, 10],
    voicingSemitones: [0, 6, 10, 16, 21, 26],
    description: 'Prometheus quartal-acoustic mystic hexachord',
  },
  {
    id: '7alt',
    suffix: '7alt',
    label: 'Altered Dominant',
    category: 'Altered & Cluster',
    intervals: [0, 1, 3, 4, 8, 10],
    voicingSemitones: [0, 4, 10, 13, 15, 20],
    description: 'Super-Locrian fully altered jazz tension hexachord',
  },
  {
    id: 'cluster6',
    suffix: 'cluster6',
    label: 'Chromatic Cluster',
    category: 'Altered & Cluster',
    intervals: [0, 1, 2, 3, 4, 5],
    voicingSemitones: [0, 1, 2, 3, 4, 5],
    description: 'Maximum chromatic density at the far end of the spectrum',
  },
];

// Acoustic interval roughness weights (0..1)
const PAIRWISE_ROUGHNESS: readonly number[] = [
  0.0, // unison
  1.0, // minor 2nd
  0.58, // major 2nd
  0.22, // minor 3rd
  0.18, // major 3rd
  0.14, // perfect 4th
  0.88, // tritone
  0.08, // perfect 5th
  0.24, // minor 6th
  0.2, // major 6th
  0.42, // minor 7th
  0.65, // major 7th
];

function computeIntervalSetRoughness(intervals: readonly number[]): number {
  const pcs = Array.from(new Set(intervals.map((i) => ((i % 12) + 12) % 12)));
  if (pcs.length < 2) return 0;
  let sum = 0;
  let pairs = 0;
  for (let i = 0; i < pcs.length; i++) {
    for (let j = i + 1; j < pcs.length; j++) {
      const diff = Math.abs(pcs[j] - pcs[i]);
      const iv = Math.min(diff, 12 - diff);
      sum += PAIRWISE_ROUGHNESS[iv] ?? 0.35;
      pairs++;
    }
  }
  const avg = pairs > 0 ? sum / pairs : 0;
  const densityBonus = Math.max(0, pcs.length - 2) * 5;
  return Math.min(100, Math.round(avg * 115 + densityBonus));
}

export const FULL_CHORD_SPECTRUM: readonly SpectrumChordDef[] =
  RAW_SPECTRUM_SEEDS.map((seed, index) => ({
    ...seed,
    index,
    spectrumPercent: Math.round(
      (index / Math.max(1, RAW_SPECTRUM_SEEDS.length - 1)) * 100
    ),
    roughness: computeIntervalSetRoughness(seed.intervals),
  }));

export const SPECTRUM_CATEGORIES: readonly SpectrumCategory[] = [
  'Pure & Open',
  'Triads & 6th',
  '7th Chords',
  '9th / 11th / 13th',
  'Modal & Symmetric',
  'Altered & Cluster',
];

export function getSpectrumChordByIndex(index: number): SpectrumChordDef {
  const clamped = Math.max(
    0,
    Math.min(FULL_CHORD_SPECTRUM.length - 1, Math.round(index))
  );
  return FULL_CHORD_SPECTRUM[clamped];
}

export function getSpectrumChordById(id: string): SpectrumChordDef {
  return (
    FULL_CHORD_SPECTRUM.find((c) => c.id === id) ?? FULL_CHORD_SPECTRUM[0]
  );
}

export function getSpectrumChordIntervals(id: string): readonly number[] {
  return getSpectrumChordById(id).intervals;
}

export function buildSpectrumChordVoicing(
  def: SpectrumChordDef,
  rootPc: number,
  baseOctaveMidi = 60
): SpectrumChordVoicing {
  const safeRootPc = ((rootPc % 12) + 12) % 12;
  const rootName = pitchClassToName(safeRootPc);
  const rootMidi = baseOctaveMidi + safeRootPc;

  const midis = def.voicingSemitones
    .map((offset) => rootMidi + offset)
    .sort((a, b) => a - b);

  const noteNames = midis.map((m) => midiToNoteName(m).fullName);
  const frequencies = midis.map((m) => midiToFrequency(m));
  const pitchClasses = def.intervals.map((iv) => (safeRootPc + iv) % 12);

  return {
    chordName: `${rootName}${def.suffix}`,
    rootName,
    pitchClasses,
    midis,
    noteNames,
    frequencies,
  };
}

/**
 * Finds the best-matching real HCP polyhedral cell in the active lattice bounds
 * for any chord on the full harmonic spectrum.
 */
export function findBestHcpCellForSpectrumChord(
  def: SpectrumChordDef,
  rootPc: number,
  mode: HarmonicMode,
  candidateCells: readonly HcpCell[],
  transposeSemitones = 0
): SpectrumLatticeMatch | null {
  if (candidateCells.length === 0) return null;

  const safeRootPc = ((rootPc % 12) + 12) % 12;
  const targetPcs = new Set(def.intervals.map((iv) => (safeRootPc + iv) % 12));
  const targetName = `${pitchClassToName(safeRootPc)}${def.suffix}`;

  let bestScore = -Infinity;
  let bestResult: SpectrumLatticeMatch | null = null;

  for (const cell of candidateCells) {
    const analysis = detectChord(cell, mode, transposeSemitones);
    const cellPcSet = new Set(analysis.pitchClasses);

    const matched: number[] = [];
    for (const pc of targetPcs) {
      if (cellPcSet.has(pc)) matched.push(pc);
    }

    const extraCount = Math.max(0, cellPcSet.size - matched.length);
    const missingCount = Math.max(0, targetPcs.size - matched.length);
    const hasRoot = cellPcSet.has(safeRootPc);
    const exactName = analysis.name === targetName;
    const exactPcMatch = missingCount === 0 && extraCount === 0;

    // Prefer exact matches, high overlap ratio, root presence, and cells near lattice origin
    const distOrigin = Math.hypot(
      cell.centroid[0],
      cell.centroid[1],
      cell.centroid[2]
    );
    const overlapRatio = matched.length / Math.max(1, targetPcs.size);
    const score =
      (exactName ? 200 : 0) +
      (exactPcMatch ? 120 : 0) +
      overlapRatio * 80 +
      (hasRoot ? 15 : 0) -
      extraCount * 7 -
      missingCount * 10 -
      distOrigin * 0.4;

    if (score > bestScore) {
      bestScore = score;
      const matchPercent = Math.max(
        10,
        Math.min(
          100,
          Math.round(
            (matched.length /
              Math.max(1, targetPcs.size + extraCount * 0.4)) *
              100
          )
        )
      );
      bestResult = {
        cell,
        chordAnalysis: analysis,
        matchPercent: exactPcMatch ? 100 : matchPercent,
        matchedPitchClasses: matched,
        exactMatch: exactPcMatch,
      };
    }
  }

  return bestResult;
}
```

### File: `lib/tuning.ts`

```ts
// Acoustic Tuning Systems, Microtonal Intonation & Pitch-Class Interval Vector Analysis

export type TuningSystemId =
  | '12-tet'
  | 'just-5-limit'
  | 'pythagorean'
  | 'meantone';

export type ConcertReferenceHz = 440 | 432 | 415;

export interface TuningConfig {
  readonly system: TuningSystemId;
  readonly refHz: ConcertReferenceHz;
  readonly tonicPc: number;
}

export interface TuningSystemMeta {
  readonly id: TuningSystemId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
}

export const TUNING_SYSTEMS: Record<TuningSystemId, TuningSystemMeta> = {
  '12-tet': {
    id: '12-tet',
    label: '12-TET (Equal)',
    shortLabel: '12-TET',
    description: 'Modern equal temperament (100 cents per semitone)',
  },
  'just-5-limit': {
    id: 'just-5-limit',
    label: '5-Limit Just',
    shortLabel: 'Just 5-Lim',
    description: 'Pure beatless 3:2 fifths & 5:4 major thirds relative to key center',
  },
  pythagorean: {
    id: 'pythagorean',
    label: 'Pythagorean (3:2)',
    shortLabel: 'Pythagorean',
    description: 'Ancient pure 3:2 stacked fifth ratios across all 12 degrees',
  },
  meantone: {
    id: 'meantone',
    label: '1/4-Comma Meantone',
    shortLabel: 'Meantone',
    description: 'Renaissance tuning favoring pure 5:4 major thirds',
  },
};

// Pure 5-Limit Just Intonation ratios relative to tonic (Ptolemy's intense diatonic + chromatic extensions)
const JUST_5_LIMIT_RATIOS: readonly number[] = [
  1 / 1, // 0: Unison
  16 / 15, // 1: Minor 2nd
  9 / 8, // 2: Major 2nd
  6 / 5, // 3: Minor 3rd
  5 / 4, // 4: Major 3rd
  4 / 3, // 5: Perfect 4th
  45 / 32, // 6: Augmented 4th / Tritone
  3 / 2, // 7: Perfect 5th
  8 / 5, // 8: Minor 6th
  5 / 3, // 9: Major 6th
  9 / 5, // 10: Minor 7th
  15 / 8, // 11: Major 7th
];

// Pythagorean ratios generated from pure 3:2 fifths
const PYTHAGOREAN_RATIOS: readonly number[] = [
  1 / 1,
  256 / 243,
  9 / 8,
  32 / 27,
  81 / 64,
  4 / 3,
  729 / 512,
  3 / 2,
  128 / 81,
  27 / 16,
  16 / 9,
  243 / 128,
];

// Quarter-Comma Meantone ratios in cents relative to tonic (pure 5:4 major third = 386.314c, fifth = 696.578c)
const MEANTONE_CENTS: readonly number[] = [
  0,
  76.049,
  193.157,
  310.265,
  386.314,
  503.422,
  579.471,
  696.578,
  772.627,
  889.735,
  1006.843,
  1082.892,
];

export const DEFAULT_TUNING_CONFIG: TuningConfig = {
  system: '12-tet',
  refHz: 440,
  tonicPc: 0,
};

/**
 * Converts a MIDI note number to frequency (Hz) under the selected tuning system & reference pitch.
 */
export function midiToTunedFrequency(
  midi: number,
  tuning: TuningConfig = DEFAULT_TUNING_CONFIG
): number {
  const { system, refHz, tonicPc } = tuning;

  if (system === '12-tet') {
    return refHz * Math.pow(2, (midi - 69) / 12);
  }

  const safeTonicPc = ((Math.round(tonicPc) % 12) + 12) % 12;
  // Anchor tonic around MIDI 60 + safeTonicPc in 12-TET relative to refHz so keys stay balanced
  const tonicRefMidi = 60 + safeTonicPc;
  const tonicRefHz = refHz * Math.pow(2, (tonicRefMidi - 69) / 12);

  const semitoneDiff = Math.round(midi) - tonicRefMidi;
  const octaveShift = Math.floor(semitoneDiff / 12);
  const degree = ((semitoneDiff % 12) + 12) % 12;

  let freq: number;
  if (system === 'just-5-limit') {
    freq = tonicRefHz * JUST_5_LIMIT_RATIOS[degree] * Math.pow(2, octaveShift);
  } else if (system === 'pythagorean') {
    freq = tonicRefHz * PYTHAGOREAN_RATIOS[degree] * Math.pow(2, octaveShift);
  } else {
    const cents = MEANTONE_CENTS[degree] + octaveShift * 1200;
    freq = tonicRefHz * Math.pow(2, cents / 1200);
  }

  return freq;
}

/**
 * Returns the cents deviation of a tuned MIDI note relative to standard 12-TET A=440Hz.
 */
export function computeCentsVs12Tet440(
  midi: number,
  tuning: TuningConfig
): number {
  const f12 = 440 * Math.pow(2, (midi - 69) / 12);
  const fTuned = midiToTunedFrequency(midi, tuning);
  return Math.round(1200 * Math.log2(fTuned / f12));
}

/**
 * Computes the 6-element pitch-class Interval-Class Vector <ic1, ic2, ic3, ic4, ic5, ic6>
 * used in musical set theory (Allan Forte) to characterize consonance & color of any chord.
 */
export function computeIntervalVector(
  pitchClasses: readonly number[]
): readonly [number, number, number, number, number, number] {
  const pcs = Array.from(
    new Set(pitchClasses.map((pc) => ((pc % 12) + 12) % 12))
  ).sort((a, b) => a - b);

  const vec: [number, number, number, number, number, number] = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < pcs.length; i++) {
    for (let j = i + 1; j < pcs.length; j++) {
      const diff = Math.abs(pcs[j] - pcs[i]);
      const ic = Math.min(diff, 12 - diff);
      if (ic >= 1 && ic <= 6) {
        vec[ic - 1] += 1;
      }
    }
  }
  return vec;
}

export function formatIntervalVector(
  pitchClasses: readonly number[]
): string {
  const vec = computeIntervalVector(pitchClasses);
  return `<${vec.join('')}>`;
}
```

### File: `lib/scales.ts`

```ts
// Musical Scale & Mode Catalog + HCP Lattice Compatibility Scoring

import {
  HarmonicMode,
  HcpCell,
  getCellNotes,
  pitchClassToName,
} from './hcp';

export type ScaleId =
  | 'off'
  | 'major'
  | 'minor'
  | 'dorian'
  | 'phrygian'
  | 'lydian'
  | 'mixolydian'
  | 'harmonic-minor'
  | 'melodic-minor'
  | 'pentatonic-major'
  | 'blues'
  | 'whole-tone'
  | 'octatonic';

export interface ScaleDefinition {
  readonly id: Exclude<ScaleId, 'off'>;
  readonly label: string;
  readonly intervals: readonly number[];
  readonly mood: string;
}

export const SCALE_DEFINITIONS: readonly ScaleDefinition[] = [
  {
    id: 'major',
    label: 'Major (Ionian)',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    mood: 'Bright diatonic tonic',
  },
  {
    id: 'minor',
    label: 'Natural Minor (Aeolian)',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    mood: 'Expressive minor gravity',
  },
  {
    id: 'dorian',
    label: 'Dorian',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    mood: 'Cool modal jazz & neo-soul',
  },
  {
    id: 'phrygian',
    label: 'Phrygian',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    mood: 'Flamenco & dark trap b2 tension',
  },
  {
    id: 'lydian',
    label: 'Lydian',
    intervals: [0, 2, 4, 6, 7, 9, 11],
    mood: 'Luminous #4 film-score lift',
  },
  {
    id: 'mixolydian',
    label: 'Mixolydian',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    mood: 'Warm dominant & funk groove',
  },
  {
    id: 'harmonic-minor',
    label: 'Harmonic Minor',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    mood: 'Classical & neoclassical drama',
  },
  {
    id: 'melodic-minor',
    label: 'Melodic Minor (Jazz)',
    intervals: [0, 2, 3, 5, 7, 9, 11],
    mood: 'Modern jazz & altered colors',
  },
  {
    id: 'pentatonic-major',
    label: 'Major Pentatonic',
    intervals: [0, 2, 4, 7, 9],
    mood: 'Universal five-note consonance',
  },
  {
    id: 'blues',
    label: 'Blues Hexatonic',
    intervals: [0, 3, 5, 6, 7, 10],
    mood: 'Soulful b5 blue-note inflection',
  },
  {
    id: 'whole-tone',
    label: 'Whole-Tone',
    intervals: [0, 2, 4, 6, 8, 10],
    mood: 'Debussy weightless symmetry',
  },
  {
    id: 'octatonic',
    label: 'Octatonic (Dim H-W)',
    intervals: [0, 1, 3, 4, 6, 7, 9, 10],
    mood: 'Messiaen / Bartók 8-note symmetry',
  },
];

export function getScaleDefinition(
  scaleId: ScaleId
): ScaleDefinition | null {
  if (scaleId === 'off') return null;
  return SCALE_DEFINITIONS.find((s) => s.id === scaleId) ?? null;
}

export function getScalePitchClassSet(
  scaleId: ScaleId,
  rootPc: number
): Set<number> {
  const def = getScaleDefinition(scaleId);
  if (!def) return new Set();
  const safeRoot = ((Math.round(rootPc) % 12) + 12) % 12;
  return new Set(def.intervals.map((iv) => (safeRoot + iv) % 12));
}

export function computeCellScaleFit(
  cell: HcpCell,
  mode: HarmonicMode,
  scaleId: ScaleId,
  rootPc: number,
  transposeSemitones = 0
): {
  active: boolean;
  scaleLabel: string;
  fitPercent: number;
  inScaleCount: number;
  totalUniquePcs: number;
} {
  const def = getScaleDefinition(scaleId);
  if (!def) {
    return {
      active: false,
      scaleLabel: 'Off',
      fitPercent: 100,
      inScaleCount: 0,
      totalUniquePcs: 0,
    };
  }
  const pcSet = getScalePitchClassSet(scaleId, rootPc);
  const notes = getCellNotes(cell, mode, transposeSemitones);
  const uniquePcs = Array.from(new Set(notes.map((n) => n.pitchClass)));
  const inScaleCount = uniquePcs.filter((pc) => pcSet.has(pc)).length;
  const fitPercent =
    uniquePcs.length > 0
      ? Math.round((inScaleCount / uniquePcs.length) * 100)
      : 100;

  return {
    active: true,
    scaleLabel: `${pitchClassToName(rootPc)} ${def.label}`,
    fitPercent,
    inScaleCount,
    totalUniquePcs: uniquePcs.length,
  };
}
```

### File: `lib/songs.ts`

```ts
// Genre Song Library & HCP Lattice Note-to-Graph Mapper
// Maps complete multi-genre musical compositions (Classical, Rap/Hip-Hop, Jazz, Electronic)
// onto real bounded HCP polyhedral cells and exact 3D lattice vertices.

import {
  DEFAULT_BOUNDS,
  HarmonicMode,
  HcpCell,
  LatticeBounds,
  LatticeGraph,
  coordKey,
  createInitialCell,
  detectChord,
  getAdjacentCells,
  getCellNotes,
  midiToFrequency,
  midiToNoteName,
  midiToPitchClass,
  pitchSemitones,
} from './hcp';

export type SongGenre = 'Classical' | 'Rap' | 'Jazz' | 'Electronic';

export type SongTimbre =
  | 'classical-harp'
  | 'classical-piano'
  | 'rap-rhodes'
  | 'trap-bell'
  | 'sub-808'
  | 'jazz-keys'
  | 'synth-arp';

export type DrumVoice = 'kick' | 'snare' | 'hihat' | 'clap' | 'ride';

export type SongNoteRole = 'melody' | 'bass' | 'chord';

export interface SongChordStep {
  /** Start time in beats from beginning of song (0-indexed) */
  readonly beat: number;
  /** Duration of this harmonic measure/chord in beats */
  readonly durationBeats: number;
  /** Human-readable harmonic symbol for the song timeline */
  readonly label: string;
  /** Target pitch classes (0=C .. 11=B) used to locate the best matching HCP cell */
  readonly targetPitchClasses: readonly number[];
  /** Optional preference for 4-vertex tetrahedron vs 6-vertex octahedron */
  readonly preferredCellType?: 'tetrahedron' | 'octahedron';
}

export interface SongNoteEvent {
  readonly beat: number;
  readonly durationBeats: number;
  readonly midi: number;
  readonly velocity: number; // 0..1
  readonly role: SongNoteRole;
  readonly timbre: SongTimbre;
}

export interface SongDrumEvent {
  readonly beat: number;
  readonly drum: DrumVoice;
  readonly velocity: number; // 0..1
}

export interface SongDefinition {
  readonly id: string;
  readonly title: string;
  readonly genre: SongGenre;
  readonly subtitle: string;
  readonly bpm: number;
  readonly mode: HarmonicMode;
  readonly totalBeats: number;
  readonly chords: readonly SongChordStep[];
  readonly notes: readonly SongNoteEvent[];
  readonly drums: readonly SongDrumEvent[];
}

export interface ResolvedSongChordStep extends SongChordStep {
  readonly index: number;
  readonly cell: HcpCell;
  readonly detectedChordName: string;
}

export interface ResolvedSongNoteEvent extends SongNoteEvent {
  readonly id: string;
  readonly frequency: number;
  readonly noteName: string;
  readonly fullName: string;
  readonly pitchClass: number;
  readonly latticeVertexKey: string;
  readonly chordStepIndex: number;
}

export interface ResolvedSong {
  readonly song: SongDefinition;
  readonly chordSteps: readonly ResolvedSongChordStep[];
  readonly noteEvents: readonly ResolvedSongNoteEvent[];
  readonly drumEvents: readonly SongDrumEvent[];
}

export interface ActiveSongNodeVisual {
  readonly key: string;
  readonly fullName: string;
  readonly role: SongNoteRole;
  readonly midi: number;
}

// ============================================================================
// Bounded HCP Cell Enumeration & Best-Fit Lattice Mapping
// ============================================================================

const cachedCellsByBounds = new Map<string, readonly HcpCell[]>();

function boundsKey(b: LatticeBounds): string {
  return `${b.ixMin},${b.ixMax},${b.iyMin},${b.iyMax},${b.izMin},${b.izMax}`;
}

/**
 * Deterministically enumerates all bounded HCP Tetrahedra and Octahedra
 * reachable from the initial tetrahedron via exact cell-adjacency traversal.
 */
export function enumerateBoundedHcpCells(
  bounds: LatticeBounds = DEFAULT_BOUNDS
): readonly HcpCell[] {
  const bKey = boundsKey(bounds);
  const existing = cachedCellsByBounds.get(bKey);
  if (existing) return existing;

  const start = createInitialCell();
  const visited = new Map<string, HcpCell>();
  const queue: HcpCell[] = [start];
  visited.set(start.id, start);

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const adj = getAdjacentCells(cur, bounds);
    for (const next of adj) {
      if (!visited.has(next.id)) {
        visited.set(next.id, next);
        queue.push(next);
      }
    }
  }

  const all = Array.from(visited.values()).sort((a, b) =>
    a.id.localeCompare(b.id)
  );
  cachedCellsByBounds.set(bKey, all);
  return all;
}

/**
 * Selects the best in-bounds HCP cell matching a song chord's target pitch classes,
 * balancing harmonic accuracy with smooth 3D spatial continuity from the prior cell.
 */
export function findBestLatticeCellForChord(
  allCells: readonly HcpCell[],
  targetPitchClasses: readonly number[],
  mode: HarmonicMode,
  previousCell: HcpCell | null,
  preferredCellType?: 'tetrahedron' | 'octahedron'
): HcpCell {
  const targetSet = new Set(targetPitchClasses.map((pc) => ((pc % 12) + 12) % 12));
  const rootPc = targetPitchClasses.length > 0 ? ((targetPitchClasses[0] % 12) + 12) % 12 : 0;

  let bestCell = allCells[0];
  let bestScore = -Infinity;

  for (const cell of allCells) {
    const notes = getCellNotes(cell, mode);
    const cellPcs = new Set(notes.map((n) => n.pitchClass));

    let matchedTarget = 0;
    for (const pc of targetSet) {
      if (cellPcs.has(pc)) matchedTarget++;
    }

    let extraInCell = 0;
    for (const pc of cellPcs) {
      if (!targetSet.has(pc)) extraInCell++;
    }

    const hasRoot = cellPcs.has(rootPc) ? 1 : 0;
    const typeBonus =
      preferredCellType && cell.type === preferredCellType ? 1.4 : 0;

    // Spatial smoothness: prefer cells near the previous cell (and near lattice center),
    // while penalizing staying frozen on the exact same cell when target chord changes
    let spatialScore = 0;
    if (previousCell) {
      const dx = cell.centroid[0] - previousCell.centroid[0];
      const dy = cell.centroid[1] - previousCell.centroid[1];
      const dz = cell.centroid[2] - previousCell.centroid[2];
      const dist = Math.hypot(dx, dy, dz);
      if (cell.id === previousCell.id) {
        spatialScore = -1.6;
      } else {
        // Sweet spot is 0.45..2.2 units away so the crystal visibly glides across the lattice
        spatialScore = 2.4 / (1 + Math.abs(dist - 1.15));
      }
    } else {
      const centerDist = Math.hypot(
        cell.centroid[0],
        cell.centroid[1],
        cell.centroid[2]
      );
      spatialScore = 1.6 / (1 + centerDist);
    }

    const score =
      matchedTarget * 6.0 +
      hasRoot * 2.5 -
      extraInCell * 1.15 +
      typeBonus +
      spatialScore;

    if (score > bestScore) {
      bestScore = score;
      bestCell = cell;
    }
  }

  return bestCell;
}

/**
 * Finds the best lattice vertex key representing an exact MIDI note in the given harmonic mode,
 * preferring exact pitch matches or same pitch-class vertices near the active cell centroid.
 */
export function findBestLatticeNodeForMidi(
  graph: LatticeGraph,
  midi: number,
  mode: HarmonicMode,
  activeCell: HcpCell
): string {
  const targetPc = midiToPitchClass(midi);
  const [cx, cy, cz] = activeCell.centroid;
  const activeVertKeys = new Set(activeCell.vertices.map(coordKey));

  let bestKey = coordKey(graph.nodes[0]);
  let bestScore = -Infinity;

  for (let i = 0; i < graph.nodes.length; i++) {
    const coord = graph.nodes[i];
    const key = coordKey(coord);
    const nodeMidi = 60 + pitchSemitones(coord[0], coord[1], coord[2], mode);
    const nodePc = midiToPitchClass(nodeMidi);

    const exactMidiDist = Math.abs(nodeMidi - midi);
    const pcDiff = Math.min(
      (nodePc - targetPc + 12) % 12,
      (targetPc - nodePc + 12) % 12
    );

    const cart = graph.cartesianPositions[i];
    const spatialDist = Math.hypot(cart[0] - cx, cart[1] - cy, cart[2] - cz);

    const exactPcBonus = pcDiff === 0 ? 40 : -pcDiff * 8;
    const registerScore = -exactMidiDist * 0.42;
    const inCellBonus = activeVertKeys.has(key) && pcDiff === 0 ? 4.5 : 0;
    const proximityScore = -spatialDist * 1.35;

    const score = exactPcBonus + registerScore + inCellBonus + proximityScore;
    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  }

  return bestKey;
}

/**
 * Resolves a SongDefinition into concrete in-bounds HCP cells and lattice vertex mappings
 * ready for synchronized Web Audio playback and real-time 3D graph visualization.
 */
export function resolveSongOnLattice(
  song: SongDefinition,
  graph: LatticeGraph,
  bounds: LatticeBounds = DEFAULT_BOUNDS
): ResolvedSong {
  const allCells = enumerateBoundedHcpCells(bounds);

  const chordSteps: ResolvedSongChordStep[] = [];
  let prevCell: HcpCell | null = null;

  song.chords.forEach((step, index) => {
    const cell = findBestLatticeCellForChord(
      allCells,
      step.targetPitchClasses,
      song.mode,
      prevCell,
      step.preferredCellType
    );
    const detected = detectChord(cell, song.mode);
    chordSteps.push({
      ...step,
      index,
      cell,
      detectedChordName: detected.name,
    });
    prevCell = cell;
  });

  const noteEvents: ResolvedSongNoteEvent[] = song.notes.map((ev, idx) => {
    let chordStepIndex = 0;
    for (let i = 0; i < chordSteps.length; i++) {
      const c = chordSteps[i];
      if (ev.beat >= c.beat && ev.beat < c.beat + c.durationBeats) {
        chordStepIndex = i;
        break;
      }
      if (ev.beat >= c.beat) {
        chordStepIndex = i;
      }
    }

    const activeCell = chordSteps[chordStepIndex]?.cell ?? createInitialCell();
    const latticeVertexKey = findBestLatticeNodeForMidi(
      graph,
      ev.midi,
      song.mode,
      activeCell
    );
    const info = midiToNoteName(ev.midi);

    return {
      ...ev,
      id: `${song.id}-n-${idx}`,
      frequency: midiToFrequency(ev.midi),
      noteName: info.noteName,
      fullName: info.fullName,
      pitchClass: midiToPitchClass(ev.midi),
      latticeVertexKey,
      chordStepIndex,
    };
  });

  return {
    song,
    chordSteps,
    noteEvents,
    drumEvents: song.drums,
  };
}

export function getSongDurationMs(song: SongDefinition, bpm: number): number {
  const safeBpm = Math.max(40, Math.min(200, bpm));
  return Math.round((song.totalBeats * 60 * 1000) / safeBpm);
}

// ============================================================================
// Helper Builders for Clean Musical Notation
// ============================================================================

function buildBaroquePreludeNotes(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
} {
  // Inspired by J.S. Bach Prelude in C Major (BWV 846) — 8 iconic bars of flowing 16th-note arpeggios
  const bars: {
    label: string;
    pcs: number[];
    preferred?: 'tetrahedron' | 'octahedron';
    arp: [number, number, number, number, number];
  }[] = [
    { label: 'C', pcs: [0, 4, 7], preferred: 'tetrahedron', arp: [60, 64, 67, 72, 76] },
    { label: 'Dm7/C', pcs: [0, 2, 5, 9], preferred: 'tetrahedron', arp: [60, 62, 69, 74, 77] },
    { label: 'G7/B', pcs: [11, 2, 5, 7], preferred: 'tetrahedron', arp: [59, 62, 67, 74, 77] },
    { label: 'C', pcs: [0, 4, 7], preferred: 'tetrahedron', arp: [60, 64, 67, 72, 76] },
    { label: 'Am7', pcs: [9, 0, 4, 7], preferred: 'tetrahedron', arp: [60, 64, 69, 76, 81] },
    { label: 'D7/C', pcs: [2, 6, 9, 0], preferred: 'octahedron', arp: [60, 62, 66, 69, 74] },
    { label: 'G/B', pcs: [7, 11, 2], preferred: 'tetrahedron', arp: [59, 62, 67, 74, 79] },
    { label: 'Cmaj7', pcs: [0, 4, 7, 11], preferred: 'octahedron', arp: [60, 64, 67, 71, 76] },
  ];

  const chords: SongChordStep[] = [];
  const notes: SongNoteEvent[] = [];

  bars.forEach((bar, barIdx) => {
    const baseBeat = barIdx * 4;
    chords.push({
      beat: baseBeat,
      durationBeats: 4,
      label: bar.label,
      targetPitchClasses: bar.pcs,
      preferredCellType: bar.preferred,
    });

    const [n0, n1, n2, n3, n4] = bar.arp;
    // Two identical 8-sixteenth Bach broken-chord figures per 4/4 bar
    const figure = [n0, n1, n2, n3, n4, n2, n3, n4];
    for (let rep = 0; rep < 2; rep++) {
      figure.forEach((midi, stepIdx) => {
        const beat = baseBeat + rep * 2 + stepIdx * 0.25;
        const role: SongNoteRole =
          stepIdx === 0 ? 'bass' : stepIdx >= 3 ? 'melody' : 'chord';
        const dur = stepIdx === 0 ? 1.75 : stepIdx === 1 ? 1.45 : 0.42;
        notes.push({
          beat,
          durationBeats: dur,
          midi,
          velocity: stepIdx === 0 ? 0.78 : stepIdx === 4 ? 0.72 : 0.56,
          role,
          timbre: 'classical-harp',
        });
      });
    }
  });

  return { chords, notes };
}

function buildMoonlightAdagio(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
} {
  // Romantic C# Minor triplet arpeggio adagio with lyrical top voice
  const bars: {
    label: string;
    pcs: number[];
    preferred: 'tetrahedron' | 'octahedron';
    bass: number;
    triad: [number, number, number];
    melody?: { offset: number; midi: number; dur: number }[];
  }[] = [
    {
      label: 'C#m',
      pcs: [1, 4, 8],
      preferred: 'tetrahedron',
      bass: 49,
      triad: [56, 61, 64],
      melody: [{ offset: 3, midi: 68, dur: 0.75 }],
    },
    {
      label: 'C#m/B',
      pcs: [11, 1, 4, 8],
      preferred: 'octahedron',
      bass: 47,
      triad: [56, 61, 64],
      melody: [
        { offset: 0, midi: 68, dur: 2.8 },
        { offset: 3, midi: 68, dur: 0.75 },
      ],
    },
    {
      label: 'Amaj7',
      pcs: [9, 1, 4, 8],
      preferred: 'tetrahedron',
      bass: 45,
      triad: [57, 61, 64],
      melody: [{ offset: 0, midi: 69, dur: 2.2 }],
    },
    {
      label: 'D/F#',
      pcs: [2, 6, 9],
      preferred: 'tetrahedron',
      bass: 42,
      triad: [57, 62, 66],
      melody: [
        { offset: 0, midi: 69, dur: 1.8 },
        { offset: 2, midi: 68, dur: 1.8 },
      ],
    },
    {
      label: 'G#7b9',
      pcs: [8, 0, 3, 6, 9],
      preferred: 'octahedron',
      bass: 44,
      triad: [56, 60, 66],
      melody: [
        { offset: 0, midi: 68, dur: 2.0 },
        { offset: 2.5, midi: 66, dur: 1.3 },
      ],
    },
    {
      label: 'C#m',
      pcs: [1, 4, 8],
      preferred: 'tetrahedron',
      bass: 49,
      triad: [56, 61, 64],
      melody: [{ offset: 0, midi: 64, dur: 3.6 }],
    },
  ];

  const chords: SongChordStep[] = [];
  const notes: SongNoteEvent[] = [];

  bars.forEach((bar, barIdx) => {
    const baseBeat = barIdx * 4;
    chords.push({
      beat: baseBeat,
      durationBeats: 4,
      label: bar.label,
      targetPitchClasses: bar.pcs,
      preferredCellType: bar.preferred,
    });

    // Deep resonant bass octave
    notes.push({
      beat: baseBeat,
      durationBeats: 3.85,
      midi: bar.bass,
      velocity: 0.74,
      role: 'bass',
      timbre: 'classical-piano',
    });

    // 4 beats of flowing eighth-note triplets (12 notes/bar)
    for (let beatInBar = 0; beatInBar < 4; beatInBar++) {
      bar.triad.forEach((midi, tIdx) => {
        notes.push({
          beat: baseBeat + beatInBar + tIdx / 3,
          durationBeats: 0.45,
          midi,
          velocity: 0.44 + tIdx * 0.04,
          role: 'chord',
          timbre: 'classical-piano',
        });
      });
    }

    // Expressive top melody
    if (bar.melody) {
      for (const m of bar.melody) {
        notes.push({
          beat: baseBeat + m.offset,
          durationBeats: m.dur,
          midi: m.midi,
          velocity: 0.85,
          role: 'melody',
          timbre: 'classical-piano',
        });
      }
    }
  });

  return { chords, notes };
}

function buildCanonClassical(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
} {
  // Pachelbel Canon in D progression (8 half-bar chords = 16 beats)
  const seq: {
    label: string;
    pcs: number[];
    bass: number;
    melody: [number, number, number, number];
  }[] = [
    { label: 'D', pcs: [2, 6, 9], bass: 50, melody: [78, 76, 74, 73] },
    { label: 'A', pcs: [9, 1, 4], bass: 45, melody: [73, 71, 69, 71] },
    { label: 'Bm7', pcs: [11, 2, 6, 9], bass: 47, melody: [74, 73, 71, 69] },
    { label: 'F#m7', pcs: [6, 9, 1, 4], bass: 42, melody: [69, 66, 69, 73] },
    { label: 'Gmaj7', pcs: [7, 11, 2, 6], bass: 43, melody: [71, 74, 79, 78] },
    { label: 'D/F#', pcs: [2, 6, 9], bass: 42, melody: [74, 78, 81, 78] },
    { label: 'G', pcs: [7, 11, 2], bass: 43, melody: [79, 78, 76, 74] },
    { label: 'A7', pcs: [9, 1, 4, 7], bass: 45, melody: [76, 73, 69, 73] },
  ];

  const chords: SongChordStep[] = [];
  const notes: SongNoteEvent[] = [];

  seq.forEach((step, idx) => {
    const baseBeat = idx * 2;
    chords.push({
      beat: baseBeat,
      durationBeats: 2,
      label: step.label,
      targetPitchClasses: step.pcs,
      preferredCellType: idx % 3 === 2 ? 'octahedron' : 'tetrahedron',
    });

    notes.push({
      beat: baseBeat,
      durationBeats: 1.9,
      midi: step.bass,
      velocity: 0.78,
      role: 'bass',
      timbre: 'classical-harp',
    });

    // Inner chord voice
    notes.push({
      beat: baseBeat + 0.5,
      durationBeats: 1.4,
      midi: step.bass + 12 + ((step.pcs[1] - step.pcs[0] + 12) % 12),
      velocity: 0.48,
      role: 'chord',
      timbre: 'classical-harp',
    });

    step.melody.forEach((midi, mIdx) => {
      notes.push({
        beat: baseBeat + mIdx * 0.5,
        durationBeats: 0.52,
        midi,
        velocity: 0.72,
        role: 'melody',
        timbre: 'classical-piano',
      });
    });
  });

  return { chords, notes };
}

function buildBoomBapRap(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
  drums: SongDrumEvent[];
} {
  // 90s East Coast Boom-Bap Hip-Hop (4 bars = 16 beats @ 92 BPM)
  // Jazzy dark minor progression: Cm9 -> Abmaj7 -> Fm9 -> G7alt
  const bars: {
    label: string;
    pcs: number[];
    preferred: 'tetrahedron' | 'octahedron';
    bassLine: { beat: number; midi: number; dur: number }[];
    stabs: { beat: number; midis: number[]; dur: number }[];
    motif: { beat: number; midi: number; dur: number }[];
  }[] = [
    {
      label: 'Cm9',
      pcs: [0, 3, 7, 10, 2],
      preferred: 'octahedron',
      bassLine: [
        { beat: 0, midi: 36, dur: 1.3 },
        { beat: 1.75, midi: 36, dur: 0.65 },
        { beat: 2.5, midi: 43, dur: 0.55 },
        { beat: 3.25, midi: 39, dur: 0.6 },
      ],
      stabs: [
        { beat: 0, midis: [60, 63, 67, 70, 74], dur: 1.1 },
        { beat: 2.5, midis: [60, 63, 70, 74], dur: 0.5 },
      ],
      motif: [
        { beat: 0.5, midi: 75, dur: 0.35 },
        { beat: 1.0, midi: 74, dur: 0.35 },
        { beat: 1.5, midi: 72, dur: 0.45 },
        { beat: 2.75, midi: 70, dur: 0.4 },
        { beat: 3.5, midi: 72, dur: 0.4 },
      ],
    },
    {
      label: 'Abmaj7',
      pcs: [8, 0, 3, 7],
      preferred: 'tetrahedron',
      bassLine: [
        { beat: 0, midi: 44, dur: 1.4 },
        { beat: 1.75, midi: 44, dur: 0.55 },
        { beat: 2.5, midi: 43, dur: 0.65 },
        { beat: 3.5, midi: 41, dur: 0.45 },
      ],
      stabs: [
        { beat: 0, midis: [56, 60, 63, 67], dur: 1.3 },
        { beat: 2.75, midis: [56, 60, 63, 67], dur: 0.55 },
      ],
      motif: [
        { beat: 0.75, midi: 72, dur: 0.45 },
        { beat: 1.5, midi: 75, dur: 0.4 },
        { beat: 2.0, midi: 79, dur: 0.6 },
        { beat: 3.0, midi: 75, dur: 0.4 },
      ],
    },
    {
      label: 'Fm9',
      pcs: [5, 8, 0, 3, 7],
      preferred: 'octahedron',
      bassLine: [
        { beat: 0, midi: 41, dur: 1.25 },
        { beat: 1.5, midi: 41, dur: 0.5 },
        { beat: 2.25, midi: 44, dur: 0.6 },
        { beat: 3.25, midi: 41, dur: 0.6 },
      ],
      stabs: [
        { beat: 0, midis: [53, 56, 60, 63, 67], dur: 1.15 },
        { beat: 2.5, midis: [53, 60, 63, 67], dur: 0.6 },
      ],
      motif: [
        { beat: 0.5, midi: 77, dur: 0.4 },
        { beat: 1.25, midi: 75, dur: 0.35 },
        { beat: 1.75, midi: 72, dur: 0.45 },
        { beat: 2.75, midi: 75, dur: 0.4 },
        { beat: 3.5, midi: 74, dur: 0.35 },
      ],
    },
    {
      label: 'G7alt',
      pcs: [7, 11, 3, 5, 8],
      preferred: 'octahedron',
      bassLine: [
        { beat: 0, midi: 43, dur: 1.4 },
        { beat: 1.75, midi: 43, dur: 0.5 },
        { beat: 2.5, midi: 38, dur: 0.6 },
        { beat: 3.25, midi: 43, dur: 0.6 },
      ],
      stabs: [
        { beat: 0, midis: [55, 59, 63, 65, 68], dur: 1.3 },
        { beat: 2.75, midis: [55, 59, 65, 68], dur: 0.65 },
      ],
      motif: [
        { beat: 0.5, midi: 74, dur: 0.45 },
        { beat: 1.25, midi: 75, dur: 0.45 },
        { beat: 2.0, midi: 79, dur: 0.55 },
        { beat: 3.0, midi: 74, dur: 0.45 },
        { beat: 3.5, midi: 71, dur: 0.45 },
      ],
    },
  ];

  const chords: SongChordStep[] = [];
  const notes: SongNoteEvent[] = [];
  const drums: SongDrumEvent[] = [];

  bars.forEach((bar, barIdx) => {
    const baseBeat = barIdx * 4;
    chords.push({
      beat: baseBeat,
      durationBeats: 4,
      label: bar.label,
      targetPitchClasses: bar.pcs,
      preferredCellType: bar.preferred,
    });

    for (const b of bar.bassLine) {
      notes.push({
        beat: baseBeat + b.beat,
        durationBeats: b.dur,
        midi: b.midi,
        velocity: 0.9,
        role: 'bass',
        timbre: 'sub-808',
      });
    }

    for (const s of bar.stabs) {
      for (const m of s.midis) {
        notes.push({
          beat: baseBeat + s.beat,
          durationBeats: s.dur,
          midi: m,
          velocity: 0.52,
          role: 'chord',
          timbre: 'rap-rhodes',
        });
      }
    }

    for (const mel of bar.motif) {
      notes.push({
        beat: baseBeat + mel.beat,
        durationBeats: mel.dur,
        midi: mel.midi,
        velocity: 0.78,
        role: 'melody',
        timbre: 'rap-rhodes',
      });
    }

    // Classic swung boom-bap drum pocket
    const kicks = [0, 1.75, 2.5, ...(barIdx === 3 ? [3.5] : [])];
    for (const k of kicks) {
      drums.push({ beat: baseBeat + k, drum: 'kick', velocity: 0.96 });
    }
    drums.push({ beat: baseBeat + 1.0, drum: 'snare', velocity: 0.92 });
    drums.push({ beat: baseBeat + 3.0, drum: 'snare', velocity: 0.95 });

    // Swung eighth-note hi-hats
    for (let h = 0; h < 8; h++) {
      const swingOffset = h % 2 === 1 ? 0.04 : 0;
      drums.push({
        beat: baseBeat + h * 0.5 + swingOffset,
        drum: 'hihat',
        velocity: h % 2 === 0 ? 0.58 : 0.36,
      });
    }
  });

  return { chords, notes, drums };
}

function buildTrap808Rap(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
  drums: SongDrumEvent[];
} {
  // Modern Dark Trap (4 bars = 16 beats @ 136 BPM, half-time snare on beat 2)
  // Haunting Phrygian / Harmonic Minor: Am7 -> Fmaj7 -> Dm7 -> E7b9
  const bars: {
    label: string;
    pcs: number[];
    preferred: 'tetrahedron' | 'octahedron';
    bass808: { beat: number; midi: number; dur: number }[];
    bells: { beat: number; midi: number; dur: number }[];
  }[] = [
    {
      label: 'Am7',
      pcs: [9, 0, 4, 7],
      preferred: 'tetrahedron',
      bass808: [
        { beat: 0, midi: 33, dur: 1.5 },
        { beat: 1.5, midi: 33, dur: 1.0 },
        { beat: 3.0, midi: 36, dur: 0.9 },
      ],
      bells: [
        { beat: 0, midi: 69, dur: 0.45 },
        { beat: 0.5, midi: 72, dur: 0.45 },
        { beat: 1.0, midi: 76, dur: 0.45 },
        { beat: 1.5, midi: 72, dur: 0.45 },
        { beat: 2.0, midi: 77, dur: 0.45 },
        { beat: 2.5, midi: 76, dur: 0.45 },
        { beat: 3.0, midi: 72, dur: 0.45 },
        { beat: 3.5, midi: 71, dur: 0.45 },
      ],
    },
    {
      label: 'Fmaj7',
      pcs: [5, 9, 0, 4],
      preferred: 'tetrahedron',
      bass808: [
        { beat: 0, midi: 41, dur: 1.5 },
        { beat: 2.5, midi: 41, dur: 1.2 },
      ],
      bells: [
        { beat: 0, midi: 65, dur: 0.45 },
        { beat: 0.5, midi: 69, dur: 0.45 },
        { beat: 1.0, midi: 72, dur: 0.45 },
        { beat: 1.5, midi: 76, dur: 0.45 },
        { beat: 2.0, midi: 77, dur: 0.5 },
        { beat: 2.75, midi: 76, dur: 0.4 },
        { beat: 3.25, midi: 72, dur: 0.5 },
      ],
    },
    {
      label: 'Dm9',
      pcs: [2, 5, 9, 0, 4],
      preferred: 'octahedron',
      bass808: [
        { beat: 0, midi: 38, dur: 1.5 },
        { beat: 1.5, midi: 38, dur: 0.85 },
        { beat: 2.75, midi: 36, dur: 1.1 },
      ],
      bells: [
        { beat: 0, midi: 74, dur: 0.45 },
        { beat: 0.5, midi: 77, dur: 0.45 },
        { beat: 1.0, midi: 81, dur: 0.45 },
        { beat: 1.5, midi: 77, dur: 0.45 },
        { beat: 2.0, midi: 76, dur: 0.45 },
        { beat: 2.5, midi: 74, dur: 0.45 },
        { beat: 3.0, midi: 72, dur: 0.45 },
        { beat: 3.5, midi: 69, dur: 0.45 },
      ],
    },
    {
      label: 'E7b9',
      pcs: [4, 8, 11, 2, 5],
      preferred: 'octahedron',
      bass808: [
        { beat: 0, midi: 40, dur: 1.5 },
        { beat: 2.25, midi: 40, dur: 0.8 },
        { beat: 3.25, midi: 47, dur: 0.65 },
      ],
      bells: [
        { beat: 0, midi: 76, dur: 0.45 },
        { beat: 0.5, midi: 77, dur: 0.45 },
        { beat: 1.0, midi: 80, dur: 0.45 },
        { beat: 1.5, midi: 83, dur: 0.5 },
        { beat: 2.25, midi: 80, dur: 0.4 },
        { beat: 2.75, midi: 77, dur: 0.4 },
        { beat: 3.25, midi: 76, dur: 0.65 },
      ],
    },
  ];

  const chords: SongChordStep[] = [];
  const notes: SongNoteEvent[] = [];
  const drums: SongDrumEvent[] = [];

  bars.forEach((bar, barIdx) => {
    const baseBeat = barIdx * 4;
    chords.push({
      beat: baseBeat,
      durationBeats: 4,
      label: bar.label,
      targetPitchClasses: bar.pcs,
      preferredCellType: bar.preferred,
    });

    for (const sub of bar.bass808) {
      notes.push({
        beat: baseBeat + sub.beat,
        durationBeats: sub.dur,
        midi: sub.midi,
        velocity: 0.95,
        role: 'bass',
        timbre: 'sub-808',
      });
    }

    for (const bell of bar.bells) {
      notes.push({
        beat: baseBeat + bell.beat,
        durationBeats: bell.dur,
        midi: bell.midi,
        velocity: 0.72,
        role: 'melody',
        timbre: 'trap-bell',
      });
    }

    // Half-time trap kick + clap on beat 2 + rapid 16th/triplet hi-hat rolls
    drums.push({ beat: baseBeat + 0, drum: 'kick', velocity: 0.98 });
    if (barIdx % 2 === 0) {
      drums.push({ beat: baseBeat + 1.5, drum: 'kick', velocity: 0.82 });
    }
    drums.push({ beat: baseBeat + 2.0, drum: 'clap', velocity: 0.94 });
    drums.push({ beat: baseBeat + 3.0, drum: 'kick', velocity: 0.85 });

    for (let step = 0; step < 8; step++) {
      const b = baseBeat + step * 0.5;
      drums.push({ beat: b, drum: 'hihat', velocity: 0.48 });
      // Signature trap hi-hat triplet rolls at end of bar
      if (step === 6 || (barIdx === 3 && step === 7)) {
        drums.push({ beat: b + 0.16, drum: 'hihat', velocity: 0.36 });
        drums.push({ beat: b + 0.33, drum: 'hihat', velocity: 0.42 });
      }
    }
  });

  return { chords, notes, drums };
}

function buildMidnightJazz(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
  drums: SongDrumEvent[];
} {
  // ii–V–I–VI Jazz progression (4 bars = 16 beats @ 116 BPM)
  const bars: {
    label: string;
    pcs: number[];
    preferred: 'tetrahedron' | 'octahedron';
    walkingBass: [number, number, number, number];
    comp: number[];
    solo: { beat: number; midi: number; dur: number }[];
  }[] = [
    {
      label: 'Dm9',
      pcs: [2, 5, 9, 0, 4],
      preferred: 'octahedron',
      walkingBass: [50, 53, 57, 55],
      comp: [60, 64, 65, 69],
      solo: [
        { beat: 0, midi: 74, dur: 0.55 },
        { beat: 0.66, midi: 76, dur: 0.35 },
        { beat: 1.0, midi: 77, dur: 0.6 },
        { beat: 2.0, midi: 81, dur: 0.65 },
        { beat: 2.66, midi: 79, dur: 0.45 },
        { beat: 3.33, midi: 77, dur: 0.55 },
      ],
    },
    {
      label: 'G13',
      pcs: [7, 11, 2, 5, 4],
      preferred: 'octahedron',
      walkingBass: [43, 47, 50, 49],
      comp: [59, 64, 65, 69],
      solo: [
        { beat: 0, midi: 76, dur: 0.65 },
        { beat: 1.0, midi: 74, dur: 0.5 },
        { beat: 1.66, midi: 71, dur: 0.45 },
        { beat: 2.33, midi: 77, dur: 0.6 },
        { beat: 3.0, midi: 76, dur: 0.45 },
        { beat: 3.66, midi: 74, dur: 0.35 },
      ],
    },
    {
      label: 'Cmaj9',
      pcs: [0, 4, 7, 11, 2],
      preferred: 'octahedron',
      walkingBass: [48, 52, 55, 57],
      comp: [59, 62, 64, 67],
      solo: [
        { beat: 0, midi: 72, dur: 0.8 },
        { beat: 1.0, midi: 76, dur: 0.6 },
        { beat: 1.66, midi: 79, dur: 0.55 },
        { beat: 2.5, midi: 83, dur: 0.75 },
        { beat: 3.33, midi: 79, dur: 0.55 },
      ],
    },
    {
      label: 'A7alt',
      pcs: [9, 1, 5, 7, 10],
      preferred: 'tetrahedron',
      walkingBass: [45, 49, 52, 51],
      comp: [58, 61, 65, 67],
      solo: [
        { beat: 0, midi: 77, dur: 0.55 },
        { beat: 0.66, midi: 76, dur: 0.45 },
        { beat: 1.33, midi: 73, dur: 0.55 },
        { beat: 2.0, midi: 79, dur: 0.55 },
        { beat: 2.66, midi: 77, dur: 0.45 },
        { beat: 3.33, midi: 76, dur: 0.55 },
      ],
    },
  ];

  const chords: SongChordStep[] = [];
  const notes: SongNoteEvent[] = [];
  const drums: SongDrumEvent[] = [];

  bars.forEach((bar, barIdx) => {
    const baseBeat = barIdx * 4;
    chords.push({
      beat: baseBeat,
      durationBeats: 4,
      label: bar.label,
      targetPitchClasses: bar.pcs,
      preferredCellType: bar.preferred,
    });

    bar.walkingBass.forEach((midi, bIdx) => {
      notes.push({
        beat: baseBeat + bIdx,
        durationBeats: 0.92,
        midi,
        velocity: 0.76,
        role: 'bass',
        timbre: 'jazz-keys',
      });
    });

    // Syncopated jazz chord comping
    for (const compBeat of [0, 1.66]) {
      for (const m of bar.comp) {
        notes.push({
          beat: baseBeat + compBeat,
          durationBeats: compBeat === 0 ? 1.0 : 1.4,
          midi: m,
          velocity: 0.44,
          role: 'chord',
          timbre: 'jazz-keys',
        });
      }
    }

    for (const s of bar.solo) {
      notes.push({
        beat: baseBeat + s.beat,
        durationBeats: s.dur,
        midi: s.midi,
        velocity: 0.78,
        role: 'melody',
        timbre: 'jazz-keys',
      });
    }

    // Swing ride pattern (spang-a-lang)
    for (const r of [0, 1.0, 1.66, 2.0, 3.0, 3.66]) {
      drums.push({
        beat: baseBeat + r,
        drum: 'ride',
        velocity: r % 1 === 0 ? 0.48 : 0.34,
      });
    }
    drums.push({ beat: baseBeat + 1.0, drum: 'hihat', velocity: 0.38 });
    drums.push({ beat: baseBeat + 3.0, drum: 'hihat', velocity: 0.38 });
  });

  return { chords, notes, drums };
}

function buildNeonSynthwave(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
  drums: SongDrumEvent[];
} {
  // Retrowave / Electronic Synth Arpeggiator (4 bars = 16 beats @ 118 BPM)
  const bars: {
    label: string;
    pcs: number[];
    bass: number;
    arp: [number, number, number, number];
    lead: { beat: number; midi: number; dur: number }[];
  }[] = [
    {
      label: 'Am7',
      pcs: [9, 0, 4, 7],
      bass: 45,
      arp: [57, 60, 64, 67],
      lead: [
        { beat: 0, midi: 76, dur: 1.5 },
        { beat: 2.0, midi: 79, dur: 1.5 },
      ],
    },
    {
      label: 'Fmaj7',
      pcs: [5, 9, 0, 4],
      bass: 41,
      arp: [53, 57, 60, 64],
      lead: [
        { beat: 0, midi: 81, dur: 1.5 },
        { beat: 2.0, midi: 76, dur: 1.5 },
      ],
    },
    {
      label: 'Cmaj7',
      pcs: [0, 4, 7, 11],
      bass: 48,
      arp: [60, 64, 67, 71],
      lead: [
        { beat: 0, midi: 79, dur: 1.25 },
        { beat: 1.5, midi: 76, dur: 1.0 },
        { beat: 2.5, midi: 74, dur: 1.25 },
      ],
    },
    {
      label: 'G6',
      pcs: [7, 11, 2, 4],
      bass: 43,
      arp: [55, 59, 62, 64],
      lead: [
        { beat: 0, midi: 74, dur: 1.75 },
        { beat: 2.0, midi: 71, dur: 1.75 },
      ],
    },
  ];

  const chords: SongChordStep[] = [];
  const notes: SongNoteEvent[] = [];
  const drums: SongDrumEvent[] = [];

  bars.forEach((bar, barIdx) => {
    const baseBeat = barIdx * 4;
    chords.push({
      beat: baseBeat,
      durationBeats: 4,
      label: bar.label,
      targetPitchClasses: bar.pcs,
      preferredCellType: barIdx % 2 === 0 ? 'tetrahedron' : 'octahedron',
    });

    // Driving 8th-note synthwave bass pulse + 16th arpeggio
    for (let s = 0; s < 8; s++) {
      notes.push({
        beat: baseBeat + s * 0.5,
        durationBeats: 0.42,
        midi: bar.bass,
        velocity: s % 2 === 0 ? 0.78 : 0.62,
        role: 'bass',
        timbre: 'sub-808',
      });
    }

    for (let a = 0; a < 16; a++) {
      notes.push({
        beat: baseBeat + a * 0.25,
        durationBeats: 0.26,
        midi: bar.arp[a % 4] + (a >= 8 ? 12 : 0),
        velocity: 0.48,
        role: 'chord',
        timbre: 'synth-arp',
      });
    }

    for (const l of bar.lead) {
      notes.push({
        beat: baseBeat + l.beat,
        durationBeats: l.dur,
        midi: l.midi,
        velocity: 0.82,
        role: 'melody',
        timbre: 'synth-arp',
      });
    }

    // Four-on-the-floor electronic kick + snare on 2 & 4
    for (let b = 0; b < 4; b++) {
      drums.push({ beat: baseBeat + b, drum: 'kick', velocity: 0.92 });
      drums.push({ beat: baseBeat + b + 0.5, drum: 'hihat', velocity: 0.45 });
    }
    drums.push({ beat: baseBeat + 1.0, drum: 'snare', velocity: 0.88 });
    drums.push({ beat: baseBeat + 3.0, drum: 'snare', velocity: 0.88 });
  });

  return { chords, notes, drums };
}

// ============================================================================
// Exported Multi-Genre Song Catalog (Classical → Rap → Jazz → Electronic)
// ============================================================================

const bachPrelude = buildBaroquePreludeNotes();
const moonlight = buildMoonlightAdagio();
const canonD = buildCanonClassical();
const boomBap = buildBoomBapRap();
const trap808 = buildTrap808Rap();
const midnightJazz = buildMidnightJazz();
const neonSynth = buildNeonSynthwave();

export const SONG_LIBRARY: readonly SongDefinition[] = [
  {
    id: 'classical-bach-prelude',
    title: 'Bach Prelude in C',
    genre: 'Classical',
    subtitle: 'Baroque 16th-note arpeggios · BWV 846',
    bpm: 94,
    mode: 'diatonic',
    totalBeats: 32,
    chords: bachPrelude.chords,
    notes: bachPrelude.notes,
    drums: [],
  },
  {
    id: 'classical-moonlight',
    title: 'Moonlight Adagio',
    genre: 'Classical',
    subtitle: 'Romantic C#m triplets & lyrical melody',
    bpm: 66,
    mode: 'maj7',
    totalBeats: 24,
    chords: moonlight.chords,
    notes: moonlight.notes,
    drums: [],
  },
  {
    id: 'classical-canon',
    title: 'Canon in D Counterpoint',
    genre: 'Classical',
    subtitle: 'Baroque descending ground bass & melody',
    bpm: 76,
    mode: 'diatonic',
    totalBeats: 16,
    chords: canonD.chords,
    notes: canonD.notes,
    drums: [],
  },
  {
    id: 'rap-boom-bap',
    title: 'Boom-Bap Cipher',
    genre: 'Rap',
    subtitle: '90s Hip-Hop · Swung drums, sub bass & minor-9 stabs',
    bpm: 92,
    mode: 'jazz',
    totalBeats: 16,
    chords: boomBap.chords,
    notes: boomBap.notes,
    drums: boomBap.drums,
  },
  {
    id: 'rap-trap-808',
    title: 'Trap 808 Nocturne',
    genre: 'Rap',
    subtitle: 'Dark Trap · Booming 808s, hi-hat rolls & minor bells',
    bpm: 136,
    mode: 'jazz',
    totalBeats: 16,
    chords: trap808.chords,
    notes: trap808.notes,
    drums: trap808.drums,
  },
  {
    id: 'jazz-midnight-bebop',
    title: 'Midnight Bebop ii–V–I',
    genre: 'Jazz',
    subtitle: 'Walking bass, swing ride & extended comping',
    bpm: 116,
    mode: 'jazz',
    totalBeats: 16,
    chords: midnightJazz.chords,
    notes: midnightJazz.notes,
    drums: midnightJazz.drums,
  },
  {
    id: 'electronic-neon-arp',
    title: 'Neon Arpeggiator',
    genre: 'Electronic',
    subtitle: 'Synthwave · 16th-note arps & four-on-the-floor pulse',
    bpm: 118,
    mode: 'maj7',
    totalBeats: 16,
    chords: neonSynth.chords,
    notes: neonSynth.notes,
    drums: neonSynth.drums,
  },
];

export function getSongById(id: string): SongDefinition {
  return SONG_LIBRARY.find((s) => s.id === id) ?? SONG_LIBRARY[0];
}
```

### File: `lib/synth.ts`

```ts
// Polyphonic Web Audio API Synthesizer for HCP Tonnetz
// Dual slightly detuned oscillators (sine + soft triangle), smooth ADSR envelope,
// BiquadFilterNode low-pass cutoff modulated by z-centroid, StereoPannerNode panned by x-centroid,
// and live Web MIDI harmonic mapping support.

import {
  HarmonicMode,
  HcpCell,
  centroidToAudioParams,
  getCellNotes,
  midiToFrequency,
  midiToNoteName,
  midiToPitchClass,
} from './hcp';
import {
  DEFAULT_TUNING_CONFIG,
  TuningConfig,
  midiToTunedFrequency,
} from './tuning';

export type SynthVoicePreset =
  | 'crystal'
  | 'analog'
  | 'rhodes'
  | 'strings'
  | 'bell';

export interface MappedMidiNote {
  readonly rawMidi: number;
  readonly mappedMidi: number;
  readonly pitchClass: number;
  readonly noteName: string;
  readonly fullName: string;
  readonly matchedVertexKey: string | null;
}

/**
 * Pure function mapping an incoming MIDI note number (0–127) onto the nearest pitch
 * belonging to the active HCP cell's harmonic structure, preserving octave register.
 */
export function mapMidiNoteToCellHarmony(
  rawMidi: number,
  cell: HcpCell,
  mode: HarmonicMode
): MappedMidiNote {
  const cellNotes = getCellNotes(cell, mode);
  if (cellNotes.length === 0) {
    const info = midiToNoteName(rawMidi);
    return {
      rawMidi,
      mappedMidi: rawMidi,
      pitchClass: midiToPitchClass(rawMidi),
      noteName: info.noteName,
      fullName: info.fullName,
      matchedVertexKey: null,
    };
  }

  let bestMidi = rawMidi;
  let bestDist = Infinity;
  let bestVertexKey: string | null = null;

  for (const vNote of cellNotes) {
    const targetPc = vNote.pitchClass;
    const baseOctave = Math.floor(rawMidi / 12) * 12;
    const candidates = [
      baseOctave + targetPc - 12,
      baseOctave + targetPc,
      baseOctave + targetPc + 12,
    ];
    for (const cand of candidates) {
      if (cand < 24 || cand > 108) continue;
      const dist = Math.abs(cand - rawMidi);
      if (dist < bestDist) {
        bestDist = dist;
        bestMidi = cand;
        bestVertexKey = vNote.key;
      }
    }
  }

  const info = midiToNoteName(bestMidi);
  return {
    rawMidi,
    mappedMidi: bestMidi,
    pitchClass: midiToPitchClass(bestMidi),
    noteName: info.noteName,
    fullName: info.fullName,
    matchedVertexKey: bestVertexKey,
  };
}

interface ActiveVoice {
  oscSine: OscillatorNode;
  oscTri: OscillatorNode;
  triGain: GainNode;
  voiceGain: GainNode;
  releaseTimer: number | null;
}

export interface SynthAdsrConfig {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

const DEFAULT_ADSR: SynthAdsrConfig = {
  attack: 0.055,
  decay: 0.24,
  sustain: 0.48,
  release: 0.65,
};

const MIDI_ADSR: SynthAdsrConfig = {
  attack: 0.018,
  decay: 0.16,
  sustain: 0.58,
  release: 0.42,
};

export class HcpPolySynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private panner: StereoPannerNode | null = null;
  private echoSendGain: GainNode | null = null;
  private echoDelayL: DelayNode | null = null;
  private echoDelayR: DelayNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserBins: Uint8Array<ArrayBuffer> | null = null;

  private activeCellVoices: ActiveVoice[] = [];
  private activeMidiVoices = new Map<number, ActiveVoice>();
  private muted = false;
  private masterVolume = 0.52;
  private voicePreset: SynthVoicePreset = 'crystal';
  private spatialEchoEnabled = true;
  private tuningConfig: TuningConfig = DEFAULT_TUNING_CONFIG;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2200;
      filter.Q.value = 1.4;

      const panner = ctx.createStereoPanner();
      panner.pan.value = 0;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.18;

      // Stereo cross-feed spatial echo bus for studio depth
      const echoSendGain = ctx.createGain();
      echoSendGain.gain.value = this.spatialEchoEnabled ? 0.22 : 0;

      const echoDelayL = ctx.createDelay(1.0);
      echoDelayL.delayTime.value = 0.24;
      const echoDelayR = ctx.createDelay(1.0);
      echoDelayR.delayTime.value = 0.36;

      const echoFbL = ctx.createGain();
      echoFbL.gain.value = 0.28;
      const echoFbR = ctx.createGain();
      echoFbR.gain.value = 0.26;

      const echoDamp = ctx.createBiquadFilter();
      echoDamp.type = 'lowpass';
      echoDamp.frequency.value = 2100;

      const echoPanL = ctx.createStereoPanner();
      echoPanL.pan.value = -0.55;
      const echoPanR = ctx.createStereoPanner();
      echoPanR.pan.value = 0.55;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : this.masterVolume;

      filter.connect(panner);
      panner.connect(compressor);
      panner.connect(echoSendGain);

      echoSendGain.connect(echoDamp);
      echoDamp.connect(echoDelayL);
      echoDamp.connect(echoDelayR);

      echoDelayL.connect(echoFbL);
      echoFbL.connect(echoDelayR);
      echoDelayR.connect(echoFbR);
      echoFbR.connect(echoDelayL);

      echoDelayL.connect(echoPanL);
      echoDelayR.connect(echoPanR);
      echoPanL.connect(compressor);
      echoPanR.connect(compressor);

      compressor.connect(analyser);
      analyser.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.filter = filter;
      this.panner = panner;
      this.compressor = compressor;
      this.echoSendGain = echoSendGain;
      this.echoDelayL = echoDelayL;
      this.echoDelayR = echoDelayR;
      this.analyser = analyser;
      this.analyserBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      this.masterGain = masterGain;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser autoplay policy may defer until user gesture
      });
    }

    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.masterVolume,
        now,
        0.025
      );
    }
  }

  public setVoicePreset(preset: SynthVoicePreset): void {
    this.voicePreset = preset;
  }

  public setSpatialEcho(enabled: boolean): void {
    this.spatialEchoEnabled = enabled;
    if (this.ctx && this.echoSendGain) {
      this.echoSendGain.gain.setTargetAtTime(
        enabled ? 0.22 : 0,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public setTuningConfig(config: TuningConfig): void {
    this.tuningConfig = config;
  }

  public getTuningConfig(): TuningConfig {
    return this.tuningConfig;
  }

  public getAudioEnergy(): number {
    if (!this.ctx || !this.analyser || !this.analyserBins || this.muted) {
      return 0;
    }
    this.analyser.getByteTimeDomainData(this.analyserBins);
    let sumSq = 0;
    for (let i = 0; i < this.analyserBins.length; i++) {
      const norm = (this.analyserBins[i] - 128) / 128;
      sumSq += norm * norm;
    }
    const rms = Math.sqrt(sumSq / this.analyserBins.length);
    return Math.min(1, rms * 3.8);
  }

  public getFrequencyBars(count = 12): number[] {
    if (!this.ctx || !this.analyser || !this.analyserBins || this.muted) {
      return Array.from({ length: count }, () => 0);
    }
    this.analyser.getByteFrequencyData(this.analyserBins);
    const out: number[] = [];
    const stride = Math.max(1, Math.floor(this.analyserBins.length / count));
    for (let i = 0; i < count; i++) {
      const val = this.analyserBins[Math.min(this.analyserBins.length - 1, i * stride)] ?? 0;
      out.push(Math.min(1, val / 220));
    }
    return out;
  }

  public updateSpatialParams(cell: HcpCell): void {
    const ctx = this.ctx;
    if (!ctx || !this.filter || !this.panner) return;
    const { filterCutoffHz, stereoPan } = centroidToAudioParams(cell.centroid);
    const now = ctx.currentTime;
    this.filter.frequency.setTargetAtTime(filterCutoffHz, now, 0.045);
    this.panner.pan.setTargetAtTime(stereoPan, now, 0.045);
  }

  private getPresetConfig(): {
    osc1Type: OscillatorType;
    osc2Type: OscillatorType;
    osc2Multiplier: number;
    osc2Detune: number;
    osc2Mix: number;
    adsr: SynthAdsrConfig;
  } {
    switch (this.voicePreset) {
      case 'analog':
        return {
          osc1Type: 'sawtooth',
          osc2Type: 'triangle',
          osc2Multiplier: 1,
          osc2Detune: 8.5,
          osc2Mix: 0.45,
          adsr: { attack: 0.045, decay: 0.28, sustain: 0.54, release: 0.62 },
        };
      case 'rhodes':
        return {
          osc1Type: 'sine',
          osc2Type: 'triangle',
          osc2Multiplier: 3,
          osc2Detune: 2.0,
          osc2Mix: 0.14,
          adsr: { attack: 0.012, decay: 0.34, sustain: 0.35, release: 0.52 },
        };
      case 'strings':
        return {
          osc1Type: 'sawtooth',
          osc2Type: 'sawtooth',
          osc2Multiplier: 1,
          osc2Detune: 11.0,
          osc2Mix: 0.52,
          adsr: { attack: 0.18, decay: 0.35, sustain: 0.68, release: 0.85 },
        };
      case 'bell':
        return {
          osc1Type: 'sine',
          osc2Type: 'sine',
          osc2Multiplier: 2.005,
          osc2Detune: 3.0,
          osc2Mix: 0.38,
          adsr: { attack: 0.006, decay: 0.42, sustain: 0.2, release: 0.78 },
        };
      case 'crystal':
      default:
        return {
          osc1Type: 'sine',
          osc2Type: 'triangle',
          osc2Multiplier: 1,
          osc2Detune: 5.2,
          osc2Mix: 0.36,
          adsr: DEFAULT_ADSR,
        };
    }
  }

  private spawnVoice(
    frequency: number,
    peakGain: number,
    detuneSign: number,
    adsrOverride?: SynthAdsrConfig
  ): ActiveVoice | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.filter) return null;

    const now = ctx.currentTime;
    const preset = this.getPresetConfig();
    const adsr = adsrOverride ?? preset.adsr;

    const oscSine = ctx.createOscillator();
    oscSine.type = preset.osc1Type;
    oscSine.frequency.setValueAtTime(frequency, now);
    oscSine.detune.setValueAtTime(detuneSign * -3.5, now);

    const oscTri = ctx.createOscillator();
    oscTri.type = preset.osc2Type;
    oscTri.frequency.setValueAtTime(frequency * preset.osc2Multiplier, now);
    oscTri.detune.setValueAtTime(detuneSign * preset.osc2Detune, now);

    const triGain = ctx.createGain();
    triGain.gain.setValueAtTime(preset.osc2Mix, now);

    const scaledPeak =
      preset.osc1Type === 'sawtooth' ? peakGain * 0.68 : peakGain;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(scaledPeak, now + adsr.attack);
    voiceGain.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, scaledPeak * adsr.sustain),
      now + adsr.attack + adsr.decay
    );

    oscSine.connect(voiceGain);
    oscTri.connect(triGain);
    triGain.connect(voiceGain);
    voiceGain.connect(this.filter);

    oscSine.start(now);
    oscTri.start(now);

    return {
      oscSine,
      oscTri,
      triGain,
      voiceGain,
      releaseTimer: null,
    };
  }

  private releaseVoice(voice: ActiveVoice, releaseSec: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    if (voice.releaseTimer !== null) {
      window.clearTimeout(voice.releaseTimer);
      voice.releaseTimer = null;
    }

    const now = ctx.currentTime;
    try {
      voice.voiceGain.gain.cancelScheduledValues(now);
      const currentVal = Math.max(0.0001, voice.voiceGain.gain.value);
      voice.voiceGain.gain.setValueAtTime(currentVal, now);
      voice.voiceGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + releaseSec
      );
      const stopAt = now + releaseSec + 0.04;
      voice.oscSine.stop(stopAt);
      voice.oscTri.stop(stopAt);
    } catch {
      // Oscillator already stopped
    }

    voice.releaseTimer = window.setTimeout(() => {
      try {
        voice.oscSine.disconnect();
        voice.oscTri.disconnect();
        voice.triGain.disconnect();
        voice.voiceGain.disconnect();
      } catch {
        // Already disconnected
      }
    }, (releaseSec + 0.1) * 1000);
  }

  /**
   * Triggers a polyphonic chord for the given HCP cell with smooth cross-release of prior chord.
   */
  public playCell(
    cell: HcpCell,
    mode: HarmonicMode,
    holdDurationSec = 1.1,
    transposeSemitones = 0
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Release previous chord voices smoothly for lush voice-leading overlap
    const prev = this.activeCellVoices;
    this.activeCellVoices = [];
    for (const v of prev) {
      this.releaseVoice(v, 0.42);
    }

    // Update spatial filter cutoff (z-centroid) & stereo pan (x-centroid)
    this.updateSpatialParams(cell);

    const notes = getCellNotes(cell, mode, transposeSemitones);
    // Normalize gain per voice so 4-note tetrahedra and 6-note octahedra balance evenly
    const voicePeak = Math.min(0.24, 0.72 / Math.max(3, notes.length));

    const newVoices: ActiveVoice[] = [];
    notes.forEach((n, idx) => {
      const freq = midiToTunedFrequency(n.midi, this.tuningConfig);
      const voice = this.spawnVoice(
        freq,
        voicePeak,
        idx % 2 === 0 ? 1 : -1
      );
      if (voice) {
        newVoices.push(voice);
        const holdMs = Math.max(240, holdDurationSec * 1000);
        voice.releaseTimer = window.setTimeout(() => {
          this.releaseVoice(voice, DEFAULT_ADSR.release);
        }, holdMs);
      }
    });

    this.activeCellVoices = newVoices;
  }

  /**
   * Plays an explicit array of frequencies (used when auditioning or sweeping the full harmonic chord spectrum),
   * cross-releasing any prior chord voices and honoring the active synth preset and spatial cell parameters.
   */
  public playSpectrumFrequencies(
    frequencies: readonly number[],
    holdDurationSec = 1.15,
    cell?: HcpCell
  ): void {
    if (this.muted || frequencies.length === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const prev = this.activeCellVoices;
    this.activeCellVoices = [];
    for (const v of prev) {
      this.releaseVoice(v, 0.36);
    }

    if (cell) {
      this.updateSpatialParams(cell);
    }

    const voicePeak = Math.min(0.24, 0.72 / Math.max(3, frequencies.length));
    const newVoices: ActiveVoice[] = [];
    frequencies.forEach((freq, idx) => {
      const voice = this.spawnVoice(
        freq,
        voicePeak,
        idx % 2 === 0 ? 1 : -1
      );
      if (voice) {
        newVoices.push(voice);
        const holdMs = Math.max(220, holdDurationSec * 1000);
        voice.releaseTimer = window.setTimeout(() => {
          this.releaseVoice(voice, DEFAULT_ADSR.release);
        }, holdMs);
      }
    });

    this.activeCellVoices = newVoices;
  }

  /**
   * Plucks a single vertex voice (for interactive 3D node clicks, HUD note pills, or Euclidean arpeggiation).
   */
  public pluckVertexNote(
    frequencyHz: number,
    durationSec = 0.42,
    velocity = 0.85,
    cell?: HcpCell
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (cell) {
      this.updateSpatialParams(cell);
    }
    const voice = this.spawnVoice(
      frequencyHz,
      0.24 * Math.max(0.15, Math.min(1, velocity)),
      1,
      { attack: 0.009, decay: 0.18, sustain: 0.36, release: 0.34 }
    );
    if (voice) {
      const holdMs = Math.max(120, durationSec * 1000);
      voice.releaseTimer = window.setTimeout(() => {
        this.releaseVoice(voice, 0.34);
      }, holdMs);
    }
  }

  /**
   * Plays an incoming Web MIDI Note On mapped onto the active cell's harmonic structure
   * (or raw chromatic when quantizeToCell is false).
   */
  public triggerMidiNoteOn(
    rawMidi: number,
    velocity: number,
    cell: HcpCell,
    mode: HarmonicMode,
    quantizeToCell = true
  ): MappedMidiNote {
    const mapped = quantizeToCell
      ? mapMidiNoteToCellHarmony(rawMidi, cell, mode)
      : (() => {
          const info = midiToNoteName(rawMidi);
          return {
            rawMidi,
            mappedMidi: rawMidi,
            pitchClass: midiToPitchClass(rawMidi),
            noteName: info.noteName,
            fullName: info.fullName,
            matchedVertexKey: null,
          };
        })();

    if (this.muted) return mapped;

    // Release any existing voice for this raw MIDI key first
    const existing = this.activeMidiVoices.get(rawMidi);
    if (existing) {
      this.releaseVoice(existing, 0.08);
      this.activeMidiVoices.delete(rawMidi);
    }

    this.updateSpatialParams(cell);

    const normVel = Math.max(0.15, Math.min(1, velocity / 127));
    const freq =
      this.tuningConfig.system === '12-tet' && this.tuningConfig.refHz === 440
        ? midiToFrequency(mapped.mappedMidi)
        : midiToTunedFrequency(mapped.mappedMidi, this.tuningConfig);
    this.triggerFrequencyNoteOn(rawMidi, freq, normVel * 127, cell);

    return mapped;
  }

  /**
   * Triggers a polyphonic MIDI voice at an exact target frequency (Hz) derived from the
   * currently selected HCP lattice cell, routed through the cell's spatial filter & stereo panner.
   */
  public triggerFrequencyNoteOn(
    voiceKey: number,
    frequencyHz: number,
    velocity: number,
    cell: HcpCell
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const existing = this.activeMidiVoices.get(voiceKey);
    if (existing) {
      this.releaseVoice(existing, 0.08);
      this.activeMidiVoices.delete(voiceKey);
    }

    this.updateSpatialParams(cell);

    const normVel = Math.max(0.15, Math.min(1, velocity / 127));
    const voice = this.spawnVoice(
      frequencyHz,
      0.24 * normVel,
      voiceKey % 2 === 0 ? 1 : -1,
      MIDI_ADSR
    );
    if (voice) {
      this.activeMidiVoices.set(voiceKey, voice);
    }
  }

  /**
   * Applies real-time MIDI Pitch Bend (in semitones) smoothly to all currently active MIDI voices.
   */
  public setMidiPitchBendSemitones(semitones: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const bendCents = semitones * 100;
    for (const [voiceKey, voice] of this.activeMidiVoices.entries()) {
      const sign = voiceKey % 2 === 0 ? 1 : -1;
      voice.oscSine.detune.setTargetAtTime(sign * -3.5 + bendCents, now, 0.015);
      voice.oscTri.detune.setTargetAtTime(sign * 5.2 + bendCents, now, 0.015);
    }
  }

  public triggerMidiNoteOff(rawMidi: number): void {
    const existing = this.activeMidiVoices.get(rawMidi);
    if (existing) {
      this.releaseVoice(existing, MIDI_ADSR.release);
      this.activeMidiVoices.delete(rawMidi);
    }
  }

  public stopAllMidiVoices(): void {
    for (const [, v] of this.activeMidiVoices.entries()) {
      this.releaseVoice(v, 0.12);
    }
    this.activeMidiVoices.clear();
  }

  public stopAll(): void {
    for (const v of this.activeCellVoices) {
      this.releaseVoice(v, 0.14);
    }
    this.activeCellVoices = [];
    this.stopAllMidiVoices();
  }

  private noiseBuffer: AudioBuffer | null = null;

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  /**
   * Plays an individual song note (melody, bass, or arpeggio) with genre-authentic Web Audio synthesis
   * routed through the active HCP cell's spatial filter & stereo panner.
   */
  public playSongNote(
    frequencyHz: number,
    durationSec: number,
    velocity: number,
    timbre:
      | 'classical-harp'
      | 'classical-piano'
      | 'rap-rhodes'
      | 'trap-bell'
      | 'sub-808'
      | 'jazz-keys'
      | 'synth-arp',
    cell?: HcpCell
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.filter || !this.compressor) return;

    if (cell) {
      this.updateSpatialParams(cell);
    }

    const now = ctx.currentTime;
    const vel = Math.max(0.1, Math.min(1, velocity));
    const dur = Math.max(0.08, durationSec);

    if (timbre === 'sub-808') {
      // Deep punchy hip-hop / trap 808 sub bass with subtle initial pitch drop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequencyHz * 1.35, now);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(28, frequencyHz),
        now + 0.045
      );

      // Gentle 2nd harmonic saturation so 808 reads clearly on laptop speakers
      const harm = ctx.createOscillator();
      const harmGain = ctx.createGain();
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(frequencyHz * 2, now);
      harmGain.gain.setValueAtTime(0.18, now);

      const peak = 0.36 * vel;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(peak * 0.62, now + dur * 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.14);

      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(this.compressor);

      osc.start(now);
      harm.start(now);
      osc.stop(now + dur + 0.18);
      harm.stop(now + dur + 0.18);
      return;
    }

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc2Gain = ctx.createGain();
    const env = ctx.createGain();

    let attack = 0.012;
    let release = 0.24;
    let peak = 0.2 * vel;

    switch (timbre) {
      case 'classical-harp':
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz * 2, now);
        osc2Gain.gain.setValueAtTime(0.24, now);
        attack = 0.008;
        release = 0.34;
        peak = 0.21 * vel;
        break;
      case 'classical-piano':
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz * 2, now);
        osc1.detune.setValueAtTime(-2.5, now);
        osc2.detune.setValueAtTime(2.5, now);
        osc2Gain.gain.setValueAtTime(0.22, now);
        attack = 0.014;
        release = 0.48;
        peak = 0.22 * vel;
        break;
      case 'rap-rhodes':
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz * 3, now);
        osc2Gain.gain.setValueAtTime(0.11, now);
        attack = 0.012;
        release = 0.28;
        peak = 0.19 * vel;
        break;
      case 'trap-bell':
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz * 2.004, now);
        osc2Gain.gain.setValueAtTime(0.32, now);
        attack = 0.004;
        release = 0.42;
        peak = 0.18 * vel;
        break;
      case 'jazz-keys':
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz, now);
        osc2.detune.setValueAtTime(6.0, now);
        osc2Gain.gain.setValueAtTime(0.3, now);
        attack = 0.015;
        release = 0.3;
        peak = 0.19 * vel;
        break;
      case 'synth-arp':
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz, now);
        osc1.detune.setValueAtTime(-6, now);
        osc2.detune.setValueAtTime(6, now);
        osc2Gain.gain.setValueAtTime(0.45, now);
        attack = 0.008;
        release = 0.22;
        peak = 0.15 * vel;
        break;
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + attack);
    env.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, peak * 0.42),
      now + Math.max(attack + 0.04, dur)
    );
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur + release);

    osc1.connect(env);
    osc2.connect(osc2Gain);
    osc2Gain.connect(env);
    env.connect(this.filter);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + release + 0.05);
    osc2.stop(now + dur + release + 0.05);
  }

  /**
   * Synthesizes crisp Web Audio percussion hits for Rap, Jazz, and Electronic tracks.
   */
  public playDrumHit(
    drum: 'kick' | 'snare' | 'hihat' | 'clap' | 'ride',
    velocity = 0.8
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

    const now = ctx.currentTime;
    const vel = Math.max(0.1, Math.min(1, velocity));

    if (drum === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.42 * vel, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (drum === 'snare' || drum === 'clap') {
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(drum === 'clap' ? 1650 : 1900, now);
      bp.Q.setValueAtTime(drum === 'clap' ? 1.2 : 0.8, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24 * vel, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + (drum === 'clap' ? 0.16 : 0.14)
      );

      noise.connect(bp);
      bp.connect(gain);
      gain.connect(this.compressor);
      noise.start(now);
      noise.stop(now + 0.19);

      if (drum === 'snare') {
        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(195, now);
        body.frequency.exponentialRampToValueAtTime(115, now + 0.07);
        bodyGain.gain.setValueAtTime(0.18 * vel, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        body.connect(bodyGain);
        bodyGain.connect(this.compressor);
        body.start(now);
        body.stop(now + 0.11);
      }
      return;
    }

    // hihat or ride
    bp.type = 'highpass';
    bp.frequency.setValueAtTime(drum === 'ride' ? 5200 : 7600, now);
    const decay = drum === 'ride' ? 0.18 : 0.055;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(
      (drum === 'ride' ? 0.1 : 0.11) * vel,
      now + 0.002
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.compressor);
    noise.start(now);
    noise.stop(now + decay + 0.03);
  }

  public dispose(): void {
    this.stopAll();
    this.noiseBuffer = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.filter = null;
    this.panner = null;
    this.compressor = null;
    this.echoSendGain = null;
    this.echoDelayL = null;
    this.echoDelayR = null;
    this.analyser = null;
    this.analyserBins = null;
    this.masterGain = null;
  }
}
```

### File: `lib/midi.ts`

```ts
// Real Web MIDI API device discovery, selection, and note event listener

export interface MidiDeviceDescriptor {
  readonly id: string;
  readonly name: string;
  readonly manufacturer: string;
  readonly state: string;
}

export type MidiConnectionStatus =
  | 'idle'
  | 'unsupported'
  | 'requesting'
  | 'connected'
  | 'denied';

export interface MidiNoteEvent {
  readonly type: 'noteon' | 'noteoff';
  readonly note: number;
  readonly velocity: number;
  readonly channel: number;
  readonly deviceId: string;
}

export function isWebMidiSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.requestMIDIAccess === 'function'
  );
}

export class WebMidiController {
  private access: MIDIAccess | null = null;
  private selectedDeviceId: string = 'all';
  private onDevicesChange: (devices: MidiDeviceDescriptor[]) => void;
  private onNoteEvent: (evt: MidiNoteEvent) => void;
  private boundMessageHandlers = new Map<
    string,
    (event: MIDIMessageEvent) => void
  >();

  constructor(
    onDevicesChange: (devices: MidiDeviceDescriptor[]) => void,
    onNoteEvent: (evt: MidiNoteEvent) => void
  ) {
    this.onDevicesChange = onDevicesChange;
    this.onNoteEvent = onNoteEvent;
  }

  public async connect(): Promise<{
    status: MidiConnectionStatus;
    devices: MidiDeviceDescriptor[];
  }> {
    if (!isWebMidiSupported()) {
      return { status: 'unsupported', devices: [] };
    }

    try {
      const access = await navigator.requestMIDIAccess({ sysex: false });
      this.access = access;
      access.onstatechange = () => {
        this.syncInputs();
      };
      const devices = this.syncInputs();
      return { status: 'connected', devices };
    } catch {
      return { status: 'denied', devices: [] };
    }
  }

  public setSelectedDeviceId(deviceId: string): void {
    this.selectedDeviceId = deviceId;
    this.syncInputs();
  }

  public getDevices(): MidiDeviceDescriptor[] {
    if (!this.access) return [];
    const list: MidiDeviceDescriptor[] = [];
    this.access.inputs.forEach((input) => {
      list.push({
        id: input.id,
        name: input.name || `MIDI Input ${list.length + 1}`,
        manufacturer: input.manufacturer || '',
        state: input.state,
      });
    });
    return list;
  }

  private syncInputs(): MidiDeviceDescriptor[] {
    if (!this.access) return [];

    // Detach previous listeners cleanly
    this.access.inputs.forEach((input) => {
      const prev = this.boundMessageHandlers.get(input.id);
      if (prev) {
        input.removeEventListener('midimessage', prev as EventListener);
        this.boundMessageHandlers.delete(input.id);
      }
    });

    const devices = this.getDevices();

    this.access.inputs.forEach((input) => {
      const shouldListen =
        this.selectedDeviceId === 'all' || input.id === this.selectedDeviceId;
      if (!shouldListen) return;

      const handler = (event: MIDIMessageEvent) => {
        const data = event.data;
        if (!data || data.length < 2) return;
        const status = data[0];
        const command = status & 0xf0;
        const channel = (status & 0x0f) + 1;
        const note = data[1];
        const velocity = data.length > 2 ? data[2] : 0;

        if (command === 0x90 && velocity > 0) {
          this.onNoteEvent({
            type: 'noteon',
            note,
            velocity,
            channel,
            deviceId: input.id,
          });
        } else if (command === 0x80 || (command === 0x90 && velocity === 0)) {
          this.onNoteEvent({
            type: 'noteoff',
            note,
            velocity: 0,
            channel,
            deviceId: input.id,
          });
        }
      };

      input.addEventListener('midimessage', handler as EventListener);
      this.boundMessageHandlers.set(input.id, handler);
    });

    this.onDevicesChange(devices);
    return devices;
  }

  public dispose(): void {
    if (this.access) {
      this.access.onstatechange = null;
      this.access.inputs.forEach((input) => {
        const prev = this.boundMessageHandlers.get(input.id);
        if (prev) {
          input.removeEventListener('midimessage', prev as EventListener);
        }
      });
    }
    this.boundMessageHandlers.clear();
    this.access = null;
  }
}
```

### File: `lib/midiExport.ts`

```ts
// Real Standard MIDI File (SMF Format 0) Binary Export Generator
// Allows producers and composers to export recorded HCP progressions or A* bridges straight into any DAW.

import { HarmonicMode, HcpCell, getCellNotes } from './hcp';
import { RecordedStep } from './recorder';

export interface MidiChordBlock {
  readonly cell: HcpCell;
  readonly mode: HarmonicMode;
  readonly offsetMs: number;
  readonly durationMs: number;
}

function writeVarLen(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const bytes: number[] = [v & 0x7f];
  while ((v >>= 7) > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
  }
  return bytes;
}

function writeUint32BE(val: number): [number, number, number, number] {
  return [
    (val >>> 24) & 0xff,
    (val >>> 16) & 0xff,
    (val >>> 8) & 0xff,
    val & 0xff,
  ];
}

function writeUint16BE(val: number): [number, number] {
  return [(val >>> 8) & 0xff, val & 0xff];
}

export const MIDI_COPYRIGHT_NOTICE =
  'Copyright (c) 2026 Bobby Ray Crisler — Generated by HCP Tonnetz (3D HCP Harmonic Lattice)';

const textEncoder = new TextEncoder();

interface RawTrackEvent {
  readonly tick: number;
  readonly order: number;
  readonly bytes: readonly number[];
}

/**
 * Encodes an array of chord blocks into a valid Standard MIDI File (.mid, Format 0) Uint8Array.
 */
export function buildStandardMidiFile(
  blocks: readonly MidiChordBlock[],
  bpm = 84,
  transposeSemitones = 0
): Uint8Array {
  const safeBpm = Math.max(40, Math.min(240, Math.round(bpm)));
  const ppqn = 480; // Ticks per quarter note
  const microsPerQuarter = Math.round(60_000_000 / safeBpm);
  const ticksPerMs = (ppqn * safeBpm) / 60_000;

  const events: RawTrackEvent[] = [];

  // Copyright Notice Meta Event (FF 02 <len> <UTF-8 text>) at tick 0 in Track 0
  const copyrightBytes = Array.from(textEncoder.encode(MIDI_COPYRIGHT_NOTICE));
  events.push({
    tick: 0,
    order: 0,
    bytes: [
      0xff,
      0x02,
      ...writeVarLen(copyrightBytes.length),
      ...copyrightBytes,
    ],
  });

  // Tempo Meta Event (FF 51 03 tt tt tt) at tick 0
  events.push({
    tick: 0,
    order: 1,
    bytes: [
      0xff,
      0x51,
      0x03,
      (microsPerQuarter >>> 16) & 0xff,
      (microsPerQuarter >>> 8) & 0xff,
      microsPerQuarter & 0xff,
    ],
  });

  // Program Change: Electric Piano / Crystal Synth Pad (Program 89 = Warm Pad) on Channel 0
  events.push({
    tick: 0,
    order: 2,
    bytes: [0xc0, 88],
  });

  for (const block of blocks) {
    const startTick = Math.max(0, Math.round(block.offsetMs * ticksPerMs));
    const durTicks = Math.max(120, Math.round(block.durationMs * ticksPerMs));
    const endTick = startTick + durTicks;

    const notes = getCellNotes(block.cell, block.mode, transposeSemitones);
    const seenMidi = new Set<number>();

    for (const n of notes) {
      const midiNote = Math.max(0, Math.min(127, Math.round(n.midi)));
      if (seenMidi.has(midiNote)) continue;
      seenMidi.add(midiNote);

      events.push({
        tick: startTick,
        order: 3,
        bytes: [0x90, midiNote, 96],
      });
      events.push({
        tick: endTick,
        order: 1,
        bytes: [0x80, midiNote, 0],
      });
    }
  }

  // Sort strictly by tick; on identical ticks emit Note Off / Meta events before Program Change / Note On cleanly
  events.sort((a, b) => {
    if (a.tick !== b.tick) return a.tick - b.tick;
    return a.order - b.order;
  });

  const trackBytes: number[] = [];
  let prevTick = 0;
  for (const ev of events) {
    const delta = Math.max(0, ev.tick - prevTick);
    prevTick = ev.tick;
    trackBytes.push(...writeVarLen(delta), ...ev.bytes);
  }

  // End of Track Meta Event (FF 2F 00)
  trackBytes.push(0x00, 0xff, 0x2f, 0x00);

  const headerBytes: number[] = [
    0x4d,
    0x54,
    0x68,
    0x64, // "MThd"
    ...writeUint32BE(6), // Header length
    ...writeUint16BE(0), // Format 0
    ...writeUint16BE(1), // 1 track
    ...writeUint16BE(ppqn), // PPQN
  ];

  const trackHeader: number[] = [
    0x4d,
    0x54,
    0x72,
    0x6b, // "MTrk"
    ...writeUint32BE(trackBytes.length),
  ];

  return new Uint8Array([...headerBytes, ...trackHeader, ...trackBytes]);
}

export function buildMidiFromRecordedSteps(
  steps: readonly RecordedStep[],
  bpm: number,
  transposeSemitones = 0
): Uint8Array {
  return buildStandardMidiFile(
    steps.map((s) => ({
      cell: s.cell,
      mode: s.mode,
      offsetMs: s.offsetMs,
      durationMs: s.durationMs,
    })),
    bpm,
    transposeSemitones
  );
}
```

### File: `lib/midiService.ts`

```ts
// Web MIDI API Harmonic Frequency Mapping Service
// Connects to external MIDI controllers, parses Note On/Off, Sustain Pedal (CC64),
// All Notes Off (CC120/123), and Pitch Bend (0xE0), and maps incoming MIDI note events
// directly to the currently selected HCP lattice cell's frequencies.

import {
  HarmonicMode,
  HcpCell,
  getCellNotes,
  midiToFrequency,
  midiToNoteName,
  midiToPitchClass,
} from './hcp';
import {
  MidiConnectionStatus,
  MidiDeviceDescriptor,
  isWebMidiSupported,
} from './midi';

export type MidiMappingMode = 'voicing' | 'nearest' | 'chromatic';

export interface ParsedMidiMessage {
  readonly kind: 'noteon' | 'noteoff' | 'sustain' | 'allnotesoff' | 'pitchbend';
  readonly channel: number;
  readonly note?: number;
  readonly velocity?: number;
  readonly sustainDown?: boolean;
  /** Normalized pitch bend in [-1, 1] */
  readonly pitchBendNormalized?: number;
}

export interface MappedCellFrequencyNote {
  readonly rawMidi: number;
  readonly mappedMidi: number;
  readonly frequencyHz: number;
  readonly pitchClass: number;
  readonly noteName: string;
  readonly fullName: string;
  readonly matchedVertexKey: string | null;
  readonly voiceIndex: number | null;
  readonly mappingMode: MidiMappingMode;
}

export interface ActiveMidiVoiceInfo extends MappedCellFrequencyNote {
  readonly velocity: number;
  readonly sustained: boolean;
  readonly deviceId: string;
}

export interface MidiServiceSnapshot {
  readonly status: MidiConnectionStatus;
  readonly devices: readonly MidiDeviceDescriptor[];
  readonly selectedDeviceId: string;
  readonly mappingMode: MidiMappingMode;
  readonly sustainActive: boolean;
  readonly pitchBendSemitones: number;
  readonly activeNotes: readonly ActiveMidiVoiceInfo[];
  readonly activeVertexKeys: ReadonlySet<string>;
  readonly lastEventSummary: string | null;
}

export interface MidiSynthTarget {
  unlock(): void;
  triggerFrequencyNoteOn(
    voiceKey: number,
    frequencyHz: number,
    velocity: number,
    cell: HcpCell
  ): void;
  triggerMidiNoteOff(voiceKey: number): void;
  setMidiPitchBendSemitones(semitones: number): void;
  stopAllMidiVoices(): void;
}

export interface MidiInputLike {
  readonly id: string;
  readonly name?: string | null;
  readonly manufacturer?: string | null;
  readonly state: string;
  addEventListener(
    type: 'midimessage',
    listener: (event: { data: Uint8Array | null }) => void
  ): void;
  removeEventListener(
    type: 'midimessage',
    listener: (event: { data: Uint8Array | null }) => void
  ): void;
}

export interface MidiAccessLike {
  readonly inputs: {
    forEach(cb: (input: MidiInputLike) => void): void;
  };
  onstatechange: ((event: unknown) => void) | null;
}

const PITCH_BEND_RANGE_SEMITONES = 2;

/**
 * Pure parser for standard Web MIDI channel voice messages.
 */
export function parseRawMidiMessage(
  data: Uint8Array | ArrayLike<number> | null | undefined
): ParsedMidiMessage | null {
  if (!data || data.length < 2) return null;
  const status = data[0];
  const command = status & 0xf0;
  const channel = (status & 0x0f) + 1;
  const d1 = data[1];
  const d2 = data.length > 2 ? data[2] : 0;

  if (command === 0x90 && d2 > 0) {
    return { kind: 'noteon', channel, note: d1, velocity: d2 };
  }

  if (command === 0x80 || (command === 0x90 && d2 === 0)) {
    return { kind: 'noteoff', channel, note: d1, velocity: 0 };
  }

  if (command === 0xb0) {
    if (d1 === 64) {
      return { kind: 'sustain', channel, sustainDown: d2 >= 64 };
    }
    if (d1 === 120 || d1 === 123) {
      return { kind: 'allnotesoff', channel };
    }
  }

  if (command === 0xe0 && data.length >= 3) {
    const raw14 = (d2 << 7) | d1;
    const normalized = Math.max(-1, Math.min(1, (raw14 - 8192) / 8192));
    return { kind: 'pitchbend', channel, pitchBendNormalized: normalized };
  }

  return null;
}

/**
 * Pure function mapping an incoming MIDI note number (0–127) directly onto the
 * currently selected lattice cell's frequencies according to the active mapping mode:
 * - 'voicing': Maps consecutive MIDI keys (anchored at Middle C = 60) sequentially across
 *   the cell's exact sorted vertex frequencies, scaling cleanly by powers of 2 across octaves.
 * - 'nearest': Quantizes the MIDI note to the closest pitch class & frequency belonging to
 *   the active cell in the played octave register.
 * - 'chromatic': Preserves exact raw MIDI frequency while routing through the cell's spatial audio.
 */
export function mapMidiToCellFrequency(
  rawMidi: number,
  cell: HcpCell,
  mode: HarmonicMode,
  mappingMode: MidiMappingMode = 'voicing',
  transposeSemitones = 0
): MappedCellFrequencyNote {
  const cellNotes = getCellNotes(cell, mode, transposeSemitones);

  if (mappingMode === 'chromatic' || cellNotes.length === 0) {
    const info = midiToNoteName(rawMidi);
    return {
      rawMidi,
      mappedMidi: rawMidi,
      frequencyHz: midiToFrequency(rawMidi),
      pitchClass: midiToPitchClass(rawMidi),
      noteName: info.noteName,
      fullName: info.fullName,
      matchedVertexKey: null,
      voiceIndex: null,
      mappingMode,
    };
  }

  if (mappingMode === 'voicing') {
    const n = cellNotes.length;
    const stepFromMiddleC = rawMidi - 60;
    const octaveShift = Math.floor(stepFromMiddleC / n);
    const voiceIndex = ((stepFromMiddleC % n) + n) % n;
    const anchorVertex = cellNotes[voiceIndex];

    // Clamp octave shift to stay comfortably inside audible musical range
    const clampedMidi = Math.max(
      24,
      Math.min(108, anchorVertex.midi + octaveShift * 12)
    );
    const effectiveOctaveDelta = (clampedMidi - anchorVertex.midi) / 12;
    const frequencyHz =
      anchorVertex.frequency * Math.pow(2, effectiveOctaveDelta);
    const info = midiToNoteName(clampedMidi);

    return {
      rawMidi,
      mappedMidi: clampedMidi,
      frequencyHz,
      pitchClass: anchorVertex.pitchClass,
      noteName: info.noteName,
      fullName: info.fullName,
      matchedVertexKey: anchorVertex.key,
      voiceIndex,
      mappingMode,
    };
  }

  // 'nearest' mode: quantize incoming note to the closest pitch in the active cell's harmony
  let bestMidi = rawMidi;
  let bestDist = Infinity;
  let bestVertexIdx = 0;

  for (let idx = 0; idx < cellNotes.length; idx++) {
    const vNote = cellNotes[idx];
    const targetPc = vNote.pitchClass;
    const baseOctave = Math.floor(rawMidi / 12) * 12;
    const candidates = [
      baseOctave + targetPc - 12,
      baseOctave + targetPc,
      baseOctave + targetPc + 12,
    ];
    for (const cand of candidates) {
      if (cand < 24 || cand > 108) continue;
      const dist = Math.abs(cand - rawMidi);
      if (dist < bestDist) {
        bestDist = dist;
        bestMidi = cand;
        bestVertexIdx = idx;
      }
    }
  }

  const matchedVertex = cellNotes[bestVertexIdx];
  const info = midiToNoteName(bestMidi);
  return {
    rawMidi,
    mappedMidi: bestMidi,
    frequencyHz: midiToFrequency(bestMidi),
    pitchClass: midiToPitchClass(bestMidi),
    noteName: info.noteName,
    fullName: info.fullName,
    matchedVertexKey: matchedVertex.key,
    voiceIndex: bestVertexIdx,
    mappingMode,
  };
}

/**
 * Stateful Web MIDI API service connecting external MIDI controllers to the active
 * HCP lattice cell's frequencies and the polyphonic Web Audio synthesizer.
 */
export class WebMidiHarmonicService {
  private access: MidiAccessLike | null = null;
  private status: MidiConnectionStatus = 'idle';
  private devices: MidiDeviceDescriptor[] = [];
  private selectedDeviceId: string = 'all';
  private mappingMode: MidiMappingMode = 'voicing';

  private activeCell: HcpCell;
  private activeHarmonicMode: HarmonicMode;
  private activeTransposeSemitones = 0;
  private synth: MidiSynthTarget;
  private requestAccessFn: () => Promise<MidiAccessLike>;

  private sustainActive = false;
  private pitchBendSemitones = 0;
  private activeVoices = new Map<number, ActiveMidiVoiceInfo>();
  private lastEventSummary: string | null = null;

  private boundHandlers = new Map<
    string,
    (event: { data: Uint8Array | null }) => void
  >();
  private listeners = new Set<(snapshot: MidiServiceSnapshot) => void>();

  constructor(options: {
    initialCell: HcpCell;
    initialMode: HarmonicMode;
    synth: MidiSynthTarget;
    requestAccess?: () => Promise<MidiAccessLike>;
  }) {
    this.activeCell = options.initialCell;
    this.activeHarmonicMode = options.initialMode;
    this.synth = options.synth;
    this.requestAccessFn =
      options.requestAccess ??
      (async () => {
        if (!isWebMidiSupported()) {
          throw new Error('Web MIDI API unsupported');
        }
        return (await navigator.requestMIDIAccess({
          sysex: false,
        })) as unknown as MidiAccessLike;
      });

    if (!options.requestAccess && !isWebMidiSupported()) {
      this.status = 'unsupported';
    }
  }

  public subscribe(listener: (snapshot: MidiServiceSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): MidiServiceSnapshot {
    const activeNotes = Array.from(this.activeVoices.values());
    const activeVertexKeys = new Set<string>();
    for (const n of activeNotes) {
      if (n.matchedVertexKey) activeVertexKeys.add(n.matchedVertexKey);
    }

    return {
      status: this.status,
      devices: [...this.devices],
      selectedDeviceId: this.selectedDeviceId,
      mappingMode: this.mappingMode,
      sustainActive: this.sustainActive,
      pitchBendSemitones: this.pitchBendSemitones,
      activeNotes,
      activeVertexKeys,
      lastEventSummary: this.lastEventSummary,
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  public setActiveHarmonicContext(
    cell: HcpCell,
    mode: HarmonicMode,
    transposeSemitones = 0
  ): void {
    this.activeCell = cell;
    this.activeHarmonicMode = mode;
    this.activeTransposeSemitones = transposeSemitones;
  }

  public setMappingMode(mode: MidiMappingMode): void {
    this.mappingMode = mode;
    this.emit();
  }

  public setSelectedDeviceId(deviceId: string): void {
    this.selectedDeviceId = deviceId;
    this.syncInputs();
    this.emit();
  }

  public async connect(): Promise<MidiConnectionStatus> {
    if (this.status === 'unsupported') {
      this.emit();
      return 'unsupported';
    }

    this.synth.unlock();
    this.status = 'requesting';
    this.emit();

    try {
      const access = await this.requestAccessFn();
      this.access = access;
      this.status = 'connected';
      access.onstatechange = () => {
        this.syncInputs();
        this.emit();
      };
      this.syncInputs();
      this.emit();
      return 'connected';
    } catch {
      this.status = 'denied';
      this.emit();
      return 'denied';
    }
  }

  private detachAllInputs(): void {
    if (!this.access) return;
    this.access.inputs.forEach((input) => {
      const prev = this.boundHandlers.get(input.id);
      if (prev) {
        input.removeEventListener('midimessage', prev);
        this.boundHandlers.delete(input.id);
      }
    });
  }

  private syncInputs(): void {
    if (!this.access) {
      this.devices = [];
      return;
    }

    this.detachAllInputs();

    const list: MidiDeviceDescriptor[] = [];
    this.access.inputs.forEach((input) => {
      list.push({
        id: input.id,
        name: input.name || `MIDI Input ${list.length + 1}`,
        manufacturer: input.manufacturer || '',
        state: input.state,
      });
    });
    this.devices = list;

    // Reset selection to 'all' if previously selected device was unplugged
    if (
      this.selectedDeviceId !== 'all' &&
      !list.some((d) => d.id === this.selectedDeviceId)
    ) {
      this.selectedDeviceId = 'all';
    }

    this.access.inputs.forEach((input) => {
      const shouldListen =
        this.selectedDeviceId === 'all' || input.id === this.selectedDeviceId;
      if (!shouldListen) return;

      const handler = (event: { data: Uint8Array | null }) => {
        this.handleRawMidiMessage(input.id, event.data);
      };

      input.addEventListener('midimessage', handler);
      this.boundHandlers.set(input.id, handler);
    });
  }

  public handleRawMidiMessage(
    deviceId: string,
    data: Uint8Array | ArrayLike<number> | null
  ): void {
    const parsed = parseRawMidiMessage(data);
    if (!parsed) return;

    if (parsed.kind === 'noteon' && parsed.note !== undefined) {
      const velocity = parsed.velocity ?? 100;
      const mapped = mapMidiToCellFrequency(
        parsed.note,
        this.activeCell,
        this.activeHarmonicMode,
        this.mappingMode,
        this.activeTransposeSemitones
      );

      this.synth.triggerFrequencyNoteOn(
        parsed.note,
        mapped.frequencyHz,
        velocity,
        this.activeCell
      );

      const voiceInfo: ActiveMidiVoiceInfo = {
        ...mapped,
        velocity,
        sustained: false,
        deviceId,
      };
      this.activeVoices.set(parsed.note, voiceInfo);
      this.lastEventSummary = `MIDI #${parsed.note} → ${mapped.fullName} · ${mapped.frequencyHz.toFixed(1)} Hz`;
      this.emit();
      return;
    }

    if (parsed.kind === 'noteoff' && parsed.note !== undefined) {
      const existing = this.activeVoices.get(parsed.note);
      if (!existing) return;

      if (this.sustainActive) {
        this.activeVoices.set(parsed.note, { ...existing, sustained: true });
        this.emit();
      } else {
        this.synth.triggerMidiNoteOff(parsed.note);
        this.activeVoices.delete(parsed.note);
        this.emit();
      }
      return;
    }

    if (parsed.kind === 'sustain') {
      const down = Boolean(parsed.sustainDown);
      this.sustainActive = down;
      if (!down) {
        // Release all voices held only by the sustain pedal
        for (const [noteKey, info] of this.activeVoices.entries()) {
          if (info.sustained) {
            this.synth.triggerMidiNoteOff(noteKey);
            this.activeVoices.delete(noteKey);
          }
        }
      }
      this.emit();
      return;
    }

    if (parsed.kind === 'pitchbend' && parsed.pitchBendNormalized !== undefined) {
      const semis = parsed.pitchBendNormalized * PITCH_BEND_RANGE_SEMITONES;
      this.pitchBendSemitones = Number(semis.toFixed(2));
      this.synth.setMidiPitchBendSemitones(semis);
      this.emit();
      return;
    }

    if (parsed.kind === 'allnotesoff') {
      this.sustainActive = false;
      this.activeVoices.clear();
      this.synth.stopAllMidiVoices();
      this.emit();
    }
  }

  public dispose(): void {
    this.detachAllInputs();
    if (this.access) {
      this.access.onstatechange = null;
    }
    this.activeVoices.clear();
    this.synth.stopAllMidiVoices();
    this.listeners.clear();
    this.access = null;
  }
}
```

### File: `lib/earTrainer.ts`

```ts
// Spatial Ear-Training Quiz Engine for HCP Tonnetz
// Bridges auditory chord recognition with 3D harmonic geometry.

import {
  FULL_CHORD_SPECTRUM,
  SpectrumChordDef,
  getSpectrumChordById,
} from './chordSpectrum';
import { pitchClassToName } from './hcp';

export interface EarQuizQuestion {
  readonly targetChord: SpectrumChordDef;
  readonly rootPc: number;
  readonly chordLabel: string;
  readonly options: readonly SpectrumChordDef[];
}

export type EarQuizDifficulty = 'foundation' | 'jazz' | 'full-spectrum';

const FOUNDATION_IDS = ['5', 'maj', 'm', 'sus4', 'sus2', 'dim', 'aug', '6'];
const JAZZ_IDS = [
  'maj7',
  'm7',
  '7',
  'm7b5',
  'dim7',
  'm(maj7)',
  'maj9',
  'm9',
  '9',
  '7alt',
];

export function generateEarQuizQuestion(
  difficulty: EarQuizDifficulty = 'foundation',
  rng: () => number = Math.random
): EarQuizQuestion {
  const pool =
    difficulty === 'foundation'
      ? FOUNDATION_IDS.map(getSpectrumChordById)
      : difficulty === 'jazz'
        ? JAZZ_IDS.map(getSpectrumChordById)
        : FULL_CHORD_SPECTRUM;

  const targetIdx = Math.floor(rng() * pool.length);
  const targetChord = pool[targetIdx] ?? pool[0];
  const rootPc = Math.floor(rng() * 12);

  // Pick 3 distinct distractor chord qualities from the same pool
  const distractors: SpectrumChordDef[] = [];
  const usedIds = new Set<string>([targetChord.id]);
  let guard = 0;
  while (distractors.length < 3 && guard < 60) {
    guard++;
    const cand = pool[Math.floor(rng() * pool.length)];
    if (cand && !usedIds.has(cand.id)) {
      usedIds.add(cand.id);
      distractors.push(cand);
    }
  }

  // Deterministic/random shuffle of the 4 options
  const options = [targetChord, ...distractors];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = options[i];
    options[i] = options[j];
    options[j] = tmp;
  }

  return {
    targetChord,
    rootPc,
    chordLabel: `${pitchClassToName(rootPc)}${targetChord.suffix}`,
    options,
  };
}
```

### File: `lib/recorder.ts`

```ts
// State-based lattice path recording and timeline calculations

import {
  CellType,
  HarmonicMode,
  HcpCell,
  computeSharedTones,
  detectChord,
} from './hcp';

export interface RecordedStep {
  readonly id: string;
  readonly index: number;
  readonly cell: HcpCell;
  readonly mode: HarmonicMode;
  readonly chordName: string;
  readonly cellType: CellType;
  readonly offsetMs: number;
  readonly durationMs: number;
  readonly sharedTones: number;
}

export interface RecordingSession {
  readonly startedAtMs: number;
  readonly steps: readonly RecordedStep[];
}

const MIN_STEP_DURATION_MS = 220;
const MAX_FINAL_DURATION_MS = 3200;

export function createRecordingSession(
  initialCell: HcpCell,
  mode: HarmonicMode,
  startedAtMs: number,
  defaultStepDurationMs: number
): RecordingSession {
  const chord = detectChord(initialCell, mode);
  const firstStep: RecordedStep = {
    id: `rec-0-${initialCell.id}`,
    index: 0,
    cell: initialCell,
    mode,
    chordName: chord.name,
    cellType: initialCell.type,
    offsetMs: 0,
    durationMs: Math.max(MIN_STEP_DURATION_MS, Math.round(defaultStepDurationMs)),
    sharedTones: 0,
  };
  return {
    startedAtMs,
    steps: [firstStep],
  };
}

export function appendRecordedStep(
  session: RecordingSession,
  nextCell: HcpCell,
  mode: HarmonicMode,
  timestampMs: number,
  defaultStepDurationMs: number
): RecordingSession {
  const prevSteps = session.steps;
  const lastStep = prevSteps[prevSteps.length - 1];
  const rawOffset = Math.max(0, Math.round(timestampMs - session.startedAtMs));
  const offsetMs = lastStep
    ? Math.max(rawOffset, lastStep.offsetMs + MIN_STEP_DURATION_MS)
    : rawOffset;

  const updatedPrevSteps = prevSteps.map((step, idx) => {
    if (idx === prevSteps.length - 1) {
      return {
        ...step,
        durationMs: Math.max(MIN_STEP_DURATION_MS, offsetMs - step.offsetMs),
      };
    }
    return step;
  });

  const chord = detectChord(nextCell, mode);
  const shared = lastStep
    ? computeSharedTones(lastStep.cell, nextCell, mode).sharedPitchClasses
    : 0;

  const newStep: RecordedStep = {
    id: `rec-${updatedPrevSteps.length}-${nextCell.id}`,
    index: updatedPrevSteps.length,
    cell: nextCell,
    mode,
    chordName: chord.name,
    cellType: nextCell.type,
    offsetMs,
    durationMs: Math.max(MIN_STEP_DURATION_MS, Math.round(defaultStepDurationMs)),
    sharedTones: shared,
  };

  return {
    startedAtMs: session.startedAtMs,
    steps: [...updatedPrevSteps, newStep],
  };
}

export function finalizeRecordingSession(
  session: RecordingSession,
  endedAtMs: number,
  defaultStepDurationMs: number
): readonly RecordedStep[] {
  if (session.steps.length === 0) return [];
  const lastIdx = session.steps.length - 1;
  const last = session.steps[lastIdx];
  const elapsedTail = Math.round(endedAtMs - session.startedAtMs - last.offsetMs);
  const finalDuration = Math.min(
    MAX_FINAL_DURATION_MS,
    Math.max(
      MIN_STEP_DURATION_MS,
      elapsedTail > MIN_STEP_DURATION_MS ? elapsedTail : Math.round(defaultStepDurationMs)
    )
  );

  return session.steps.map((step, idx) =>
    idx === lastIdx ? { ...step, durationMs: finalDuration } : step
  );
}

export function getTotalRecordingDurationMs(
  steps: readonly RecordedStep[]
): number {
  if (steps.length === 0) return 0;
  const last = steps[steps.length - 1];
  return last.offsetMs + last.durationMs;
}

export function formatTimelineTime(ms: number): string {
  const safeMs = Math.max(0, ms);
  const totalSec = safeMs / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toFixed(1).padStart(4, '0')}`;
}

export interface LatticeRecordingJsonExport {
  readonly discovererAndAuthor: 'Bobby Ray Crisler';
  readonly copyright: 'Copyright (c) 2026 Bobby Ray Crisler';
  readonly exportedAt: string;
  readonly latticeSpan: string;
  readonly mode: HarmonicMode;
  readonly tuningSystem: string;
  readonly concertRefHz: number;
  readonly transposeSemitones: number;
  readonly bpm: number;
  readonly steps: readonly RecordedStep[];
}

export function buildLatticeRecordingExportPayload(options: {
  exportedAt?: string;
  latticeSpan: string;
  mode: HarmonicMode;
  tuningSystem: string;
  concertRefHz: number;
  transposeSemitones: number;
  bpm: number;
  steps: readonly RecordedStep[];
}): LatticeRecordingJsonExport {
  return {
    discovererAndAuthor: 'Bobby Ray Crisler',
    copyright: 'Copyright (c) 2026 Bobby Ray Crisler',
    exportedAt: options.exportedAt ?? new Date().toISOString(),
    latticeSpan: options.latticeSpan,
    mode: options.mode,
    tuningSystem: options.tuningSystem,
    concertRefHz: options.concertRefHz,
    transposeSemitones: options.transposeSemitones,
    bpm: options.bpm,
    steps: options.steps,
  };
}
```

### File: `lib/haptics.ts`

```ts
// Web Vibration API haptic feedback for 3D HCP spatial navigation

import { CellType } from './hcp';

export type VibrationPattern = number | readonly number[];

export const HAPTIC_PATTERNS = {
  /** Crisp single tactile pulse when clicking/jumping to a 4-vertex Tetrahedron */
  tetrahedronJump: [16] as readonly number[],
  /** Distinct double-pulse resonance when clicking/jumping to a 6-vertex Octahedron */
  octahedronJump: [18, 28, 26] as readonly number[],
  /** Short confirmation cadence when resetting to origin or changing harmonic mode */
  modeShift: [10] as readonly number[],
  /** Recording start/stop tactile cue */
  recordToggle: [12, 22, 12] as readonly number[],
} as const;

export type VibrateInvoker = (pattern: number | number[]) => boolean;

export function isVibrationSupported(
  nav: { vibrate?: unknown } | undefined = typeof navigator !== 'undefined'
    ? navigator
    : undefined
): boolean {
  return Boolean(nav && typeof nav.vibrate === 'function');
}

export function getCellJumpVibrationPattern(
  cellType: CellType
): readonly number[] {
  return cellType === 'octahedron'
    ? HAPTIC_PATTERNS.octahedronJump
    : HAPTIC_PATTERNS.tetrahedronJump;
}

/**
 * Triggers a Vibration API pattern safely when enabled and supported.
 * Returns true if the pattern was dispatched to the vibration invoker.
 */
export function triggerHapticPattern(
  pattern: VibrationPattern,
  enabled: boolean,
  invoker?: VibrateInvoker
): boolean {
  if (!enabled) return false;

  const vibrateFn: VibrateInvoker | null =
    invoker ??
    (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
      ? (p) => navigator.vibrate(p)
      : null);

  if (!vibrateFn) return false;

  try {
    const normalized = Array.isArray(pattern) ? [...pattern] : pattern;
    return Boolean(vibrateFn(normalized as number | number[]));
  } catch {
    return false;
  }
}

/**
 * Triggers the distinct physical vibration pattern for navigating to an adjacent
 * Tetrahedron or Octahedron cell in the 3D HCP lattice.
 */
export function triggerCellJumpHaptic(
  cellType: CellType,
  enabled: boolean,
  invoker?: VibrateInvoker
): boolean {
  return triggerHapticPattern(
    getCellJumpVibrationPattern(cellType),
    enabled,
    invoker
  );
}
```

### File: `lib/platform.ts`

```ts
// Cross-Device OS & Hardware Capability Detection (Windows, iOS, Android, macOS, Linux)

export type PlatformOs =
  | 'windows'
  | 'macos'
  | 'linux'
  | 'ios'
  | 'android'
  | 'unknown';

export interface PlatformProfile {
  readonly os: PlatformOs;
  readonly osLabel: string;
  readonly isMobile: boolean;
  readonly isApple: boolean;
  readonly isTouchDevice: boolean;
  readonly supportsWebMidi: boolean;
  readonly supportsVibration: boolean;
  readonly supportsStandalonePwa: boolean;
  readonly midiGuidance: string;
  readonly hapticGuidance: string;
}

export interface NavigatorLike {
  readonly userAgent?: string;
  readonly platform?: string;
  readonly maxTouchPoints?: number;
  readonly requestMIDIAccess?: unknown;
  readonly vibrate?: unknown;
}

export function detectPlatformOs(nav?: NavigatorLike): PlatformOs {
  if (!nav) return 'unknown';
  const ua = (nav.userAgent ?? '').toLowerCase();
  const platform = (nav.platform ?? '').toLowerCase();
  const maxTouch = nav.maxTouchPoints ?? 0;

  if (/android/.test(ua)) return 'android';
  // Detect iPhone, iPad, iPod, and iPadOS 13+ desktop Safari UA ('Macintosh' + touch points)
  if (/iphone|ipad|ipod/.test(ua) || (platform.includes('mac') && maxTouch > 1)) {
    return 'ios';
  }
  if (/win32|win64|windows|wow64/.test(ua) || platform.includes('win')) {
    return 'windows';
  }
  if (/macintosh|mac os x/.test(ua) || platform.includes('mac')) {
    return 'macos';
  }
  if (/linux|x11|cros/.test(ua) || platform.includes('linux')) {
    return 'linux';
  }
  return 'unknown';
}

export function getPlatformOsLabel(os: PlatformOs): string {
  switch (os) {
    case 'windows':
      return 'Windows';
    case 'macos':
      return 'macOS';
    case 'linux':
      return 'Linux';
    case 'ios':
      return 'iOS / iPadOS';
    case 'android':
      return 'Android';
    default:
      return 'Web';
  }
}

export function detectPlatformProfile(
  nav: NavigatorLike | undefined = typeof navigator !== 'undefined'
    ? navigator
    : undefined,
  win: { matchMedia?: (q: string) => { matches: boolean } } | undefined =
    typeof window !== 'undefined' ? window : undefined
): PlatformProfile {
  const os = detectPlatformOs(nav);
  const osLabel = getPlatformOsLabel(os);
  const isMobile = os === 'ios' || os === 'android';
  const isApple = os === 'ios' || os === 'macos';
  const hasCoarsePointer = Boolean(
    win?.matchMedia?.('(pointer: coarse)')?.matches
  );
  const isTouchDevice =
    isMobile || hasCoarsePointer || (nav?.maxTouchPoints ?? 0) > 0;

  const supportsWebMidi = Boolean(
    nav && typeof nav.requestMIDIAccess === 'function'
  );
  const supportsVibration = Boolean(nav && typeof nav.vibrate === 'function');
  const supportsStandalonePwa = Boolean(
    typeof window !== 'undefined' && 'serviceWorker' in navigator
  );

  let midiGuidance: string;
  if (supportsWebMidi) {
    midiGuidance = `Web MIDI ready on ${osLabel} — connect USB/Bluetooth MIDI controllers.`;
  } else if (os === 'ios') {
    midiGuidance =
      'iOS Safari does not expose Web MIDI. Tap 3D vertex orbs or chord notes to play live polyphonic audio.';
  } else {
    midiGuidance =
      'Web MIDI requires Chrome, Edge, or Opera on Windows, macOS, Linux, or Android.';
  }

  let hapticGuidance: string;
  if (supportsVibration) {
    hapticGuidance = 'Physical vibration haptics active on Tetrahedron & Octahedron jumps.';
  } else if (os === 'ios') {
    hapticGuidance =
      'Apple iOS Safari restricts web Vibration API; visual resonance pulse & audio transients stay active.';
  } else {
    hapticGuidance =
      'Vibration API unavailable on this desktop browser; visual resonance pulse stays active.';
  }

  return {
    os,
    osLabel,
    isMobile,
    isApple,
    isTouchDevice,
    supportsWebMidi,
    supportsVibration,
    supportsStandalonePwa,
    midiGuidance,
    hapticGuidance,
  };
}

export const DEFAULT_SERVER_PLATFORM_PROFILE: PlatformProfile = {
  os: 'unknown',
  osLabel: 'Web',
  isMobile: false,
  isApple: false,
  isTouchDevice: false,
  supportsWebMidi: false,
  supportsVibration: false,
  supportsStandalonePwa: false,
  midiGuidance:
    'Web MIDI requires Chrome, Edge, or Opera on Windows, macOS, Linux, or Android.',
  hapticGuidance:
    'Vibration API unavailable on this desktop browser; visual resonance pulse stays active.',
};
```

### File: `lib/utils.ts`

```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```
