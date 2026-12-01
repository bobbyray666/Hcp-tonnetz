// Acoustic Tuning Systems, Microtonal Intonation & Pitch-Class Interval Vector Analysis

export type TuningSystemId =
  | '12-tet'
  | 'just-5-limit'
  | 'just-7-limit'
  | 'pythagorean'
  | 'meantone'
  | 'edo-19'
  | 'edo-31'
  | 'maqam-rast';

export type ConcertReferenceHz = 440 | 432 | 415 | 442;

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
  'just-7-limit': {
    id: 'just-7-limit',
    label: '7-Limit Septimal',
    shortLabel: 'Just 7-Lim',
    description: 'Includes pure 7:4 harmonic sevenths & 7:6 septimal minor thirds',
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
  'edo-19': {
    id: 'edo-19',
    label: '19-EDO',
    shortLabel: '19-EDO',
    description: '19-tone equal temperament with rich minor thirds & near-meantone fifths',
  },
  'edo-31': {
    id: 'edo-31',
    label: '31-EDO (Huygens)',
    shortLabel: '31-EDO',
    description: 'Huygens 31-tone division closely matching 5-limit & 7-limit harmony',
  },
  'maqam-rast': {
    id: 'maqam-rast',
    label: 'Maqam Rast (1/4-Tone)',
    shortLabel: 'Maqam Rast',
    description: 'Middle-Eastern microtonal scale featuring ~350c & ~1050c neutral intervals',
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

// 7-Limit Septimal Just Intonation ratios (adds 7:6 m3, 7:5 tritone, 7:4 harmonic 7th)
const JUST_7_LIMIT_RATIOS: readonly number[] = [
  1 / 1,
  16 / 15,
  9 / 8,
  7 / 6,
  5 / 4,
  4 / 3,
  7 / 5,
  3 / 2,
  8 / 5,
  5 / 3,
  7 / 4,
  15 / 8,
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

// 19-EDO chromatic degree mapping (steps out of 19 per octave)
const EDO_19_STEPS: readonly number[] = [0, 1, 3, 5, 6, 8, 9, 11, 12, 14, 16, 17];

// 31-EDO (Huygens) chromatic degree mapping (steps out of 31 per octave)
const EDO_31_STEPS: readonly number[] = [0, 2, 5, 8, 10, 13, 15, 18, 20, 23, 26, 28];

// Arabic Maqam Rast quarter-tone cents (neutral 3rd ~350c on degree 4, neutral 7th ~1050c on degree 11)
const MAQAM_RAST_CENTS: readonly number[] = [
  0,
  100,
  204,
  300,
  350,
  498,
  600,
  702,
  800,
  900,
  1000,
  1050,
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
  } else if (system === 'just-7-limit') {
    freq = tonicRefHz * JUST_7_LIMIT_RATIOS[degree] * Math.pow(2, octaveShift);
  } else if (system === 'pythagorean') {
    freq = tonicRefHz * PYTHAGOREAN_RATIOS[degree] * Math.pow(2, octaveShift);
  } else if (system === 'edo-19') {
    const step = EDO_19_STEPS[degree];
    freq = tonicRefHz * Math.pow(2, step / 19 + octaveShift);
  } else if (system === 'edo-31') {
    const step = EDO_31_STEPS[degree];
    freq = tonicRefHz * Math.pow(2, step / 31 + octaveShift);
  } else if (system === 'maqam-rast') {
    const cents = MAQAM_RAST_CENTS[degree] + octaveShift * 1200;
    freq = tonicRefHz * Math.pow(2, cents / 1200);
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
