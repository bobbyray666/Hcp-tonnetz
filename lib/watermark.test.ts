import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WATERMARK_COPYRIGHT,
  WATERMARK_OWNER,
  buildSnapshotWatermarkFilename,
  buildWatermarkRecord,
  computeSha256WatermarkHex,
  computeWatermarkSignature,
  verifyWatermarkRecord,
} from './watermark';
import { buildLatticeRecordingExportPayload } from './recorder';
import { buildStandardMidiFile } from './midiExport';
import { createInitialCell } from './hcp';
import { parseRawMidiMessage } from './midiService';

test('watermark signatures are deterministic, tamper-evident, and verifiable', async () => {
  const sigA = computeWatermarkSignature('compact|diatonic|84|0');
  const sigB = computeWatermarkSignature('compact|diatonic|84|0');
  const sigModified = computeWatermarkSignature('compact|jazz|84|0');

  assert.equal(sigA, sigB);
  assert.ok(sigA.startsWith('hcp-wm1-'));
  assert.notEqual(sigA, sigModified);

  const record = buildWatermarkRecord({
    scope: 'json-export',
    canonicalSummary: 'compact|diatonic|84|0',
    issuedAt: '2026-11-30T17:30:00.000Z',
  });

  assert.equal(record.owner, WATERMARK_OWNER);
  assert.equal(record.copyright, WATERMARK_COPYRIGHT);
  assert.equal(verifyWatermarkRecord(record, 'compact|diatonic|84|0'), true);
  assert.equal(verifyWatermarkRecord(record, 'compact|diatonic|120|0'), false);

  const sha = await computeSha256WatermarkHex('compact|diatonic|84|0');
  if (sha !== null) {
    assert.equal(sha.length, 64);
  }
});

test('JSON recording export embeds verified watermark record and sanitizes numeric inputs', () => {
  const payload = buildLatticeRecordingExportPayload({
    exportedAt: '2026-11-30T17:45:00.000Z',
    latticeSpan: 'compact',
    mode: 'diatonic',
    tuningSystem: '12-tet',
    concertRefHz: Number.NaN,
    transposeSemitones: 999,
    bpm: 9999,
    steps: [],
  });

  assert.equal(payload.concertRefHz, 440);
  assert.equal(payload.transposeSemitones, 36);
  assert.equal(payload.bpm, 240);
  assert.equal(payload.watermark.owner, WATERMARK_OWNER);
  assert.equal(payload.watermark.scope, 'json-export');
  assert.ok(payload.watermark.signature.startsWith('hcp-wm1-'));
});

test('Standard MIDI export includes Track 0 provenance watermark text event after copyright notice', () => {
  const bytes = buildStandardMidiFile(
    [{ cell: createInitialCell(), mode: 'diatonic', offsetMs: 0, durationMs: 600 }],
    84,
    0
  );
  const decoded = new TextDecoder().decode(bytes);
  assert.ok(decoded.includes('Copyright (c) 2026 Bobby Ray Crisler'));
  assert.ok(decoded.includes('HCP-Tonnetz Watermark | Author: Bobby Ray Crisler | Sig: hcp-wm1-'));
});

test('buildSnapshotWatermarkFilename strips unsafe filename characters cleanly', () => {
  assert.equal(
    buildSnapshotWatermarkFilename('../../C#m7#11/../../evil'),
    'hcp-tonnetz-csharpm7sharp11-evil-watermarked.png'
  );
});

test('parseRawMidiMessage rejects out-of-range malformed hardware MIDI packets safely', () => {
  assert.equal(parseRawMidiMessage([0x90, 200, 100]), null);
  assert.equal(parseRawMidiMessage([0x90, 60, -5]), null);
  assert.equal(parseRawMidiMessage([0x40, 60, 100]), null);
  assert.deepEqual(parseRawMidiMessage([0x90, 60, 100]), {
    kind: 'noteon',
    channel: 1,
    note: 60,
    velocity: 100,
  });
});
