'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import HcpLatticeScene from '@/components/HcpLatticeScene';
import StudioDrawer, { StudioTabId } from '@/components/StudioDrawer';
import TonnetzHud from '@/components/TonnetzHud';
import {
  ArpDirection,
  CadencePresetId,
  TargetChordQuality,
  VoiceLeadingBridgeResult,
  analyzeHarmonicCell,
  buildCadenceProgression,
  computeEuclideanPattern,
  computeNegativeHarmonyMirror,
  findShortestVoiceLeadingBridge,
  selectArpNoteForHit,
} from '@/lib/algorithms';
import {
  AdjacentCellOption,
  HarmonicMode,
  HcpCell,
  LATTICE_SPANS,
  LatticeSpanId,
  VertexNoteInfo,
  buildLatticeGraph,
  centroidToAudioParams,
  computeSharedTones,
  createInitialCell,
  detectChord,
  getAdjacentCellOptions,
  getCellNotes,
  isCellInBounds,
  pickNextWalkCell,
  pitchClassToName,
} from '@/lib/hcp';
import {
  EarQuizDifficulty,
  EarQuizQuestion,
  generateEarQuizQuestion,
} from '@/lib/earTrainer';
import {
  HAPTIC_PATTERNS,
  isVibrationSupported,
  triggerCellJumpHaptic,
  triggerHapticPattern,
} from '@/lib/haptics';
import {
  MidiConnectionStatus,
  MidiDeviceDescriptor,
} from '@/lib/midi';
import {
  MidiChordBlock,
  buildMidiFromRecordedSteps,
  buildStandardMidiFile,
} from '@/lib/midiExport';
import {
  MidiMappingMode,
  WebMidiHarmonicService,
} from '@/lib/midiService';
import {
  RecordedStep,
  RecordingSession,
  appendRecordedStep,
  buildLatticeRecordingExportPayload,
  createRecordingSession,
  finalizeRecordingSession,
  getTotalRecordingDurationMs,
} from '@/lib/recorder';
import {
  ScaleId,
  computeCellScaleFit,
  getScalePitchClassSet,
} from '@/lib/scales';
import {
  FULL_CHORD_SPECTRUM,
  buildSpectrumChordVoicing,
  findBestHcpCellForSpectrumChord,
  getSpectrumChordByIndex,
} from '@/lib/chordSpectrum';
import {
  ActiveSongNodeVisual,
  SONG_LIBRARY,
  enumerateBoundedHcpCells,
  getSongById,
  resolveSongOnLattice,
} from '@/lib/songs';
import { DroneMode, HcpPolySynth, SynthVoicePreset } from '@/lib/synth';
import {
  ConcertReferenceHz,
  TUNING_SYSTEMS,
  TuningConfig,
  TuningSystemId,
  computeCentsVs12Tet440,
  formatIntervalVector,
  midiToTunedFrequency,
} from '@/lib/tuning';
import {
  DEFAULT_SERVER_PLATFORM_PROFILE,
  PlatformProfile,
  detectPlatformProfile,
} from '@/lib/platform';
import {
  buildSnapshotWatermarkFilename,
  buildWatermarkRecord,
  compositeWatermarkedSnapshotCanvas,
} from '@/lib/watermark';

export default function HcpTonnetzApp() {
  const initialCell = useMemo(() => createInitialCell(), []);
  const [platformProfile, setPlatformProfile] = useState<PlatformProfile>(
    DEFAULT_SERVER_PLATFORM_PROFILE
  );

  // Expanded lattice dimensions & transposition state
  const [latticeSpan, setLatticeSpan] = useState<LatticeSpanId>('compact');
  const [transposeSemitones, setTransposeSemitones] = useState<number>(0);
  const [octaveShift, setOctaveShift] = useState<number>(0);
  const [showAxisGuides, setShowAxisGuides] = useState<boolean>(false);
  const [studioOpen, setStudioOpen] = useState<boolean>(false);

  const activeBounds = LATTICE_SPANS[latticeSpan].bounds;
  const graph = useMemo(() => buildLatticeGraph(activeBounds), [activeBounds]);
  const totalTransposeSemitones = transposeSemitones + octaveShift * 12;

  const [currentCell, setCurrentCell] = useState<HcpCell>(initialCell);
  const [previousCell, setPreviousCell] = useState<HcpCell | null>(null);
  const [trailCells, setTrailCells] = useState<readonly HcpCell[]>([]);
  const [mode, setMode] = useState<HarmonicMode>('diatonic');
  const [bpm, setBpm] = useState<number>(84);
  const [isAutoWalking, setIsAutoWalking] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [hudInfoCollapsed, setHudInfoCollapsed] = useState<boolean>(false);
  const [zenMode, setZenMode] = useState<boolean>(false);
  const [autoRotateCamera, setAutoRotateCamera] = useState<boolean>(false);
  const [followActiveCell, setFollowActiveCell] = useState<boolean>(true);
  const [activeStudioTab, setActiveStudioTab] = useState<StudioTabId>('spectrum');
  const [hoveredAdjacent, setHoveredAdjacent] =
    useState<AdjacentCellOption | null>(null);
  const [resetCameraSignal, setResetCameraSignal] = useState<number>(0);
  const [focusCellSignal, setFocusCellSignal] = useState<number>(0);
  const [zoomDeltaSignal, setZoomDeltaSignal] = useState<{
    readonly seq: number;
    readonly factor: number;
  } | null>(null);
  const [pulseSignal, setPulseSignal] = useState<number>(0);

  // Acoustic Tuning & 3D Scale Overlay
  const [tuningSystem, setTuningSystem] = useState<TuningSystemId>('12-tet');
  const [concertRefHz, setConcertRefHz] = useState<ConcertReferenceHz>(440);
  const [scaleId, setScaleId] = useState<ScaleId>('off');
  const [scaleRootPc, setScaleRootPc] = useState<number>(0);

  // Spatial Ear-Training Quiz
  const [earDifficulty, setEarDifficulty] =
    useState<EarQuizDifficulty>('foundation');
  const [earQuestion, setEarQuestion] = useState<EarQuizQuestion>(() =>
    generateEarQuizQuestion('foundation')
  );
  const [earAnsweredId, setEarAnsweredId] = useState<string | null>(null);
  const [earStats, setEarStats] = useState<{
    correct: number;
    total: number;
    streak: number;
  }>({ correct: 0, total: 0, streak: 0 });

  // Synth timbre, spatial echo, tonic drone, filter resonance, master output & FFT bars
  const [voicePreset, setVoicePreset] = useState<SynthVoicePreset>('crystal');
  const [spatialEcho, setSpatialEcho] = useState<boolean>(true);
  const [droneMode, setDroneMode] = useState<DroneMode>('off');
  const [filterResonanceQ, setFilterResonanceQ] = useState<number>(1.4);
  const [masterVolume, setMasterVolume] = useState<number>(0.55);
  const [audioBars, setAudioBars] = useState<readonly number[]>(() =>
    Array.from({ length: 12 }, () => 0)
  );

  // Negative Harmony Mirror & Cadence Progression Builder
  const [negativeAxisRootPc, setNegativeAxisRootPc] = useState<number>(0);
  const [cadencePresetId, setCadencePresetId] =
    useState<CadencePresetId>('jazz-turnaround');
  const [cadenceRootPc, setCadenceRootPc] = useState<number>(0);
  const [isPlayingCadence, setIsPlayingCadence] = useState<boolean>(false);

  // Euclidean Arpeggiator & Vertex Plucking
  const [arpEnabled, setArpEnabled] = useState<boolean>(false);
  const [arpHits, setArpHits] = useState<number>(5);
  const [arpSteps, setArpSteps] = useState<number>(8);
  const [arpDirection, setArpDirection] = useState<ArpDirection>('up');
  const [arpStepIndex, setArpStepIndex] = useState<number | null>(null);
  const [activePluckedVertexKey, setActivePluckedVertexKey] = useState<
    string | null
  >(null);

  // Full Harmonic Chord Spectrum Explorer (0% Open Consonance -> 100% Chromatic Cluster)
  const [spectrumRootPc, setSpectrumRootPc] = useState<number>(0);
  const [spectrumIndex, setSpectrumIndex] = useState<number>(13); // Starts at maj7 in studio spectrum
  const [isSweepingSpectrum, setIsSweepingSpectrum] = useState<boolean>(false);
  const [activeSpectrumReadout, setActiveSpectrumReadout] = useState<
    string | null
  >(null);

  // A* Shortest Voice-Leading Bridge Finder
  const [bridgeTargetRootPc, setBridgeTargetRootPc] = useState<number>(2);
  const [bridgeTargetQuality, setBridgeTargetQuality] =
    useState<TargetChordQuality>('9');
  const [bridgeResult, setBridgeResult] =
    useState<VoiceLeadingBridgeResult | null>(null);
  const [isPlayingBridge, setIsPlayingBridge] = useState<boolean>(false);

  // Haptics (real Web Vibration API)
  const [hapticsSupported, setHapticsSupported] = useState<boolean>(false);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);

  // State-based recording & playback timeline
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPlayingBack, setIsPlayingBack] = useState<boolean>(false);
  const [recordedSteps, setRecordedSteps] = useState<readonly RecordedStep[]>(
    []
  );
  const [playbackStepIndex, setPlaybackStepIndex] = useState<number | null>(
    null
  );
  const [playbackElapsedMs, setPlaybackElapsedMs] = useState<number>(0);

  // Web MIDI harmonic service state
  const [midiStatus, setMidiStatus] = useState<MidiConnectionStatus>('idle');
  const [midiDevices, setMidiDevices] = useState<
    readonly MidiDeviceDescriptor[]
  >([]);
  const [selectedMidiDeviceId, setSelectedMidiDeviceId] =
    useState<string>('all');
  const [midiMappingMode, setMidiMappingMode] =
    useState<MidiMappingMode>('voicing');
  const [midiSustainActive, setMidiSustainActive] = useState<boolean>(false);
  const [activeMidiVertexKeys, setActiveMidiVertexKeys] = useState<
    ReadonlySet<string>
  >(() => new Set());
  const [lastMidiDisplay, setLastMidiDisplay] = useState<string | null>(null);

  // Multi-genre song player state
  const [selectedSongId, setSelectedSongId] = useState<string>(
    SONG_LIBRARY[0].id
  );
  const [isPlayingSong, setIsPlayingSong] = useState<boolean>(false);
  const [activeSongStepIndex, setActiveSongStepIndex] = useState<number | null>(
    null
  );
  const [songElapsedBeats, setSongElapsedBeats] = useState<number>(0);
  const [activeSongNodes, setActiveSongNodes] = useState<
    readonly ActiveSongNodeVisual[]
  >([]);

  // Refs for stable timers, Web Audio synth, Web MIDI service, recording session, and WebGL canvas
  const synthRef = useRef<HcpPolySynth | null>(null);
  const midiServiceRef = useRef<WebMidiHarmonicService | null>(null);
  const recordingSessionRef = useRef<RecordingSession | null>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const playbackTimersRef = useRef<number[]>([]);
  const playbackTickerRef = useRef<number | null>(null);
  const bridgeTimersRef = useRef<number[]>([]);
  const cadenceTimersRef = useRef<number[]>([]);
  const pluckTimerRef = useRef<number | null>(null);
  const arpCountersRef = useRef<{ step: number; hitOrdinal: number }>({
    step: 0,
    hitOrdinal: 0,
  });
  const songClockRef = useRef<{
    beat: number;
    lastWallMs: number;
    firedChordIndices: Set<number>;
    firedNoteIndices: Set<number>;
    firedDrumIndices: Set<number>;
  }>({
    beat: 0,
    lastWallMs: 0,
    firedChordIndices: new Set(),
    firedNoteIndices: new Set(),
    firedDrumIndices: new Set(),
  });

  const tuningConfig = useMemo<TuningConfig>(
    () => ({
      system: tuningSystem,
      refHz: concertRefHz,
      tonicPc: ((transposeSemitones % 12) + 12) % 12,
    }),
    [tuningSystem, concertRefHz, transposeSemitones]
  );

  const stateRef = useRef({
    currentCell,
    trailCells,
    mode,
    bpm,
    activeBounds,
    totalTransposeSemitones,
    tuningConfig,
    isRecording,
    hapticsEnabled,
    hapticsSupported,
  });

  useEffect(() => {
    stateRef.current = {
      currentCell,
      trailCells,
      mode,
      bpm,
      activeBounds,
      totalTransposeSemitones,
      tuningConfig,
      isRecording,
      hapticsEnabled,
      hapticsSupported,
    };
  }, [
    currentCell,
    trailCells,
    mode,
    bpm,
    activeBounds,
    totalTransposeSemitones,
    tuningConfig,
    isRecording,
    hapticsEnabled,
    hapticsSupported,
  ]);

  // Derived harmonic & algorithmic telemetry
  const chord = useMemo(
    () => detectChord(currentCell, mode, totalTransposeSemitones),
    [currentCell, mode, totalTransposeSemitones]
  );
  const sharedInfo = useMemo(
    () => computeSharedTones(previousCell, currentCell, mode),
    [previousCell, currentCell, mode]
  );
  const harmonicAnalysis = useMemo(
    () =>
      analyzeHarmonicCell(
        previousCell,
        currentCell,
        mode,
        totalTransposeSemitones
      ),
    [previousCell, currentCell, mode, totalTransposeSemitones]
  );
  const audioParams = useMemo(
    () => centroidToAudioParams(currentCell.centroid),
    [currentCell]
  );
  const adjacentOptions = useMemo(
    () =>
      getAdjacentCellOptions(
        currentCell,
        mode,
        activeBounds,
        totalTransposeSemitones
      ),
    [currentCell, mode, activeBounds, totalTransposeSemitones]
  );
  const arpPattern = useMemo(
    () => computeEuclideanPattern(arpHits, arpSteps),
    [arpHits, arpSteps]
  );
  const bridgeCells = useMemo(
    () => (bridgeResult?.found ? bridgeResult.steps.map((s) => s.cell) : []),
    [bridgeResult]
  );
  const boundedCells = useMemo(
    () => enumerateBoundedHcpCells(activeBounds),
    [activeBounds]
  );
  const currentSpectrumMatch = useMemo(() => {
    const spec = getSpectrumChordByIndex(spectrumIndex);
    return findBestHcpCellForSpectrumChord(
      spec,
      spectrumRootPc,
      mode,
      boundedCells,
      totalTransposeSemitones
    );
  }, [boundedCells, mode, spectrumIndex, spectrumRootPc, totalTransposeSemitones]);

  const spectrumLatticeMatchLabel = currentSpectrumMatch
    ? `Lattice Lock: ${currentSpectrumMatch.chordAnalysis.name} (${currentSpectrumMatch.matchPercent}%)`
    : null;

  const resolvedSong = useMemo(
    () => resolveSongOnLattice(getSongById(selectedSongId), graph, activeBounds),
    [selectedSongId, graph, activeBounds]
  );

  const scaleHighlightPcs = useMemo(
    () => getScalePitchClassSet(scaleId, scaleRootPc),
    [scaleId, scaleRootPc]
  );

  const scaleFit = useMemo(
    () =>
      computeCellScaleFit(
        currentCell,
        mode,
        scaleId,
        scaleRootPc,
        totalTransposeSemitones
      ),
    [currentCell, mode, scaleId, scaleRootPc, totalTransposeSemitones]
  );

  const scaleFitLabel = scaleFit.active
    ? `${scaleFit.fitPercent}% in ${scaleFit.scaleLabel}`
    : null;

  const intervalVectorLabel = useMemo(
    () => formatIntervalVector(chord.pitchClasses),
    [chord.pitchClasses]
  );

  const tuningCentsSummary = useMemo(() => {
    const offsets = chord.notes.map((n) =>
      computeCentsVs12Tet440(n.midi, tuningConfig)
    );
    const nonZero = offsets.filter((c) => c !== 0);
    if (nonZero.length === 0) {
      return `0c (${TUNING_SYSTEMS[tuningSystem].shortLabel} ${concertRefHz}Hz)`;
    }
    const minC = Math.min(...offsets);
    const maxC = Math.max(...offsets);
    const fmt = (c: number) => (c > 0 ? `+${c}c` : `${c}c`);
    return minC === maxC
      ? `${fmt(minC)} vs 12-TET 440`
      : `${fmt(minC)} to ${fmt(maxC)} vs 440`;
  }, [chord.notes, concertRefHz, tuningConfig, tuningSystem]);

  const negativeMirror = useMemo(
    () =>
      computeNegativeHarmonyMirror({
        cell: currentCell,
        mode,
        axisRootPc: negativeAxisRootPc,
        bounds: activeBounds,
        transposeSemitones: totalTransposeSemitones,
      }),
    [
      activeBounds,
      currentCell,
      mode,
      negativeAxisRootPc,
      totalTransposeSemitones,
    ]
  );

  const cadenceProgression = useMemo(
    () =>
      buildCadenceProgression({
        presetId: cadencePresetId,
        rootPc: cadenceRootPc,
        mode,
        bounds: activeBounds,
        transposeSemitones: totalTransposeSemitones,
      }),
    [activeBounds, cadencePresetId, cadenceRootPc, mode, totalTransposeSemitones]
  );

  // Initialize Web Audio synth, Web MIDI harmonic mapping service, and Vibration capability check
  useEffect(() => {
    const synth = new HcpPolySynth();
    synthRef.current = synth;

    const midiService = new WebMidiHarmonicService({
      initialCell,
      initialMode: 'diatonic',
      synth,
    });
    midiServiceRef.current = midiService;

    const unsubscribeMidi = midiService.subscribe((snap) => {
      queueMicrotask(() => {
        setMidiStatus(snap.status);
        setMidiDevices(snap.devices);
        setSelectedMidiDeviceId(snap.selectedDeviceId);
        setMidiMappingMode(snap.mappingMode);
        setMidiSustainActive(snap.sustainActive);
        setActiveMidiVertexKeys(snap.activeVertexKeys);
        setLastMidiDisplay(snap.lastEventSummary);
      });
    });

    const canVibrate = isVibrationSupported();
    const detectedProfile = detectPlatformProfile();
    queueMicrotask(() => {
      setPlatformProfile(detectedProfile);
      if (canVibrate) {
        setHapticsSupported(true);
      }
    });

    // Cross-browser first-gesture Web Audio unlock (essential for iOS Safari / Android Chrome / macOS Safari)
    const unlockOnce = () => {
      synth.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      playbackTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (playbackTickerRef.current !== null) {
        window.clearInterval(playbackTickerRef.current);
      }
      bridgeTimersRef.current.forEach((id) => window.clearTimeout(id));
      cadenceTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (pluckTimerRef.current !== null) {
        window.clearTimeout(pluckTimerRef.current);
      }
      unsubscribeMidi();
      midiService.dispose();
      midiServiceRef.current = null;
      synth.dispose();
    };
  }, [initialCell]);

  // Keep Web MIDI frequency-mapping service & synth preset/echo/resonance/volume synchronized
  useEffect(() => {
    midiServiceRef.current?.setActiveHarmonicContext(
      currentCell,
      mode,
      totalTransposeSemitones
    );
  }, [currentCell, mode, totalTransposeSemitones]);

  useEffect(() => {
    synthRef.current?.setVoicePreset(voicePreset);
  }, [voicePreset]);

  useEffect(() => {
    synthRef.current?.setSpatialEcho(spatialEcho);
  }, [spatialEcho]);

  useEffect(() => {
    synthRef.current?.setTuningConfig(tuningConfig);
  }, [tuningConfig]);

  useEffect(() => {
    synthRef.current?.setFilterResonance(filterResonanceQ);
  }, [filterResonanceQ]);

  useEffect(() => {
    synthRef.current?.setMasterVolume(masterVolume);
  }, [masterVolume]);

  useEffect(() => {
    const tonic = ((transposeSemitones % 12) + 12) % 12;
    synthRef.current?.setDrone(droneMode, tonic);
  }, [droneMode, transposeSemitones]);

  // Poll 12-band FFT overtone visualizer only while Studio Synth & Arp tab is visible
  useEffect(() => {
    if (!studioOpen || activeStudioTab !== 'synth') {
      return;
    }
    const id = window.setInterval(() => {
      const bars = synthRef.current?.getFrequencyBars(12);
      if (bars) setAudioBars(bars);
    }, 75);
    return () => {
      window.clearInterval(id);
    };
  }, [studioOpen, activeStudioTab]);

  const stopSong = useCallback(() => {
    setIsPlayingSong(false);
    setActiveSongStepIndex(null);
    setSongElapsedBeats(0);
    setActiveSongNodes([]);
  }, []);

  const stopPlayback = useCallback(() => {
    playbackTimersRef.current.forEach((id) => window.clearTimeout(id));
    playbackTimersRef.current = [];
    if (playbackTickerRef.current !== null) {
      window.clearInterval(playbackTickerRef.current);
      playbackTickerRef.current = null;
    }
    setIsPlayingBack(false);
    setPlaybackStepIndex(null);
    setPlaybackElapsedMs(0);
  }, []);

  const transitionToCell = useCallback(
    (
      nextCell: HcpCell,
      overrideMode?: HarmonicMode,
      options?: {
        skipRecording?: boolean;
        skipHaptic?: boolean;
        holdDurationSec?: number;
      }
    ) => {
      const activeMode = overrideMode ?? stateRef.current.mode;
      const prev = stateRef.current.currentCell;
      const beatSec = 60 / stateRef.current.bpm;
      const holdSec =
        options?.holdDurationSec ?? Math.max(0.45, beatSec * 1.15);

      if (prev.id !== nextCell.id) {
        setPreviousCell(prev);
        setTrailCells((old) => [prev, ...old].slice(0, 6));
      }

      setCurrentCell(nextCell);
      setHoveredAdjacent(null);
      setPulseSignal((n) => n + 1);

      synthRef.current?.playCell(
        nextCell,
        activeMode,
        holdSec,
        stateRef.current.totalTransposeSemitones
      );
      midiServiceRef.current?.setActiveHarmonicContext(
        nextCell,
        activeMode,
        stateRef.current.totalTransposeSemitones
      );

      if (!options?.skipHaptic) {
        triggerCellJumpHaptic(nextCell.type, stateRef.current.hapticsEnabled);
      }

      // Capture transition into active recording session
      if (
        !options?.skipRecording &&
        stateRef.current.isRecording &&
        recordingSessionRef.current
      ) {
        const updated = appendRecordedStep(
          recordingSessionRef.current,
          nextCell,
          activeMode,
          performance.now(),
          beatSec * 1000
        );
        recordingSessionRef.current = updated;
        setRecordedSteps(updated.steps);
      }
    },
    []
  );

  // Stop bridge & cadence playback helpers
  const stopBridgePlayback = useCallback(() => {
    bridgeTimersRef.current.forEach((id) => window.clearTimeout(id));
    bridgeTimersRef.current = [];
    setIsPlayingBridge(false);
  }, []);

  const stopCadencePlayback = useCallback(() => {
    cadenceTimersRef.current.forEach((id) => window.clearTimeout(id));
    cadenceTimersRef.current = [];
    setIsPlayingCadence(false);
  }, []);

  // Step Next handler
  const handleStepNext = useCallback(() => {
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    if (isPlayingCadence) stopCadencePlayback();
    synthRef.current?.unlock();
    const cur = stateRef.current.currentCell;
    const recentIds = [
      cur.id,
      ...stateRef.current.trailCells.slice(0, 3).map((c) => c.id),
    ];
    const next = pickNextWalkCell(
      cur,
      recentIds,
      stateRef.current.activeBounds
    );
    if (next) {
      transitionToCell(next);
    }
  }, [
    isPlayingBack,
    isPlayingBridge,
    isPlayingCadence,
    isPlayingSong,
    stopBridgePlayback,
    stopCadencePlayback,
    stopPlayback,
    stopSong,
    transitionToCell,
  ]);

  // Multi-genre Song Sequencer Loop (drives 3D HCP cells, sounding lattice note beacons, and Web Audio)
  useEffect(() => {
    if (!isPlayingSong) return;

    const song = resolvedSong.song;
    const clock = songClockRef.current;
    clock.lastWallMs = performance.now();

    const tick = () => {
      const now = performance.now();
      const dtSec = Math.min(0.12, Math.max(0, (now - clock.lastWallMs) / 1000));
      clock.lastWallMs = now;

      const curBpm = Math.max(30, Math.min(240, stateRef.current.bpm));
      const beatsPerSec = curBpm / 60;
      const prevBeat = clock.beat;
      let nextBeat = prevBeat + dtSec * beatsPerSec;

      if (nextBeat >= song.totalBeats) {
        nextBeat = nextBeat % song.totalBeats;
        clock.firedChordIndices.clear();
        clock.firedNoteIndices.clear();
        clock.firedDrumIndices.clear();
      }
      clock.beat = nextBeat;

      // 1. Trigger chord measure transitions onto the 3D HCP lattice
      for (let i = 0; i < resolvedSong.chordSteps.length; i++) {
        const step = resolvedSong.chordSteps[i];
        if (!clock.firedChordIndices.has(i) && step.beat <= nextBeat) {
          clock.firedChordIndices.add(i);
          setActiveSongStepIndex(i);
          if (song.mode !== stateRef.current.mode) {
            setMode(song.mode);
          }

          const prev = stateRef.current.currentCell;
          if (prev.id !== step.cell.id) {
            setPreviousCell(prev);
            setTrailCells((old) => [prev, ...old].slice(0, 6));
          }
          setCurrentCell(step.cell);
          setHoveredAdjacent(null);
          setPulseSignal((n) => n + 1);
          synthRef.current?.updateSpatialParams(step.cell);
          midiServiceRef.current?.setActiveHarmonicContext(
            step.cell,
            song.mode,
            stateRef.current.totalTransposeSemitones
          );
        }
      }

      // 2. Trigger individual melody, arpeggio, and bass note events
      for (let i = 0; i < resolvedSong.noteEvents.length; i++) {
        const ev = resolvedSong.noteEvents[i];
        if (!clock.firedNoteIndices.has(i) && ev.beat <= nextBeat) {
          clock.firedNoteIndices.add(i);
          const durSec = Math.max(0.08, ev.durationBeats / beatsPerSec);
          const activeCell =
            resolvedSong.chordSteps[ev.chordStepIndex]?.cell ??
            stateRef.current.currentCell;
          synthRef.current?.playSongNote(
            ev.frequency,
            durSec,
            ev.velocity,
            ev.timbre,
            activeCell
          );
        }
      }

      // 3. Trigger synthesized drum hits for Rap, Jazz, and Electronic tracks
      for (let i = 0; i < resolvedSong.drumEvents.length; i++) {
        const d = resolvedSong.drumEvents[i];
        if (!clock.firedDrumIndices.has(i) && d.beat <= nextBeat) {
          clock.firedDrumIndices.add(i);
          synthRef.current?.playDrumHit(d.drum, d.velocity);
        }
      }

      // 4. Compute currently sounding lattice vertices for live 3D graph visualization
      const sounding: ActiveSongNodeVisual[] = [];
      for (let i = 0; i < resolvedSong.noteEvents.length; i++) {
        const ev = resolvedSong.noteEvents[i];
        const visualDur = Math.max(0.28, Math.min(ev.durationBeats, 1.35));
        if (nextBeat >= ev.beat && nextBeat < ev.beat + visualDur) {
          sounding.push({
            key: ev.latticeVertexKey,
            fullName: ev.fullName,
            role: ev.role,
            midi: ev.midi,
          });
        }
      }

      setSongElapsedBeats(nextBeat);
      setActiveSongNodes(sounding);
    };

    // Fire beat 0 immediately so the first chord and note strike with zero lag
    tick();
    const timerId = window.setInterval(tick, 32);
    return () => window.clearInterval(timerId);
  }, [isPlayingSong, resolvedSong]);

  // Auto-Walk interval timer
  useEffect(() => {
    if (!isAutoWalking) return;
    const intervalMs = Math.max(240, Math.round((60 / bpm) * 1000));
    const timer = window.setInterval(() => {
      const cur = stateRef.current.currentCell;
      const recentIds = [
        cur.id,
        ...stateRef.current.trailCells.slice(0, 3).map((c) => c.id),
      ];
      const next = pickNextWalkCell(
        cur,
        recentIds,
        stateRef.current.activeBounds
      );
      if (next) {
        transitionToCell(next);
      }
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isAutoWalking, bpm, transitionToCell]);

  // Euclidean Arpeggiator interval timer (8th-note grid synced to BPM)
  useEffect(() => {
    if (!arpEnabled) return;
    const stepMs = Math.max(95, Math.round(((60 / bpm) * 1000) / 2));

    const triggerStep = () => {
      const stepIdx = arpCountersRef.current.step % arpPattern.length;
      setArpStepIndex(stepIdx);
      if (arpPattern[stepIdx]) {
        const notes = getCellNotes(
          stateRef.current.currentCell,
          stateRef.current.mode,
          stateRef.current.totalTransposeSemitones
        );
        const note = selectArpNoteForHit(
          notes,
          arpCountersRef.current.hitOrdinal,
          arpDirection
        );
        arpCountersRef.current.hitOrdinal += 1;
        if (note) {
          const tunedFreq = midiToTunedFrequency(
            note.midi,
            stateRef.current.tuningConfig
          );
          synthRef.current?.pluckVertexNote(
            tunedFreq,
            Math.max(0.18, (stepMs / 1000) * 1.45),
            0.78,
            stateRef.current.currentCell
          );
          setActivePluckedVertexKey(note.key);
          if (pluckTimerRef.current !== null) {
            window.clearTimeout(pluckTimerRef.current);
          }
          pluckTimerRef.current = window.setTimeout(() => {
            setActivePluckedVertexKey(null);
          }, Math.min(260, Math.max(120, stepMs - 20)));
        }
      }
      arpCountersRef.current.step = (stepIdx + 1) % arpPattern.length;
    };

    triggerStep();
    const id = window.setInterval(triggerStep, stepMs);
    return () => window.clearInterval(id);
  }, [arpEnabled, arpPattern, arpDirection, bpm]);

  const handleToggleAutoWalk = useCallback(() => {
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    setIsSweepingSpectrum(false);
    setActiveSpectrumReadout(null);
    synthRef.current?.unlock();
    setIsAutoWalking((prev) => {
      const next = !prev;
      if (next) {
        // Sound the current cell immediately on starting auto-walk
        synthRef.current?.playCell(
          stateRef.current.currentCell,
          stateRef.current.mode,
          Math.max(0.45, (60 / stateRef.current.bpm) * 1.1),
          stateRef.current.totalTransposeSemitones
        );
        setPulseSignal((n) => n + 1);
      }
      return next;
    });
  }, [
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
  ]);

  const handleChangeMode = useCallback((nextMode: HarmonicMode) => {
    synthRef.current?.unlock();
    setMode(nextMode);
    setBridgeResult(null);
    synthRef.current?.playCell(
      stateRef.current.currentCell,
      nextMode,
      Math.max(0.6, (60 / stateRef.current.bpm) * 1.15),
      stateRef.current.totalTransposeSemitones
    );
    midiServiceRef.current?.setActiveHarmonicContext(
      stateRef.current.currentCell,
      nextMode,
      stateRef.current.totalTransposeSemitones
    );
    setPulseSignal((n) => n + 1);
    triggerHapticPattern(
      HAPTIC_PATTERNS.modeShift,
      stateRef.current.hapticsEnabled
    );
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      synthRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleSelectAdjacentCell = useCallback(
    (cell: HcpCell, source: '3d-click' | 'ui' = 'ui') => {
      if (isPlayingBack) stopPlayback();
      if (isPlayingSong) stopSong();
      if (isPlayingBridge) stopBridgePlayback();
      setIsSweepingSpectrum(false);
      setActiveSpectrumReadout(null);
      synthRef.current?.unlock();
      // 3D canvas clicks already fired Vibration API synchronously inside onPointerUp
      transitionToCell(cell, undefined, { skipHaptic: source === '3d-click' });
    },
    [
      isPlayingBack,
      isPlayingBridge,
      isPlayingSong,
      stopBridgePlayback,
      stopPlayback,
      stopSong,
      transitionToCell,
    ]
  );

  const handleResetOrigin = useCallback(() => {
    stopPlayback();
    stopSong();
    stopBridgePlayback();
    setIsSweepingSpectrum(false);
    setActiveSpectrumReadout(null);
    setIsAutoWalking(false);
    setPreviousCell(null);
    setTrailCells([]);
    setCurrentCell(initialCell);
    setBridgeResult(null);
    setPulseSignal((n) => n + 1);
    synthRef.current?.playCell(
      initialCell,
      stateRef.current.mode,
      1.0,
      stateRef.current.totalTransposeSemitones
    );
    triggerCellJumpHaptic(initialCell.type, stateRef.current.hapticsEnabled);
  }, [initialCell, stopBridgePlayback, stopPlayback, stopSong]);

  const handlePluckVertex = useCallback((note: VertexNoteInfo) => {
    synthRef.current?.unlock();
    const tunedFreq = midiToTunedFrequency(
      note.midi,
      stateRef.current.tuningConfig
    );
    synthRef.current?.pluckVertexNote(
      tunedFreq,
      0.52,
      0.88,
      stateRef.current.currentCell
    );
    setActivePluckedVertexKey(note.key);
    setPulseSignal((n) => n + 1);
    if (pluckTimerRef.current !== null) {
      window.clearTimeout(pluckTimerRef.current);
    }
    pluckTimerRef.current = window.setTimeout(() => {
      setActivePluckedVertexKey(null);
    }, 280);
  }, []);

  const handleChangeLatticeSpan = useCallback(
    (nextSpan: LatticeSpanId) => {
      const nextBounds = LATTICE_SPANS[nextSpan].bounds;
      setLatticeSpan(nextSpan);
      setBridgeResult(null);
      stopBridgePlayback();
      if (!isCellInBounds(stateRef.current.currentCell, nextBounds)) {
        setPreviousCell(null);
        setTrailCells([]);
        setCurrentCell(initialCell);
        setPulseSignal((n) => n + 1);
      }
    },
    [initialCell, stopBridgePlayback]
  );

  const handleToggleArp = useCallback(() => {
    synthRef.current?.unlock();
    setArpEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setArpStepIndex(null);
        setActivePluckedVertexKey(null);
      } else {
        arpCountersRef.current = { step: 0, hitOrdinal: 0 };
      }
      return next;
    });
  }, []);

  const auditionSpectrumChord = useCallback(
    (nextIndex: number, rootOverride?: number, holdSecOverride?: number) => {
      const clampedIdx = Math.max(
        0,
        Math.min(FULL_CHORD_SPECTRUM.length - 1, Math.round(nextIndex))
      );
      const targetRoot = rootOverride ?? spectrumRootPc;
      const spec = getSpectrumChordByIndex(clampedIdx);
      const voicing = buildSpectrumChordVoicing(
        spec,
        targetRoot,
        60 + octaveShift * 12
      );
      const match = findBestHcpCellForSpectrumChord(
        spec,
        targetRoot,
        stateRef.current.mode,
        boundedCells,
        stateRef.current.totalTransposeSemitones
      );

      setSpectrumIndex(clampedIdx);
      setActiveSpectrumReadout(
        `Spectrum ${spec.spectrumPercent}% · ${voicing.chordName} (${spec.label})`
      );

      if (match) {
        const prev = stateRef.current.currentCell;
        if (prev.id !== match.cell.id) {
          setPreviousCell(prev);
          setTrailCells((old) => [prev, ...old].slice(0, 6));
        }
        setCurrentCell(match.cell);
        setHoveredAdjacent(null);
        setPulseSignal((n) => n + 1);
        midiServiceRef.current?.setActiveHarmonicContext(
          match.cell,
          stateRef.current.mode,
          stateRef.current.totalTransposeSemitones
        );
      }

      const tunedFrequencies = voicing.midis.map((m) =>
        midiToTunedFrequency(m, stateRef.current.tuningConfig)
      );

      synthRef.current?.unlock();
      synthRef.current?.playSpectrumFrequencies(
        tunedFrequencies,
        holdSecOverride ?? Math.max(0.75, (60 / stateRef.current.bpm) * 1.3),
        match?.cell ?? stateRef.current.currentCell
      );
    },
    [boundedCells, octaveShift, spectrumRootPc]
  );

  const handleSelectSpectrumIndex = useCallback(
    (nextIndex: number) => {
      if (isPlayingBack) stopPlayback();
      if (isPlayingSong) stopSong();
      if (isPlayingBridge) stopBridgePlayback();
      setIsAutoWalking(false);
      setIsSweepingSpectrum(false);
      auditionSpectrumChord(nextIndex);
    },
    [
      auditionSpectrumChord,
      isPlayingBack,
      isPlayingBridge,
      isPlayingSong,
      stopBridgePlayback,
      stopPlayback,
      stopSong,
    ]
  );

  const handleChangeSpectrumRootPc = useCallback(
    (nextPc: number) => {
      setSpectrumRootPc(nextPc);
      auditionSpectrumChord(spectrumIndex, nextPc);
    },
    [auditionSpectrumChord, spectrumIndex]
  );

  const sweepIndexRef = useRef<number>(13);

  const handleToggleSweepSpectrum = useCallback(() => {
    if (isSweepingSpectrum) {
      setIsSweepingSpectrum(false);
      return;
    }
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    setIsAutoWalking(false);
    synthRef.current?.unlock();
    // Start sweep cleanly from beginning (0% -> 100%)
    sweepIndexRef.current = 0;
    auditionSpectrumChord(0, spectrumRootPc, Math.max(0.45, 60 / bpm));
    setIsSweepingSpectrum(true);
  }, [
    auditionSpectrumChord,
    bpm,
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    isSweepingSpectrum,
    spectrumRootPc,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
  ]);

  // Sequential Spectrum Sweep Effect (0% Pure Consonance -> 100% Cluster)
  useEffect(() => {
    if (!isSweepingSpectrum) return;
    const stepMs = Math.max(360, Math.round((60 / bpm) * 1000));
    const timer = window.setInterval(() => {
      const next = sweepIndexRef.current + 1;
      if (next >= FULL_CHORD_SPECTRUM.length) {
        setIsSweepingSpectrum(false);
        return;
      }
      sweepIndexRef.current = next;
      auditionSpectrumChord(next, spectrumRootPc, (stepMs / 1000) * 1.12);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [auditionSpectrumChord, bpm, isSweepingSpectrum, spectrumRootPc]);

  const handleBridgeToSpectrumChord = useCallback(() => {
    const spec = getSpectrumChordByIndex(spectrumIndex);
    setBridgeTargetRootPc(spectrumRootPc);
    setBridgeTargetQuality(spec.id);
    stopBridgePlayback();
    const res = findShortestVoiceLeadingBridge({
      startCell: stateRef.current.currentCell,
      targetRootPc: spectrumRootPc,
      targetQuality: spec.id,
      mode: stateRef.current.mode,
      bounds: stateRef.current.activeBounds,
      transposeSemitones: stateRef.current.totalTransposeSemitones,
    });
    setBridgeResult(res);
  }, [spectrumIndex, spectrumRootPc, stopBridgePlayback]);

  const handleComputeBridge = useCallback(() => {
    stopBridgePlayback();
    const res = findShortestVoiceLeadingBridge({
      startCell: stateRef.current.currentCell,
      targetRootPc: bridgeTargetRootPc,
      targetQuality: bridgeTargetQuality,
      mode: stateRef.current.mode,
      bounds: stateRef.current.activeBounds,
      transposeSemitones: stateRef.current.totalTransposeSemitones,
    });
    setBridgeResult(res);
  }, [bridgeTargetQuality, bridgeTargetRootPc, stopBridgePlayback]);

  const handlePlayBridge = useCallback(() => {
    if (isPlayingBridge) {
      stopBridgePlayback();
      return;
    }
    if (!bridgeResult?.found || bridgeResult.steps.length === 0) return;

    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    setIsAutoWalking(false);
    synthRef.current?.unlock();
    setIsPlayingBridge(true);

    const stepMs = Math.max(420, Math.round((60 / stateRef.current.bpm) * 1000));
    const timers: number[] = [];

    bridgeResult.steps.forEach((step, idx) => {
      const id = window.setTimeout(() => {
        transitionToCell(step.cell, stateRef.current.mode, {
          holdDurationSec: Math.max(0.45, (stepMs / 1000) * 1.1),
        });
      }, idx * stepMs);
      timers.push(id);
    });

    const endId = window.setTimeout(() => {
      setIsPlayingBridge(false);
    }, bridgeResult.steps.length * stepMs + 100);
    timers.push(endId);
    bridgeTimersRef.current = timers;
  }, [
    bridgeResult,
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
    transitionToCell,
  ]);

  const handleJumpToBridgeStep = useCallback(
    (stepIndex: number) => {
      const step = bridgeResult?.steps[stepIndex];
      if (!step) return;
      stopBridgePlayback();
      if (isPlayingBack) stopPlayback();
      if (isPlayingSong) stopSong();
      setIsAutoWalking(false);
      synthRef.current?.unlock();
      transitionToCell(step.cell);
    },
    [
      bridgeResult,
      isPlayingBack,
      isPlayingSong,
      stopBridgePlayback,
      stopPlayback,
      stopSong,
      transitionToCell,
    ]
  );

  const handleExportRecordingJson = useCallback(() => {
    if (recordedSteps.length === 0) return;
    const payload = buildLatticeRecordingExportPayload({
      latticeSpan,
      mode,
      tuningSystem,
      concertRefHz,
      transposeSemitones: totalTransposeSemitones,
      bpm,
      steps: recordedSteps,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hcp-tonnetz-progression.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [
    bpm,
    concertRefHz,
    latticeSpan,
    mode,
    recordedSteps,
    totalTransposeSemitones,
    tuningSystem,
  ]);

  const handleExportMidiFile = useCallback(
    (source: 'recorded' | 'bridge') => {
      let bytes: Uint8Array | null = null;
      let filename = 'hcp-tonnetz.mid';

      if (source === 'recorded') {
        if (recordedSteps.length === 0) return;
        bytes = buildMidiFromRecordedSteps(
          recordedSteps,
          bpm,
          totalTransposeSemitones
        );
        filename = 'hcp-tonnetz-recorded.mid';
      } else {
        if (!bridgeResult?.found || bridgeResult.steps.length === 0) return;
        const stepMs = Math.max(420, Math.round((60 / bpm) * 1000));
        const blocks: MidiChordBlock[] = bridgeResult.steps.map((s, idx) => ({
          cell: s.cell,
          mode,
          offsetMs: idx * stepMs,
          durationMs: stepMs,
        }));
        bytes = buildStandardMidiFile(blocks, bpm, totalTransposeSemitones);
        filename = 'hcp-tonnetz-bridge.mid';
      }

      if (!bytes) return;
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const blob = new Blob([copy.buffer], { type: 'audio/midi' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    [bpm, bridgeResult, mode, recordedSteps, totalTransposeSemitones]
  );

  const handleApplyNegativeMirror = useCallback(() => {
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    if (isPlayingCadence) stopCadencePlayback();
    setIsAutoWalking(false);
    synthRef.current?.unlock();
    transitionToCell(negativeMirror.mirrorCell);
  }, [
    isPlayingBack,
    isPlayingBridge,
    isPlayingCadence,
    isPlayingSong,
    negativeMirror.mirrorCell,
    stopBridgePlayback,
    stopCadencePlayback,
    stopPlayback,
    stopSong,
    transitionToCell,
  ]);

  const handleBridgeToNegativeMirror = useCallback(() => {
    stopBridgePlayback();
    const res = findShortestVoiceLeadingBridge({
      startCell: stateRef.current.currentCell,
      targetRootPc: negativeMirror.mirrorPitchClasses[0] ?? negativeAxisRootPc,
      targetQuality: 'm7',
      mode: stateRef.current.mode,
      bounds: stateRef.current.activeBounds,
      transposeSemitones: stateRef.current.totalTransposeSemitones,
    });
    setBridgeResult(res);
  }, [negativeAxisRootPc, negativeMirror.mirrorPitchClasses, stopBridgePlayback]);

  const handlePlayCadence = useCallback(() => {
    if (isPlayingCadence) {
      stopCadencePlayback();
      return;
    }
    if (cadenceProgression.steps.length === 0) return;

    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    setIsAutoWalking(false);
    synthRef.current?.unlock();
    setIsPlayingCadence(true);

    const stepMs = Math.max(480, Math.round((60 / stateRef.current.bpm) * 1000 * 1.5));
    const timers: number[] = [];

    cadenceProgression.steps.forEach((cs, idx) => {
      const id = window.setTimeout(() => {
        transitionToCell(cs.cell, stateRef.current.mode, {
          holdDurationSec: Math.max(0.55, (stepMs / 1000) * 1.05),
        });
      }, idx * stepMs);
      timers.push(id);
    });

    const endId = window.setTimeout(() => {
      setIsPlayingCadence(false);
    }, cadenceProgression.steps.length * stepMs + 120);
    timers.push(endId);
    cadenceTimersRef.current = timers;
  }, [
    cadenceProgression.steps,
    isPlayingBack,
    isPlayingBridge,
    isPlayingCadence,
    isPlayingSong,
    stopBridgePlayback,
    stopCadencePlayback,
    stopPlayback,
    stopSong,
    transitionToCell,
  ]);

  const handleJumpToCadenceStep = useCallback(
    (stepIndex: number) => {
      const step = cadenceProgression.steps[stepIndex];
      if (!step) return;
      stopCadencePlayback();
      if (isPlayingBack) stopPlayback();
      if (isPlayingSong) stopSong();
      if (isPlayingBridge) stopBridgePlayback();
      setIsAutoWalking(false);
      synthRef.current?.unlock();
      transitionToCell(step.cell);
    },
    [
      cadenceProgression.steps,
      isPlayingBack,
      isPlayingBridge,
      isPlayingSong,
      stopBridgePlayback,
      stopCadencePlayback,
      stopPlayback,
      stopSong,
      transitionToCell,
    ]
  );

  const handleExportCadenceMidi = useCallback(() => {
    if (cadenceProgression.steps.length === 0) return;
    const stepMs = Math.max(480, Math.round((60 / bpm) * 1000 * 1.5));
    const blocks: MidiChordBlock[] = cadenceProgression.steps.map((s, idx) => ({
      cell: s.cell,
      mode,
      offsetMs: idx * stepMs,
      durationMs: stepMs,
    }));
    const bytes = buildStandardMidiFile(blocks, bpm, totalTransposeSemitones);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const blob = new Blob([copy.buffer], { type: 'audio/midi' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hcp-tonnetz-${cadencePresetId}.mid`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [bpm, cadencePresetId, cadenceProgression.steps, mode, totalTransposeSemitones]);

  const playEarTargetChord = useCallback((q: EarQuizQuestion) => {
    const voicing = buildSpectrumChordVoicing(q.targetChord, q.rootPc, 60);
    const tunedFrequencies = voicing.midis.map((m) =>
      midiToTunedFrequency(m, stateRef.current.tuningConfig)
    );
    synthRef.current?.unlock();
    synthRef.current?.playSpectrumFrequencies(
      tunedFrequencies,
      1.15,
      stateRef.current.currentCell
    );
  }, []);

  const handlePlayEarQuestion = useCallback(() => {
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();
    if (isPlayingBridge) stopBridgePlayback();
    setIsAutoWalking(false);
    setIsSweepingSpectrum(false);
    playEarTargetChord(earQuestion);
  }, [
    earQuestion,
    isPlayingBack,
    isPlayingBridge,
    isPlayingSong,
    playEarTargetChord,
    stopBridgePlayback,
    stopPlayback,
    stopSong,
  ]);

  const handleAnswerEarQuestion = useCallback(
    (chordId: string) => {
      if (earAnsweredId !== null) return;
      const isCorrect = chordId === earQuestion.targetChord.id;
      setEarAnsweredId(chordId);
      setEarStats((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
        streak: isCorrect ? prev.streak + 1 : 0,
      }));
      playEarTargetChord(earQuestion);
    },
    [earAnsweredId, earQuestion, playEarTargetChord]
  );

  const handleNextEarQuestion = useCallback(() => {
    const nextQ = generateEarQuizQuestion(earDifficulty);
    setEarQuestion(nextQ);
    setEarAnsweredId(null);
    playEarTargetChord(nextQ);
  }, [earDifficulty, playEarTargetChord]);

  const handleChangeEarDifficulty = useCallback(
    (nextDiff: EarQuizDifficulty) => {
      setEarDifficulty(nextDiff);
      const nextQ = generateEarQuizQuestion(nextDiff);
      setEarQuestion(nextQ);
      setEarAnsweredId(null);
    },
    []
  );

  // State-Based Recording: Start / Stop
  const handleToggleRecord = useCallback(() => {
    synthRef.current?.unlock();
    if (isPlayingBack) stopPlayback();
    if (isPlayingSong) stopSong();

    if (!isRecording) {
      const beatMs = (60 / stateRef.current.bpm) * 1000;
      const session = createRecordingSession(
        stateRef.current.currentCell,
        stateRef.current.mode,
        performance.now(),
        beatMs
      );
      recordingSessionRef.current = session;
      setRecordedSteps(session.steps);
      setIsRecording(true);
      synthRef.current?.playCell(
        stateRef.current.currentCell,
        stateRef.current.mode,
        Math.max(0.55, beatMs / 1000),
        stateRef.current.totalTransposeSemitones
      );
      triggerHapticPattern(
        HAPTIC_PATTERNS.recordToggle,
        stateRef.current.hapticsEnabled
      );
    } else {
      if (recordingSessionRef.current) {
        const beatMs = (60 / stateRef.current.bpm) * 1000;
        const finalSteps = finalizeRecordingSession(
          recordingSessionRef.current,
          performance.now(),
          beatMs
        );
        setRecordedSteps(finalSteps);
      }
      recordingSessionRef.current = null;
      setIsRecording(false);
      triggerHapticPattern(
        HAPTIC_PATTERNS.modeShift,
        stateRef.current.hapticsEnabled
      );
    }
  }, [isPlayingBack, isPlayingSong, isRecording, stopPlayback, stopSong]);

  // Multi-Genre Song Player Handlers
  const startSongFromBeat = useCallback(
    (songId: string, startBeat = 0) => {
      const songDef = getSongById(songId);
      stopPlayback();
      stopBridgePlayback();
      setIsSweepingSpectrum(false);
      setActiveSpectrumReadout(null);
      setIsAutoWalking(false);
      if (arpEnabled) {
        setArpEnabled(false);
        setArpStepIndex(null);
      }
      if (isRecording) {
        recordingSessionRef.current = null;
        setIsRecording(false);
      }
      synthRef.current?.unlock();
      synthRef.current?.stopAll();

      setBpm(songDef.bpm);
      setMode(songDef.mode);

      const clock = songClockRef.current;
      clock.beat = startBeat;
      clock.lastWallMs = performance.now();
      clock.firedChordIndices.clear();
      clock.firedNoteIndices.clear();
      clock.firedDrumIndices.clear();

      // Mark earlier events as fired if jumping into middle of a song
      if (startBeat > 0) {
        const res = resolveSongOnLattice(songDef, graph, activeBounds);
        res.chordSteps.forEach((s, idx) => {
          if (s.beat < startBeat) clock.firedChordIndices.add(idx);
        });
        res.noteEvents.forEach((n, idx) => {
          if (n.beat < startBeat) clock.firedNoteIndices.add(idx);
        });
        res.drumEvents.forEach((d, idx) => {
          if (d.beat < startBeat) clock.firedDrumIndices.add(idx);
        });
      }

      setSongElapsedBeats(startBeat);
      setIsPlayingSong(true);
    },
    [
      activeBounds,
      arpEnabled,
      graph,
      isRecording,
      stopBridgePlayback,
      stopPlayback,
    ]
  );

  const handleSelectSong = useCallback(
    (songId: string) => {
      setSelectedSongId(songId);
      const songDef = getSongById(songId);
      if (isPlayingSong) {
        startSongFromBeat(songId, 0);
      } else {
        setBpm(songDef.bpm);
        setMode(songDef.mode);
      }
    },
    [isPlayingSong, startSongFromBeat]
  );

  const handleTogglePlaySong = useCallback(() => {
    if (isPlayingSong) {
      stopSong();
      synthRef.current?.stopAll();
    } else {
      startSongFromBeat(selectedSongId, 0);
    }
  }, [isPlayingSong, selectedSongId, startSongFromBeat, stopSong]);

  const handleJumpToSongStep = useCallback(
    (stepIndex: number) => {
      const step = resolvedSong.chordSteps[stepIndex];
      if (!step) return;
      startSongFromBeat(selectedSongId, step.beat);
    },
    [resolvedSong.chordSteps, selectedSongId, startSongFromBeat]
  );

  // State-Based Playback along exact recorded chord timing
  const handleTogglePlayback = useCallback(() => {
    if (isPlayingBack) {
      stopPlayback();
      return;
    }
    if (recordedSteps.length === 0 || isRecording) return;

    setIsAutoWalking(false);
    if (isPlayingSong) stopSong();
    synthRef.current?.unlock();
    setIsPlayingBack(true);
    setPlaybackElapsedMs(0);

    const totalMs = getTotalRecordingDurationMs(recordedSteps);
    const startWall = performance.now();

    const timers: number[] = [];
    recordedSteps.forEach((step) => {
      const id = window.setTimeout(() => {
        setPlaybackStepIndex(step.index);
        if (step.mode !== stateRef.current.mode) {
          setMode(step.mode);
        }
        transitionToCell(step.cell, step.mode, {
          skipRecording: true,
          holdDurationSec: Math.max(0.35, (step.durationMs / 1000) * 1.08),
        });
      }, step.offsetMs);
      timers.push(id);
    });

    const endTimer = window.setTimeout(() => {
      stopPlayback();
    }, totalMs + 120);
    timers.push(endTimer);
    playbackTimersRef.current = timers;

    playbackTickerRef.current = window.setInterval(() => {
      setPlaybackElapsedMs(
        Math.min(totalMs, Math.round(performance.now() - startWall))
      );
    }, 60);
  }, [
    isPlayingBack,
    isPlayingSong,
    isRecording,
    recordedSteps,
    stopPlayback,
    stopSong,
    transitionToCell,
  ]);

  const handleClearRecording = useCallback(() => {
    stopPlayback();
    recordingSessionRef.current = null;
    setRecordedSteps([]);
  }, [stopPlayback]);

  const handleJumpToRecordedStep = useCallback(
    (step: RecordedStep) => {
      if (isPlayingBack) stopPlayback();
      setIsAutoWalking(false);
      synthRef.current?.unlock();
      if (step.mode !== stateRef.current.mode) {
        setMode(step.mode);
      }
      transitionToCell(step.cell, step.mode, { skipRecording: true });
    },
    [isPlayingBack, stopPlayback, transitionToCell]
  );

  const handleConnectMidi = useCallback(async () => {
    synthRef.current?.unlock();
    await midiServiceRef.current?.connect();
  }, []);

  const handleSelectMidiDevice = useCallback((deviceId: string) => {
    midiServiceRef.current?.setSelectedDeviceId(deviceId);
  }, []);

  const handleChangeMidiMappingMode = useCallback(
    (mappingMode: MidiMappingMode) => {
      midiServiceRef.current?.setMappingMode(mappingMode);
    },
    []
  );

  // Keyboard shortcuts:
  // Space (Auto-Walk), Right Arrow (Step Next), H (Clean Graph / Zen View), F (Focus Active Cell),
  // +/- (Zoom), M (Mute), R (Reset Camera), 1-8 (Jump Neighbor), Z X C V B N (Pluck active cell voices 1-6)
  useEffect(() => {
    const PLUCK_KEYS = ['z', 'x', 'c', 'v', 'b', 'n'];

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      const lower = e.key.toLowerCase();
      const pluckIdx = PLUCK_KEYS.indexOf(lower);
      if (pluckIdx !== -1) {
        const note = chord.notes[pluckIdx];
        if (note) {
          e.preventDefault();
          handlePluckVertex(note);
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleToggleAutoWalk();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleStepNext();
      } else if (lower === 'h') {
        setZenMode((prev) => {
          const next = !prev;
          if (next) setStudioOpen(false);
          return next;
        });
      } else if (lower === 'f') {
        setFocusCellSignal((n) => n + 1);
      } else if (e.key === '+' || e.key === '=') {
        setZoomDeltaSignal((prev) => ({
          seq: (prev?.seq ?? 0) + 1,
          factor: 0.82,
        }));
      } else if (e.key === '-' || e.key === '_') {
        setZoomDeltaSignal((prev) => ({
          seq: (prev?.seq ?? 0) + 1,
          factor: 1.22,
        }));
      } else if (lower === 'm') {
        handleToggleMute();
      } else if (lower === 'r') {
        setResetCameraSignal((n) => n + 1);
      } else if (e.key >= '1' && e.key <= '8') {
        const idx = Number(e.key) - 1;
        const opt = adjacentOptions[idx];
        if (opt) {
          handleSelectAdjacentCell(opt.cell);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    adjacentOptions,
    chord.notes,
    handlePluckVertex,
    handleSelectAdjacentCell,
    handleStepNext,
    handleToggleAutoWalk,
    handleToggleMute,
  ]);

  const handleToggleZenMode = useCallback(() => {
    setZenMode((prev) => {
      const next = !prev;
      if (next) setStudioOpen(false);
      return next;
    });
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomDeltaSignal((prev) => ({
      seq: (prev?.seq ?? 0) + 1,
      factor: 0.82,
    }));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomDeltaSignal((prev) => ({
      seq: (prev?.seq ?? 0) + 1,
      factor: 1.22,
    }));
  }, []);

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    webglCanvasRef.current = canvas;
  }, []);

  const handleCaptureWatermarkSnapshot = useCallback(() => {
    const sourceCanvas = webglCanvasRef.current;
    if (!sourceCanvas) return;

    const wmRecord = buildWatermarkRecord({
      scope: 'snapshot-png',
      canonicalSummary: `${currentCell.id}|${mode}|${chord.name}|${tuningSystem}:${concertRefHz}`,
    });
    const modeLabel =
      mode === 'diatonic' ? 'Diatonic' : mode === 'jazz' ? 'Jazz' : 'Maj7';
    const tuningLabel = `${TUNING_SYSTEMS[tuningSystem].shortLabel} ${concertRefHz}Hz`;
    const composited = compositeWatermarkedSnapshotCanvas(sourceCanvas, {
      chordName: chord.name,
      cellType: currentCell.type,
      modeLabel,
      tuningLabel,
      signature: wmRecord.signature,
      timestampIso: wmRecord.issuedAt,
    });

    composited.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = buildSnapshotWatermarkFilename(chord.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  }, [chord.name, concertRefHz, currentCell.id, currentCell.type, mode, tuningSystem]);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#07090F]">
      <HcpLatticeScene
        graph={graph}
        currentCell={currentCell}
        adjacentOptions={adjacentOptions}
        trailCells={trailCells}
        bridgeCells={bridgeCells}
        retainedPitchClasses={sharedInfo.retainedPitchClassSet}
        activeMidiVertexKeys={activeMidiVertexKeys}
        activePluckedVertexKey={activePluckedVertexKey}
        scaleHighlightPcs={scaleHighlightPcs}
        activeSongNodes={activeSongNodes}
        mode={mode}
        transposeSemitones={totalTransposeSemitones}
        showAxisGuides={showAxisGuides}
        hoveredAdjacentId={hoveredAdjacent?.cell.id ?? null}
        hapticsEnabled={hapticsEnabled}
        autoRotateCamera={autoRotateCamera}
        followActiveCell={followActiveCell}
        resetCameraSignal={resetCameraSignal}
        focusCellSignal={focusCellSignal}
        zoomDeltaSignal={zoomDeltaSignal}
        pulseSignal={pulseSignal}
        onSelectAdjacentCell={handleSelectAdjacentCell}
        onHoverAdjacentCell={setHoveredAdjacent}
        onPluckVertex={handlePluckVertex}
        onCanvasReady={handleCanvasReady}
      />

      <TonnetzHud
        currentCell={currentCell}
        chord={chord}
        sharedPitchClasses={sharedInfo.sharedPitchClasses}
        hasPreviousCell={previousCell !== null}
        retainedPitchClasses={sharedInfo.retainedPitchClassSet}
        audioParams={audioParams}
        adjacentOptions={adjacentOptions}
        hoveredAdjacent={hoveredAdjacent}
        mode={mode}
        bpm={bpm}
        isAutoWalking={isAutoWalking}
        isMuted={isMuted}
        hapticsEnabled={hapticsEnabled}
        hapticsSupported={hapticsSupported}
        dockCollapsed={dockCollapsed}
        infoCollapsed={hudInfoCollapsed}
        zenMode={zenMode}
        autoRotateCamera={autoRotateCamera}
        followActiveCell={followActiveCell}
        trailCount={trailCells.length}
        isRecording={isRecording}
        isPlayingBack={isPlayingBack}
        recordedSteps={recordedSteps}
        playbackStepIndex={playbackStepIndex}
        playbackElapsedMs={playbackElapsedMs}
        midiStatus={midiStatus}
        midiDevices={midiDevices}
        selectedMidiDeviceId={selectedMidiDeviceId}
        midiMappingMode={midiMappingMode}
        midiSustainActive={midiSustainActive}
        lastMidiDisplay={lastMidiDisplay}
        songs={SONG_LIBRARY}
        selectedSongId={selectedSongId}
        isPlayingSong={isPlayingSong}
        songChordSteps={resolvedSong.chordSteps}
        activeSongStepIndex={activeSongStepIndex}
        songElapsedBeats={songElapsedBeats}
        activeSongNodes={activeSongNodes}
        studioOpen={studioOpen}
        harmonicAnalysis={harmonicAnalysis}
        totalTransposeSemitones={totalTransposeSemitones}
        latticeSpanLabel={LATTICE_SPANS[latticeSpan].shortLabel}
        tuningLabel={`${TUNING_SYSTEMS[tuningSystem].shortLabel} ${concertRefHz}Hz`}
        scaleBadgeLabel={scaleFitLabel}
        platformProfile={platformProfile}
        activePluckedVertexKey={activePluckedVertexKey}
        activeSpectrumReadout={activeSpectrumReadout}
        onToggleStudio={() => {
          setZenMode(false);
          setStudioOpen((v) => !v);
        }}
        onPluckNote={handlePluckVertex}
        onToggleAutoWalk={handleToggleAutoWalk}
        onStepNext={handleStepNext}
        onChangeMode={handleChangeMode}
        onChangeBpm={setBpm}
        onToggleMute={handleToggleMute}
        onToggleHaptics={() => setHapticsEnabled((v) => !v)}
        onResetCamera={() => setResetCameraSignal((n) => n + 1)}
        onFocusActiveCell={() => setFocusCellSignal((n) => n + 1)}
        onToggleAutoRotateCamera={() => setAutoRotateCamera((v) => !v)}
        onToggleFollowActiveCell={() => setFollowActiveCell((v) => !v)}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetOrigin={handleResetOrigin}
        onToggleDock={() => setDockCollapsed((v) => !v)}
        onToggleInfoCollapsed={() => setHudInfoCollapsed((v) => !v)}
        onToggleZenMode={handleToggleZenMode}
        onSelectAdjacentCell={handleSelectAdjacentCell}
        onHoverAdjacentOption={setHoveredAdjacent}
        onToggleRecord={handleToggleRecord}
        onTogglePlayback={handleTogglePlayback}
        onClearRecording={handleClearRecording}
        onJumpToRecordedStep={handleJumpToRecordedStep}
        onConnectMidi={handleConnectMidi}
        onSelectMidiDevice={handleSelectMidiDevice}
        onChangeMidiMappingMode={handleChangeMidiMappingMode}
        onSelectSong={handleSelectSong}
        onTogglePlaySong={handleTogglePlaySong}
        onJumpToSongStep={handleJumpToSongStep}
        onCaptureWatermarkSnapshot={handleCaptureWatermarkSnapshot}
      />

      <StudioDrawer
        open={studioOpen && !zenMode}
        onClose={() => setStudioOpen(false)}
        latticeSpan={latticeSpan}
        onChangeLatticeSpan={handleChangeLatticeSpan}
        transposeSemitones={transposeSemitones}
        onChangeTransposeSemitones={(semis) => {
          stopBridgePlayback();
          setBridgeResult(null);
          setTransposeSemitones(semis);
        }}
        octaveShift={octaveShift}
        onChangeOctaveShift={(oct) => {
          stopBridgePlayback();
          setBridgeResult(null);
          setOctaveShift(oct);
        }}
        showAxisGuides={showAxisGuides}
        onToggleAxisGuides={() => setShowAxisGuides((v) => !v)}
        tuningSystem={tuningSystem}
        onChangeTuningSystem={(sys) => {
          setTuningSystem(sys);
          const nextCfg: TuningConfig = {
            system: sys,
            refHz: concertRefHz,
            tonicPc: ((transposeSemitones % 12) + 12) % 12,
          };
          synthRef.current?.setTuningConfig(nextCfg);
          synthRef.current?.unlock();
          synthRef.current?.playCell(
            stateRef.current.currentCell,
            stateRef.current.mode,
            0.75,
            stateRef.current.totalTransposeSemitones
          );
        }}
        concertRefHz={concertRefHz}
        onChangeConcertRefHz={(hz) => {
          setConcertRefHz(hz);
          const nextCfg: TuningConfig = {
            system: tuningSystem,
            refHz: hz,
            tonicPc: ((transposeSemitones % 12) + 12) % 12,
          };
          synthRef.current?.setTuningConfig(nextCfg);
          synthRef.current?.unlock();
          synthRef.current?.playCell(
            stateRef.current.currentCell,
            stateRef.current.mode,
            0.75,
            stateRef.current.totalTransposeSemitones
          );
        }}
        scaleId={scaleId}
        onChangeScaleId={setScaleId}
        scaleRootPc={scaleRootPc}
        onChangeScaleRootPc={setScaleRootPc}
        scaleFitLabel={scaleFitLabel}
        intervalVectorLabel={intervalVectorLabel}
        tuningCentsSummary={tuningCentsSummary}
        voicePreset={voicePreset}
        onChangeVoicePreset={setVoicePreset}
        spatialEcho={spatialEcho}
        onToggleSpatialEcho={() => setSpatialEcho((v) => !v)}
        droneMode={droneMode}
        onChangeDroneMode={(nextDrone) => {
          synthRef.current?.unlock();
          setDroneMode(nextDrone);
        }}
        filterResonanceQ={filterResonanceQ}
        onChangeFilterResonanceQ={setFilterResonanceQ}
        masterVolume={masterVolume}
        onChangeMasterVolume={setMasterVolume}
        audioBars={audioBars}
        arpEnabled={arpEnabled}
        onToggleArp={handleToggleArp}
        arpHits={arpHits}
        onChangeArpHits={setArpHits}
        arpSteps={arpSteps}
        onChangeArpSteps={setArpSteps}
        arpDirection={arpDirection}
        onChangeArpDirection={setArpDirection}
        arpPattern={arpPattern}
        arpStepIndex={arpStepIndex}
        spectrumRootPc={spectrumRootPc}
        onChangeSpectrumRootPc={handleChangeSpectrumRootPc}
        spectrumIndex={spectrumIndex}
        onSelectSpectrumIndex={handleSelectSpectrumIndex}
        isSweepingSpectrum={isSweepingSpectrum}
        onToggleSweepSpectrum={handleToggleSweepSpectrum}
        spectrumLatticeMatchLabel={spectrumLatticeMatchLabel}
        onBridgeToSpectrumChord={handleBridgeToSpectrumChord}
        bridgeTargetRootPc={bridgeTargetRootPc}
        onChangeBridgeTargetRootPc={setBridgeTargetRootPc}
        bridgeTargetQuality={bridgeTargetQuality}
        onChangeBridgeTargetQuality={setBridgeTargetQuality}
        bridgeResult={bridgeResult}
        isPlayingBridge={isPlayingBridge}
        onComputeBridge={handleComputeBridge}
        onPlayBridge={handlePlayBridge}
        onJumpToBridgeStep={handleJumpToBridgeStep}
        onClearBridge={() => {
          stopBridgePlayback();
          setBridgeResult(null);
        }}
        negativeAxisRootPc={negativeAxisRootPc}
        onChangeNegativeAxisRootPc={setNegativeAxisRootPc}
        negativeMirror={negativeMirror}
        onApplyNegativeMirror={handleApplyNegativeMirror}
        onBridgeToNegativeMirror={handleBridgeToNegativeMirror}
        cadencePresetId={cadencePresetId}
        onChangeCadencePresetId={setCadencePresetId}
        cadenceRootPc={cadenceRootPc}
        onChangeCadenceRootPc={setCadenceRootPc}
        cadenceSteps={cadenceProgression.steps}
        isPlayingCadence={isPlayingCadence}
        onPlayCadence={handlePlayCadence}
        onJumpToCadenceStep={handleJumpToCadenceStep}
        onExportCadenceMidi={handleExportCadenceMidi}
        recordedSteps={recordedSteps}
        onExportRecordingJson={handleExportRecordingJson}
        onExportMidiFile={handleExportMidiFile}
        earDifficulty={earDifficulty}
        onChangeEarDifficulty={handleChangeEarDifficulty}
        earQuestion={earQuestion}
        earAnsweredId={earAnsweredId}
        earStats={earStats}
        onPlayEarQuestion={handlePlayEarQuestion}
        onAnswerEarQuestion={handleAnswerEarQuestion}
        onNextEarQuestion={handleNextEarQuestion}
        onActiveTabChange={setActiveStudioTab}
        platformProfile={platformProfile}
        onCaptureWatermarkSnapshot={handleCaptureWatermarkSnapshot}
      />
    </main>
  );
}
