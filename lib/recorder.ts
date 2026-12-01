// State-based lattice path recording and timeline calculations

import {
  CellType,
  HarmonicMode,
  HcpCell,
  computeSharedTones,
  detectChord,
} from './hcp';
import {
  WatermarkRecord,
  buildWatermarkRecord,
} from './watermark';

export interface RecordedStep {
  readonly id: string;
  readonly index: number;
  readonly cell: HcpCell;
  readonly mode: HarmonicMode;
  readonly chordName: string;
  readonly cellType: CellType;
  readonly offsetMs: number;
  readonly durationMs: number;
  readonly sharedTones: number;
}

export interface RecordingSession {
  readonly startedAtMs: number;
  readonly steps: readonly RecordedStep[];
}

const MIN_STEP_DURATION_MS = 220;
const MAX_FINAL_DURATION_MS = 3200;

export function createRecordingSession(
  initialCell: HcpCell,
  mode: HarmonicMode,
  startedAtMs: number,
  defaultStepDurationMs: number
): RecordingSession {
  const chord = detectChord(initialCell, mode);
  const firstStep: RecordedStep = {
    id: `rec-0-${initialCell.id}`,
    index: 0,
    cell: initialCell,
    mode,
    chordName: chord.name,
    cellType: initialCell.type,
    offsetMs: 0,
    durationMs: Math.max(MIN_STEP_DURATION_MS, Math.round(defaultStepDurationMs)),
    sharedTones: 0,
  };
  return {
    startedAtMs,
    steps: [firstStep],
  };
}

export function appendRecordedStep(
  session: RecordingSession,
  nextCell: HcpCell,
  mode: HarmonicMode,
  timestampMs: number,
  defaultStepDurationMs: number
): RecordingSession {
  const prevSteps = session.steps;
  const lastStep = prevSteps[prevSteps.length - 1];
  const rawOffset = Math.max(0, Math.round(timestampMs - session.startedAtMs));
  const offsetMs = lastStep
    ? Math.max(rawOffset, lastStep.offsetMs + MIN_STEP_DURATION_MS)
    : rawOffset;

  const updatedPrevSteps = prevSteps.map((step, idx) => {
    if (idx === prevSteps.length - 1) {
      return {
        ...step,
        durationMs: Math.max(MIN_STEP_DURATION_MS, offsetMs - step.offsetMs),
      };
    }
    return step;
  });

  const chord = detectChord(nextCell, mode);
  const shared = lastStep
    ? computeSharedTones(lastStep.cell, nextCell, mode).sharedPitchClasses
    : 0;

  const newStep: RecordedStep = {
    id: `rec-${updatedPrevSteps.length}-${nextCell.id}`,
    index: updatedPrevSteps.length,
    cell: nextCell,
    mode,
    chordName: chord.name,
    cellType: nextCell.type,
    offsetMs,
    durationMs: Math.max(MIN_STEP_DURATION_MS, Math.round(defaultStepDurationMs)),
    sharedTones: shared,
  };

  return {
    startedAtMs: session.startedAtMs,
    steps: [...updatedPrevSteps, newStep],
  };
}

export function finalizeRecordingSession(
  session: RecordingSession,
  endedAtMs: number,
  defaultStepDurationMs: number
): readonly RecordedStep[] {
  if (session.steps.length === 0) return [];
  const lastIdx = session.steps.length - 1;
  const last = session.steps[lastIdx];
  const elapsedTail = Math.round(endedAtMs - session.startedAtMs - last.offsetMs);
  const finalDuration = Math.min(
    MAX_FINAL_DURATION_MS,
    Math.max(
      MIN_STEP_DURATION_MS,
      elapsedTail > MIN_STEP_DURATION_MS ? elapsedTail : Math.round(defaultStepDurationMs)
    )
  );

  return session.steps.map((step, idx) =>
    idx === lastIdx ? { ...step, durationMs: finalDuration } : step
  );
}

export function getTotalRecordingDurationMs(
  steps: readonly RecordedStep[]
): number {
  if (steps.length === 0) return 0;
  const last = steps[steps.length - 1];
  return last.offsetMs + last.durationMs;
}

export function formatTimelineTime(ms: number): string {
  const safeMs = Math.max(0, ms);
  const totalSec = safeMs / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toFixed(1).padStart(4, '0')}`;
}

export interface LatticeRecordingJsonExport {
  readonly discovererAndAuthor: 'Bobby Ray Crisler';
  readonly copyright: 'Copyright (c) 2026 Bobby Ray Crisler';
  readonly exportedAt: string;
  readonly latticeSpan: string;
  readonly mode: HarmonicMode;
  readonly tuningSystem: string;
  readonly concertRefHz: number;
  readonly transposeSemitones: number;
  readonly bpm: number;
  readonly steps: readonly RecordedStep[];
  readonly watermark: WatermarkRecord;
}

export function buildLatticeRecordingExportPayload(options: {
  exportedAt?: string;
  latticeSpan: string;
  mode: HarmonicMode;
  tuningSystem: string;
  concertRefHz: number;
  transposeSemitones: number;
  bpm: number;
  steps: readonly RecordedStep[];
}): LatticeRecordingJsonExport {
  const exportedAt = options.exportedAt ?? new Date().toISOString();
  const safeConcertRefHz = Number.isFinite(options.concertRefHz)
    ? Math.max(380, Math.min(480, options.concertRefHz))
    : 440;
  const safeTranspose = Number.isFinite(options.transposeSemitones)
    ? Math.max(-36, Math.min(36, Math.round(options.transposeSemitones)))
    : 0;
  const safeBpm = Number.isFinite(options.bpm)
    ? Math.max(30, Math.min(240, Math.round(options.bpm)))
    : 84;
  const safeSpan = String(options.latticeSpan).slice(0, 32);
  const safeTuning = String(options.tuningSystem).slice(0, 32);

  const canonicalSummary = [
    safeSpan,
    options.mode,
    safeTuning,
    safeConcertRefHz,
    safeTranspose,
    safeBpm,
    options.steps.map((s) => `${s.cell.id}@${s.offsetMs}`).join(';'),
  ].join('|');

  const watermark = buildWatermarkRecord({
    scope: 'json-export',
    canonicalSummary,
    issuedAt: exportedAt,
  });

  return {
    discovererAndAuthor: 'Bobby Ray Crisler',
    copyright: 'Copyright (c) 2026 Bobby Ray Crisler',
    exportedAt,
    latticeSpan: safeSpan,
    mode: options.mode,
    tuningSystem: safeTuning,
    concertRefHz: safeConcertRefHz,
    transposeSemitones: safeTranspose,
    bpm: safeBpm,
    steps: options.steps,
    watermark,
  };
}

