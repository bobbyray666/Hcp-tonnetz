import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MODE_K,
  hcpNeighbors,
  toCartesian,
  cartesianDisplacement,
  createCell,
  pitchSemitones,
  createInitialCell,
  getAdjacentCells,
  buildLatticeGraph,
  detectChord,
  computeSharedTones,
  centroidToAudioParams,
  pickNextWalkCell,
  DEFAULT_BOUNDS,
  inBounds,
  type LatticeCoord,
} from './hcp';

function dist3(
  a: readonly [number, number, number],
  b: readonly [number, number, number]
): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

test('exact MODE_K constants and starting tetrahedron geometry', () => {
  assert.deepEqual(MODE_K, { diatonic: 11, jazz: 13, maj7: 15 });

  const start = createInitialCell();
  assert.equal(start.type, 'tetrahedron');
  assert.equal(start.vertices.length, 4);
  assert.equal(start.edges.length, 6);
  assert.equal(start.faces.length, 4);

  // Every pair of vertices in the starting tetrahedron must be at unit Euclidean distance 1.0
  for (let i = 0; i < start.vertices.length; i++) {
    for (let j = i + 1; j < start.vertices.length; j++) {
      const pA = toCartesian(...start.vertices[i]);
      const pB = toCartesian(...start.vertices[j]);
      assert.ok(
        Math.abs(dist3(pA, pB) - 1) < 1e-9,
        `Expected unit edge length, got ${dist3(pA, pB)}`
      );
    }
  }
});

test('hcpNeighbors returns 12 unit-distance neighbors for every parity combination', () => {
  const sampleCoords: [number, number, number][] = [
    [0, 0, 0],
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
    [-1, 1, -1],
    [1, -1, 1],
  ];

  for (const [ix, iy, iz] of sampleCoords) {
    const offsets = hcpNeighbors(ix, iy, iz);
    assert.equal(offsets.length, 12);
    const origin = toCartesian(ix, iy, iz);
    for (const [dx, dy, dz] of offsets) {
      const nb = toCartesian(ix + dx, iy + dy, iz + dz);
      assert.ok(
        Math.abs(dist3(origin, nb) - 1) < 1e-9,
        `Neighbor offset [${dx},${dy},${dz}] from [${ix},${iy},${iz}] has distance ${dist3(origin, nb)}`
      );
    }
  }
});

test('HCP neighbor offsets are unique, unit length, and reciprocal over a signed coordinate grid', () => {
  for (let ix = -3; ix <= 3; ix++) for (let iy = -3; iy <= 3; iy++) for (let iz = -3; iz <= 3; iz++) {
    const offsets = hcpNeighbors(ix, iy, iz);
    assert.equal(offsets.length, 12);
    assert.equal(new Set(offsets.map((o) => o.join(','))).size, 12);
    const origin = toCartesian(ix, iy, iz);
    for (const [dx, dy, dz] of offsets) {
      const next = [ix + dx, iy + dy, iz + dz] as const;
      assert.ok(Math.abs(dist3(origin, toCartesian(...next)) - 1) < 1e-9);
      assert.ok(hcpNeighbors(...next).some(([rx, ry, rz]) => rx === -dx && ry === -dy && rz === -dz));
    }
  }
});

test('parity and octave folding work for negative and greater-than-32-bit safe integers', () => {
  const positive = 2 ** 32 + 1, negative = -(2 ** 32) - 1;
  assert.deepEqual(hcpNeighbors(0, 0, positive), hcpNeighbors(0, 0, 1));
  assert.deepEqual(hcpNeighbors(0, 0, negative), hcpNeighbors(0, 0, -1));
  assert.deepEqual(toCartesian(0, 0, positive).slice(0, 2), toCartesian(0, 0, 1).slice(0, 2));
  for (const iz of [positive, negative]) assert.equal(pitchSemitones(0, 0, iz, 'diatonic'), 12 * Math.floor(iz / 2) + 9);
  assert.throws(() => hcpNeighbors(0.5, 0, 0), RangeError);
  assert.throws(() => toCartesian(0, Number.NaN, 0), RangeError);
  assert.throws(() => pitchSemitones(0, 0, Number.POSITIVE_INFINITY), RangeError);
  assert.throws(() => pitchSemitones(Number.MAX_SAFE_INTEGER, 0, 0), RangeError);
});

test('pitchSemitones produces exact diatonic, jazz, and maj7 chords on initial tetrahedron', () => {
  const start = createInitialCell();

  const diatonicChord = detectChord(start, 'diatonic');
  // C4 (60), E4 (64), G4 (67), A4 (69) -> Am7 or C6
  assert.deepEqual(
    diatonicChord.notes.map((n) => n.midi),
    [60, 64, 67, 69]
  );
  assert.ok(
    diatonicChord.name === 'Am7' || diatonicChord.name === 'C6',
    `Expected Am7 or C6, got ${diatonicChord.name}`
  );

  const jazzChord = detectChord(start, 'jazz');
  // C4 (60), E4 (64), G4 (67), Bb4 (70) -> C7
  assert.deepEqual(
    jazzChord.notes.map((n) => n.midi),
    [60, 64, 67, 70]
  );
  assert.equal(jazzChord.name, 'C7');

  const maj7Chord = detectChord(start, 'maj7');
  // C4 (60), E4 (64), G4 (67), B4 (71) -> Cmaj7
  assert.deepEqual(
    maj7Chord.notes.map((n) => n.midi),
    [60, 64, 67, 71]
  );
  assert.equal(maj7Chord.name, 'Cmaj7');

  // Direct pitchSemitones sanity check
  assert.equal(pitchSemitones(0, 0, 0, 'diatonic'), 0);
  assert.equal(pitchSemitones(1, 0, 0, 'diatonic'), 7);
  assert.equal(pitchSemitones(0, 1, 0, 'diatonic'), 4);
  assert.equal(pitchSemitones(0, 0, 1, 'diatonic'), 9);
  assert.equal(pitchSemitones(0, 0, 1, 'jazz'), 10);
  assert.equal(pitchSemitones(0, 0, 1, 'maj7'), 11);
});

test('cell adjacency traversal finds exact adjacent tetrahedron and octahedra with symmetry', () => {
  const start = createInitialCell();
  const adjacent = getAdjacentCells(start, DEFAULT_BOUNDS);

  // Starting tetrahedron [(0,0,0), (1,0,0), (0,1,0), (0,0,1)] is well inside bounds:
  // It shares its basal face (iz=0) with 1 mirrored tetrahedron (with vertex (0,0,-1))
  // and its 3 slanted faces with 3 regular octahedra!
  const adjTets = adjacent.filter((c) => c.type === 'tetrahedron');
  const adjOcts = adjacent.filter((c) => c.type === 'octahedron');

  assert.equal(adjTets.length, 1, 'Expected 1 adjacent tetrahedron');
  assert.equal(adjOcts.length, 3, 'Expected 3 adjacent octahedra');

  // Verify every adjacent cell is strictly in bounds, shares 3 vertices, and has symmetric adjacency
  for (const neighborCell of adjacent) {
    for (const v of neighborCell.vertices) {
      assert.equal(inBounds(v, DEFAULT_BOUNDS), true);
    }

    const shared = computeSharedTones(start, neighborCell, 'diatonic');
    assert.equal(
      shared.sharedVertexCount,
      3,
      `Adjacent cells must share a 3-vertex triangular face, got ${shared.sharedVertexCount}`
    );
    assert.ok(
      shared.sharedPitchClasses >= 3,
      `Expected >= 3 retained common tones, got ${shared.sharedPitchClasses}`
    );

    // Check octahedron geometry: 6 vertices, 12 edges, 8 triangular faces
    if (neighborCell.type === 'octahedron') {
      assert.equal(neighborCell.vertices.length, 6);
      assert.equal(neighborCell.edges.length, 12);
      assert.equal(neighborCell.faces.length, 8);
    }

    // Symmetry check: start must be in getAdjacentCells(neighborCell)
    const backNeighbors = getAdjacentCells(neighborCell, DEFAULT_BOUNDS);
    assert.ok(
      backNeighbors.some((c) => c.id === start.id),
      `Adjacency must be symmetric for ${neighborCell.id}`
    );

    if (neighborCell.type === 'octahedron') {
      assert.ok(backNeighbors.length >= 1 && backNeighbors.length <= 8);
    }
  }
});

test('octahedra sharing a triangular face are adjacent in both directions', () => {
  const face: LatticeCoord[] = [[0, 1, 0], [0, 2, 0], [1, 2, 0]];
  const above = createCell([...face, [0, 1, 1], [0, 2, 1], [1, 1, 1]]);
  const below = createCell([...face, [0, 1, -1], [0, 2, -1], [1, 1, -1]]);

  assert.ok(getAdjacentCells(above).some((cell) => cell.id === below.id));
  assert.ok(getAdjacentCells(below).some((cell) => cell.id === above.id));
  assert.ok(
    getAdjacentCells(above, { ...DEFAULT_BOUNDS, izMin: 0 }).every((cell) => cell.id !== below.id)
  );
});

test('local displacement and face winding survive large coordinate translations', () => {
  const row = 2 ** 52;
  const first: LatticeCoord = [0, row, 0];
  const second: LatticeCoord = [0, row + 1, 0];
  assert.ok(Math.abs(Math.hypot(...cartesianDisplacement(first, second)) - 1) < 1e-12);

  const original = createInitialCell();
  const translated = createCell(
    original.vertices.map(([x, y, z]) => [x + row, y + row, z + row])
  );
  assert.deepEqual(translated.faces, original.faces);
});

test('lattice graph builds 75 nodes in [-2,2] x [-2,2] x [-1,1] with unit edges', () => {
  const graph = buildLatticeGraph(DEFAULT_BOUNDS);
  assert.equal(graph.nodes.length, 5 * 5 * 3);
  assert.ok(graph.edges.length > 200);

  for (const [i, j] of graph.edges) {
    const d = dist3(graph.cartesianPositions[i], graph.cartesianPositions[j]);
    assert.ok(Math.abs(d - 1) < 1e-9);
  }
});

test('centroidToAudioParams maps x-centroid to safe stereo pan and z-centroid to cutoff Hz', () => {
  const low = centroidToAudioParams([-2.5, 0, -0.85]);
  const mid = centroidToAudioParams([0, 0, 0]);
  const high = centroidToAudioParams([2.5, 0, 0.85]);

  assert.ok(low.stereoPan >= -0.85 && low.stereoPan < 0);
  assert.equal(mid.stereoPan, 0);
  assert.ok(high.stereoPan <= 0.85 && high.stereoPan > 0);

  assert.ok(low.filterCutoffHz < mid.filterCutoffHz);
  assert.ok(mid.filterCutoffHz < high.filterCutoffHz);
  assert.ok(low.filterCutoffHz >= 700 && high.filterCutoffHz <= 4800);
});

test('pickNextWalkCell returns valid adjacent cell and avoids immediate repeats', () => {
  const start = createInitialCell();
  const next = pickNextWalkCell(start, [start.id], DEFAULT_BOUNDS, () => 0.42);
  assert.ok(next !== null);
  assert.notEqual(next.id, start.id);
});
