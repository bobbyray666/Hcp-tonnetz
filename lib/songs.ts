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

export type SongGenre =
  | 'Classical'
  | 'Rap'
  | 'Jazz'
  | 'Electronic'
  | 'Ambient'
  | 'Neo-Soul'
  | 'World';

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
  const safeBpm = Math.max(30, Math.min(240, bpm));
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

function buildAmbientOrbitalGlass(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
  drums: SongDrumEvent[];
} {
  // Spacious Lydian film-score progression spanning deep sub-bass to shimmering upper harmonics
  const bars: {
    label: string;
    pcs: number[];
    bass: number;
    shimmer: number[];
  }[] = [
    { label: 'Cmaj9#11', pcs: [0, 4, 7, 11, 2, 6], bass: 36, shimmer: [60, 67, 71, 74, 78, 83] },
    { label: 'Am9', pcs: [9, 0, 4, 7, 11], bass: 45, shimmer: [57, 64, 67, 71, 76, 84] },
    { label: 'Fmaj7#11', pcs: [5, 9, 0, 4, 11], bass: 41, shimmer: [53, 60, 64, 69, 71, 76] },
    { label: 'G6/9', pcs: [7, 11, 2, 4, 9], bass: 43, shimmer: [55, 62, 64, 69, 74, 79] },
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
      preferredCellType: 'octahedron',
    });

    notes.push({
      beat: baseBeat,
      durationBeats: 3.85,
      midi: bar.bass,
      velocity: 0.72,
      role: 'bass',
      timbre: 'sub-808',
    });

    bar.shimmer.forEach((midi, idx) => {
      notes.push({
        beat: baseBeat + idx * 0.5,
        durationBeats: 2.2,
        midi,
        velocity: idx >= 4 ? 0.68 : 0.54,
        role: idx >= 4 ? 'melody' : 'chord',
        timbre: 'trap-bell',
      });
    });
  });

  return { chords, notes, drums: [] };
}

function buildNeoSoulVelvetPocket(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
  drums: SongDrumEvent[];
} {
  // Lush gospel/neo-soul extended chords with laid-back Rhodes pocket groove
  const bars: {
    label: string;
    pcs: number[];
    bass: number;
    voicing: number[];
    melody: { beat: number; midi: number; dur: number }[];
  }[] = [
    {
      label: 'Dm9',
      pcs: [2, 5, 9, 0, 4],
      bass: 38,
      voicing: [57, 60, 64, 69],
      melody: [
        { beat: 0.75, midi: 76, dur: 0.75 },
        { beat: 2.5, midi: 74, dur: 1.0 },
      ],
    },
    {
      label: 'G13sus4',
      pcs: [7, 0, 2, 4, 5],
      bass: 43,
      voicing: [59, 60, 64, 69],
      melody: [
        { beat: 0.5, midi: 72, dur: 0.75 },
        { beat: 2.25, midi: 74, dur: 1.25 },
      ],
    },
    {
      label: 'Cmaj9',
      pcs: [0, 4, 7, 11, 2],
      bass: 36,
      voicing: [55, 59, 62, 64],
      melody: [
        { beat: 0.0, midi: 76, dur: 1.25 },
        { beat: 2.75, midi: 79, dur: 0.75 },
      ],
    },
    {
      label: 'A7alt',
      pcs: [9, 1, 7, 0, 5],
      bass: 45,
      voicing: [55, 60, 61, 65],
      melody: [
        { beat: 1.0, midi: 77, dur: 0.85 },
        { beat: 2.5, midi: 76, dur: 1.15 },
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
      preferredCellType: 'octahedron',
    });

    notes.push({
      beat: baseBeat,
      durationBeats: 2.2,
      midi: bar.bass,
      velocity: 0.86,
      role: 'bass',
      timbre: 'sub-808',
    });
    notes.push({
      beat: baseBeat + 2.5,
      durationBeats: 1.25,
      midi: bar.bass + 7,
      velocity: 0.72,
      role: 'bass',
      timbre: 'sub-808',
    });

    bar.voicing.forEach((midi) => {
      notes.push({
        beat: baseBeat,
        durationBeats: 1.8,
        midi,
        velocity: 0.58,
        role: 'chord',
        timbre: 'rap-rhodes',
      });
      notes.push({
        beat: baseBeat + 2.25,
        durationBeats: 1.5,
        midi,
        velocity: 0.52,
        role: 'chord',
        timbre: 'rap-rhodes',
      });
    });

    bar.melody.forEach((m) => {
      notes.push({
        beat: baseBeat + m.beat,
        durationBeats: m.dur,
        midi: m.midi,
        velocity: 0.76,
        role: 'melody',
        timbre: 'jazz-keys',
      });
    });

    drums.push({ beat: baseBeat + 0.0, drum: 'kick', velocity: 0.9 });
    drums.push({ beat: baseBeat + 1.0, drum: 'snare', velocity: 0.78 });
    drums.push({ beat: baseBeat + 1.82, drum: 'kick', velocity: 0.65 });
    drums.push({ beat: baseBeat + 2.5, drum: 'kick', velocity: 0.85 });
    drums.push({ beat: baseBeat + 3.0, drum: 'clap', velocity: 0.76 });
    for (let h = 0; h < 8; h++) {
      drums.push({
        beat: baseBeat + h * 0.5 + (h % 2 === 1 ? 0.06 : 0),
        drum: 'hihat',
        velocity: h % 2 === 0 ? 0.52 : 0.34,
      });
    }
  });

  return { chords, notes, drums };
}

function buildWorldKyotoByzantine(): {
  chords: SongChordStep[];
  notes: SongNoteEvent[];
  drums: SongDrumEvent[];
} {
  // Double-harmonic & Japanese pentatonic modal dialogue
  const bars: {
    label: string;
    pcs: number[];
    bass: number;
    arp: number[];
  }[] = [
    { label: 'Caddb9', pcs: [0, 1, 4, 7], bass: 48, arp: [60, 61, 64, 67, 72, 67] },
    { label: 'Dbmaj7', pcs: [1, 5, 8, 0], bass: 49, arp: [61, 65, 68, 72, 73, 68] },
    { label: 'G7b9', pcs: [7, 11, 2, 5, 8], bass: 43, arp: [59, 62, 65, 68, 74, 68] },
    { label: 'Cm(add9)', pcs: [0, 2, 3, 7], bass: 48, arp: [60, 62, 63, 67, 74, 67] },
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
      preferredCellType: barIdx === 2 ? 'octahedron' : 'tetrahedron',
    });

    notes.push({
      beat: baseBeat,
      durationBeats: 3.7,
      midi: bar.bass,
      velocity: 0.78,
      role: 'bass',
      timbre: 'classical-piano',
    });

    bar.arp.forEach((midi, idx) => {
      notes.push({
        beat: baseBeat + idx * (4 / 6),
        durationBeats: 0.75,
        midi,
        velocity: idx === 4 ? 0.8 : 0.64,
        role: idx >= 3 ? 'melody' : 'chord',
        timbre: 'classical-harp',
      });
    });

    drums.push({ beat: baseBeat + 0.0, drum: 'kick', velocity: 0.7 });
    drums.push({ beat: baseBeat + 1.5, drum: 'ride', velocity: 0.55 });
    drums.push({ beat: baseBeat + 2.5, drum: 'kick', velocity: 0.6 });
    drums.push({ beat: baseBeat + 3.0, drum: 'ride', velocity: 0.6 });
  });

  return { chords, notes, drums };
}

// ============================================================================
// Exported Multi-Genre Song Catalog (Classical → Rap → Jazz → Electronic → Ambient → Neo-Soul → World)
// ============================================================================

const bachPrelude = buildBaroquePreludeNotes();
const moonlight = buildMoonlightAdagio();
const canonD = buildCanonClassical();
const boomBap = buildBoomBapRap();
const trap808 = buildTrap808Rap();
const midnightJazz = buildMidnightJazz();
const neonSynth = buildNeonSynthwave();
const ambientOrbital = buildAmbientOrbitalGlass();
const neoSoulPocket = buildNeoSoulVelvetPocket();
const worldKyoto = buildWorldKyotoByzantine();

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
  {
    id: 'ambient-orbital-glass',
    title: 'Orbital Glass Cathedral',
    genre: 'Ambient',
    subtitle: 'Slow Lydian #11 resonance across deep sub to upper octaves',
    bpm: 56,
    mode: 'maj7',
    totalBeats: 16,
    chords: ambientOrbital.chords,
    notes: ambientOrbital.notes,
    drums: ambientOrbital.drums,
  },
  {
    id: 'neosoul-velvet-pocket',
    title: 'Velvet 11th Pocket',
    genre: 'Neo-Soul',
    subtitle: 'Swung m9/13sus4 Rhodes voicings & gospel turnarounds',
    bpm: 84,
    mode: 'diatonic',
    totalBeats: 16,
    chords: neoSoulPocket.chords,
    notes: neoSoulPocket.notes,
    drums: neoSoulPocket.drums,
  },
  {
    id: 'world-kyoto-byzantine',
    title: 'Kyoto–Byzantine Symmetry',
    genre: 'World',
    subtitle: 'Double-harmonic Phrygian & Japanese pentatonic modal flow',
    bpm: 88,
    mode: 'jazz',
    totalBeats: 16,
    chords: worldKyoto.chords,
    notes: worldKyoto.notes,
    drums: worldKyoto.drums,
  },
];

export function getSongById(id: string): SongDefinition {
  return SONG_LIBRARY.find((s) => s.id === id) ?? SONG_LIBRARY[0];
}
