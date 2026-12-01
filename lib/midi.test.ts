import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BOUNDS,
  createInitialCell,
  getAdjacentCells,
  getCellNotes,
} from './hcp';
import {
  HAPTIC_PATTERNS,
  getCellJumpVibrationPattern,
  triggerCellJumpHaptic,
} from './haptics';
import {
  MidiAccessLike,
  MidiInputLike,
  MidiSynthTarget,
  WebMidiHarmonicService,
  mapMidiToCellFrequency,
  parseRawMidiMessage,
} from './midiService';

test('mapMidiToCellFrequency voicing mode cycles exact vertex frequencies and octaves', () => {
  const startTet = createInitialCell();
  const tetNotes = getCellNotes(startTet, 'diatonic');
  assert.equal(tetNotes.length, 4);

  // Consecutive MIDI notes 60..63 map 1-to-1 onto the 4 exact Tetrahedron vertex frequencies
  for (let i = 0; i < 4; i++) {
    const mapped = mapMidiToCellFrequency(60 + i, startTet, 'diatonic', 'voicing');
    assert.ok(Math.abs(mapped.frequencyHz - tetNotes[i].frequency) < 1e-6);
    assert.equal(mapped.matchedVertexKey, tetNotes[i].key);
    assert.equal(mapped.voiceIndex, i);
  }

  // Note 64 wraps to vertex 0 one octave higher (exact 2x frequency)
  const octaveUp = mapMidiToCellFrequency(64, startTet, 'diatonic', 'voicing');
  assert.ok(Math.abs(octaveUp.frequencyHz - tetNotes[0].frequency * 2) < 1e-6);

  // Note 59 wraps to vertex 3 one octave lower (exact 0.5x frequency)
  const octaveDown = mapMidiToCellFrequency(59, startTet, 'diatonic', 'voicing');
  assert.ok(Math.abs(octaveDown.frequencyHz - tetNotes[3].frequency / 2) < 1e-6);

  // Adjacent Octahedron maps 6 consecutive keys across all 6 vertices
  const adjOct = getAdjacentCells(startTet, DEFAULT_BOUNDS).find(
    (c) => c.type === 'octahedron'
  )!;
  const octNotes = getCellNotes(adjOct, 'jazz');
  assert.equal(octNotes.length, 6);
  for (let i = 0; i < 6; i++) {
    const mapped = mapMidiToCellFrequency(60 + i, adjOct, 'jazz', 'voicing');
    assert.ok(Math.abs(mapped.frequencyHz - octNotes[i].frequency) < 1e-6);
  }
});

test('parseRawMidiMessage decodes Note On, Note Off, Sustain CC64, All Notes Off, and Pitch Bend', () => {
  assert.deepEqual(parseRawMidiMessage(new Uint8Array([0x90, 60, 110])), {
    kind: 'noteon',
    channel: 1,
    note: 60,
    velocity: 110,
  });

  // Note On with velocity 0 is Note Off
  assert.deepEqual(parseRawMidiMessage(new Uint8Array([0x92, 64, 0])), {
    kind: 'noteoff',
    channel: 3,
    note: 64,
    velocity: 0,
  });

  // Sustain pedal down / up
  assert.deepEqual(parseRawMidiMessage(new Uint8Array([0xb0, 64, 127])), {
    kind: 'sustain',
    channel: 1,
    sustainDown: true,
  });
  assert.deepEqual(parseRawMidiMessage(new Uint8Array([0xb0, 64, 0])), {
    kind: 'sustain',
    channel: 1,
    sustainDown: false,
  });

  // All Notes Off
  assert.deepEqual(parseRawMidiMessage(new Uint8Array([0xb0, 123, 0])), {
    kind: 'allnotesoff',
    channel: 1,
  });

  // Center pitch bend (0x2000 = lsb 0, msb 64)
  const bendCenter = parseRawMidiMessage(new Uint8Array([0xe0, 0, 64]));
  assert.equal(bendCenter?.kind, 'pitchbend');
  assert.equal(bendCenter?.pitchBendNormalized, 0);
});

test('WebMidiHarmonicService routes live MIDI messages, respects sustain pedal, and follows cell changes', async () => {
  const startTet = createInitialCell();
  const adjOct = getAdjacentCells(startTet, DEFAULT_BOUNDS).find(
    (c) => c.type === 'octahedron'
  )!;

  const listeners = new Set<(event: { data: Uint8Array | null }) => void>();
  const fakeInput: MidiInputLike = {
    id: 'controller-1',
    name: 'Studio KeyLab 49',
    manufacturer: 'Arturia',
    state: 'connected',
    addEventListener: (_type, fn) => listeners.add(fn),
    removeEventListener: (_type, fn) => listeners.delete(fn),
  };

  const fakeAccess: MidiAccessLike = {
    inputs: {
      forEach: (cb) => cb(fakeInput),
    },
    onstatechange: null,
  };

  const triggeredOn: Array<{ voiceKey: number; freq: number; cellId: string }> = [];
  const triggeredOff: number[] = [];
  let lastBend = 0;

  const synthStub: MidiSynthTarget = {
    unlock: () => {},
    triggerFrequencyNoteOn: (voiceKey, freq, _vel, cell) => {
      triggeredOn.push({ voiceKey, freq, cellId: cell.id });
    },
    triggerMidiNoteOff: (voiceKey) => triggeredOff.push(voiceKey),
    setMidiPitchBendSemitones: (s) => {
      lastBend = s;
    },
    stopAllMidiVoices: () => {},
  };

  const service = new WebMidiHarmonicService({
    initialCell: startTet,
    initialMode: 'diatonic',
    synth: synthStub,
    requestAccess: async () => fakeAccess,
  });

  const status = await service.connect();
  assert.equal(status, 'connected');
  assert.equal(service.getSnapshot().devices.length, 1);
  assert.equal(service.getSnapshot().devices[0].name, 'Studio KeyLab 49');

  const send = (bytes: number[]) => {
    for (const fn of listeners) {
      fn({ data: new Uint8Array(bytes) });
    }
  };

  // Press sustain pedal, play MIDI 60, release MIDI 60 -> voice stays sustained
  send([0xb0, 64, 127]);
  send([0x90, 60, 100]);
  assert.equal(triggeredOn.length, 1);
  assert.equal(triggeredOn[0].cellId, startTet.id);
  assert.equal(service.getSnapshot().activeNotes.length, 1);

  send([0x80, 60, 0]);
  assert.equal(triggeredOff.length, 0, 'Sustain pedal must hold released note');
  assert.equal(service.getSnapshot().activeNotes[0].sustained, true);

  // Release sustain pedal -> sustained voice releases cleanly
  send([0xb0, 64, 0]);
  assert.deepEqual(triggeredOff, [60]);
  assert.equal(service.getSnapshot().activeNotes.length, 0);

  // Switch active cell to Octahedron -> new MIDI note maps to Octahedron frequencies
  service.setActiveHarmonicContext(adjOct, 'maj7');
  send([0x90, 61, 95]);
  const octNotes = getCellNotes(adjOct, 'maj7');
  assert.equal(triggeredOn.length, 2);
  assert.equal(triggeredOn[1].cellId, adjOct.id);
  assert.ok(Math.abs(triggeredOn[1].freq - octNotes[1].frequency) < 1e-6);

  // Pitch bend up full (+2 semitones)
  send([0xe0, 127, 127]);
  assert.ok(lastBend > 1.9);

  service.dispose();
});

test('Vibration API haptics module provides distinct patterns for Tetrahedron vs Octahedron jumps', () => {
  const tetPattern = getCellJumpVibrationPattern('tetrahedron');
  const octPattern = getCellJumpVibrationPattern('octahedron');
  assert.notDeepEqual(tetPattern, octPattern);
  assert.deepEqual(tetPattern, HAPTIC_PATTERNS.tetrahedronJump);
  assert.deepEqual(octPattern, HAPTIC_PATTERNS.octahedronJump);

  const calls: Array<number | number[]> = [];
  const fakeVibrate = (p: number | number[]) => {
    calls.push(p);
    return true;
  };

  assert.equal(triggerCellJumpHaptic('tetrahedron', true, fakeVibrate), true);
  assert.equal(triggerCellJumpHaptic('octahedron', true, fakeVibrate), true);
  assert.equal(triggerCellJumpHaptic('octahedron', false, fakeVibrate), false);

  assert.deepEqual(calls, [
    [...HAPTIC_PATTERNS.tetrahedronJump],
    [...HAPTIC_PATTERNS.octahedronJump],
  ]);
});
