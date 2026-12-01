// Web MIDI API Harmonic Frequency Mapping Service
// Connects to external MIDI controllers, parses Note On/Off, Sustain Pedal (CC64),
// All Notes Off (CC120/123), and Pitch Bend (0xE0), and maps incoming MIDI note events
// directly to the currently selected HCP lattice cell's frequencies.

import {
  HarmonicMode,
  HcpCell,
  getCellNotes,
  midiToFrequency,
  midiToNoteName,
  midiToPitchClass,
} from './hcp';
import {
  MidiConnectionStatus,
  MidiDeviceDescriptor,
  isWebMidiSupported,
} from './midi';

export type MidiMappingMode = 'voicing' | 'nearest' | 'chromatic';

export interface ParsedMidiMessage {
  readonly kind: 'noteon' | 'noteoff' | 'sustain' | 'allnotesoff' | 'pitchbend';
  readonly channel: number;
  readonly note?: number;
  readonly velocity?: number;
  readonly sustainDown?: boolean;
  /** Normalized pitch bend in [-1, 1] */
  readonly pitchBendNormalized?: number;
}

export interface MappedCellFrequencyNote {
  readonly rawMidi: number;
  readonly mappedMidi: number;
  readonly frequencyHz: number;
  readonly pitchClass: number;
  readonly noteName: string;
  readonly fullName: string;
  readonly matchedVertexKey: string | null;
  readonly voiceIndex: number | null;
  readonly mappingMode: MidiMappingMode;
}

export interface ActiveMidiVoiceInfo extends MappedCellFrequencyNote {
  readonly velocity: number;
  readonly sustained: boolean;
  readonly deviceId: string;
}

export interface MidiServiceSnapshot {
  readonly status: MidiConnectionStatus;
  readonly devices: readonly MidiDeviceDescriptor[];
  readonly selectedDeviceId: string;
  readonly mappingMode: MidiMappingMode;
  readonly sustainActive: boolean;
  readonly pitchBendSemitones: number;
  readonly activeNotes: readonly ActiveMidiVoiceInfo[];
  readonly activeVertexKeys: ReadonlySet<string>;
  readonly lastEventSummary: string | null;
}

export interface MidiSynthTarget {
  unlock(): void;
  triggerFrequencyNoteOn(
    voiceKey: number,
    frequencyHz: number,
    velocity: number,
    cell: HcpCell
  ): void;
  triggerMidiNoteOff(voiceKey: number): void;
  setMidiPitchBendSemitones(semitones: number): void;
  stopAllMidiVoices(): void;
}

export interface MidiInputLike {
  readonly id: string;
  readonly name?: string | null;
  readonly manufacturer?: string | null;
  readonly state: string;
  addEventListener(
    type: 'midimessage',
    listener: (event: { data: Uint8Array | null }) => void
  ): void;
  removeEventListener(
    type: 'midimessage',
    listener: (event: { data: Uint8Array | null }) => void
  ): void;
}

export interface MidiAccessLike {
  readonly inputs: {
    forEach(cb: (input: MidiInputLike) => void): void;
  };
  onstatechange: ((event: unknown) => void) | null;
}

const PITCH_BEND_RANGE_SEMITONES = 2;

function isValidMidiDataByte(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 127;
}

function sanitizeMidiDeviceLabel(value: string | null | undefined, fallback: string): string {
  if (!value) return fallback;
  const cleaned = value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
  return cleaned || fallback;
}

/**
 * Pure parser for standard Web MIDI channel voice messages with strict 7-bit byte validation.
 */
export function parseRawMidiMessage(
  data: Uint8Array | ArrayLike<number> | null | undefined
): ParsedMidiMessage | null {
  if (!data || data.length < 2) return null;
  const status = data[0];
  if (!Number.isInteger(status) || status < 0x80 || status > 0xff) return null;

  const command = status & 0xf0;
  const channel = (status & 0x0f) + 1;
  const d1 = data[1];
  const d2 = data.length > 2 ? data[2] : 0;

  if (!isValidMidiDataByte(d1) || !isValidMidiDataByte(d2)) {
    return null;
  }

  if (command === 0x90 && d2 > 0) {
    return { kind: 'noteon', channel, note: d1, velocity: d2 };
  }

  if (command === 0x80 || (command === 0x90 && d2 === 0)) {
    return { kind: 'noteoff', channel, note: d1, velocity: 0 };
  }

  if (command === 0xb0) {
    if (d1 === 64) {
      return { kind: 'sustain', channel, sustainDown: d2 >= 64 };
    }
    if (d1 === 120 || d1 === 123) {
      return { kind: 'allnotesoff', channel };
    }
  }

  if (command === 0xe0 && data.length >= 3) {
    const raw14 = (d2 << 7) | d1;
    const normalized = Math.max(-1, Math.min(1, (raw14 - 8192) / 8192));
    return { kind: 'pitchbend', channel, pitchBendNormalized: normalized };
  }

  return null;
}

/**
 * Pure function mapping an incoming MIDI note number (0–127) directly onto the
 * currently selected lattice cell's frequencies according to the active mapping mode:
 * - 'voicing': Maps consecutive MIDI keys (anchored at Middle C = 60) sequentially across
 *   the cell's exact sorted vertex frequencies, scaling cleanly by powers of 2 across octaves.
 * - 'nearest': Quantizes the MIDI note to the closest pitch class & frequency belonging to
 *   the active cell in the played octave register.
 * - 'chromatic': Preserves exact raw MIDI frequency while routing through the cell's spatial audio.
 */
export function mapMidiToCellFrequency(
  rawMidiInput: number,
  cell: HcpCell,
  mode: HarmonicMode,
  mappingMode: MidiMappingMode = 'voicing',
  transposeSemitones = 0
): MappedCellFrequencyNote {
  const rawMidi = Number.isFinite(rawMidiInput)
    ? Math.max(0, Math.min(127, Math.round(rawMidiInput)))
    : 60;
  const cellNotes = getCellNotes(cell, mode, transposeSemitones);

  if (mappingMode === 'chromatic' || cellNotes.length === 0) {
    const info = midiToNoteName(rawMidi);
    return {
      rawMidi,
      mappedMidi: rawMidi,
      frequencyHz: midiToFrequency(rawMidi),
      pitchClass: midiToPitchClass(rawMidi),
      noteName: info.noteName,
      fullName: info.fullName,
      matchedVertexKey: null,
      voiceIndex: null,
      mappingMode,
    };
  }

  if (mappingMode === 'voicing') {
    const n = cellNotes.length;
    const stepFromMiddleC = rawMidi - 60;
    const octaveShift = Math.floor(stepFromMiddleC / n);
    const voiceIndex = ((stepFromMiddleC % n) + n) % n;
    const anchorVertex = cellNotes[voiceIndex];

    // Clamp octave shift to stay comfortably inside audible musical range
    const clampedMidi = Math.max(
      24,
      Math.min(108, anchorVertex.midi + octaveShift * 12)
    );
    const effectiveOctaveDelta = (clampedMidi - anchorVertex.midi) / 12;
    const frequencyHz =
      anchorVertex.frequency * Math.pow(2, effectiveOctaveDelta);
    const info = midiToNoteName(clampedMidi);

    return {
      rawMidi,
      mappedMidi: clampedMidi,
      frequencyHz,
      pitchClass: anchorVertex.pitchClass,
      noteName: info.noteName,
      fullName: info.fullName,
      matchedVertexKey: anchorVertex.key,
      voiceIndex,
      mappingMode,
    };
  }

  // 'nearest' mode: quantize incoming note to the closest pitch in the active cell's harmony
  let bestMidi = rawMidi;
  let bestDist = Infinity;
  let bestVertexIdx = 0;

  for (let idx = 0; idx < cellNotes.length; idx++) {
    const vNote = cellNotes[idx];
    const targetPc = vNote.pitchClass;
    const baseOctave = Math.floor(rawMidi / 12) * 12;
    const candidates = [
      baseOctave + targetPc - 12,
      baseOctave + targetPc,
      baseOctave + targetPc + 12,
    ];
    for (const cand of candidates) {
      if (cand < 24 || cand > 108) continue;
      const dist = Math.abs(cand - rawMidi);
      if (dist < bestDist) {
        bestDist = dist;
        bestMidi = cand;
        bestVertexIdx = idx;
      }
    }
  }

  const matchedVertex = cellNotes[bestVertexIdx];
  const info = midiToNoteName(bestMidi);
  return {
    rawMidi,
    mappedMidi: bestMidi,
    frequencyHz: midiToFrequency(bestMidi),
    pitchClass: midiToPitchClass(bestMidi),
    noteName: info.noteName,
    fullName: info.fullName,
    matchedVertexKey: matchedVertex.key,
    voiceIndex: bestVertexIdx,
    mappingMode,
  };
}

/**
 * Stateful Web MIDI API service connecting external MIDI controllers to the active
 * HCP lattice cell's frequencies and the polyphonic Web Audio synthesizer.
 */
export class WebMidiHarmonicService {
  private access: MidiAccessLike | null = null;
  private status: MidiConnectionStatus = 'idle';
  private devices: MidiDeviceDescriptor[] = [];
  private selectedDeviceId: string = 'all';
  private mappingMode: MidiMappingMode = 'voicing';

  private activeCell: HcpCell;
  private activeHarmonicMode: HarmonicMode;
  private activeTransposeSemitones = 0;
  private synth: MidiSynthTarget;
  private requestAccessFn: () => Promise<MidiAccessLike>;

  private sustainActive = false;
  private pitchBendSemitones = 0;
  private activeVoices = new Map<number, ActiveMidiVoiceInfo>();
  private lastEventSummary: string | null = null;

  private boundHandlers = new Map<
    string,
    (event: { data: Uint8Array | null }) => void
  >();
  private listeners = new Set<(snapshot: MidiServiceSnapshot) => void>();

  constructor(options: {
    initialCell: HcpCell;
    initialMode: HarmonicMode;
    synth: MidiSynthTarget;
    requestAccess?: () => Promise<MidiAccessLike>;
  }) {
    this.activeCell = options.initialCell;
    this.activeHarmonicMode = options.initialMode;
    this.synth = options.synth;
    this.requestAccessFn =
      options.requestAccess ??
      (async () => {
        if (!isWebMidiSupported()) {
          throw new Error('Web MIDI API unsupported');
        }
        return (await navigator.requestMIDIAccess({
          sysex: false,
        })) as unknown as MidiAccessLike;
      });

    if (!options.requestAccess && !isWebMidiSupported()) {
      this.status = 'unsupported';
    }
  }

  public subscribe(listener: (snapshot: MidiServiceSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): MidiServiceSnapshot {
    const activeNotes = Array.from(this.activeVoices.values());
    const activeVertexKeys = new Set<string>();
    for (const n of activeNotes) {
      if (n.matchedVertexKey) activeVertexKeys.add(n.matchedVertexKey);
    }

    return {
      status: this.status,
      devices: [...this.devices],
      selectedDeviceId: this.selectedDeviceId,
      mappingMode: this.mappingMode,
      sustainActive: this.sustainActive,
      pitchBendSemitones: this.pitchBendSemitones,
      activeNotes,
      activeVertexKeys,
      lastEventSummary: this.lastEventSummary,
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  public setActiveHarmonicContext(
    cell: HcpCell,
    mode: HarmonicMode,
    transposeSemitones = 0
  ): void {
    this.activeCell = cell;
    this.activeHarmonicMode = mode;
    this.activeTransposeSemitones = transposeSemitones;
  }

  public setMappingMode(mode: MidiMappingMode): void {
    this.mappingMode = mode;
    this.emit();
  }

  public setSelectedDeviceId(deviceId: string): void {
    this.selectedDeviceId = deviceId;
    this.syncInputs();
    this.emit();
  }

  public async connect(): Promise<MidiConnectionStatus> {
    if (this.status === 'unsupported') {
      this.emit();
      return 'unsupported';
    }

    this.synth.unlock();
    this.status = 'requesting';
    this.emit();

    try {
      const access = await this.requestAccessFn();
      this.access = access;
      this.status = 'connected';
      access.onstatechange = () => {
        this.syncInputs();
        this.emit();
      };
      this.syncInputs();
      this.emit();
      return 'connected';
    } catch {
      this.status = 'denied';
      this.emit();
      return 'denied';
    }
  }

  private detachAllInputs(): void {
    if (!this.access) return;
    this.access.inputs.forEach((input) => {
      const prev = this.boundHandlers.get(input.id);
      if (prev) {
        input.removeEventListener('midimessage', prev);
        this.boundHandlers.delete(input.id);
      }
    });
  }

  private syncInputs(): void {
    if (!this.access) {
      this.devices = [];
      return;
    }

    this.detachAllInputs();

    const list: MidiDeviceDescriptor[] = [];
    this.access.inputs.forEach((input) => {
      list.push({
        id: input.id,
        name: sanitizeMidiDeviceLabel(input.name, `MIDI Input ${list.length + 1}`),
        manufacturer: sanitizeMidiDeviceLabel(input.manufacturer, ''),
        state: input.state,
      });
    });
    this.devices = list;

    // Reset selection to 'all' if previously selected device was unplugged
    if (
      this.selectedDeviceId !== 'all' &&
      !list.some((d) => d.id === this.selectedDeviceId)
    ) {
      this.selectedDeviceId = 'all';
    }

    this.access.inputs.forEach((input) => {
      const shouldListen =
        this.selectedDeviceId === 'all' || input.id === this.selectedDeviceId;
      if (!shouldListen) return;

      const handler = (event: { data: Uint8Array | null }) => {
        this.handleRawMidiMessage(input.id, event.data);
      };

      input.addEventListener('midimessage', handler);
      this.boundHandlers.set(input.id, handler);
    });
  }

  public handleRawMidiMessage(
    deviceId: string,
    data: Uint8Array | ArrayLike<number> | null
  ): void {
    const parsed = parseRawMidiMessage(data);
    if (!parsed) return;

    if (parsed.kind === 'noteon' && parsed.note !== undefined) {
      const velocity = parsed.velocity ?? 100;
      const mapped = mapMidiToCellFrequency(
        parsed.note,
        this.activeCell,
        this.activeHarmonicMode,
        this.mappingMode,
        this.activeTransposeSemitones
      );

      this.synth.triggerFrequencyNoteOn(
        parsed.note,
        mapped.frequencyHz,
        velocity,
        this.activeCell
      );

      const voiceInfo: ActiveMidiVoiceInfo = {
        ...mapped,
        velocity,
        sustained: false,
        deviceId,
      };
      this.activeVoices.set(parsed.note, voiceInfo);
      this.lastEventSummary = `MIDI #${parsed.note} → ${mapped.fullName} · ${mapped.frequencyHz.toFixed(1)} Hz`;
      this.emit();
      return;
    }

    if (parsed.kind === 'noteoff' && parsed.note !== undefined) {
      const existing = this.activeVoices.get(parsed.note);
      if (!existing) return;

      if (this.sustainActive) {
        this.activeVoices.set(parsed.note, { ...existing, sustained: true });
        this.emit();
      } else {
        this.synth.triggerMidiNoteOff(parsed.note);
        this.activeVoices.delete(parsed.note);
        this.emit();
      }
      return;
    }

    if (parsed.kind === 'sustain') {
      const down = Boolean(parsed.sustainDown);
      this.sustainActive = down;
      if (!down) {
        // Release all voices held only by the sustain pedal
        for (const [noteKey, info] of this.activeVoices.entries()) {
          if (info.sustained) {
            this.synth.triggerMidiNoteOff(noteKey);
            this.activeVoices.delete(noteKey);
          }
        }
      }
      this.emit();
      return;
    }

    if (parsed.kind === 'pitchbend' && parsed.pitchBendNormalized !== undefined) {
      const semis = parsed.pitchBendNormalized * PITCH_BEND_RANGE_SEMITONES;
      this.pitchBendSemitones = Number(semis.toFixed(2));
      this.synth.setMidiPitchBendSemitones(semis);
      this.emit();
      return;
    }

    if (parsed.kind === 'allnotesoff') {
      this.sustainActive = false;
      this.activeVoices.clear();
      this.synth.stopAllMidiVoices();
      this.emit();
    }
  }

  public dispose(): void {
    this.detachAllInputs();
    if (this.access) {
      this.access.onstatechange = null;
    }
    this.activeVoices.clear();
    this.synth.stopAllMidiVoices();
    this.listeners.clear();
    this.access = null;
  }
}
