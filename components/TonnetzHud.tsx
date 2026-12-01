'use client';

import React from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Crosshair,
  Eye,
  EyeOff,
  Hexagon,
  LocateFixed,
  Music,
  Orbit,
  Piano,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Square,
  Trash2,
  Triangle,
  Vibrate,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  OfflineIndicator,
  PWAInstallControl,
} from '@/components/PWAInstallControl';
import { HarmonicTransitionAnalysis } from '@/lib/algorithms';
import { PlatformProfile } from '@/lib/platform';
import {
  AdjacentCellOption,
  AudioSpatialParams,
  ChordAnalysis,
  HarmonicMode,
  HcpCell,
  VertexNoteInfo,
} from '@/lib/hcp';
import {
  MidiConnectionStatus,
  MidiDeviceDescriptor,
} from '@/lib/midi';
import { MidiMappingMode } from '@/lib/midiService';
import {
  RecordedStep,
  formatTimelineTime,
  getTotalRecordingDurationMs,
} from '@/lib/recorder';
import {
  ActiveSongNodeVisual,
  ResolvedSongChordStep,
  SongDefinition,
  getSongDurationMs,
} from '@/lib/songs';

export interface TonnetzHudProps {
  currentCell: HcpCell;
  chord: ChordAnalysis;
  sharedPitchClasses: number;
  hasPreviousCell: boolean;
  retainedPitchClasses: ReadonlySet<number>;
  audioParams: AudioSpatialParams;
  adjacentOptions: readonly AdjacentCellOption[];
  hoveredAdjacent: AdjacentCellOption | null;
  mode: HarmonicMode;
  bpm: number;
  isAutoWalking: boolean;
  isMuted: boolean;
  hapticsEnabled: boolean;
  hapticsSupported: boolean;
  dockCollapsed: boolean;
  infoCollapsed: boolean;
  zenMode: boolean;
  autoRotateCamera: boolean;
  followActiveCell: boolean;
  trailCount: number;
  // Recorder & visual timeline props
  isRecording: boolean;
  isPlayingBack: boolean;
  recordedSteps: readonly RecordedStep[];
  playbackStepIndex: number | null;
  playbackElapsedMs: number;
  // Web MIDI props
  midiStatus: MidiConnectionStatus;
  midiDevices: readonly MidiDeviceDescriptor[];
  selectedMidiDeviceId: string;
  midiMappingMode: MidiMappingMode;
  midiSustainActive: boolean;
  lastMidiDisplay: string | null;
  // Multi-genre Song Player props
  songs: readonly SongDefinition[];
  selectedSongId: string;
  isPlayingSong: boolean;
  songChordSteps: readonly ResolvedSongChordStep[];
  activeSongStepIndex: number | null;
  songElapsedBeats: number;
  activeSongNodes: readonly ActiveSongNodeVisual[];
  // Algorithmic & Expanded Lattice props
  studioOpen: boolean;
  harmonicAnalysis: HarmonicTransitionAnalysis;
  totalTransposeSemitones: number;
  latticeSpanLabel: string;
  tuningLabel: string;
  scaleBadgeLabel: string | null;
  platformProfile: PlatformProfile;
  activePluckedVertexKey: string | null;
  activeSpectrumReadout: string | null;
  // Handlers
  onToggleStudio: () => void;
  onPluckNote: (note: VertexNoteInfo) => void;
  onToggleAutoWalk: () => void;
  onStepNext: () => void;
  onChangeMode: (mode: HarmonicMode) => void;
  onChangeBpm: (bpm: number) => void;
  onToggleMute: () => void;
  onToggleHaptics: () => void;
  onResetCamera: () => void;
  onFocusActiveCell: () => void;
  onToggleAutoRotateCamera: () => void;
  onToggleFollowActiveCell: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetOrigin: () => void;
  onToggleDock: () => void;
  onToggleInfoCollapsed: () => void;
  onToggleZenMode: () => void;
  onSelectAdjacentCell: (cell: HcpCell) => void;
  onHoverAdjacentOption: (option: AdjacentCellOption | null) => void;
  onToggleRecord: () => void;
  onTogglePlayback: () => void;
  onClearRecording: () => void;
  onJumpToRecordedStep: (step: RecordedStep) => void;
  onConnectMidi: () => void;
  onSelectMidiDevice: (deviceId: string) => void;
  onChangeMidiMappingMode: (mappingMode: MidiMappingMode) => void;
  onSelectSong: (songId: string) => void;
  onTogglePlaySong: () => void;
  onJumpToSongStep: (stepIndex: number) => void;
  onCaptureWatermarkSnapshot: () => void;
}

const MODE_OPTIONS: readonly {
  readonly id: HarmonicMode;
  readonly label: string;
  readonly hint: string;
}[] = [
  { id: 'diatonic', label: 'Diatonic', hint: 'm7 / 6' },
  { id: 'jazz', label: 'Jazz', hint: '7 / alt' },
  { id: 'maj7', label: 'Maj7', hint: 'maj7 / m9' },
];

export default function TonnetzHud({
  currentCell,
  chord,
  sharedPitchClasses,
  hasPreviousCell,
  retainedPitchClasses,
  audioParams,
  adjacentOptions,
  hoveredAdjacent,
  mode,
  bpm,
  isAutoWalking,
  isMuted,
  hapticsEnabled,
  hapticsSupported,
  dockCollapsed,
  infoCollapsed,
  zenMode,
  autoRotateCamera,
  followActiveCell,
  trailCount,
  isRecording,
  isPlayingBack,
  recordedSteps,
  playbackStepIndex,
  playbackElapsedMs,
  midiStatus,
  midiDevices,
  selectedMidiDeviceId,
  midiMappingMode,
  midiSustainActive,
  lastMidiDisplay,
  songs,
  selectedSongId,
  isPlayingSong,
  songChordSteps,
  activeSongStepIndex,
  songElapsedBeats,
  activeSongNodes,
  studioOpen,
  harmonicAnalysis,
  totalTransposeSemitones,
  latticeSpanLabel,
  tuningLabel,
  scaleBadgeLabel,
  platformProfile,
  activePluckedVertexKey,
  activeSpectrumReadout,
  onToggleStudio,
  onPluckNote,
  onToggleAutoWalk,
  onStepNext,
  onChangeMode,
  onChangeBpm,
  onToggleMute,
  onToggleHaptics,
  onResetCamera,
  onFocusActiveCell,
  onToggleAutoRotateCamera,
  onToggleFollowActiveCell,
  onZoomIn,
  onZoomOut,
  onResetOrigin,
  onToggleDock,
  onToggleInfoCollapsed,
  onToggleZenMode,
  onSelectAdjacentCell,
  onHoverAdjacentOption,
  onToggleRecord,
  onTogglePlayback,
  onClearRecording,
  onJumpToRecordedStep,
  onConnectMidi,
  onSelectMidiDevice,
  onChangeMidiMappingMode,
  onSelectSong,
  onTogglePlaySong,
  onJumpToSongStep,
  onCaptureWatermarkSnapshot,
}: TonnetzHudProps) {
  const isTet = currentCell.type === 'tetrahedron';
  const [cx, cy, cz] = currentCell.centroid;
  const panPercent = Math.round(Math.abs(audioParams.stereoPan) * 100);
  const panLabel =
    Math.abs(audioParams.stereoPan) < 0.04
      ? 'Center'
      : audioParams.stereoPan > 0
        ? `R ${panPercent}%`
        : `L ${panPercent}%`;

  const totalRecordingMs = getTotalRecordingDurationMs(recordedSteps);
  const playheadPercent =
    totalRecordingMs > 0
      ? Math.min(100, (playbackElapsedMs / totalRecordingMs) * 100)
      : 0;

  const selectedSong = songs.find((s) => s.id === selectedSongId) ?? songs[0];
  const songTotalMs = selectedSong ? getSongDurationMs(selectedSong, bpm) : 0;
  const songElapsedMs = selectedSong
    ? Math.round((songElapsedBeats * 60 * 1000) / Math.max(30, bpm))
    : 0;
  const songPlayheadPercent =
    selectedSong && selectedSong.totalBeats > 0
      ? Math.min(100, (songElapsedBeats / selectedSong.totalBeats) * 100)
      : 0;
  const showSongTimeline = isPlayingSong && !isRecording && !isPlayingBack;

  if (zenMode) {
    return (
      <div
        data-testid="zen-hud-overlay"
        className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between hud-safe-inset"
      >
        <div className="flex items-start justify-end">
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-xl bg-[#0B0F18]/85 border border-white/12 px-2 py-1.5 shadow-xl">
            <span
              data-testid="detected-chord"
              className={`px-1.5 text-xs font-semibold font-mono ${
                isTet ? 'text-cyan-300' : 'text-amber-300'
              }`}
            >
              {chord.name}
            </span>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              {chord.quality}
            </span>
            <div className="h-3.5 w-px bg-white/10 mx-0.5" aria-hidden="true" />
            <button
              type="button"
              onClick={onFocusActiveCell}
              aria-label="Focus active cell"
              title="Focus Active Cell (F)"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onZoomIn}
              aria-label="Zoom in 3D graph"
              title="Zoom In (+)"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onZoomOut}
              aria-label="Zoom out 3D graph"
              title="Zoom Out (-)"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleAutoRotateCamera}
              aria-pressed={autoRotateCamera}
              aria-label="Toggle 3D auto-orbit"
              title="Auto-Orbit 3D Crystal"
              className={`p-1.5 rounded-lg transition-colors ${
                autoRotateCamera
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onCaptureWatermarkSnapshot}
              aria-label="Save watermarked 3D snapshot"
              title="Save Watermarked 3D PNG Snapshot"
              className="p-1.5 rounded-lg text-slate-300 hover:text-cyan-200 hover:bg-white/10 transition-colors"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="toggle-zen-mode"
              onClick={onToggleZenMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-100 text-xs font-medium transition-colors"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show UI (H)</span>
            </button>
          </div>
        </div>

        {hoveredAdjacent && (
          <div className="flex justify-center pb-2">
            <div className="rounded-full bg-[#0B0F18]/90 border border-white/12 px-3.5 py-1 text-xs shadow-lg">
              <span className="text-slate-400">Click to jump → </span>
              <strong
                className={
                  hoveredAdjacent.cell.type === 'tetrahedron'
                    ? 'text-cyan-300 font-semibold'
                    : 'text-amber-300 font-semibold'
                }
              >
                {hoveredAdjacent.chord.name}
              </strong>
              <span className="text-slate-400">
                {' '}
                · {hoveredAdjacent.sharedTones} shared
              </span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between hud-safe-inset">
      {/* Top Row: Collapsible Harmonic Readout (Top-Left) + MIDI & 3D Camera Controls (Top-Right) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-start justify-between gap-2 sm:gap-3">
        {/* Top-Left Collapsible Harmonic Telemetry HUD */}
        <section
          aria-label="Active harmonic cell readout"
          data-testid="harmonic-hud"
          data-cell-type={currentCell.type}
          data-chord-name={chord.name}
          data-mode={mode}
          className={`pointer-events-auto rounded-xl bg-[#0B0F18]/92 border border-white/10 shadow-2xl transition-all ${
            infoCollapsed
              ? 'w-full sm:w-auto sm:min-w-[230px] px-3 py-2'
              : 'w-full sm:w-[312px] p-3 sm:p-4'
          }`}
        >
          {/* Brand + Mode + Info Collapse Toggle */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-semibold tracking-tight text-slate-200 whitespace-nowrap">
                HCP Tonnetz
              </h1>
              {infoCollapsed && (
                <span
                  data-testid="detected-chord"
                  className={`font-mono font-semibold text-sm truncate ${
                    isTet ? 'text-cyan-300' : 'text-amber-300'
                  }`}
                >
                  {chord.name}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {!infoCollapsed && (
                <span className="font-mono tabular-nums text-slate-400 whitespace-nowrap truncate">
                  {mode === 'diatonic'
                    ? 'Diatonic'
                    : mode === 'jazz'
                      ? 'Jazz'
                      : 'Maj7'}
                  {totalTransposeSemitones !== 0 &&
                    ` · ${totalTransposeSemitones > 0 ? `+${totalTransposeSemitones}` : totalTransposeSemitones}st`}
                  {' · '}
                  {trailCount}/6 trail
                </span>
              )}
              {infoCollapsed && (
                <span className="text-[11px] text-slate-400 truncate max-w-[110px]">
                  {chord.quality}
                </span>
              )}
              <button
                type="button"
                data-testid="toggle-info-hud"
                onClick={onToggleInfoCollapsed}
                aria-expanded={!infoCollapsed}
                aria-label={
                  infoCollapsed
                    ? 'Expand harmonic telemetry panel'
                    : 'Collapse harmonic telemetry panel'
                }
                title={
                  infoCollapsed
                    ? 'Expand harmonic details'
                    : 'Collapse details to view more 3D graph'
                }
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                {infoCollapsed ? (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {!infoCollapsed && (
            <>
              {/* Cell Type + Voice Count */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <div
                  className={`flex items-center gap-1.5 text-xs font-semibold tracking-wider ${
                    isTet ? 'text-cyan-400' : 'text-amber-400'
                  }`}
                >
                  {isTet ? (
                    <Triangle
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Hexagon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{isTet ? 'TETRAHEDRON' : 'OCTAHEDRON'}</span>
                </div>
                <span className="text-xs text-slate-400 font-mono tabular-nums">
                  {currentCell.vertices.length} vertices
                </span>
              </div>

              {/* Detected Chord Name & Quality */}
              <div className="mt-1.5 flex items-baseline justify-between gap-2">
                <p
                  data-testid="detected-chord"
                  className="text-2xl sm:text-3xl font-semibold tracking-tight text-white truncate"
                >
                  {chord.name}
                </p>
                <span className="text-xs text-slate-400 truncate">
                  {chord.quality}
                </span>
              </div>

          {/* Individual Note Names (unboxed clickable monospace voices) */}
          <div
            data-testid="active-notes"
            className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs tabular-nums"
          >
            {chord.notes.map((n, idx) => {
              const retained =
                hasPreviousCell && retainedPitchClasses.has(n.pitchClass);
              const isPlucked = activePluckedVertexKey === n.key;
              return (
                <React.Fragment key={n.key}>
                  <button
                    type="button"
                    onClick={() => onPluckNote(n)}
                    className={`cursor-pointer py-1 px-0.5 transition-colors hover:text-cyan-300 focus:outline-none focus:underline ${
                      isPlucked
                        ? 'text-cyan-300 font-semibold underline underline-offset-4'
                        : retained
                          ? 'text-emerald-300 font-medium'
                          : 'text-slate-100 font-medium'
                    }`}
                    title={
                      retained
                        ? `Tap or click to pluck ${n.fullName} (shared tone retained)`
                        : `Tap or click to pluck ${n.fullName}`
                    }
                  >
                    {n.fullName}
                  </button>
                  {idx < chord.notes.length - 1 && (
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Hairline Divider + Shared Tones, Voice-Leading, Tension, Centroid & Synth Params */}
          <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Common tones</span>
              <span
                data-testid="shared-tones"
                className="font-mono tabular-nums text-slate-200"
              >
                {hasPreviousCell
                  ? `${sharedPitchClasses} retained`
                  : 'Start cell'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Voice-Lead</span>
              <span
                data-testid="voice-leading-readout"
                className="font-mono tabular-nums text-slate-200 truncate"
              >
                {harmonicAnalysis.l1VoiceLeadingSemitones}st ·{' '}
                {harmonicAnalysis.transformLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Tension</span>
              <span
                data-testid="tension-readout"
                className="font-mono tabular-nums text-slate-200"
              >
                {harmonicAnalysis.tensionEnergy}% ·{' '}
                {harmonicAnalysis.consonanceScore}% cons.
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 [@media(max-height:500px)]:hidden">
              <span className="text-slate-400">3D Centroid</span>
              <span
                data-testid="centroid-coords"
                className="font-mono tabular-nums text-slate-200"
              >
                {cx.toFixed(2)}, {cy.toFixed(2)}, {cz.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 [@media(max-height:500px)]:hidden">
              <span className="text-slate-400">LPF / Pan</span>
              <span className="font-mono tabular-nums text-slate-300">
                {(audioParams.filterCutoffHz / 1000).toFixed(2)} kHz · {panLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 [@media(max-height:500px)]:hidden">
              <span className="text-slate-400 whitespace-nowrap shrink-0">
                Lattice
              </span>
              <span className="font-mono tabular-nums text-slate-300 truncate">
                {latticeSpanLabel} · {tuningLabel}
              </span>
            </div>

            {scaleBadgeLabel && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Scale Fit</span>
                <span className="font-mono tabular-nums text-emerald-300 truncate">
                  {scaleBadgeLabel}
                </span>
              </div>
            )}
          </div>

          {/* Active Full-Spectrum Audition / Sweep Status */}
          {activeSpectrumReadout && !isPlayingSong && (
            <div
              data-testid="active-spectrum-status"
              className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs"
            >
              <span className="text-amber-300 font-medium truncate">
                {activeSpectrumReadout}
              </span>
            </div>
          )}

          {/* Live Song Playback Indicator inside HUD */}
          {isPlayingSong && selectedSong && (
            <div
              data-testid="active-song-status"
              className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs"
            >
              <span className="text-fuchsia-300 font-medium truncate">
                {selectedSong.genre} · {selectedSong.title}
              </span>
              <span className="font-mono tabular-nums text-cyan-200 whitespace-nowrap shrink-0">
                {activeSongNodes.length > 0
                  ? activeSongNodes
                      .slice(0, 3)
                      .map((n) => n.fullName)
                      .join(' ')
                  : `Bar ${(activeSongStepIndex ?? 0) + 1}/${songChordSteps.length}`}
              </span>
            </div>
          )}

              {/* Live Hover Preview for Adjacent 3D Cell */}
              {hoveredAdjacent && (
                <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400 truncate">
                    Jump →{' '}
                    <strong
                      className={
                        hoveredAdjacent.cell.type === 'tetrahedron'
                          ? 'text-cyan-300 font-medium'
                          : 'text-amber-300 font-medium'
                      }
                    >
                      {hoveredAdjacent.chord.name}
                    </strong>
                  </span>
                  <span className="font-mono tabular-nums text-emerald-300 whitespace-nowrap">
                    {hoveredAdjacent.sharedTones} shared
                  </span>
                </div>
              )}
            </>
          )}
        </section>

        {/* Top-Right Compact MIDI Selector & Spatial Utilities */}
        <div className="pointer-events-auto flex flex-col items-stretch sm:items-end gap-1.5 min-w-0">
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-between lg:justify-start gap-1.5 rounded-xl bg-[#0B0F18]/92 border border-white/10 p-1.5 shadow-xl max-w-full">
            {/* Web MIDI Device Dropdown */}
            <div className="flex items-center gap-1.5 pl-1 min-w-0">
              <Piano
                className={`h-3.5 w-3.5 shrink-0 ${
                  midiStatus === 'connected' && midiDevices.length > 0
                    ? 'text-cyan-400'
                    : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <select
                aria-label="MIDI input device"
                value={selectedMidiDeviceId}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__connect__') {
                    onConnectMidi();
                  } else {
                    onSelectMidiDevice(val);
                  }
                }}
                disabled={midiStatus === 'unsupported'}
                title={
                  midiStatus === 'unsupported'
                    ? platformProfile.midiGuidance
                    : 'Select Web MIDI input device'
                }
                className="bg-[#111827] text-slate-200 text-xs rounded-md border border-white/10 px-2 py-1 max-w-[116px] sm:max-w-[170px] focus:outline-none focus:ring-1 focus:ring-cyan-400"
              >
                {midiStatus === 'unsupported' ? (
                  <option value="all">
                    {platformProfile.os === 'ios' ? 'Touch Audio' : 'MIDI N/A'}
                  </option>
                ) : midiStatus === 'idle' || midiStatus === 'denied' ? (
                  <>
                    <option value="all">
                      {midiStatus === 'denied'
                        ? 'MIDI blocked'
                        : 'MIDI: Not connected'}
                    </option>
                    <option value="__connect__">Scan MIDI devices…</option>
                  </>
                ) : midiStatus === 'requesting' ? (
                  <option value="all">Scanning MIDI…</option>
                ) : midiDevices.length === 0 ? (
                  <option value="all">All MIDI (0 connected)</option>
                ) : (
                  <>
                    <option value="all">
                      All MIDI ({midiDevices.length})
                    </option>
                    {midiDevices.map((dev) => (
                      <option key={dev.id} value={dev.id}>
                        {dev.name}
                      </option>
                    ))}
                  </>
                )}
              </select>

              {(midiStatus === 'idle' || midiStatus === 'denied') && (
                <button
                  type="button"
                  onClick={onConnectMidi}
                  className="px-2 py-1 text-[11px] font-medium text-cyan-200 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 rounded-md transition-colors whitespace-nowrap"
                >
                  {midiStatus === 'denied' ? 'Retry' : 'Enable'}
                </button>
              )}

              <select
                aria-label="MIDI frequency mapping mode"
                value={midiMappingMode}
                onChange={(e) =>
                  onChangeMidiMappingMode(e.target.value as MidiMappingMode)
                }
                title="How incoming MIDI keys map to the active lattice cell's frequencies"
                className="hidden sm:block bg-[#111827] text-cyan-200 text-[11px] font-medium rounded-md border border-cyan-500/25 px-2 py-1 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              >
                <option value="voicing">Map: Cell Voicing</option>
                <option value="nearest">Map: Nearest Tone</option>
                <option value="chromatic">Map: Direct Hz</option>
              </select>
            </div>

            <div className="hidden lg:block h-4 w-px bg-white/10" aria-hidden="true" />

            <div className="flex items-center gap-1 shrink-0">
              {/* Haptics toggle */}
              <button
                type="button"
                onClick={onToggleHaptics}
                aria-label={
                  hapticsEnabled
                    ? 'Disable haptic feedback'
                    : 'Enable haptic feedback'
                }
                aria-pressed={hapticsEnabled}
                title={
                  hapticsSupported
                    ? hapticsEnabled
                      ? 'Haptics On (Tet: 16ms · Oct: 18/28/26ms)'
                      : 'Haptics Off'
                    : platformProfile.hapticGuidance
                }
                className={`p-1.5 rounded-lg transition-colors ${
                  hapticsEnabled && hapticsSupported
                    ? 'text-cyan-300 bg-cyan-500/15'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Vibrate className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Focus Active Cell (F) */}
              <button
                type="button"
                onClick={onFocusActiveCell}
                aria-label="Focus 3D camera on active cell"
                title="Focus Active Cell (F or double-click canvas)"
                className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-200 hover:bg-white/5 transition-colors"
              >
                <Crosshair className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Follow Active Cell Toggle */}
              <button
                type="button"
                onClick={onToggleFollowActiveCell}
                aria-label={
                  followActiveCell
                    ? 'Disable camera follow active cell'
                    : 'Enable camera follow active cell'
                }
                aria-pressed={followActiveCell}
                title={
                  followActiveCell
                    ? 'Camera Follows Active Cell (On)'
                    : 'Camera Follows Active Cell (Off)'
                }
                className={`p-1.5 rounded-lg transition-colors ${
                  followActiveCell
                    ? 'text-cyan-300 bg-cyan-500/15'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                }`}
              >
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Auto-Orbit Toggle */}
              <button
                type="button"
                onClick={onToggleAutoRotateCamera}
                aria-label={
                  autoRotateCamera
                    ? 'Pause 3D auto-orbit'
                    : 'Start 3D auto-orbit'
                }
                aria-pressed={autoRotateCamera}
                title={
                  autoRotateCamera ? 'Pause 3D Auto-Orbit' : 'Auto-Orbit 3D Crystal'
                }
                className={`p-1.5 rounded-lg transition-colors ${
                  autoRotateCamera
                    ? 'text-amber-300 bg-amber-500/15'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                }`}
              >
                <Orbit className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Zoom In / Out */}
              <button
                type="button"
                onClick={onZoomIn}
                aria-label="Zoom in 3D graph"
                title="Zoom In (+)"
                className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onZoomOut}
                aria-label="Zoom out 3D graph"
                title="Zoom Out (-)"
                className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Reset Camera */}
              <button
                type="button"
                onClick={onResetCamera}
                aria-label="Reset 3D camera view"
                title="Reset Camera (R)"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Reset Lattice to Initial Tetrahedron */}
              <button
                type="button"
                onClick={onResetOrigin}
                aria-label="Reset to starting tetrahedron"
                title="Reset to Starting Tetrahedron"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5 transition-colors shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Watermarked 3D PNG Snapshot */}
              <button
                type="button"
                data-testid="capture-watermark-snapshot"
                onClick={onCaptureWatermarkSnapshot}
                aria-label="Save watermarked 3D PNG snapshot"
                title="Save Watermarked 3D PNG Snapshot"
                className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-200 hover:bg-white/5 transition-colors shrink-0"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Clean / Unobstructed Graph Mode (H) */}
              <button
                type="button"
                data-testid="toggle-zen-mode"
                onClick={onToggleZenMode}
                aria-label="Hide all on-screen panels for unobstructed 3D graph"
                title="Clean Graph View — Hide All UI (H)"
                className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-200 hover:bg-white/5 transition-colors shrink-0"
              >
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              </button>

              <PWAInstallControl />

              <div className="h-4 w-px bg-white/10 mx-0.5" aria-hidden="true" />

              {/* Studio Lab Slide-Over Toggle */}
              <button
                type="button"
                onClick={onToggleStudio}
                aria-label="Toggle Lattice and Harmonic Studio"
                aria-pressed={studioOpen}
                title="Lattice & Harmonic Studio Lab"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  studioOpen
                    ? 'bg-cyan-500/20 border-cyan-400/45 text-cyan-100'
                    : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Studio</span>
              </button>
            </div>
          </div>

          <OfflineIndicator />

          {/* Live incoming MIDI mapped frequency & sustain readout */}
          {(lastMidiDisplay || midiSustainActive) && (
            <div className="rounded-lg bg-[#0B0F18]/92 border border-cyan-500/30 px-2.5 py-1 text-xs font-mono tabular-nums text-cyan-200 flex items-center gap-2">
              {lastMidiDisplay && <span>{lastMidiDisplay}</span>}
              {midiSustainActive && (
                <span className="text-amber-300">SUS</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Center: Collapsible Unified Control Dock & Visual Recording Timeline */}
      <div className="flex flex-col items-center w-full">
        {hoveredAdjacent && dockCollapsed && (
          <div className="mb-1.5 rounded-full bg-[#0B0F18]/92 border border-white/12 px-3 py-1 text-xs shadow-lg">
            <span className="text-slate-400">Click to jump → </span>
            <strong
              className={
                hoveredAdjacent.cell.type === 'tetrahedron'
                  ? 'text-cyan-300 font-semibold'
                  : 'text-amber-300 font-semibold'
              }
            >
              {hoveredAdjacent.chord.name}
            </strong>
            <span className="text-slate-400">
              {' '}
              · {hoveredAdjacent.sharedTones} shared
            </span>
          </div>
        )}
        {/* Collapse / Expand Drawer Handle */}
        <button
          type="button"
          onClick={onToggleDock}
          aria-expanded={!dockCollapsed}
          aria-label={dockCollapsed ? 'Show Controls' : 'Hide Controls'}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg rounded-b-md bg-[#0B0F18]/92 border border-white/10 px-3 py-1 text-xs font-medium text-slate-300 hover:text-white hover:border-white/20 transition-colors"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div
            data-testid="control-dock"
            className="pointer-events-auto w-full max-w-[1080px] rounded-2xl bg-[#0B0F18]/94 border border-white/10 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-2xl space-y-2"
          >
            {/* Row 1: Transport, Recorder, BPM, Mode Selector & Audio Mute */}
            <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
              {/* Transport + State Recorder Controls */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleAutoWalk}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isAutoWalking
                      ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                      : 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35 hover:bg-cyan-500/30'
                  }`}
                >
                  {isAutoWalking ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pause Walk</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Auto-Walk</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onStepNext}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Step Next</span>
                </button>

                <div
                  className="hidden sm:block h-4 w-px bg-white/10 mx-0.5"
                  aria-hidden="true"
                />

                {/* State-Based Path Recorder: Record & Playback */}
                <button
                  type="button"
                  onClick={onToggleRecord}
                  aria-pressed={isRecording}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isRecording
                      ? 'bg-rose-500 text-white hover:bg-rose-400'
                      : 'bg-white/6 hover:bg-white/12 border border-white/10 text-slate-200'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Stop Rec</span>
                    </>
                  ) : (
                    <>
                      <Circle
                        className="h-3 w-3 fill-rose-500 text-rose-500"
                        aria-hidden="true"
                      />
                      <span>Record</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onTogglePlayback}
                  disabled={recordedSteps.length === 0 || isRecording}
                  aria-pressed={isPlayingBack}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                    isPlayingBack
                      ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      : 'bg-white/6 hover:bg-white/12 border border-white/10 text-slate-200'
                  }`}
                >
                  {isPlayingBack ? (
                    <>
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Playback</span>
                    </>
                  )}
                </button>

                {recordedSteps.length > 0 && !isRecording && (
                  <button
                    type="button"
                    onClick={onClearRecording}
                    aria-label="Clear recorded timeline"
                    title="Clear recorded path"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/6 transition-colors shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Tempo BPM Slider */}
              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="tempo-bpm-slider"
                  className="text-xs text-slate-400 whitespace-nowrap"
                >
                  Tempo
                </label>
                <input
                  id="tempo-bpm-slider"
                  type="range"
                  min={30}
                  max={240}
                  step={2}
                  value={bpm}
                  onChange={(e) => onChangeBpm(Number(e.target.value))}
                  className="synth-slider w-20 xl:w-24"
                />
                <span className="font-mono tabular-nums text-xs text-slate-200 w-[52px] text-right whitespace-nowrap">
                  {bpm} BPM
                </span>
              </div>

              {/* Harmonic Mode Segmented Selector + Mute */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div
                  role="group"
                  aria-label="Harmonic mode"
                  className="flex items-center gap-1 rounded-lg bg-[#07090F] p-1 border border-white/8"
                >
                  {MODE_OPTIONS.map((opt) => {
                    const active = opt.id === mode;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeMode(opt.id)}
                        aria-pressed={active}
                        className={`px-2 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-slate-800 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="hidden xl:inline text-[11px] text-slate-400">
                          {' '}
                          ({opt.hint})
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onToggleMute}
                  aria-label={isMuted ? 'Unmute synthesizer' : 'Mute synthesizer'}
                  aria-pressed={isMuted}
                  className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                    isMuted
                      ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                      : 'bg-white/6 border-white/10 text-slate-200 hover:bg-white/12'
                  }`}
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Row 2: Clickable Adjacent Cells Quick-Jump Strip (mirrors 3D ghost cells) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 border-t border-white/8 pt-2">
              <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                Adjacent ({adjacentOptions.length}):
              </span>
              <div className="flex items-center gap-1.5">
                {adjacentOptions.map((opt, idx) => {
                  const optIsTet = opt.cell.type === 'tetrahedron';
                  const isHov = hoveredAdjacent?.cell.id === opt.cell.id;
                  return (
                    <button
                      key={opt.cell.id}
                      type="button"
                      onClick={() => onSelectAdjacentCell(opt.cell)}
                      onMouseEnter={() => onHoverAdjacentOption(opt)}
                      onMouseLeave={() => onHoverAdjacentOption(null)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 border ${
                        isHov
                          ? optIsTet
                            ? 'bg-cyan-500/25 border-cyan-400/60 text-cyan-100'
                            : 'bg-amber-500/25 border-amber-400/60 text-amber-100'
                          : 'bg-white/4 border-white/8 text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span
                        className={
                          optIsTet ? 'text-cyan-400' : 'text-amber-400'
                        }
                      >
                        {idx + 1}
                      </span>
                      <span>{opt.chord.name}</span>
                      <span className="text-[10px] text-slate-400">
                        {optIsTet ? 'T' : 'O'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 3: Multi-Genre Song Player & Visual Chord Transition Timeline */}
            <div
              data-testid="recording-timeline"
              aria-label="Song player and chord transition timeline"
              className="border-t border-white/8 pt-2"
            >
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 text-[11px] text-slate-400 mb-1.5">
                {/* Inline Multi-Genre Song Selector + Play/Stop */}
                <div className="flex items-center gap-1.5 min-w-0">
                  <Music
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isPlayingSong ? 'text-fuchsia-400' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <select
                    aria-label="Select song"
                    value={selectedSongId}
                    onChange={(e) => onSelectSong(e.target.value)}
                    className="bg-[#111827] text-slate-200 text-[11px] font-medium rounded-md border border-white/10 px-2 py-1 max-w-[190px] sm:max-w-[240px] focus:outline-none focus:ring-1 focus:ring-fuchsia-400"
                  >
                    {(
                      [
                        'Classical',
                        'Rap',
                        'Jazz',
                        'Electronic',
                        'Ambient',
                        'Neo-Soul',
                        'World',
                      ] as const
                    ).map((genre) => (
                      <optgroup key={genre} label={genre}>
                        {songs
                          .filter((s) => s.genre === genre)
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.genre} · {s.title}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={onTogglePlaySong}
                    aria-pressed={isPlayingSong}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isPlayingSong
                        ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                        : 'bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/35 hover:bg-fuchsia-500/30'
                    }`}
                  >
                    {isPlayingSong ? (
                      <>
                        <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                        <span>Stop Song</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                        <span>Play Song</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right Timeline Status & Elapsed Clock */}
                <div className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
                  {showSongTimeline && selectedSong ? (
                    <>
                      <span className="hidden md:inline text-slate-400 truncate max-w-[220px]">
                        {selectedSong.subtitle}
                      </span>
                      <span className="hidden md:inline" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-fuchsia-200">
                        {formatTimelineTime(songElapsedMs)} /{' '}
                        {formatTimelineTime(songTotalMs)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-medium text-slate-300">
                        Path Timeline
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {recordedSteps.length}{' '}
                        {recordedSteps.length === 1 ? 'chord' : 'chords'}
                      </span>
                      {isRecording && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-rose-400 font-medium">Rec</span>
                        </>
                      )}
                      {isPlayingBack && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-300 font-medium">
                            Playing
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-slate-300">
                        {isPlayingBack
                          ? `${formatTimelineTime(playbackElapsedMs)} / ${formatTimelineTime(totalRecordingMs)}`
                          : formatTimelineTime(totalRecordingMs)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {showSongTimeline && selectedSong ? (
                <div
                  data-testid="song-timeline"
                  className="relative h-11 rounded-lg bg-[#07090F] border border-fuchsia-500/25 p-1 overflow-x-auto"
                >
                  <div className="relative flex items-stretch gap-1 h-full min-w-full">
                    {songChordSteps.map((step) => {
                      const widthPct =
                        selectedSong.totalBeats > 0
                          ? Math.max(
                              (step.durationBeats / selectedSong.totalBeats) *
                                100,
                              8
                            )
                          : 100 / songChordSteps.length;
                      const isActiveStep = activeSongStepIndex === step.index;
                      const stepIsTet = step.cell.type === 'tetrahedron';

                      return (
                        <button
                          key={`${selectedSong.id}-bar-${step.index}`}
                          type="button"
                          onClick={() => onJumpToSongStep(step.index)}
                          style={{ width: `${widthPct}%` }}
                          title={`Bar ${step.index + 1}: ${step.label} → HCP ${step.detectedChordName} (${step.cell.type})`}
                          className={`relative flex flex-col justify-center px-2 rounded-md border text-left transition-colors min-w-[60px] overflow-hidden ${
                            isActiveStep
                              ? stepIsTet
                                ? 'bg-cyan-500/30 border-cyan-300 text-white'
                                : 'bg-fuchsia-500/35 border-fuchsia-300 text-white'
                              : stepIsTet
                                ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-100 hover:bg-cyan-500/20'
                                : 'bg-amber-500/12 border-amber-500/25 text-amber-100 hover:bg-amber-500/22'
                          }`}
                        >
                          <span className="text-[11px] font-semibold font-mono leading-tight truncate">
                            {step.label}
                          </span>
                          <span className="text-[10px] font-mono tabular-nums text-slate-400 leading-tight truncate">
                            {stepIsTet ? 'Tet' : 'Oct'} · {step.detectedChordName}
                          </span>
                        </button>
                      );
                    })}

                    {/* Live Song Playhead Bar */}
                    <div
                      aria-hidden="true"
                      style={{ left: `${songPlayheadPercent}%` }}
                      className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-fuchsia-400 shadow-[0_0_8px_rgba(232,121,249,0.95)]"
                    />
                  </div>
                </div>
              ) : recordedSteps.length === 0 ? (
                <div className="h-9 rounded-lg bg-[#07090F] border border-white/8 px-3 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate">
                    Play a Classical, Rap, Jazz, Electronic, Ambient, Neo-Soul,
                    or World track—or click Record.
                  </span>
                  <span className="hidden sm:inline font-mono text-[11px] text-slate-600 shrink-0 ml-2">
                    Space: Walk · F: Focus · H: Clean View
                  </span>
                </div>
              ) : (
                <div className="relative h-11 rounded-lg bg-[#07090F] border border-white/10 p-1 overflow-x-auto">
                  <div className="relative flex items-stretch gap-1 h-full min-w-full">
                    {recordedSteps.map((step) => {
                      const widthPct =
                        totalRecordingMs > 0
                          ? Math.max(
                              (step.durationMs / totalRecordingMs) * 100,
                              6
                            )
                          : 100 / recordedSteps.length;
                      const isActiveStep = playbackStepIndex === step.index;
                      const stepIsTet = step.cellType === 'tetrahedron';

                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => onJumpToRecordedStep(step)}
                          style={{ width: `${widthPct}%` }}
                          title={`${step.chordName} (${step.cellType}) at ${(step.offsetMs / 1000).toFixed(1)}s · ${(step.durationMs / 1000).toFixed(2)}s`}
                          className={`relative flex flex-col justify-center px-2 rounded-md border text-left transition-colors min-w-[62px] overflow-hidden ${
                            isActiveStep
                              ? stepIsTet
                                ? 'bg-cyan-500/30 border-cyan-300 text-white'
                                : 'bg-amber-500/30 border-amber-300 text-white'
                              : stepIsTet
                                ? 'bg-cyan-500/12 border-cyan-500/25 text-cyan-100 hover:bg-cyan-500/22'
                                : 'bg-fuchsia-500/14 border-amber-500/25 text-amber-100 hover:bg-amber-500/22'
                          }`}
                        >
                          <span className="text-[11px] font-semibold font-mono leading-tight truncate">
                            {step.chordName}
                          </span>
                          <span className="text-[10px] font-mono tabular-nums text-slate-400 leading-tight truncate">
                            {(step.offsetMs / 1000).toFixed(1)}s
                          </span>
                        </button>
                      );
                    })}

                    {/* Playback Playhead Bar */}
                    {isPlayingBack && (
                      <div
                        aria-hidden="true"
                        style={{ left: `${playheadPercent}%` }}
                        className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
