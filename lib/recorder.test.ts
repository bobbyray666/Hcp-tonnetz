import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialCell, getAdjacentCells, DEFAULT_BOUNDS } from './hcp';
import {
  createRecordingSession,
  appendRecordedStep,
  finalizeRecordingSession,
  getTotalRecordingDurationMs,
  formatTimelineTime,
} from './recorder';
import { mapMidiNoteToCellHarmony } from './synth';

test('recording session captures sequence, updates step durations, and computes total time', () => {
  const startCell = createInitialCell();
  const adj1 = getAdjacentCells(startCell, DEFAULT_BOUNDS)[0];
  const adj2 = getAdjacentCells(adj1, DEFAULT_BOUNDS).find(
    (c) => c.id !== startCell.id
  )!;

  let session = createRecordingSession(startCell, 'diatonic', 1000, 750);
  assert.equal(session.steps.length, 1);
  assert.equal(session.steps[0].offsetMs, 0);

  session = appendRecordedStep(session, adj1, 'diatonic', 1800, 750);
  assert.equal(session.steps.length, 2);
  assert.equal(session.steps[0].durationMs, 800);
  assert.equal(session.steps[1].offsetMs, 800);
  assert.ok(session.steps[1].sharedTones >= 3);

  session = appendRecordedStep(session, adj2, 'jazz', 2500, 750);
  assert.equal(session.steps.length, 3);
  assert.equal(session.steps[1].durationMs, 700);
  assert.equal(session.steps[2].offsetMs, 1500);
  assert.equal(session.steps[2].mode, 'jazz');

  const finalized = finalizeRecordingSession(session, 3100, 750);
  assert.equal(finalized[2].durationMs, 600);
  assert.equal(getTotalRecordingDurationMs(finalized), 2100);
  assert.equal(formatTimelineTime(2100), '0:02.1');
  assert.equal(formatTimelineTime(65400), '1:05.4');
});

test('mapMidiNoteToCellHarmony quantizes incoming MIDI note to nearest pitch in active cell', () => {
  const startCell = createInitialCell();
  // Diatonic initial cell pitch classes: C(0), E(4), G(7), A(9)

  // Playing C4 (60) maps exactly to C4 (60)
  const exact = mapMidiNoteToCellHarmony(60, startCell, 'diatonic');
  assert.equal(exact.mappedMidi, 60);
  assert.equal(exact.pitchClass, 0);

  // Playing F4 (65) is 1 semitone from E4 (64) and 2 from G4 (67) -> snaps to E4 (64)
  const snapped = mapMidiNoteToCellHarmony(65, startCell, 'diatonic');
  assert.equal(snapped.mappedMidi, 64);
  assert.equal(snapped.pitchClass, 4);

  // Playing B4 (71) in maj7 mode (C, E, G, B) maps directly to B4 (71)
  const maj7Mapped = mapMidiNoteToCellHarmony(71, startCell, 'maj7');
  assert.equal(maj7Mapped.mappedMidi, 71);
  assert.equal(maj7Mapped.pitchClass, 11);

  // Playing C5 (72) preserves upper octave -> C5 (72)
  const upperOctave = mapMidiNoteToCellHarmony(72, startCell, 'diatonic');
  assert.equal(upperOctave.mappedMidi, 72);
  assert.equal(upperOctave.pitchClass, 0);
});
