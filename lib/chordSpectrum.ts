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
