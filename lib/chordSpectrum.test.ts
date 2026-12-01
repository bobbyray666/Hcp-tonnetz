import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LATTICE_SPANS,
  createInitialCell,
} from './hcp';
import {
  FULL_CHORD_SPECTRUM,
  SPECTRUM_CATEGORIES,
  buildSpectrumChordVoicing,
  findBestHcpCellForSpectrumChord,
  getSpectrumChordById,
  getSpectrumChordByIndex,
} from './chordSpectrum';
import { findShortestVoiceLeadingBridge } from './algorithms';
import { enumerateBoundedHcpCells } from './songs';

test('FULL_CHORD_SPECTRUM spans cleanly from open fifth consonance to chromatic cluster across all categories', () => {
  assert.ok(FULL_CHORD_SPECTRUM.length >= 36);
  assert.equal(FULL_CHORD_SPECTRUM[0].id, '5');
  assert.equal(FULL_CHORD_SPECTRUM[0].spectrumPercent, 0);
  const last = FULL_CHORD_SPECTRUM[FULL_CHORD_SPECTRUM.length - 1];
  assert.equal(last.id, 'cluster6');
  assert.equal(last.spectrumPercent, 100);
  assert.ok(last.roughness > FULL_CHORD_SPECTRUM[0].roughness);

  // Strictly non-decreasing spectrum percentage from beginning to end
  for (let i = 1; i < FULL_CHORD_SPECTRUM.length; i++) {
    assert.ok(
      FULL_CHORD_SPECTRUM[i].spectrumPercent >=
        FULL_CHORD_SPECTRUM[i - 1].spectrumPercent
    );
  }

  // Every category is represented
  const presentCategories = new Set(FULL_CHORD_SPECTRUM.map((c) => c.category));
  for (const cat of SPECTRUM_CATEGORIES) {
    assert.ok(presentCategories.has(cat), `Missing category ${cat}`);
  }
});

test('buildSpectrumChordVoicing generates ascending MIDI pitches and frequencies for any root', () => {
  const maj9 = getSpectrumChordById('maj9');
  const voicing = buildSpectrumChordVoicing(maj9, 2, 60); // Dmaj9
  assert.equal(voicing.chordName, 'Dmaj9');
  assert.equal(voicing.rootName, 'D');
  assert.equal(voicing.midis.length, maj9.voicingSemitones.length);
  for (let i = 1; i < voicing.midis.length; i++) {
    assert.ok(voicing.midis[i] > voicing.midis[i - 1]);
    assert.ok(voicing.frequencies[i] > voicing.frequencies[i - 1]);
  }
});

test('findBestHcpCellForSpectrumChord locks onto valid HCP cells across beginning, middle, and end of spectrum', () => {
  const cells = enumerateBoundedHcpCells(LATTICE_SPANS.extended.bounds);
  const samples = [
    getSpectrumChordByIndex(0), // Beginning: Power 5th
    getSpectrumChordById('maj7'), // Middle: Maj7
    getSpectrumChordById('13'), // Upper extension: Dom 13th
    getSpectrumChordById('7alt'), // Altered
    getSpectrumChordByIndex(FULL_CHORD_SPECTRUM.length - 1), // End: Chromatic Cluster
  ];

  for (const spec of samples) {
    const match = findBestHcpCellForSpectrumChord(spec, 0, 'diatonic', cells, 0);
    assert.ok(match !== null);
    assert.ok(match.cell.vertices.length === 4 || match.cell.vertices.length === 6);
    assert.ok(match.matchPercent >= 10 && match.matchPercent <= 100);
  }
});

test('A* Voice-Leading Bridge supports expanded full-spectrum target chord qualities', () => {
  const start = createInitialCell();
  const bridge = findShortestVoiceLeadingBridge({
    startCell: start,
    targetRootPc: 7, // G
    targetQuality: 'maj7#11',
    mode: 'maj7',
    bounds: LATTICE_SPANS.extended.bounds,
    transposeSemitones: 0,
  });

  assert.equal(bridge.found, true);
  assert.ok(bridge.steps.length >= 2);
});
