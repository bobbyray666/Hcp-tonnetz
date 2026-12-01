import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TUNING_CONFIG,
  TUNING_SYSTEMS,
  computeCentsVs12Tet440,
  formatIntervalVector,
  midiToTunedFrequency,
} from './tuning';
import {
  SCALE_DEFINITIONS,
  computeCellScaleFit,
  getScalePitchClassSet,
} from './scales';
import { MIDI_COPYRIGHT_NOTICE, buildStandardMidiFile } from './midiExport';
import { buildLatticeRecordingExportPayload } from './recorder';
import { generateEarQuizQuestion } from './earTrainer';
import { createInitialCell } from './hcp';
import { SONG_LIBRARY } from './songs';

test('tuning module computes pure 3:2 fifths, 7-limit 7:4 septimal ratios, microtonal EDOs, and 432/442Hz shifts', () => {
  const fC4_12tet = midiToTunedFrequency(60, DEFAULT_TUNING_CONFIG);
  const fG4_just = midiToTunedFrequency(67, {
    system: 'just-5-limit',
    refHz: 440,
    tonicPc: 0,
  });
  const fC4_just = midiToTunedFrequency(60, {
    system: 'just-5-limit',
    refHz: 440,
    tonicPc: 0,
  });

  // Exact 3:2 ratio in Just Intonation
  assert.ok(Math.abs(fG4_just / fC4_just - 1.5) < 1e-9);

  // Exact 7:4 septimal minor seventh in 7-Limit Just Intonation
  const fBb4_7limit = midiToTunedFrequency(70, {
    system: 'just-7-limit',
    refHz: 440,
    tonicPc: 0,
  });
  assert.ok(Math.abs(fBb4_7limit / fC4_just - 1.75) < 1e-9);

  // Microtonal & extended tuning catalog check (8 systems)
  assert.equal(Object.keys(TUNING_SYSTEMS).length, 8);
  const fE4_rast = midiToTunedFrequency(64, {
    system: 'maqam-rast',
    refHz: 440,
    tonicPc: 0,
  });
  const fE4_12tet = midiToTunedFrequency(64, DEFAULT_TUNING_CONFIG);
  assert.ok(fE4_rast < fE4_12tet); // Rast half-flat third sits ~350 cents above tonic

  // 432 Hz & 442 Hz concert references shift A4 (MIDI 69) cleanly
  const fA4_432 = midiToTunedFrequency(69, {
    system: '12-tet',
    refHz: 432,
    tonicPc: 0,
  });
  const fA4_442 = midiToTunedFrequency(69, {
    system: '12-tet',
    refHz: 442,
    tonicPc: 0,
  });
  assert.ok(Math.abs(fA4_432 - 432) < 1e-6);
  assert.ok(Math.abs(fA4_442 - 442) < 1e-6);

  // 5-limit Just major third (MIDI 64 over C) is ~14 cents flatter than 12-TET
  const eCents = computeCentsVs12Tet440(64, {
    system: 'just-5-limit',
    refHz: 440,
    tonicPc: 0,
  });
  assert.equal(eCents, -14);
  assert.ok(fC4_12tet > 261 && fC4_12tet < 262);
});

test('formatIntervalVector computes exact Forte interval-class vector for major triad and m7', () => {
  assert.equal(formatIntervalVector([0, 4, 7]), '<001110>');
  assert.equal(formatIntervalVector([9, 0, 4, 7]), '<012120>');
});

test('scales module provides 20 scales and scores initial Am7 tetrahedron as 100% compatible with C Major', () => {
  assert.equal(SCALE_DEFINITIONS.length, 20);
  const start = createInitialCell();
  const cMajorPcs = getScalePitchClassSet('major', 0);
  assert.equal(cMajorPcs.size, 7);

  const fit = computeCellScaleFit(start, 'diatonic', 'major', 0, 0);
  assert.equal(fit.active, true);
  assert.equal(fit.fitPercent, 100);
});

test('SONG_LIBRARY includes 10 tracks spanning 7 genres', () => {
  assert.equal(SONG_LIBRARY.length, 10);
  const genres = new Set(SONG_LIBRARY.map((s) => s.genre));
  assert.equal(genres.size, 7);
});

test('buildStandardMidiFile outputs valid SMF Format 0 MThd + MTrk header bytes and Track 0 0xFF 0x02 copyright notice', () => {
  const start = createInitialCell();
  const bytes = buildStandardMidiFile(
    [{ cell: start, mode: 'diatonic', offsetMs: 0, durationMs: 800 }],
    90,
    0
  );
  // Check "MThd" and "MTrk" ASCII signatures
  assert.equal(String.fromCharCode(...bytes.slice(0, 4)), 'MThd');
  assert.equal(String.fromCharCode(...bytes.slice(14, 18)), 'MTrk');
  // Track 0 starts with delta 0x00, Meta Copyright 0xFF 0x02, VLQ length, and UTF-8 notice text
  const expectedCopyrightBytes = Array.from(
    new TextEncoder().encode(MIDI_COPYRIGHT_NOTICE)
  );
  assert.equal(bytes[22], 0x00);
  assert.equal(bytes[23], 0xff);
  assert.equal(bytes[24], 0x02);
  assert.equal(bytes[25], expectedCopyrightBytes.length);
  assert.deepEqual(
    Array.from(bytes.slice(26, 26 + expectedCopyrightBytes.length)),
    expectedCopyrightBytes
  );
  // Must end with End-of-Track Meta Event FF 2F 00
  assert.deepEqual(Array.from(bytes.slice(-3)), [0xff, 0x2f, 0x00]);
});

test('buildLatticeRecordingExportPayload embeds formal discovererAndAuthor and copyright metadata', () => {
  const payload = buildLatticeRecordingExportPayload({
    exportedAt: '2026-11-30T17:00:00.000Z',
    latticeSpan: 'compact',
    mode: 'diatonic',
    tuningSystem: '12-tet',
    concertRefHz: 440,
    transposeSemitones: 0,
    bpm: 84,
    steps: [],
  });
  assert.equal(payload.discovererAndAuthor, 'Bobby Ray Crisler');
  assert.equal(payload.copyright, 'Copyright (c) 2026 Bobby Ray Crisler');
});

test('generateEarQuizQuestion produces 4 unique options containing the target chord', () => {
  const q = generateEarQuizQuestion('full-spectrum');
  assert.equal(q.options.length, 4);
  const ids = new Set(q.options.map((o) => o.id));
  assert.equal(ids.size, 4);
  assert.ok(ids.has(q.targetChord.id));
});
