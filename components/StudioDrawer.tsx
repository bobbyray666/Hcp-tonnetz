'use client';

import React, { useState } from 'react';
import {
  Activity,
  Award,
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Ear,
  FileMusic,
  FlipHorizontal2,
  GitBranch,
  Layers,
  ListMusic,
  Play,
  Sliders,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  ArpDirection,
  CADENCE_PRESETS,
  CadencePresetId,
  CadenceStepCell,
  NegativeHarmonyResult,
  TargetChordQuality,
  VoiceLeadingBridgeResult,
} from '@/lib/algorithms';
import {
  FULL_CHORD_SPECTRUM,
  SPECTRUM_CATEGORIES,
  SpectrumChordDef,
  getSpectrumChordByIndex,
} from '@/lib/chordSpectrum';
import { EarQuizDifficulty, EarQuizQuestion } from '@/lib/earTrainer';
import {
  LATTICE_SPANS,
  LatticeSpanId,
  pitchClassToName,
} from '@/lib/hcp';
import { RecordedStep } from '@/lib/recorder';
import { SCALE_DEFINITIONS, ScaleId } from '@/lib/scales';
import { DroneMode, SynthVoicePreset } from '@/lib/synth';
import {
  ConcertReferenceHz,
  TUNING_SYSTEMS,
  TuningSystemId,
} from '@/lib/tuning';
import { PlatformProfile } from '@/lib/platform';
import { WATERMARK_DISPLAY_TEXT } from '@/lib/watermark';

export type StudioTabId = 'space' | 'spectrum' | 'synth' | 'bridge';

export interface StudioDrawerProps {
  open: boolean;
  onClose: () => void;
  // Lattice Dimensions & Key
  latticeSpan: LatticeSpanId;
  onChangeLatticeSpan: (span: LatticeSpanId) => void;
  transposeSemitones: number;
  onChangeTransposeSemitones: (semis: number) => void;
  octaveShift: number;
  onChangeOctaveShift: (oct: number) => void;
  showAxisGuides: boolean;
  onToggleAxisGuides: () => void;
  // Acoustic Tuning & 3D Scale Overlay
  tuningSystem: TuningSystemId;
  onChangeTuningSystem: (sys: TuningSystemId) => void;
  concertRefHz: ConcertReferenceHz;
  onChangeConcertRefHz: (hz: ConcertReferenceHz) => void;
  scaleId: ScaleId;
  onChangeScaleId: (scaleId: ScaleId) => void;
  scaleRootPc: number;
  onChangeScaleRootPc: (pc: number) => void;
  scaleFitLabel: string | null;
  intervalVectorLabel: string;
  tuningCentsSummary: string;
  // Synth Voice, Spatial Echo, Drone & Filter Controls
  voicePreset: SynthVoicePreset;
  onChangeVoicePreset: (preset: SynthVoicePreset) => void;
  spatialEcho: boolean;
  onToggleSpatialEcho: () => void;
  droneMode: DroneMode;
  onChangeDroneMode: (mode: DroneMode) => void;
  filterResonanceQ: number;
  onChangeFilterResonanceQ: (q: number) => void;
  masterVolume: number;
  onChangeMasterVolume: (vol: number) => void;
  audioBars: readonly number[];
  // Euclidean Arpeggiator
  arpEnabled: boolean;
  onToggleArp: () => void;
  arpHits: number;
  onChangeArpHits: (hits: number) => void;
  arpSteps: number;
  onChangeArpSteps: (steps: number) => void;
  arpDirection: ArpDirection;
  onChangeArpDirection: (dir: ArpDirection) => void;
  arpPattern: readonly boolean[];
  arpStepIndex: number | null;
  // Full Harmonic Chord Spectrum (0% Open Consonance -> 100% Chromatic Cluster)
  spectrumRootPc: number;
  onChangeSpectrumRootPc: (pc: number) => void;
  spectrumIndex: number;
  onSelectSpectrumIndex: (index: number) => void;
  isSweepingSpectrum: boolean;
  onToggleSweepSpectrum: () => void;
  spectrumLatticeMatchLabel: string | null;
  onBridgeToSpectrumChord: () => void;
  // A* Shortest Voice-Leading Bridge, Negative Harmony Mirror, Cadence Builder & Exports
  bridgeTargetRootPc: number;
  onChangeBridgeTargetRootPc: (pc: number) => void;
  bridgeTargetQuality: TargetChordQuality;
  onChangeBridgeTargetQuality: (q: TargetChordQuality) => void;
  bridgeResult: VoiceLeadingBridgeResult | null;
  isPlayingBridge: boolean;
  onComputeBridge: () => void;
  onPlayBridge: () => void;
  onJumpToBridgeStep: (stepIndex: number) => void;
  onClearBridge: () => void;
  negativeAxisRootPc: number;
  onChangeNegativeAxisRootPc: (pc: number) => void;
  negativeMirror: NegativeHarmonyResult;
  onApplyNegativeMirror: () => void;
  onBridgeToNegativeMirror: () => void;
  cadencePresetId: CadencePresetId;
  onChangeCadencePresetId: (id: CadencePresetId) => void;
  cadenceRootPc: number;
  onChangeCadenceRootPc: (pc: number) => void;
  cadenceSteps: readonly CadenceStepCell[];
  isPlayingCadence: boolean;
  onPlayCadence: () => void;
  onJumpToCadenceStep: (stepIndex: number) => void;
  onExportCadenceMidi: () => void;
  recordedSteps: readonly RecordedStep[];
  onExportRecordingJson: () => void;
  onExportMidiFile: (source: 'recorded' | 'bridge') => void;
  // Spatial Ear-Training Quiz
  earDifficulty: EarQuizDifficulty;
  onChangeEarDifficulty: (diff: EarQuizDifficulty) => void;
  earQuestion: EarQuizQuestion;
  earAnsweredId: string | null;
  earStats: { correct: number; total: number; streak: number };
  onPlayEarQuestion: () => void;
  onAnswerEarQuestion: (chordId: string) => void;
  onNextEarQuestion: () => void;
  onActiveTabChange?: (tab: StudioTabId) => void;
  platformProfile: PlatformProfile;
  onCaptureWatermarkSnapshot: () => void;
}

const VOICE_PRESETS: readonly { id: SynthVoicePreset; label: string }[] = [
  { id: 'crystal', label: 'Crystal' },
  { id: 'analog', label: 'Analog' },
  { id: 'rhodes', label: 'Rhodes' },
  { id: 'strings', label: 'Strings' },
  { id: 'bell', label: 'FM Bell' },
  { id: 'organ', label: 'Organ' },
  { id: 'sub-pad', label: 'Sub Pad' },
  { id: 'brass', label: 'Brass' },
];

const ARP_DIRECTIONS: readonly { id: ArpDirection; label: string }[] = [
  { id: 'up', label: 'Up' },
  { id: 'down', label: 'Down' },
  { id: 'pendulum', label: 'Pendulum' },
  { id: 'face-walk', label: 'Face Walk' },
];

const STUDIO_TABS: readonly { id: StudioTabId; label: string }[] = [
  { id: 'space', label: 'Space & Tune' },
  { id: 'spectrum', label: 'Spectrum' },
  { id: 'synth', label: 'Synth & Arp' },
  { id: 'bridge', label: 'Bridge & Lab' },
];

export default function StudioDrawer({
  open,
  onClose,
  latticeSpan,
  onChangeLatticeSpan,
  transposeSemitones,
  onChangeTransposeSemitones,
  octaveShift,
  onChangeOctaveShift,
  showAxisGuides,
  onToggleAxisGuides,
  tuningSystem,
  onChangeTuningSystem,
  concertRefHz,
  onChangeConcertRefHz,
  scaleId,
  onChangeScaleId,
  scaleRootPc,
  onChangeScaleRootPc,
  scaleFitLabel,
  intervalVectorLabel,
  tuningCentsSummary,
  voicePreset,
  onChangeVoicePreset,
  spatialEcho,
  onToggleSpatialEcho,
  droneMode,
  onChangeDroneMode,
  filterResonanceQ,
  onChangeFilterResonanceQ,
  masterVolume,
  onChangeMasterVolume,
  audioBars,
  arpEnabled,
  onToggleArp,
  arpHits,
  onChangeArpHits,
  arpSteps,
  onChangeArpSteps,
  arpDirection,
  onChangeArpDirection,
  arpPattern,
  arpStepIndex,
  spectrumRootPc,
  onChangeSpectrumRootPc,
  spectrumIndex,
  onSelectSpectrumIndex,
  isSweepingSpectrum,
  onToggleSweepSpectrum,
  spectrumLatticeMatchLabel,
  onBridgeToSpectrumChord,
  bridgeTargetRootPc,
  onChangeBridgeTargetRootPc,
  bridgeTargetQuality,
  onChangeBridgeTargetQuality,
  bridgeResult,
  isPlayingBridge,
  onComputeBridge,
  onPlayBridge,
  onJumpToBridgeStep,
  onClearBridge,
  negativeAxisRootPc,
  onChangeNegativeAxisRootPc,
  negativeMirror,
  onApplyNegativeMirror,
  onBridgeToNegativeMirror,
  cadencePresetId,
  onChangeCadencePresetId,
  cadenceRootPc,
  onChangeCadenceRootPc,
  cadenceSteps,
  isPlayingCadence,
  onPlayCadence,
  onJumpToCadenceStep,
  onExportCadenceMidi,
  recordedSteps,
  onExportRecordingJson,
  onExportMidiFile,
  earDifficulty,
  onChangeEarDifficulty,
  earQuestion,
  earAnsweredId,
  earStats,
  onPlayEarQuestion,
  onAnswerEarQuestion,
  onNextEarQuestion,
  onActiveTabChange,
  platformProfile,
  onCaptureWatermarkSnapshot,
}: StudioDrawerProps) {
  const [activeTab, setActiveTab] = useState<StudioTabId>('spectrum');

  const handleSelectTab = (tab: StudioTabId) => {
    setActiveTab(tab);
    onActiveTabChange?.(tab);
  };

  if (!open) return null;

  const tonicName = pitchClassToName(transposeSemitones);
  const currentSpec: SpectrumChordDef = getSpectrumChordByIndex(spectrumIndex);
  const specRootName = pitchClassToName(spectrumRootPc);
  const specChordTitle = `${specRootName}${currentSpec.suffix}`;

  return (
    <aside
      aria-label="Lattice and Harmonic Studio"
      data-testid="studio-drawer"
      className="pointer-events-auto fixed top-[max(4rem,calc(env(safe-area-inset-top)+3.5rem))] right-[max(0.75rem,env(safe-area-inset-right))] sm:right-[max(1rem,env(safe-area-inset-right))] bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+5rem))] sm:bottom-[max(13rem,calc(env(safe-area-inset-bottom)+12rem))] z-20 w-[calc(100vw-24px)] sm:w-[404px] rounded-2xl bg-[#0B0F18]/96 border border-white/12 shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Drawer Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Sliders className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-white truncate">
            Lattice &amp; Harmonic Lab
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Studio Lab"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/8 transition-colors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Studio Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Studio lab sections"
        className="grid grid-cols-4 gap-1 px-3 py-2 border-b border-white/10 bg-[#07090F] shrink-0"
      >
        {STUDIO_TABS.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectTab(t.id)}
              className={`px-1.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap truncate ${
                active
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Active Tab Content */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4 text-xs">
        {activeTab === 'space' && (
          <>
            {/* Lattice Dimensions & Key */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Lattice Dimensions &amp; Key</span>
                </h3>
                <span className="font-mono tabular-nums text-[11px] text-slate-400">
                  Key: {tonicName} (
                  {transposeSemitones >= 0
                    ? `+${transposeSemitones}`
                    : transposeSemitones}
                  )
                </span>
              </div>

              <div
                role="group"
                aria-label="Lattice spatial span"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-lg bg-[#07090F] p-1 border border-white/8"
              >
                {(['compact', 'extended', 'grand', 'hyper'] as const).map(
                  (spanId) => {
                    const preset = LATTICE_SPANS[spanId];
                    const active = latticeSpan === spanId;
                    return (
                      <button
                        key={spanId}
                        type="button"
                        onClick={() => onChangeLatticeSpan(spanId)}
                        aria-pressed={active}
                        title={preset.description}
                        className={`px-1.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                            : 'text-slate-400 hover:text-slate-200 border border-transparent'
                        }`}
                      >
                        {preset.shortLabel}
                      </button>
                    );
                  }
                )}
              </div>

              {/* Key Transposition Slider (±12 Semitones Chromatic) */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <label
                  htmlFor="transpose-slider"
                  className="text-slate-400 whitespace-nowrap"
                >
                  Transpose
                </label>
                <input
                  id="transpose-slider"
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={transposeSemitones}
                  onChange={(e) =>
                    onChangeTransposeSemitones(Number(e.target.value))
                  }
                  className="synth-slider flex-1"
                />
                <button
                  type="button"
                  onClick={() => onChangeTransposeSemitones(0)}
                  className="font-mono tabular-nums text-[11px] text-slate-300 hover:text-white px-1.5 py-0.5 rounded bg-white/5"
                  title="Reset key to C"
                >
                  {tonicName}
                </button>
              </div>

              {/* 5-Octave Register & 3D Axis Guides */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div
                  role="group"
                  aria-label="Register octave shift"
                  className="flex items-center gap-0.5 rounded-lg bg-[#07090F] p-1 border border-white/8"
                >
                  {[-2, -1, 0, 1, 2].map((oct) => (
                    <button
                      key={oct}
                      type="button"
                      onClick={() => onChangeOctaveShift(oct)}
                      aria-pressed={octaveShift === oct}
                      className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors ${
                        octaveShift === oct
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {oct === 0 ? '0' : oct > 0 ? `+${oct}` : `${oct}`}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onToggleAxisGuides}
                  aria-pressed={showAxisGuides}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${
                    showAxisGuides
                      ? 'bg-amber-500/18 border-amber-400/40 text-amber-200'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  3D Axis Guides
                </button>
              </div>
            </section>

            {/* Acoustic Tuning & Reference Frequency (8 Systems · 4 References) */}
            <section className="space-y-2.5 pt-3.5 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  Intonation &amp; Tuning System
                </h3>
                <span className="font-mono tabular-nums text-[11px] text-emerald-300">
                  {concertRefHz} Hz
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    '12-tet',
                    'just-5-limit',
                    'just-7-limit',
                    'pythagorean',
                    'meantone',
                    'edo-19',
                    'edo-31',
                    'maqam-rast',
                  ] as const
                ).map((sysId) => {
                  const meta = TUNING_SYSTEMS[sysId];
                  const active = tuningSystem === sysId;
                  return (
                    <button
                      key={sysId}
                      type="button"
                      onClick={() => onChangeTuningSystem(sysId)}
                      aria-pressed={active}
                      title={meta.description}
                      className={`px-2 py-1.5 rounded-lg border text-left text-[11px] font-medium transition-colors truncate ${
                        active
                          ? 'bg-emerald-500/18 border-emerald-400/45 text-emerald-100'
                          : 'bg-[#07090F] border-white/8 text-slate-300 hover:bg-white/6'
                      }`}
                    >
                      {meta.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  Concert Pitch
                </span>
                <div
                  role="group"
                  aria-label="Concert reference frequency"
                  className="flex items-center gap-1 rounded-lg bg-[#07090F] p-1 border border-white/8"
                >
                  {([415, 432, 440, 442] as const).map((hz) => (
                    <button
                      key={hz}
                      type="button"
                      onClick={() => onChangeConcertRefHz(hz)}
                      aria-pressed={concertRefHz === hz}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums transition-colors ${
                        concertRefHz === hz
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {hz}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                {TUNING_SYSTEMS[tuningSystem].description}
              </p>
            </section>

            {/* 3D Scale & Mode Lattice Overlay */}
            <section className="space-y-2 pt-3.5 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  3D Scale Lattice Overlay
                </h3>
                {scaleFitLabel && (
                  <span className="font-mono tabular-nums text-[11px] text-emerald-300">
                    {scaleFitLabel}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Scale overlay root note"
                  value={scaleRootPc}
                  onChange={(e) => onChangeScaleRootPc(Number(e.target.value))}
                  disabled={scaleId === 'off'}
                  className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1.5 disabled:opacity-40 shrink-0"
                >
                  {Array.from({ length: 12 }, (_, pc) => (
                    <option key={pc} value={pc}>
                      {pitchClassToName(pc)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="3D scale overlay mode"
                  value={scaleId}
                  onChange={(e) => onChangeScaleId(e.target.value as ScaleId)}
                  className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1.5 min-w-0 flex-1"
                >
                  <option value="off">Off (Show all nodes evenly)</option>
                  {SCALE_DEFINITIONS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label} — {s.mood}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Cross-Device Runtime Compatibility */}
            <section className="space-y-1.5 pt-3.5 border-t border-white/10 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">
                  Cross-Device Runtime
                </span>
                <span className="font-mono text-cyan-300">
                  {platformProfile.osLabel}
                </span>
              </div>
              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-1 text-slate-400">
                <div className="flex items-center justify-between gap-2">
                  <span>Input Mode</span>
                  <span className="font-mono text-slate-200">
                    {platformProfile.isTouchDevice
                      ? 'Touch + Gesture'
                      : 'Pointer + Keyboard'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Web MIDI</span>
                  <span
                    className={`font-mono ${
                      platformProfile.supportsWebMidi
                        ? 'text-emerald-300'
                        : 'text-slate-400'
                    }`}
                  >
                    {platformProfile.supportsWebMidi
                      ? 'Supported'
                      : 'Touch/Audio Fallback'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 pt-1 border-t border-white/6 leading-relaxed">
                  {platformProfile.midiGuidance}
                </p>
              </div>
            </section>
          </>
        )}

        {activeTab === 'spectrum' && (
          <section
            data-testid="chord-spectrum-section"
            className="space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Full Chord Spectrum</span>
              </h3>
              <span className="font-mono tabular-nums text-[11px] text-cyan-300">
                {currentSpec.spectrumPercent}% · {currentSpec.category}
              </span>
            </div>

            <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span
                      data-testid="spectrum-chord-name"
                      className="text-base font-semibold text-white font-mono"
                    >
                      {specChordTitle}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate">
                      {currentSpec.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {currentSpec.description}
                  </p>
                </div>

                <select
                  aria-label="Chord spectrum root note"
                  value={spectrumRootPc}
                  onChange={(e) =>
                    onChangeSpectrumRootPc(Number(e.target.value))
                  }
                  className="bg-[#111827] text-slate-100 text-xs font-mono rounded-md border border-white/10 px-2 py-1 shrink-0"
                >
                  {Array.from({ length: 12 }, (_, pc) => (
                    <option key={pc} value={pc}>
                      {pitchClassToName(pc)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Spectral Gradient Slider: Beginning (Open 5th) -> End (Cluster) */}
              <div className="space-y-1">
                <div
                  aria-hidden="true"
                  className="h-1.5 w-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-400 to-fuchsia-500 opacity-85"
                />
                <input
                  aria-label="Harmonic chord spectrum position"
                  data-testid="spectrum-slider"
                  type="range"
                  min={0}
                  max={FULL_CHORD_SPECTRUM.length - 1}
                  step={1}
                  value={spectrumIndex}
                  onChange={(e) =>
                    onSelectSpectrumIndex(Number(e.target.value))
                  }
                  className="synth-slider w-full"
                />
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>0% Open 5th</span>
                  <span>
                    {spectrumIndex + 1}/{FULL_CHORD_SPECTRUM.length} · Roughness{' '}
                    {currentSpec.roughness}%
                  </span>
                  <span>100% Cluster</span>
                </div>
              </div>

              {/* Audition & Sweep Controls */}
              <div className="flex items-center justify-between gap-1.5 pt-0.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectSpectrumIndex(Math.max(0, spectrumIndex - 1))
                    }
                    disabled={spectrumIndex === 0}
                    aria-label="Previous spectrum chord"
                    className="p-1.5 rounded-md bg-white/6 hover:bg-white/12 text-slate-200 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSpectrumIndex(spectrumIndex)}
                    className="px-2.5 py-1 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-100 text-[11px] font-semibold"
                  >
                    Play
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectSpectrumIndex(
                        Math.min(
                          FULL_CHORD_SPECTRUM.length - 1,
                          spectrumIndex + 1
                        )
                      )
                    }
                    disabled={spectrumIndex === FULL_CHORD_SPECTRUM.length - 1}
                    aria-label="Next spectrum chord"
                    className="p-1.5 rounded-md bg-white/6 hover:bg-white/12 text-slate-200 disabled:opacity-40"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleSweepSpectrum}
                  aria-pressed={isSweepingSpectrum}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                    isSweepingSpectrum
                      ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                      : 'bg-white/8 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  {isSweepingSpectrum ? (
                    <>
                      <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      <span>Stop Sweep</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      <span>Sweep 0→100%</span>
                    </>
                  )}
                </button>
              </div>

              {spectrumLatticeMatchLabel && (
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/8 text-[11px]">
                  <span className="text-slate-400 truncate">
                    {spectrumLatticeMatchLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onBridgeToSpectrumChord();
                      setActiveTab('bridge');
                    }}
                    className="text-emerald-300 hover:text-emerald-200 font-medium whitespace-nowrap shrink-0"
                  >
                    Bridge (A*)
                  </button>
                </div>
              )}

              {/* Complete Clickable 40-Chord Spectrum Matrix */}
              <div
                data-testid="spectrum-chord-matrix"
                className="pt-2 border-t border-white/8 space-y-2.5"
              >
                {SPECTRUM_CATEGORIES.map((category) => {
                  const items = FULL_CHORD_SPECTRUM.filter(
                    (c) => c.category === category
                  );
                  return (
                    <div key={category} className="space-y-1">
                      <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                        {category}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {items.map((item) => {
                          const active = item.index === spectrumIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onSelectSpectrumIndex(item.index)}
                              aria-pressed={active}
                              title={`${specRootName}${item.suffix} (${item.label}) · ${item.spectrumPercent}%`}
                              className={`px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors border ${
                                active
                                  ? 'bg-amber-400/25 border-amber-300/60 text-white font-semibold'
                                  : 'bg-white/4 border-white/8 text-slate-300 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              {specRootName}
                              {item.suffix}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'synth' && (
          <>
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  Synth Voice &amp; Euclidean Arp
                </h3>
                <button
                  type="button"
                  onClick={onToggleSpatialEcho}
                  aria-pressed={spatialEcho}
                  className={`px-2 py-0.5 rounded border text-[11px] font-medium transition-colors ${
                    spatialEcho
                      ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  Spatial Echo {spatialEcho ? 'On' : 'Off'}
                </button>
              </div>

              <div
                role="group"
                aria-label="Synthesizer timbre preset"
                className="flex flex-wrap gap-1"
              >
                {VOICE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChangeVoicePreset(p.id)}
                    aria-pressed={voicePreset === p.id}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors border ${
                      voicePreset === p.id
                        ? 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100'
                        : 'bg-white/4 border-white/8 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Tonic Drone Anchor, Filter Resonance (Q), Master Volume & Live Overtone Bars */}
              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-slate-300">
                    Tonic Drone ({tonicName})
                  </span>
                  <div
                    role="group"
                    aria-label="Tonic drone mode"
                    className="flex items-center gap-1 rounded-md bg-[#111827] p-0.5 border border-white/8"
                  >
                    {(
                      [
                        { id: 'off', label: 'Off' },
                        { id: 'root', label: 'Root' },
                        { id: 'fifth', label: 'Root+5th' },
                      ] as const
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onChangeDroneMode(d.id)}
                        aria-pressed={droneMode === d.id}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                          droneMode === d.id
                            ? 'bg-amber-500/25 text-amber-200'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1 text-[11px] text-slate-400">
                    <div className="flex items-center justify-between">
                      <span>Filter Q</span>
                      <span className="font-mono text-cyan-300">
                        {filterResonanceQ.toFixed(1)}
                      </span>
                    </div>
                    <input
                      aria-label="Filter resonance Q"
                      type="range"
                      min={0.6}
                      max={9.0}
                      step={0.2}
                      value={filterResonanceQ}
                      onChange={(e) =>
                        onChangeFilterResonanceQ(Number(e.target.value))
                      }
                      className="synth-slider w-full"
                    />
                  </label>

                  <label className="space-y-1 text-[11px] text-slate-400">
                    <div className="flex items-center justify-between">
                      <span>Output</span>
                      <span className="font-mono text-emerald-300">
                        {Math.round(masterVolume * 100)}%
                      </span>
                    </div>
                    <input
                      aria-label="Synthesizer master volume"
                      type="range"
                      min={0.1}
                      max={0.95}
                      step={0.05}
                      value={masterVolume}
                      onChange={(e) =>
                        onChangeMasterVolume(Number(e.target.value))
                      }
                      className="synth-slider w-full"
                    />
                  </label>
                </div>

                {/* Live 12-Band Web Audio Overtone Analyzer */}
                <div className="space-y-1 pt-0.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Activity className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                      <span>Live Harmonic Overtone Spectrum</span>
                    </span>
                    <span className="font-mono">FFT</span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-8 rounded-md bg-[#0B0F18] border border-white/6 px-1.5 py-1 flex items-end gap-1"
                  >
                    {audioBars.map((bar, i) => (
                      <span
                        key={i}
                        style={{
                          height: `${Math.max(12, Math.round(bar * 100))}%`,
                        }}
                        className="flex-1 rounded-t-sm bg-gradient-to-t from-cyan-500/70 via-sky-400/80 to-fuchsia-400 transition-[height] duration-75"
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Euclidean Arpeggiator Controls (Up to 32 Steps) */}
              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-200">
                    Euclidean Arpeggiator E({arpHits}, {arpSteps})
                  </span>
                  <button
                    type="button"
                    onClick={onToggleArp}
                    aria-pressed={arpEnabled}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      arpEnabled
                        ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
                        : 'bg-white/8 text-slate-300 hover:bg-white/14'
                    }`}
                  >
                    {arpEnabled ? 'Arp Active' : 'Enable Arp'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>Hits (k)</span>
                    <input
                      aria-label="Euclidean arp hits"
                      type="number"
                      min={1}
                      max={arpSteps}
                      value={arpHits}
                      onChange={(e) =>
                        onChangeArpHits(
                          Math.max(
                            1,
                            Math.min(arpSteps, Number(e.target.value) || 1)
                          )
                        )
                      }
                      className="w-14 bg-[#111827] border border-white/10 rounded px-1.5 py-0.5 text-right font-mono tabular-nums text-slate-100"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span>Steps (n)</span>
                    <input
                      aria-label="Euclidean arp steps"
                      type="number"
                      min={3}
                      max={32}
                      value={arpSteps}
                      onChange={(e) => {
                        const nextSteps = Math.max(
                          3,
                          Math.min(32, Number(e.target.value) || 8)
                        );
                        onChangeArpSteps(nextSteps);
                        if (arpHits > nextSteps) onChangeArpHits(nextSteps);
                      }}
                      className="w-14 bg-[#111827] border border-white/10 rounded px-1.5 py-0.5 text-right font-mono tabular-nums text-slate-100"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">Order</span>
                  <select
                    aria-label="Arpeggiator direction"
                    value={arpDirection}
                    onChange={(e) =>
                      onChangeArpDirection(e.target.value as ArpDirection)
                    }
                    className="bg-[#111827] text-slate-200 text-[11px] rounded border border-white/10 px-2 py-1"
                  >
                    {ARP_DIRECTIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  data-testid="euclidean-pattern-strip"
                  className="flex items-center gap-0.5 pt-1 overflow-x-auto"
                >
                  {arpPattern.map((isHit, idx) => {
                    const isCursor = arpStepIndex === idx;
                    return (
                      <span
                        key={idx}
                        className={`h-2.5 flex-1 min-w-[6px] rounded-sm transition-colors ${
                          isCursor
                            ? 'bg-cyan-300'
                            : isHit
                              ? 'bg-emerald-400/75'
                              : 'bg-slate-800'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Acoustic Set-Theory & Intonation Telemetry */}
            <section className="space-y-1.5 pt-3.5 border-t border-white/10 text-[11px]">
              <h3 className="text-xs font-semibold text-slate-200">
                Harmonic Physics &amp; Set Telemetry
              </h3>
              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Interval Vector (Forte)</span>
                  <span className="font-mono text-cyan-200">
                    {intervalVectorLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Intonation Offset</span>
                  <span className="font-mono text-emerald-300 truncate">
                    {tuningCentsSummary}
                  </span>
                </div>
                <p className="text-slate-500 pt-1 border-t border-white/6 leading-relaxed">
                  Click any vertex sphere in 3D or press keys{' '}
                  <span className="font-mono text-slate-300">Z X C V B N</span>{' '}
                  to pluck individual voices of the active crystal.
                </p>
              </div>
            </section>
          </>
        )}

        {activeTab === 'bridge' && (
          <>
            {/* A* Shortest Voice-Leading Bridge Finder */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <GitBranch
                    className="h-3.5 w-3.5 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>Voice-Leading Bridge (A*)</span>
                </h3>
                {bridgeResult?.found && (
                  <span className="font-mono tabular-nums text-[11px] text-emerald-300">
                    {bridgeResult.hops} hops · {bridgeResult.totalSemitoneCost}st
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Bridge target root"
                  value={bridgeTargetRootPc}
                  onChange={(e) =>
                    onChangeBridgeTargetRootPc(Number(e.target.value))
                  }
                  className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1.5 shrink-0"
                >
                  {Array.from({ length: 12 }, (_, pc) => (
                    <option key={pc} value={pc}>
                      {pitchClassToName(pc)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Bridge target chord quality"
                  value={bridgeTargetQuality}
                  onChange={(e) =>
                    onChangeBridgeTargetQuality(
                      e.target.value as TargetChordQuality
                    )
                  }
                  className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1.5 min-w-0 flex-1"
                >
                  {SPECTRUM_CATEGORIES.map((category) => (
                    <optgroup key={category} label={category}>
                      {FULL_CHORD_SPECTRUM.filter(
                        (c) => c.category === category
                      ).map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.suffix || 'maj'} · {c.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={onComputeBridge}
                  className="px-2.5 py-1.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-semibold whitespace-nowrap shrink-0 transition-colors"
                >
                  Find Bridge
                </button>
              </div>

              {bridgeResult && (
                <div
                  data-testid="bridge-results"
                  className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2"
                >
                  {!bridgeResult.found ? (
                    <p className="text-slate-400">
                      No reachable chord match in current span. Try Extended or
                      Grand lattice.
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-1">
                        {bridgeResult.steps.map((st, idx) => (
                          <button
                            key={`${st.cell.id}-${idx}`}
                            type="button"
                            onClick={() => onJumpToBridgeStep(idx)}
                            className="px-2 py-1 rounded bg-white/6 hover:bg-emerald-500/20 border border-white/10 text-[11px] font-mono text-slate-200 transition-colors"
                          >
                            {idx > 0 ? `→ ${st.chordName}` : st.chordName}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={onPlayBridge}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                              isPlayingBridge
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 hover:bg-emerald-500/30'
                            }`}
                          >
                            {isPlayingBridge ? (
                              <>
                                <Square
                                  className="h-3 w-3 fill-current"
                                  aria-hidden="true"
                                />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Play
                                  className="h-3 w-3 fill-current"
                                  aria-hidden="true"
                                />
                                <span>Play Bridge</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onExportMidiFile('bridge')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/6 hover:bg-white/12 border border-white/10 text-[11px] text-slate-200"
                            title="Export this voice-leading bridge as a Standard MIDI File (.mid)"
                          >
                            <FileMusic
                              className="h-3 w-3 text-cyan-300"
                              aria-hidden="true"
                            />
                            <span>.MID</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={onClearBridge}
                          className="text-[11px] text-slate-400 hover:text-slate-200"
                        >
                          Clear
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </section>

            {/* Negative Harmony Polarity Mirror */}
            <section
              data-testid="negative-harmony-section"
              className="space-y-2 pt-3.5 border-t border-white/10"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <FlipHorizontal2
                    className="h-3.5 w-3.5 text-fuchsia-400"
                    aria-hidden="true"
                  />
                  <span>Negative Harmony Mirror</span>
                </h3>
                <select
                  aria-label="Negative harmony tonal axis"
                  value={negativeAxisRootPc}
                  onChange={(e) =>
                    onChangeNegativeAxisRootPc(Number(e.target.value))
                  }
                  className="bg-[#111827] text-slate-200 text-[11px] rounded border border-white/10 px-2 py-0.5"
                >
                  {Array.from({ length: 12 }, (_, pc) => (
                    <option key={pc} value={pc}>
                      Axis: {pitchClassToName(pc)}/{pitchClassToName((pc + 7) % 12)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-slate-300 truncate">
                    {negativeMirror.sourceChordName} ⇄{' '}
                    <strong className="text-fuchsia-300">
                      {negativeMirror.mirrorChordName}
                    </strong>
                  </span>
                  <span className="font-mono text-slate-400 shrink-0">
                    {negativeMirror.matchPercent}% match
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onApplyNegativeMirror}
                    className="flex-1 px-2.5 py-1.5 rounded-md bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-fuchsia-100 text-[11px] font-semibold transition-colors"
                  >
                    Mirror Polarity
                  </button>
                  <button
                    type="button"
                    onClick={onBridgeToNegativeMirror}
                    className="px-2.5 py-1.5 rounded-md bg-white/6 hover:bg-white/12 border border-white/10 text-slate-200 text-[11px] font-medium transition-colors"
                  >
                    A* Bridge
                  </button>
                </div>
              </div>
            </section>

            {/* Cadence & Progression Generator */}
            <section
              data-testid="cadence-generator-section"
              className="space-y-2 pt-3.5 border-t border-white/10"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <ListMusic
                    className="h-3.5 w-3.5 text-amber-400"
                    aria-hidden="true"
                  />
                  <span>Cadence Progression Builder</span>
                </h3>
                <select
                  aria-label="Cadence root key"
                  value={cadenceRootPc}
                  onChange={(e) => onChangeCadenceRootPc(Number(e.target.value))}
                  className="bg-[#111827] text-slate-200 text-[11px] font-mono rounded border border-white/10 px-2 py-0.5"
                >
                  {Array.from({ length: 12 }, (_, pc) => (
                    <option key={pc} value={pc}>
                      Key: {pitchClassToName(pc)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2">
                <select
                  aria-label="Cadence preset"
                  value={cadencePresetId}
                  onChange={(e) =>
                    onChangeCadencePresetId(e.target.value as CadencePresetId)
                  }
                  className="w-full bg-[#111827] text-slate-200 text-[11px] rounded border border-white/10 px-2 py-1"
                >
                  {CADENCE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-4 gap-1">
                  {cadenceSteps.map((cs) => (
                    <button
                      key={`${cs.numeral}-${cs.index}`}
                      type="button"
                      onClick={() => onJumpToCadenceStep(cs.index)}
                      title={`${cs.numeral} → ${cs.chordName} (${cs.chordQuality})`}
                      className="px-1.5 py-1 rounded bg-white/5 hover:bg-amber-500/20 border border-white/10 text-left transition-colors"
                    >
                      <div className="text-[10px] text-amber-300 font-mono truncate">
                        {cs.numeral}
                      </div>
                      <div className="text-[11px] text-slate-100 font-mono font-semibold truncate">
                        {cs.chordName}
                      </div>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onPlayCadence}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                      isPlayingCadence
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-amber-500/20 text-amber-100 border border-amber-400/40 hover:bg-amber-500/30'
                    }`}
                  >
                    {isPlayingCadence ? (
                      <>
                        <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>Stop Cadence</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>Play Cadence</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onExportCadenceMidi}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-white/6 hover:bg-white/12 border border-white/10 text-[11px] text-slate-200"
                    title="Export this cadence progression as a Standard MIDI File (.mid)"
                  >
                    <FileMusic className="h-3 w-3 text-cyan-300" aria-hidden="true" />
                    <span>.MID</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Interactive Spatial Ear-Training Quiz */}
            <section
              data-testid="ear-trainer-section"
              className="space-y-2.5 pt-3.5 border-t border-white/10"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Ear className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Ear-Training Lab</span>
                </h3>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] text-amber-300">
                  <Award className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {earStats.correct}/{earStats.total} · Streak{' '}
                    {earStats.streak}
                  </span>
                </span>
              </div>

              <div className="rounded-xl bg-[#07090F] border border-white/8 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <select
                    aria-label="Ear training difficulty"
                    value={earDifficulty}
                    onChange={(e) =>
                      onChangeEarDifficulty(e.target.value as EarQuizDifficulty)
                    }
                    className="bg-[#111827] text-slate-200 text-[11px] rounded border border-white/10 px-2 py-1"
                  >
                    <option value="foundation">Foundation Triads</option>
                    <option value="jazz">Jazz Extensions</option>
                    <option value="full-spectrum">Full 40-Chord Spectrum</option>
                  </select>

                  <button
                    type="button"
                    onClick={onPlayEarQuestion}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-100 text-[11px] font-semibold"
                  >
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>Listen</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {earQuestion.options.map((opt) => {
                    const isAnswered = earAnsweredId !== null;
                    const isCorrectOpt = opt.id === earQuestion.targetChord.id;
                    const isUserPick = opt.id === earAnsweredId;

                    let styleClass =
                      'bg-white/4 border-white/8 text-slate-200 hover:bg-white/10';
                    if (isAnswered) {
                      if (isCorrectOpt) {
                        styleClass =
                          'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-semibold';
                      } else if (isUserPick) {
                        styleClass =
                          'bg-rose-500/25 border-rose-400 text-rose-100';
                      } else {
                        styleClass = 'bg-white/3 border-white/6 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => onAnswerEarQuestion(opt.id)}
                        className={`px-2 py-1.5 rounded-md border text-left transition-colors ${styleClass}`}
                      >
                        <div className="font-mono text-[11px]">
                          {pitchClassToName(earQuestion.rootPc)}
                          {opt.suffix}
                        </div>
                        <div className="text-[10px] opacity-75 truncate">
                          {opt.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {earAnsweredId && (
                  <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                    <span
                      className={
                        earAnsweredId === earQuestion.targetChord.id
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                      }
                    >
                      {earAnsweredId === earQuestion.targetChord.id
                        ? `Correct! ${earQuestion.chordLabel}`
                        : `Answer: ${earQuestion.chordLabel} (${earQuestion.targetChord.label})`}
                    </span>
                    <button
                      type="button"
                      onClick={onNextEarQuestion}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/16 text-white font-medium"
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* DAW & Research Progression Exports */}
            <section className="space-y-2 pt-3.5 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-slate-200">
                  DAW &amp; Knowledge Exports
                </h3>
                <span className="text-[10px] font-mono text-emerald-300/90">
                  Signed Watermark
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={recordedSteps.length === 0}
                  onClick={() => onExportMidiFile('recorded')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-cyan-500/18 hover:bg-cyan-500/28 border border-cyan-400/35 text-cyan-100 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <FileMusic className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export .MID ({recordedSteps.length})</span>
                </button>
                <button
                  type="button"
                  disabled={recordedSteps.length === 0}
                  onClick={onExportRecordingJson}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/6 hover:bg-white/12 border border-white/10 text-slate-200 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>JSON</span>
                </button>
              </div>
              <button
                type="button"
                onClick={onCaptureWatermarkSnapshot}
                className="w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-cyan-500/12 hover:bg-cyan-500/22 border border-cyan-400/30 text-cyan-100 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Camera className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                  <span>Save Watermarked 3D Snapshot (.PNG)</span>
                </span>
                <span className="text-[10px] font-mono text-cyan-300/80 shrink-0">
                  .png
                </span>
              </button>
              <a
                href={`${
                  process.env.NEXT_PUBLIC_BASE_PATH?.trim() &&
                  process.env.NEXT_PUBLIC_BASE_PATH.trim() !== '/'
                    ? `/${process.env.NEXT_PUBLIC_BASE_PATH.trim().replace(/^\/+|\/+$/g, '')}`
                    : ''
                }/hcp-tonnetz-notebooklm.md`}
                download="hcp-tonnetz-notebooklm.md"
                className="w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-indigo-100 transition-colors"
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Download className="h-3.5 w-3.5 shrink-0 text-indigo-300" aria-hidden="true" />
                  <span>Download NotebookLM Source &amp; Formulas (.MD)</span>
                </span>
                <span className="text-[10px] font-mono text-indigo-300/80 shrink-0">
                  .md
                </span>
              </a>
              <p className="text-[10px] font-mono text-slate-500 pt-0.5 truncate">
                {WATERMARK_DISPLAY_TEXT}
              </p>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
