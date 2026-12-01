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
