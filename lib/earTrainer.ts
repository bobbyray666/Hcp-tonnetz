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
