# HCP Tonnetz: Mathematical Formulation, Verification Scope, and Open Questions

**Title:** HCP Tonnetz: A 3D HCP-Based Harmonic Coordinate Model and Spatial Audio Instrument  
**Discoverer & Author:** Bobby Ray Crisler (`bobbyrcrisler@gmail.com`)  
**Disclosure Date:** 2026-11-30  
**Canonical Repository:** <https://github.com/bobbyray666/hcp-tonnetz>  
**License:** Apache-2.0 (Attribution Required per `NOTICE` and `CITATION.cff`)  
**Copyright:** Copyright (c) 2026 Bobby Ray Crisler. All rights reserved.

---

## 1. Scope and Research Statement

This document records the mathematical definitions, software implementation, testable properties, and open proof obligations for the HCP Tonnetz project by Bobby Ray Crisler. The repository contains a 3D coordinate model based on HCP-style layer offsets, a parity-dependent pitch mapping, cell-construction and adjacency routines, and an interactive musical application.

The coordinate formulas and implementation are presented as a research model for independent examination. This disclosure does not assert priority over all related work, a proven crystallographic-musical isomorphism, or a completed global space-filling theorem. Comparisons with classical Tonnetz models and other 3D lattices require a documented literature review before they can support novelty or superiority claims.

**Central model:** Integer coordinates $(i_x, i_y, i_z)$ are mapped to Cartesian positions by `toCartesian`; `hcpNeighbors` returns twelve candidate nearest-neighbor offsets; and `pitchSemitones` maps coordinates to integer semitone positions using layer parity and a selected odd constant $k \in \{11, 13, 15\}$. The implementation also constructs tetrahedral and octahedral candidate cells from mutually adjacent vertices. Whether the full construction yields a globally complete, non-overlapping tetrahedral–octahedral tessellation is an open proof obligation, not a conclusion established by the current adjacency routine.

### Prior work on three-dimensional Tonnetze

Edward Gollin’s three-dimensional Tonnetz uses a face-centered cubic lattice and assigns pitch-class steps of 4, 7, and 10 semitones along its generating axes. His example for the set class `[0258]` represents dominant and half-diminished seventh chords as tetrahedra. It includes C–E–G–B♭, the same chord produced by the canonical starting cell in HCP Tonnetz’s jazz mode. Gollin also cites earlier three-dimensional treatments by Vogel and by Lindley and Turner-Smith, both from 1993. [Edward Gollin, “Some Aspects of Three-Dimensional ‘Tonnetze,’” *Journal of Music Theory* 42, no. 2 (1998), 195–206, especially p. 205, notes 6–7](https://www.jstor.org/stable/843873).

Bobby Ray Crisler’s HCP Tonnetz uses ABAB hexagonal close-packed layers and the pitch formula in §2.4. The formula combines row and layer parity with a selectable mode constant to produce a semitone position. For example, one positive row step alternates between +4 and −3 semitones as parity changes. The shared C7 example illustrates musical overlap between the two constructions. Priority for the specific HCP construction remains an open literature question.

---

## 2. Canonical Formulations & Mathematical Proofs

All reference code lives in `lib/hcp.ts`.

### 2.1 Parity Definitions
For $(i_x, i_y, i_z) \in \mathbb{Z}^3$, define:
$$
s = (i_y + i_z) \bmod 2 \in \{0, 1\}, \qquad p_z = i_z \bmod 2 \in \{0, 1\}
$$
(implemented with normalized modulo arithmetic in the current TypeScript reference code. Inputs to the coordinate and pitch functions must be JavaScript safe integers. Cartesian coordinates use IEEE-754 floating-point arithmetic, so numerical distance checks should report an explicit coordinate range and tolerance.)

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

### 2.3 Local Tetrahedral and Octahedral Cell Construction — Verified Scope

The implementation defines a candidate cell by selecting four or six lattice vertices and deriving its edges and triangular faces from pairwise neighbor relationships. For the canonical starting tetrahedron, the current tests check four vertices, six edges, and four triangular faces. For octahedral cells reached in the tested local neighborhood, the tests check six vertices, twelve edges, and eight triangular faces.

These are finite, implementation-level checks. They do **not** establish that:
1. every triangular face in the infinite lattice has exactly the claimed neighboring cell or cells;
2. all generated cells form a face-to-face complex without duplicate interiors;
3. the union of all generated cells covers all of $\mathbb{R}^3$; or
4. no overlaps or uncovered regions occur globally.

The regular tetrahedron and regular octahedron dihedral angles are approximately $70.5288^\circ$ and $109.4712^\circ$, respectively. Their sum is $180^\circ$, and two of each sum to $360^\circ$. These angle identities are consistent with the tetrahedral–octahedral honeycomb, but angle sums alone are not a proof that this particular coordinate enumeration realizes a complete tiling. A global result requires a separate proof of cell incidence, edge neighborhoods, and coverage, or a rigorous computational certificate over a mathematically justified fundamental domain.

`getAdjacentCells` applies the same face-based search to both cell types, including direct moves between face-sharing octahedra. Local face orientation uses `cartesianDisplacement`, which evaluates $\Phi(v')-\Phi(v)$ from index differences and parity changes before rounding the Cartesian components. The absolute coordinates returned by `toCartesian` still have floating-point resolution limits. Global space coverage remains an open proof obligation.

---

### 2.4 Theorem 3 — Integral Parity & Harmonic Axis Invariance of `pitchSemitones`

**Definition (`MODE_K` & `pitchSemitones`):**
$$
k = \text{MODE\_K}[\text{mode}] \in \{11, 13, 15\}
$$
$$
P(i_x, i_y, i_z, k) = 7\, i_x + \frac{7s + i_y + k\, p_z}{2} + 12 \left\lfloor \frac{i_z}{2} \right\rfloor
$$

**Mathematical integrality:**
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
   - Single step ($\\Delta i_y = +1$): $s$ flips between $0$ and $1$, yielding a signed semitone change of $+4$ when $s=0$ and $-3$ when $s=1$ (equivalently, a pitch-class displacement of $+9$ modulo 12 in the latter case).
   - Example on the canonical starting tetrahedron $T_0 = \{(0,0,0), (0,0,1), (0,1,0), (1,0,0)\}$ relative to $C_4$ (MIDI 60):
     - `diatonic (k=11)`: $\{0, 9, 4, 7\} \equiv \{C_4, E_4, G_4, A_4\} = \mathbf{Am7}$.
     - `jazz (k=13)`: $\{0, 10, 4, 7\} \equiv \{C_4, E_4, G_4, Bb_4\} = \mathbf{C7}$.
     - `maj7 (k=15)`: $\{0, 11, 4, 7\} \equiv \{C_4, E_4, G_4, B_4\} = \mathbf{Cmaj7}$.
3. **Pure Octave Stacking Axis ($Z$):**
   $P(i_x, i_y, i_z + 2, k) - P(i_x, i_y, i_z, k) = 12 \big(\lfloor \frac{i_z + 2}{2} \rfloor - \lfloor \frac{i_z}{2} \rfloor\big) = +12$ semitones (exact octave invariance across stacked HCP layers). $\blacksquare$

**Pitch-class periods.** For the current pitch map, the primitive Cartesian translations along $(1,0,0)$, $(1/2,\sqrt{3}/2,0)$, and $(0,0,2\sqrt{2/3})$ shift the pitch by 7, 4, and 12 semitones, respectively. The pitch-class-preserving translations satisfy $7a+4b\equiv0\pmod{12}$, where $a$ and $b$ are the integer coefficients of the first two translations. This subgroup has index 12 because 7 is invertible modulo 12. The two HCP sites per primitive translation cell give a 24-site quotient. A subgroup of these periods gives an integer multiple of 24 sites.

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

## 3. Verification Status, Limitations, and Provenance

- **Reference implementation:** `lib/hcp.ts`, `lib/algorithms.ts`, `lib/tuning.ts`, `lib/midiExport.ts`, and `lib/recorder.ts`.
- **Regression coverage:** `lib/hcp.test.ts` checks the canonical cell, neighbor distances, neighbor reciprocity over a finite signed coordinate grid, pitch examples, local cell adjacency, and parity behavior for negative and greater-than-32-bit safe integers. Other test files cover additional application algorithms and exports.
- **What the tests establish:** Results are limited to the explicit test inputs, tolerances, and code paths. They do not constitute independent peer review, prove novelty, or prove a global tessellation.
- **Reproduction:** Run `npx --yes tsx --test lib/*.test.ts` from the repository root. Record the command, runtime versions, complete pass/fail output, and commit SHA for any reported result. No new test-pass count is claimed by this document.
- **Open mathematical work:** Provide a rigorous proof or counterexample for global face incidence and space coverage; characterize all candidate cells; prove the adjacency relation is symmetric over its stated domain; and document the numerical coordinate range used for floating-point geometric tests.
- **Software provenance:** The repository includes Apache-2.0 licensing and attribution metadata. The [Zenodo concept DOI](https://doi.org/10.5281/zenodo.24704946) refers to the project’s archived versions. The [November 30, 2026 record](https://doi.org/10.5281/zenodo.24704947) preserves an earlier source snapshot. Cite the version DOI for the archived files and the commit SHA for the Git source.
