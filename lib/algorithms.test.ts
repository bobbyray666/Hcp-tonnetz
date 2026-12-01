import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BOUNDS,
  LATTICE_SPANS,
  buildLatticeGraph,
  createInitialCell,
  detectChord,
  getAdjacentCells,
  getCellNotes,
} from './hcp';
import {
  CADENCE_PRESETS,
  analyzeHarmonicCell,
  buildCadenceProgression,
  computeEuclideanPattern,
  computeNegativeHarmonyMirror,
  findShortestVoiceLeadingBridge,
  selectArpNoteForHit,
} from './algorithms';

test('LATTICE_SPANS expands node count cleanly across compact, extended, grand, and hyper presets', () => {
  const compact = buildLatticeGraph(LATTICE_SPANS.compact.bounds);
  const extended = buildLatticeGraph(LATTICE_SPANS.extended.bounds);
  const grand = buildLatticeGraph(LATTICE_SPANS.grand.bounds);
  const hyper = buildLatticeGraph(LATTICE_SPANS.hyper.bounds);

  assert.equal(compact.nodes.length, 75);
  assert.equal(extended.nodes.length, 175);
  assert.equal(grand.nodes.length, 245);
  assert.equal(hyper.nodes.length, 441);
});

test('global transposition shifts MIDI pitches and detected chord names consistently', () => {
  const start = createInitialCell();
  const baseChord = detectChord(start, 'maj7', 0);
  const transposedChord = detectChord(start, 'maj7', 2);

  assert.equal(baseChord.name, 'Cmaj7');
  assert.equal(transposedChord.name, 'Dmaj7');
  assert.deepEqual(
    transposedChord.notes.map((n) => n.midi),
    baseChord.notes.map((n) => n.midi + 2)
  );
});

test('computeEuclideanPattern produces canonical Bjorklund rhythm distributions', () => {
  const tresillo = computeEuclideanPattern(3, 8);
  assert.equal(tresillo.length, 8);
  assert.equal(tresillo.filter(Boolean).length, 3);
  // Canonical 3-3-2 tresillo: X . . X . . X .
  assert.deepEqual(
    tresillo.map((b) => (b ? 1 : 0)),
    [1, 0, 0, 1, 0, 0, 1, 0]
  );

  const cinquillo = computeEuclideanPattern(5, 8);
  assert.equal(cinquillo.filter(Boolean).length, 5);
  assert.deepEqual(
    cinquillo.map((b) => (b ? 1 : 0)),
    [1, 0, 1, 1, 0, 1, 1, 0]
  );

  const start = createInitialCell();
  const notes = getCellNotes(start, 'diatonic');
  const up0 = selectArpNoteForHit(notes, 0, 'up');
  const up1 = selectArpNoteForHit(notes, 1, 'up');
  const down0 = selectArpNoteForHit(notes, 0, 'down');
  assert.equal(up0?.key, notes[0].key);
  assert.equal(up1?.key, notes[1].key);
  assert.equal(down0?.key, notes[notes.length - 1].key);
});

test('analyzeHarmonicCell computes voice-leading displacement, tension score, and transform label', () => {
  const start = createInitialCell();
  const originAnalysis = analyzeHarmonicCell(null, start, 'diatonic', 0);
  assert.equal(originAnalysis.transformLabel, 'Origin Cell');
  assert.ok(
    originAnalysis.tensionEnergy >= 0 && originAnalysis.tensionEnergy <= 100
  );

  const adj = getAdjacentCells(start, DEFAULT_BOUNDS);
  const adjOct = adj.find((c) => c.type === 'octahedron')!;
  const stepAnalysis = analyzeHarmonicCell(start, adjOct, 'diatonic', 0);
  assert.equal(stepAnalysis.transformLabel, 'Tet → Oct Extension');
  assert.ok(stepAnalysis.l1VoiceLeadingSemitones >= 0);
});

test('findShortestVoiceLeadingBridge computes connected valid adjacent path to target chord', () => {
  const start = createInitialCell();
  const result = findShortestVoiceLeadingBridge({
    startCell: start,
    targetRootPc: 2, // D
    targetQuality: '9',
    mode: 'diatonic',
    bounds: LATTICE_SPANS.extended.bounds,
    transposeSemitones: 0,
  });

  assert.equal(result.found, true);
  assert.ok(result.steps.length >= 2);
  assert.equal(result.steps[0].cell.id, start.id);

  // Every consecutive pair in the bridge must share a valid HCP face adjacency
  for (let i = 0; i < result.steps.length - 1; i++) {
    const cur = result.steps[i].cell;
    const next = result.steps[i + 1].cell;
    const neighbors = getAdjacentCells(cur, LATTICE_SPANS.extended.bounds);
    assert.ok(
      neighbors.some((n) => n.id === next.id),
      `Bridge step ${i} -> ${i + 1} must be adjacent in HCP lattice`
    );
  }
});

test('computeNegativeHarmonyMirror reflects Cmaj7 around C/G axis cleanly', () => {
  const start = createInitialCell();
  const res = computeNegativeHarmonyMirror({
    cell: start,
    mode: 'maj7',
    axisRootPc: 0, // C/G axis
    bounds: DEFAULT_BOUNDS,
    transposeSemitones: 0,
  });

  // Cmaj7 [0, 4, 7, 11] reflected around 2*0+7 = 7 yields [7, 3, 0, 8] -> [0, 3, 7, 8] (Abmaj7 / Fm7/C)
  assert.deepEqual(res.mirrorPitchClasses, [0, 3, 7, 8]);
  assert.notEqual(res.mirrorCell.id, start.id);
  assert.ok(res.matchPercent >= 50);
});

test('buildCadenceProgression resolves all 5 cadence presets onto valid bounded HCP cells', () => {
  const startBounds = LATTICE_SPANS.extended.bounds;
  assert.equal(CADENCE_PRESETS.length, 5);
  for (const preset of CADENCE_PRESETS) {
    const built = buildCadenceProgression({
      presetId: preset.id,
      rootPc: 0,
      mode: 'jazz',
      bounds: startBounds,
      transposeSemitones: 0,
    });
    assert.equal(built.steps.length, 4);
    for (const s of built.steps) {
      assert.ok(s.chordName.length > 0);
      assert.ok(s.cell.vertices.length === 4 || s.cell.vertices.length === 6);
    }
  }
});
