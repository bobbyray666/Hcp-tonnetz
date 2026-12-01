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
  | 'lydian-dominant'
  | 'altered'
  | 'pentatonic-major'
  | 'blues'
  | 'hirajoshi'
  | 'insen'
  | 'double-harmonic'
  | 'hungarian-minor'
  | 'whole-tone'
  | 'prometheus'
  | 'octatonic'
  | 'chromatic';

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
    id: 'lydian-dominant',
    label: 'Lydian Dominant',
    intervals: [0, 2, 4, 6, 7, 9, 10],
    mood: 'Bartók & jazz #11 overtone mode',
  },
  {
    id: 'altered',
    label: 'Altered (Super Locrian)',
    intervals: [0, 1, 3, 4, 6, 8, 10],
    mood: 'Peak altered dominant resolution',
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
    id: 'hirajoshi',
    label: 'Japanese Hirajoshi',
    intervals: [0, 2, 3, 7, 8],
    mood: 'Koto pentatonic stillness',
  },
  {
    id: 'insen',
    label: 'Japanese In-Sen',
    intervals: [0, 1, 5, 7, 10],
    mood: 'Contemplative shakuhachi pentatonic',
  },
  {
    id: 'double-harmonic',
    label: 'Double Harmonic (Byzantine)',
    intervals: [0, 1, 4, 5, 7, 8, 11],
    mood: 'Middle-Eastern & cinematic symmetry',
  },
  {
    id: 'hungarian-minor',
    label: 'Hungarian Minor',
    intervals: [0, 2, 3, 6, 7, 8, 11],
    mood: 'Dual augmented-second tension',
  },
  {
    id: 'whole-tone',
    label: 'Whole-Tone',
    intervals: [0, 2, 4, 6, 8, 10],
    mood: 'Debussy weightless symmetry',
  },
  {
    id: 'prometheus',
    label: 'Scriabin Prometheus',
    intervals: [0, 2, 4, 6, 9, 10],
    mood: 'Mystic hexachord illumination',
  },
  {
    id: 'octatonic',
    label: 'Octatonic (Dim H-W)',
    intervals: [0, 1, 3, 4, 6, 7, 9, 10],
    mood: 'Messiaen / Bartók 8-note symmetry',
  },
  {
    id: 'chromatic',
    label: '12-Tone Chromatic',
    intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    mood: 'Full dodecaphonic & cluster freedom',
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
