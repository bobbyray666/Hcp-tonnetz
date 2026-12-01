// Polyphonic Web Audio API Synthesizer for HCP Tonnetz
// Dual slightly detuned oscillators (sine + soft triangle), smooth ADSR envelope,
// BiquadFilterNode low-pass cutoff modulated by z-centroid, StereoPannerNode panned by x-centroid,
// and live Web MIDI harmonic mapping support.

import {
  HarmonicMode,
  HcpCell,
  centroidToAudioParams,
  getCellNotes,
  midiToFrequency,
  midiToNoteName,
  midiToPitchClass,
} from './hcp';
import {
  DEFAULT_TUNING_CONFIG,
  TuningConfig,
  midiToTunedFrequency,
} from './tuning';

export type SynthVoicePreset =
  | 'crystal'
  | 'analog'
  | 'rhodes'
  | 'strings'
  | 'bell'
  | 'organ'
  | 'sub-pad'
  | 'brass';

export type DroneMode = 'off' | 'root' | 'fifth';

export interface MappedMidiNote {
  readonly rawMidi: number;
  readonly mappedMidi: number;
  readonly pitchClass: number;
  readonly noteName: string;
  readonly fullName: string;
  readonly matchedVertexKey: string | null;
}

/**
 * Pure function mapping an incoming MIDI note number (0–127) onto the nearest pitch
 * belonging to the active HCP cell's harmonic structure, preserving octave register.
 */
export function mapMidiNoteToCellHarmony(
  rawMidi: number,
  cell: HcpCell,
  mode: HarmonicMode
): MappedMidiNote {
  const cellNotes = getCellNotes(cell, mode);
  if (cellNotes.length === 0) {
    const info = midiToNoteName(rawMidi);
    return {
      rawMidi,
      mappedMidi: rawMidi,
      pitchClass: midiToPitchClass(rawMidi),
      noteName: info.noteName,
      fullName: info.fullName,
      matchedVertexKey: null,
    };
  }

  let bestMidi = rawMidi;
  let bestDist = Infinity;
  let bestVertexKey: string | null = null;

  for (const vNote of cellNotes) {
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
        bestVertexKey = vNote.key;
      }
    }
  }

  const info = midiToNoteName(bestMidi);
  return {
    rawMidi,
    mappedMidi: bestMidi,
    pitchClass: midiToPitchClass(bestMidi),
    noteName: info.noteName,
    fullName: info.fullName,
    matchedVertexKey: bestVertexKey,
  };
}

interface ActiveVoice {
  oscSine: OscillatorNode;
  oscTri: OscillatorNode;
  triGain: GainNode;
  voiceGain: GainNode;
  releaseTimer: number | null;
}

export interface SynthAdsrConfig {
  attack: number;
  decay: number;
  sustain: number;
  release: number;
}

const DEFAULT_ADSR: SynthAdsrConfig = {
  attack: 0.055,
  decay: 0.24,
  sustain: 0.48,
  release: 0.65,
};

const MIDI_ADSR: SynthAdsrConfig = {
  attack: 0.018,
  decay: 0.16,
  sustain: 0.58,
  release: 0.42,
};

export class HcpPolySynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private panner: StereoPannerNode | null = null;
  private echoSendGain: GainNode | null = null;
  private echoDelayL: DelayNode | null = null;
  private echoDelayR: DelayNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserBins: Uint8Array<ArrayBuffer> | null = null;

  private activeCellVoices: ActiveVoice[] = [];
  private activeMidiVoices = new Map<number, ActiveVoice>();
  private droneVoices: { osc: OscillatorNode; oscFifth: OscillatorNode | null; gain: GainNode } | null = null;
  private droneMode: DroneMode = 'off';
  private droneTonicPc = 0;
  private muted = false;
  private masterVolume = 0.52;
  private filterResonanceQ = 1.4;
  private voicePreset: SynthVoicePreset = 'crystal';
  private spatialEchoEnabled = true;
  private tuningConfig: TuningConfig = DEFAULT_TUNING_CONFIG;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2200;
      filter.Q.value = this.filterResonanceQ;

      const panner = ctx.createStereoPanner();
      panner.pan.value = 0;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.18;

      // Stereo cross-feed spatial echo bus for studio depth
      const echoSendGain = ctx.createGain();
      echoSendGain.gain.value = this.spatialEchoEnabled ? 0.22 : 0;

      const echoDelayL = ctx.createDelay(1.0);
      echoDelayL.delayTime.value = 0.24;
      const echoDelayR = ctx.createDelay(1.0);
      echoDelayR.delayTime.value = 0.36;

      const echoFbL = ctx.createGain();
      echoFbL.gain.value = 0.28;
      const echoFbR = ctx.createGain();
      echoFbR.gain.value = 0.26;

      const echoDamp = ctx.createBiquadFilter();
      echoDamp.type = 'lowpass';
      echoDamp.frequency.value = 2100;

      const echoPanL = ctx.createStereoPanner();
      echoPanL.pan.value = -0.55;
      const echoPanR = ctx.createStereoPanner();
      echoPanR.pan.value = 0.55;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : this.masterVolume;

      filter.connect(panner);
      panner.connect(compressor);
      panner.connect(echoSendGain);

      echoSendGain.connect(echoDamp);
      echoDamp.connect(echoDelayL);
      echoDamp.connect(echoDelayR);

      echoDelayL.connect(echoFbL);
      echoFbL.connect(echoDelayR);
      echoDelayR.connect(echoFbR);
      echoFbR.connect(echoDelayL);

      echoDelayL.connect(echoPanL);
      echoDelayR.connect(echoPanR);
      echoPanL.connect(compressor);
      echoPanR.connect(compressor);

      compressor.connect(analyser);
      analyser.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.filter = filter;
      this.panner = panner;
      this.compressor = compressor;
      this.echoSendGain = echoSendGain;
      this.echoDelayL = echoDelayL;
      this.echoDelayR = echoDelayR;
      this.analyser = analyser;
      this.analyserBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      this.masterGain = masterGain;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Browser autoplay policy may defer until user gesture
      });
    }

    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.masterVolume,
        now,
        0.025
      );
    }
  }

  public setVoicePreset(preset: SynthVoicePreset): void {
    this.voicePreset = preset;
  }

  public setSpatialEcho(enabled: boolean): void {
    this.spatialEchoEnabled = enabled;
    if (this.ctx && this.echoSendGain) {
      this.echoSendGain.gain.setTargetAtTime(
        enabled ? 0.22 : 0,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public setTuningConfig(config: TuningConfig): void {
    this.tuningConfig = config;
    if (this.droneMode !== 'off') {
      this.setDrone(this.droneMode, this.droneTonicPc);
    }
  }

  public getTuningConfig(): TuningConfig {
    return this.tuningConfig;
  }

  public setMasterVolume(vol: number): void {
    this.masterVolume = Math.max(0.05, Math.min(0.95, vol));
    if (this.ctx && this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(
        this.masterVolume,
        this.ctx.currentTime,
        0.025
      );
    }
  }

  public setFilterResonance(q: number): void {
    this.filterResonanceQ = Math.max(0.5, Math.min(10, q));
    if (this.ctx && this.filter) {
      this.filter.Q.setTargetAtTime(
        this.filterResonanceQ,
        this.ctx.currentTime,
        0.03
      );
    }
  }

  public stopDrone(): void {
    if (!this.droneVoices || !this.ctx) {
      this.droneVoices = null;
      return;
    }
    const d = this.droneVoices;
    this.droneVoices = null;
    const now = this.ctx.currentTime;
    try {
      d.gain.gain.cancelScheduledValues(now);
      d.gain.gain.setValueAtTime(Math.max(0.0001, d.gain.gain.value), now);
      d.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      d.osc.stop(now + 0.32);
      if (d.oscFifth) d.oscFifth.stop(now + 0.32);
      window.setTimeout(() => {
        try {
          d.osc.disconnect();
          d.oscFifth?.disconnect();
          d.gain.disconnect();
        } catch {
          // ignore
        }
      }, 380);
    } catch {
      // ignore
    }
  }

  public setDrone(mode: DroneMode, tonicPc: number): void {
    this.droneMode = mode;
    this.droneTonicPc = ((Math.round(tonicPc) % 12) + 12) % 12;

    if (mode === 'off') {
      this.stopDrone();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.filter) return;

    this.stopDrone();
    const now = ctx.currentTime;
    const rootMidi = 36 + this.droneTonicPc; // Low C2..B2 tonal anchor
    const rootFreq = midiToTunedFrequency(rootMidi, this.tuningConfig);
    const fifthFreq = midiToTunedFrequency(rootMidi + 7, this.tuningConfig);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(rootFreq, now);

    let oscFifth: OscillatorNode | null = null;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.35);

    osc.connect(gain);
    if (mode === 'fifth') {
      oscFifth = ctx.createOscillator();
      oscFifth.type = 'sine';
      oscFifth.frequency.setValueAtTime(fifthFreq, now);
      const fifthGain = ctx.createGain();
      fifthGain.gain.setValueAtTime(0.65, now);
      oscFifth.connect(fifthGain);
      fifthGain.connect(gain);
      oscFifth.start(now);
    }

    gain.connect(this.filter);
    osc.start(now);
    this.droneVoices = { osc, oscFifth, gain };
  }

  public getAudioEnergy(): number {
    if (!this.ctx || !this.analyser || !this.analyserBins || this.muted) {
      return 0;
    }
    this.analyser.getByteTimeDomainData(this.analyserBins);
    let sumSq = 0;
    for (let i = 0; i < this.analyserBins.length; i++) {
      const norm = (this.analyserBins[i] - 128) / 128;
      sumSq += norm * norm;
    }
    const rms = Math.sqrt(sumSq / this.analyserBins.length);
    return Math.min(1, rms * 3.8);
  }

  public getFrequencyBars(count = 12): number[] {
    if (!this.ctx || !this.analyser || !this.analyserBins || this.muted) {
      return Array.from({ length: count }, () => 0);
    }
    this.analyser.getByteFrequencyData(this.analyserBins);
    const out: number[] = [];
    const stride = Math.max(1, Math.floor(this.analyserBins.length / count));
    for (let i = 0; i < count; i++) {
      const val = this.analyserBins[Math.min(this.analyserBins.length - 1, i * stride)] ?? 0;
      out.push(Math.min(1, val / 220));
    }
    return out;
  }

  public updateSpatialParams(cell: HcpCell): void {
    const ctx = this.ctx;
    if (!ctx || !this.filter || !this.panner) return;
    const { filterCutoffHz, stereoPan } = centroidToAudioParams(cell.centroid);
    const now = ctx.currentTime;
    this.filter.frequency.setTargetAtTime(filterCutoffHz, now, 0.045);
    this.panner.pan.setTargetAtTime(stereoPan, now, 0.045);
  }

  private getPresetConfig(): {
    osc1Type: OscillatorType;
    osc2Type: OscillatorType;
    osc2Multiplier: number;
    osc2Detune: number;
    osc2Mix: number;
    adsr: SynthAdsrConfig;
  } {
    switch (this.voicePreset) {
      case 'analog':
        return {
          osc1Type: 'sawtooth',
          osc2Type: 'triangle',
          osc2Multiplier: 1,
          osc2Detune: 8.5,
          osc2Mix: 0.45,
          adsr: { attack: 0.045, decay: 0.28, sustain: 0.54, release: 0.62 },
        };
      case 'rhodes':
        return {
          osc1Type: 'sine',
          osc2Type: 'triangle',
          osc2Multiplier: 3,
          osc2Detune: 2.0,
          osc2Mix: 0.14,
          adsr: { attack: 0.012, decay: 0.34, sustain: 0.35, release: 0.52 },
        };
      case 'strings':
        return {
          osc1Type: 'sawtooth',
          osc2Type: 'sawtooth',
          osc2Multiplier: 1,
          osc2Detune: 11.0,
          osc2Mix: 0.52,
          adsr: { attack: 0.18, decay: 0.35, sustain: 0.68, release: 0.85 },
        };
      case 'bell':
        return {
          osc1Type: 'sine',
          osc2Type: 'sine',
          osc2Multiplier: 2.005,
          osc2Detune: 3.0,
          osc2Mix: 0.38,
          adsr: { attack: 0.006, decay: 0.42, sustain: 0.2, release: 0.78 },
        };
      case 'organ':
        return {
          osc1Type: 'sine',
          osc2Type: 'triangle',
          osc2Multiplier: 2,
          osc2Detune: 1.5,
          osc2Mix: 0.42,
          adsr: { attack: 0.01, decay: 0.08, sustain: 0.88, release: 0.22 },
        };
      case 'sub-pad':
        return {
          osc1Type: 'sine',
          osc2Type: 'triangle',
          osc2Multiplier: 0.5,
          osc2Detune: 3.5,
          osc2Mix: 0.58,
          adsr: { attack: 0.09, decay: 0.32, sustain: 0.66, release: 0.88 },
        };
      case 'brass':
        return {
          osc1Type: 'sawtooth',
          osc2Type: 'sawtooth',
          osc2Multiplier: 1,
          osc2Detune: 14.0,
          osc2Mix: 0.55,
          adsr: { attack: 0.085, decay: 0.24, sustain: 0.72, release: 0.45 },
        };
      case 'crystal':
      default:
        return {
          osc1Type: 'sine',
          osc2Type: 'triangle',
          osc2Multiplier: 1,
          osc2Detune: 5.2,
          osc2Mix: 0.36,
          adsr: DEFAULT_ADSR,
        };
    }
  }

  private spawnVoice(
    frequency: number,
    peakGain: number,
    detuneSign: number,
    adsrOverride?: SynthAdsrConfig
  ): ActiveVoice | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.filter) return null;

    const now = ctx.currentTime;
    const preset = this.getPresetConfig();
    const adsr = adsrOverride ?? preset.adsr;

    const oscSine = ctx.createOscillator();
    oscSine.type = preset.osc1Type;
    oscSine.frequency.setValueAtTime(frequency, now);
    oscSine.detune.setValueAtTime(detuneSign * -3.5, now);

    const oscTri = ctx.createOscillator();
    oscTri.type = preset.osc2Type;
    oscTri.frequency.setValueAtTime(frequency * preset.osc2Multiplier, now);
    oscTri.detune.setValueAtTime(detuneSign * preset.osc2Detune, now);

    const triGain = ctx.createGain();
    triGain.gain.setValueAtTime(preset.osc2Mix, now);

    const scaledPeak =
      preset.osc1Type === 'sawtooth' ? peakGain * 0.68 : peakGain;

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.linearRampToValueAtTime(scaledPeak, now + adsr.attack);
    voiceGain.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, scaledPeak * adsr.sustain),
      now + adsr.attack + adsr.decay
    );

    oscSine.connect(voiceGain);
    oscTri.connect(triGain);
    triGain.connect(voiceGain);
    voiceGain.connect(this.filter);

    oscSine.start(now);
    oscTri.start(now);

    return {
      oscSine,
      oscTri,
      triGain,
      voiceGain,
      releaseTimer: null,
    };
  }

  private releaseVoice(voice: ActiveVoice, releaseSec: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    if (voice.releaseTimer !== null) {
      window.clearTimeout(voice.releaseTimer);
      voice.releaseTimer = null;
    }

    const now = ctx.currentTime;
    try {
      voice.voiceGain.gain.cancelScheduledValues(now);
      const currentVal = Math.max(0.0001, voice.voiceGain.gain.value);
      voice.voiceGain.gain.setValueAtTime(currentVal, now);
      voice.voiceGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + releaseSec
      );
      const stopAt = now + releaseSec + 0.04;
      voice.oscSine.stop(stopAt);
      voice.oscTri.stop(stopAt);
    } catch {
      // Oscillator already stopped
    }

    voice.releaseTimer = window.setTimeout(() => {
      try {
        voice.oscSine.disconnect();
        voice.oscTri.disconnect();
        voice.triGain.disconnect();
        voice.voiceGain.disconnect();
      } catch {
        // Already disconnected
      }
    }, (releaseSec + 0.1) * 1000);
  }

  /**
   * Triggers a polyphonic chord for the given HCP cell with smooth cross-release of prior chord.
   */
  public playCell(
    cell: HcpCell,
    mode: HarmonicMode,
    holdDurationSec = 1.1,
    transposeSemitones = 0
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Release previous chord voices smoothly for lush voice-leading overlap
    const prev = this.activeCellVoices;
    this.activeCellVoices = [];
    for (const v of prev) {
      this.releaseVoice(v, 0.42);
    }

    // Update spatial filter cutoff (z-centroid) & stereo pan (x-centroid)
    this.updateSpatialParams(cell);

    const notes = getCellNotes(cell, mode, transposeSemitones);
    // Normalize gain per voice so 4-note tetrahedra and 6-note octahedra balance evenly
    const voicePeak = Math.min(0.24, 0.72 / Math.max(3, notes.length));

    const newVoices: ActiveVoice[] = [];
    notes.forEach((n, idx) => {
      const freq = midiToTunedFrequency(n.midi, this.tuningConfig);
      const voice = this.spawnVoice(
        freq,
        voicePeak,
        idx % 2 === 0 ? 1 : -1
      );
      if (voice) {
        newVoices.push(voice);
        const holdMs = Math.max(240, holdDurationSec * 1000);
        voice.releaseTimer = window.setTimeout(() => {
          this.releaseVoice(voice, DEFAULT_ADSR.release);
        }, holdMs);
      }
    });

    this.activeCellVoices = newVoices;
  }

  /**
   * Plays an explicit array of frequencies (used when auditioning or sweeping the full harmonic chord spectrum),
   * cross-releasing any prior chord voices and honoring the active synth preset and spatial cell parameters.
   */
  public playSpectrumFrequencies(
    frequencies: readonly number[],
    holdDurationSec = 1.15,
    cell?: HcpCell
  ): void {
    if (this.muted || frequencies.length === 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const prev = this.activeCellVoices;
    this.activeCellVoices = [];
    for (const v of prev) {
      this.releaseVoice(v, 0.36);
    }

    if (cell) {
      this.updateSpatialParams(cell);
    }

    const voicePeak = Math.min(0.24, 0.72 / Math.max(3, frequencies.length));
    const newVoices: ActiveVoice[] = [];
    frequencies.forEach((freq, idx) => {
      const voice = this.spawnVoice(
        freq,
        voicePeak,
        idx % 2 === 0 ? 1 : -1
      );
      if (voice) {
        newVoices.push(voice);
        const holdMs = Math.max(220, holdDurationSec * 1000);
        voice.releaseTimer = window.setTimeout(() => {
          this.releaseVoice(voice, DEFAULT_ADSR.release);
        }, holdMs);
      }
    });

    this.activeCellVoices = newVoices;
  }

  /**
   * Plucks a single vertex voice (for interactive 3D node clicks, HUD note pills, or Euclidean arpeggiation).
   */
  public pluckVertexNote(
    frequencyHz: number,
    durationSec = 0.42,
    velocity = 0.85,
    cell?: HcpCell
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (cell) {
      this.updateSpatialParams(cell);
    }
    const voice = this.spawnVoice(
      frequencyHz,
      0.24 * Math.max(0.15, Math.min(1, velocity)),
      1,
      { attack: 0.009, decay: 0.18, sustain: 0.36, release: 0.34 }
    );
    if (voice) {
      const holdMs = Math.max(120, durationSec * 1000);
      voice.releaseTimer = window.setTimeout(() => {
        this.releaseVoice(voice, 0.34);
      }, holdMs);
    }
  }

  /**
   * Plays an incoming Web MIDI Note On mapped onto the active cell's harmonic structure
   * (or raw chromatic when quantizeToCell is false).
   */
  public triggerMidiNoteOn(
    rawMidi: number,
    velocity: number,
    cell: HcpCell,
    mode: HarmonicMode,
    quantizeToCell = true
  ): MappedMidiNote {
    const mapped = quantizeToCell
      ? mapMidiNoteToCellHarmony(rawMidi, cell, mode)
      : (() => {
          const info = midiToNoteName(rawMidi);
          return {
            rawMidi,
            mappedMidi: rawMidi,
            pitchClass: midiToPitchClass(rawMidi),
            noteName: info.noteName,
            fullName: info.fullName,
            matchedVertexKey: null,
          };
        })();

    if (this.muted) return mapped;

    // Release any existing voice for this raw MIDI key first
    const existing = this.activeMidiVoices.get(rawMidi);
    if (existing) {
      this.releaseVoice(existing, 0.08);
      this.activeMidiVoices.delete(rawMidi);
    }

    this.updateSpatialParams(cell);

    const normVel = Math.max(0.15, Math.min(1, velocity / 127));
    const freq =
      this.tuningConfig.system === '12-tet' && this.tuningConfig.refHz === 440
        ? midiToFrequency(mapped.mappedMidi)
        : midiToTunedFrequency(mapped.mappedMidi, this.tuningConfig);
    this.triggerFrequencyNoteOn(rawMidi, freq, normVel * 127, cell);

    return mapped;
  }

  /**
   * Triggers a polyphonic MIDI voice at an exact target frequency (Hz) derived from the
   * currently selected HCP lattice cell, routed through the cell's spatial filter & stereo panner.
   */
  public triggerFrequencyNoteOn(
    voiceKey: number,
    frequencyHz: number,
    velocity: number,
    cell: HcpCell
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const existing = this.activeMidiVoices.get(voiceKey);
    if (existing) {
      this.releaseVoice(existing, 0.08);
      this.activeMidiVoices.delete(voiceKey);
    }

    this.updateSpatialParams(cell);

    const normVel = Math.max(0.15, Math.min(1, velocity / 127));
    const voice = this.spawnVoice(
      frequencyHz,
      0.24 * normVel,
      voiceKey % 2 === 0 ? 1 : -1,
      MIDI_ADSR
    );
    if (voice) {
      this.activeMidiVoices.set(voiceKey, voice);
    }
  }

  /**
   * Applies real-time MIDI Pitch Bend (in semitones) smoothly to all currently active MIDI voices.
   */
  public setMidiPitchBendSemitones(semitones: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    const bendCents = semitones * 100;
    for (const [voiceKey, voice] of this.activeMidiVoices.entries()) {
      const sign = voiceKey % 2 === 0 ? 1 : -1;
      voice.oscSine.detune.setTargetAtTime(sign * -3.5 + bendCents, now, 0.015);
      voice.oscTri.detune.setTargetAtTime(sign * 5.2 + bendCents, now, 0.015);
    }
  }

  public triggerMidiNoteOff(rawMidi: number): void {
    const existing = this.activeMidiVoices.get(rawMidi);
    if (existing) {
      this.releaseVoice(existing, MIDI_ADSR.release);
      this.activeMidiVoices.delete(rawMidi);
    }
  }

  public stopAllMidiVoices(): void {
    for (const [, v] of this.activeMidiVoices.entries()) {
      this.releaseVoice(v, 0.12);
    }
    this.activeMidiVoices.clear();
  }

  public stopAll(): void {
    for (const v of this.activeCellVoices) {
      this.releaseVoice(v, 0.14);
    }
    this.activeCellVoices = [];
    this.stopAllMidiVoices();
  }

  private noiseBuffer: AudioBuffer | null = null;

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  /**
   * Plays an individual song note (melody, bass, or arpeggio) with genre-authentic Web Audio synthesis
   * routed through the active HCP cell's spatial filter & stereo panner.
   */
  public playSongNote(
    frequencyHz: number,
    durationSec: number,
    velocity: number,
    timbre:
      | 'classical-harp'
      | 'classical-piano'
      | 'rap-rhodes'
      | 'trap-bell'
      | 'sub-808'
      | 'jazz-keys'
      | 'synth-arp',
    cell?: HcpCell
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.filter || !this.compressor) return;

    if (cell) {
      this.updateSpatialParams(cell);
    }

    const now = ctx.currentTime;
    const vel = Math.max(0.1, Math.min(1, velocity));
    const dur = Math.max(0.08, durationSec);

    if (timbre === 'sub-808') {
      // Deep punchy hip-hop / trap 808 sub bass with subtle initial pitch drop
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequencyHz * 1.35, now);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(28, frequencyHz),
        now + 0.045
      );

      // Gentle 2nd harmonic saturation so 808 reads clearly on laptop speakers
      const harm = ctx.createOscillator();
      const harmGain = ctx.createGain();
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(frequencyHz * 2, now);
      harmGain.gain.setValueAtTime(0.18, now);

      const peak = 0.36 * vel;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(peak * 0.62, now + dur * 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.14);

      osc.connect(gain);
      harm.connect(harmGain);
      harmGain.connect(gain);
      gain.connect(this.compressor);

      osc.start(now);
      harm.start(now);
      osc.stop(now + dur + 0.18);
      harm.stop(now + dur + 0.18);
      return;
    }

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc2Gain = ctx.createGain();
    const env = ctx.createGain();

    let attack = 0.012;
    let release = 0.24;
    let peak = 0.2 * vel;

    switch (timbre) {
      case 'classical-harp':
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz * 2, now);
        osc2Gain.gain.setValueAtTime(0.24, now);
        attack = 0.008;
        release = 0.34;
        peak = 0.21 * vel;
        break;
      case 'classical-piano':
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz * 2, now);
        osc1.detune.setValueAtTime(-2.5, now);
        osc2.detune.setValueAtTime(2.5, now);
        osc2Gain.gain.setValueAtTime(0.22, now);
        attack = 0.014;
        release = 0.48;
        peak = 0.22 * vel;
        break;
      case 'rap-rhodes':
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz * 3, now);
        osc2Gain.gain.setValueAtTime(0.11, now);
        attack = 0.012;
        release = 0.28;
        peak = 0.19 * vel;
        break;
      case 'trap-bell':
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz * 2.004, now);
        osc2Gain.gain.setValueAtTime(0.32, now);
        attack = 0.004;
        release = 0.42;
        peak = 0.18 * vel;
        break;
      case 'jazz-keys':
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz, now);
        osc2.detune.setValueAtTime(6.0, now);
        osc2Gain.gain.setValueAtTime(0.3, now);
        attack = 0.015;
        release = 0.3;
        peak = 0.19 * vel;
        break;
      case 'synth-arp':
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(frequencyHz, now);
        osc2.frequency.setValueAtTime(frequencyHz, now);
        osc1.detune.setValueAtTime(-6, now);
        osc2.detune.setValueAtTime(6, now);
        osc2Gain.gain.setValueAtTime(0.45, now);
        attack = 0.008;
        release = 0.22;
        peak = 0.15 * vel;
        break;
    }

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + attack);
    env.gain.exponentialRampToValueAtTime(
      Math.max(0.0005, peak * 0.42),
      now + Math.max(attack + 0.04, dur)
    );
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur + release);

    osc1.connect(env);
    osc2.connect(osc2Gain);
    osc2Gain.connect(env);
    env.connect(this.filter);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + release + 0.05);
    osc2.stop(now + dur + release + 0.05);
  }

  /**
   * Synthesizes crisp Web Audio percussion hits for Rap, Jazz, and Electronic tracks.
   */
  public playDrumHit(
    drum: 'kick' | 'snare' | 'hihat' | 'clap' | 'ride',
    velocity = 0.8
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor) return;

    const now = ctx.currentTime;
    const vel = Math.max(0.1, Math.min(1, velocity));

    if (drum === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.42 * vel, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (drum === 'snare' || drum === 'clap') {
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(drum === 'clap' ? 1650 : 1900, now);
      bp.Q.setValueAtTime(drum === 'clap' ? 1.2 : 0.8, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24 * vel, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + (drum === 'clap' ? 0.16 : 0.14)
      );

      noise.connect(bp);
      bp.connect(gain);
      gain.connect(this.compressor);
      noise.start(now);
      noise.stop(now + 0.19);

      if (drum === 'snare') {
        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(195, now);
        body.frequency.exponentialRampToValueAtTime(115, now + 0.07);
        bodyGain.gain.setValueAtTime(0.18 * vel, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        body.connect(bodyGain);
        bodyGain.connect(this.compressor);
        body.start(now);
        body.stop(now + 0.11);
      }
      return;
    }

    // hihat or ride
    bp.type = 'highpass';
    bp.frequency.setValueAtTime(drum === 'ride' ? 5200 : 7600, now);
    const decay = drum === 'ride' ? 0.18 : 0.055;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(
      (drum === 'ride' ? 0.1 : 0.11) * vel,
      now + 0.002
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.compressor);
    noise.start(now);
    noise.stop(now + decay + 0.03);
  }

  public dispose(): void {
    this.stopDrone();
    this.stopAll();
    this.noiseBuffer = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.filter = null;
    this.panner = null;
    this.compressor = null;
    this.echoSendGain = null;
    this.echoDelayL = null;
    this.echoDelayR = null;
    this.analyser = null;
    this.analyserBins = null;
    this.masterGain = null;
  }
}
