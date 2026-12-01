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

// ============================================================================
// 4. Negative Harmony Polarity Mirror & Cadence Progression Builder
// ============================================================================

export interface NegativeHarmonyResult {
  readonly axisRootPc: number;
  readonly sourceChordName: string;
  readonly mirrorPitchClasses: readonly number[];
  readonly mirrorCell: HcpCell;
  readonly mirrorChordName: string;
  readonly mirrorChordQuality: string;
  readonly matchPercent: number;
}

/**
 * Computes Ernst Levy / Jacob Collier negative harmony reflection of an active HCP cell
 * around the fifth-axis `(2 * axisRootPc + 7 - pc) mod 12`, and locks onto the closest
 * matching bounded HCP polyhedron.
 */
export function computeNegativeHarmonyMirror(options: {
  cell: HcpCell;
  mode: HarmonicMode;
  axisRootPc: number;
  bounds?: LatticeBounds;
  transposeSemitones?: number;
}): NegativeHarmonyResult {
  const {
    cell,
    mode,
    axisRootPc,
    bounds = DEFAULT_BOUNDS,
    transposeSemitones = 0,
  } = options;

  const safeRoot = ((Math.round(axisRootPc) % 12) + 12) % 12;
  const sourceChord = detectChord(cell, mode, transposeSemitones);
  const mirrorSet = new Set<number>(
    sourceChord.pitchClasses.map((pc) => (2 * safeRoot + 7 - pc + 24) % 12)
  );
  const mirrorPitchClasses = Array.from(mirrorSet).sort((a, b) => a - b);

  const allCells = enumerateBoundedHcpCells(bounds);
  let bestCell = cell;
  let bestScore = -Infinity;
  let bestMatchedCount = 0;

  for (const candidate of allCells) {
    const cChord = detectChord(candidate, mode, transposeSemitones);
    const cPcs = new Set(cChord.pitchClasses);
    let matched = 0;
    for (const pc of mirrorSet) {
      if (cPcs.has(pc)) matched++;
    }
    const extra = Math.max(0, cPcs.size - matched);
    const dist = Math.hypot(
      candidate.centroid[0] - cell.centroid[0],
      candidate.centroid[1] - cell.centroid[1],
      candidate.centroid[2] - cell.centroid[2]
    );
    const samePenalty = candidate.id === cell.id ? -3.0 : 0;
    const score = matched * 6 - extra * 1.4 - dist * 0.25 + samePenalty;

    if (score > bestScore) {
      bestScore = score;
      bestCell = candidate;
      bestMatchedCount = matched;
    }
  }

  const mirrorChord = detectChord(bestCell, mode, transposeSemitones);
  const matchPercent =
    mirrorSet.size > 0
      ? Math.round((bestMatchedCount / mirrorSet.size) * 100)
      : 100;

  return {
    axisRootPc: safeRoot,
    sourceChordName: sourceChord.name,
    mirrorPitchClasses,
    mirrorCell: bestCell,
    mirrorChordName: mirrorChord.name,
    mirrorChordQuality: mirrorChord.quality,
    matchPercent,
  };
}

export type CadencePresetId =
  | 'jazz-turnaround'
  | 'plr-cycle'
  | 'chromatic-mediants'
  | 'andalusian'
  | 'dorian-vamp';

export interface CadencePresetMeta {
  readonly id: CadencePresetId;
  readonly label: string;
  readonly subtitle: string;
  readonly degrees: readonly {
    readonly numeral: string;
    readonly rootOffset: number;
    readonly qualityId: string;
  }[];
}

export const CADENCE_PRESETS: readonly CadencePresetMeta[] = [
  {
    id: 'jazz-turnaround',
    label: 'ii–V–I–VI Jazz Turnaround',
    subtitle: 'Classic bebop & standard harmonic resolution cycle',
    degrees: [
      { numeral: 'ii9', rootOffset: 2, qualityId: 'm9' },
      { numeral: 'V13', rootOffset: 7, qualityId: '13' },
      { numeral: 'Imaj9', rootOffset: 0, qualityId: 'maj9' },
      { numeral: 'VI7alt', rootOffset: 9, qualityId: '7alt' },
    ],
  },
  {
    id: 'plr-cycle',
    label: 'Neo-Riemannian PLR Walk',
    subtitle: 'Parsimonious common-tone major/minor transformation',
    degrees: [
      { numeral: 'I', rootOffset: 0, qualityId: 'maj7' },
      { numeral: 'iii', rootOffset: 4, qualityId: 'm7' },
      { numeral: 'vi', rootOffset: 9, qualityId: 'm9' },
      { numeral: 'IVmaj7', rootOffset: 5, qualityId: 'maj7#11' },
    ],
  },
  {
    id: 'chromatic-mediants',
    label: 'Film Score Mediants',
    subtitle: 'Epic major-third root shifts across stacked octahedra',
    degrees: [
      { numeral: 'Imaj7', rootOffset: 0, qualityId: 'maj7' },
      { numeral: 'bVImaj9', rootOffset: 8, qualityId: 'maj9' },
      { numeral: 'IIImaj7', rootOffset: 4, qualityId: 'maj7' },
      { numeral: 'Isus2', rootOffset: 0, qualityId: 'sus2' },
    ],
  },
  {
    id: 'andalusian',
    label: 'Andalusian Phrygian Cadence',
    subtitle: 'Flamenco & trap descending minor tetrachord progression',
    degrees: [
      { numeral: 'i', rootOffset: 0, qualityId: 'm7' },
      { numeral: 'bVII', rootOffset: 10, qualityId: '9' },
      { numeral: 'bVI', rootOffset: 8, qualityId: 'maj7' },
      { numeral: 'V7b9', rootOffset: 7, qualityId: '7b9' },
    ],
  },
  {
    id: 'dorian-vamp',
    label: 'Dorian Modal Pocket',
    subtitle: 'Neo-soul & modal jazz suspended/quartal groove',
    degrees: [
      { numeral: 'i11', rootOffset: 0, qualityId: 'm11' },
      { numeral: 'IV9', rootOffset: 5, qualityId: '9' },
      { numeral: 'bVII6/9', rootOffset: 10, qualityId: '6/9' },
      { numeral: 'i(add9)', rootOffset: 0, qualityId: 'm(add9)' },
    ],
  },
];

export interface CadenceStepCell {
  readonly index: number;
  readonly numeral: string;
  readonly cell: HcpCell;
  readonly chordName: string;
  readonly chordQuality: string;
  readonly sharedTonesFromPrev: number;
}

export function buildCadenceProgression(options: {
  presetId: CadencePresetId;
  rootPc: number;
  mode: HarmonicMode;
  bounds?: LatticeBounds;
  transposeSemitones?: number;
}): {
  readonly preset: CadencePresetMeta;
  readonly steps: readonly CadenceStepCell[];
} {
  const {
    presetId,
    rootPc,
    mode,
    bounds = DEFAULT_BOUNDS,
    transposeSemitones = 0,
  } = options;

  const preset =
    CADENCE_PRESETS.find((p) => p.id === presetId) ?? CADENCE_PRESETS[0];
  const safeRoot = ((Math.round(rootPc) % 12) + 12) % 12;
  const allCells = enumerateBoundedHcpCells(bounds);

  const steps: CadenceStepCell[] = [];
  let prevCell: HcpCell | null = null;

  preset.degrees.forEach((deg, idx) => {
    const degRootPc = (safeRoot + deg.rootOffset) % 12;
    const spec = getSpectrumChordById(deg.qualityId);
    const targetPcs = new Set(spec.intervals.map((iv) => (degRootPc + iv) % 12));

    let bestCell = allCells[0];
    let bestScore = -Infinity;

    for (const candidate of allCells) {
      const cChord = detectChord(candidate, mode, transposeSemitones);
      const cPcs = new Set(cChord.pitchClasses);
      let matched = 0;
      for (const pc of targetPcs) {
        if (cPcs.has(pc)) matched++;
      }
      const hasRoot = cPcs.has(degRootPc) ? 1 : 0;
      const extra = Math.max(0, cPcs.size - matched);
      let spatial = 0;
      if (prevCell) {
        if (candidate.id === prevCell.id) spatial = -2.2;
        else {
          const dist = Math.hypot(
            candidate.centroid[0] - prevCell.centroid[0],
            candidate.centroid[1] - prevCell.centroid[1],
            candidate.centroid[2] - prevCell.centroid[2]
          );
          spatial = 2.0 / (1 + Math.abs(dist - 1.1));
        }
      }
      const score = matched * 6 + hasRoot * 2.5 - extra * 1.1 + spatial;
      if (score > bestScore) {
        bestScore = score;
        bestCell = candidate;
      }
    }

    const chord = detectChord(bestCell, mode, transposeSemitones);
    const shared = prevCell
      ? computeSharedTones(prevCell, bestCell, mode).sharedPitchClasses
      : chord.pitchClasses.length;

    steps.push({
      index: idx,
      numeral: deg.numeral,
      cell: bestCell,
      chordName: chord.name,
      chordQuality: chord.quality,
      sharedTonesFromPrev: shared,
    });
    prevCell = bestCell;
  });

  return { preset, steps };
}
