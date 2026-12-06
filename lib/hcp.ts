// HCP Tonnetz — Core 3D Hexagonal Close-Packed (HCP) Harmonic Lattice Engine | Original Discovery & Mathematical Formulation by Bobby Ray Crisler | Copyright (c) 2026 Bobby Ray Crisler. All rights reserved.

export const MODE_K = { diatonic: 11, jazz: 13, maj7: 15 } as const;

export type HarmonicMode = keyof typeof MODE_K;

export type LatticeCoord = readonly [number, number, number];
export type CartesianCoord = readonly [number, number, number];

export type CellType = 'tetrahedron' | 'octahedron';

export interface LatticeBounds {
  readonly ixMin: number;
  readonly ixMax: number;
  readonly iyMin: number;
  readonly iyMax: number;
  readonly izMin: number;
  readonly izMax: number;
}

export const DEFAULT_BOUNDS: LatticeBounds = {
  ixMin: -2,
  ixMax: 2,
  iyMin: -2,
  iyMax: 2,
  izMin: -1,
  izMax: 1,
};

export type LatticeSpanId = 'compact' | 'extended' | 'grand' | 'hyper';

export interface LatticeSpanPreset {
  readonly id: LatticeSpanId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly bounds: LatticeBounds;
}

export const LATTICE_SPANS: Record<LatticeSpanId, LatticeSpanPreset> = {
  compact: {
    id: 'compact',
    label: 'Compact (3 Layers · 75 nodes)',
    shortLabel: 'Compact · 75',
    description: 'Standard 5×5×3 harmonic crystal',
    bounds: DEFAULT_BOUNDS,
  },
  extended: {
    id: 'extended',
    label: 'Extended (5 Layers · 175 nodes)',
    shortLabel: 'Extended · 175',
    description: 'Expanded Fifths (X) & Multi-Octave Z-Layers',
    bounds: {
      ixMin: -3,
      ixMax: 3,
      iyMin: -2,
      iyMax: 2,
      izMin: -2,
      izMax: 2,
    },
  },
  grand: {
    id: 'grand',
    label: 'Grand Crystal (5×7×7 · 245 nodes)',
    shortLabel: 'Grand · 245',
    description: 'Full wide-horizon multi-octave harmonic space',
    bounds: {
      ixMin: -3,
      ixMax: 3,
      iyMin: -3,
      iyMax: 3,
      izMin: -2,
      izMax: 2,
    },
  },
  hyper: {
    id: 'hyper',
    label: 'Hyper Crystal (7 Layers · 441 nodes)',
    shortLabel: 'Hyper · 441',
    description: 'Deep 9×7×7 multi-octave spatial harmonic crystal',
    bounds: {
      ixMin: -4,
      ixMax: 4,
      iyMin: -3,
      iyMax: 3,
      izMin: -3,
      izMax: 3,
    },
  },
};

export function isCellInBounds(
  cell: HcpCell,
  bounds: LatticeBounds
): boolean {
  return cell.vertices.every((v) => inBounds(v, bounds));
}

export interface HcpCell {
  readonly id: string;
  readonly type: CellType;
  readonly vertices: readonly LatticeCoord[];
  readonly centroid: CartesianCoord;
  /** Triangular faces as triples of indices into `vertices`, wound outward from centroid */
  readonly faces: readonly (readonly [number, number, number])[];
  /** Edges as pairs of indices into `vertices` */
  readonly edges: readonly (readonly [number, number])[];
}

export interface VertexNoteInfo {
  readonly coord: LatticeCoord;
  readonly key: string;
  readonly cartesian: CartesianCoord;
  readonly midi: number;
  readonly pitchClass: number;
  readonly noteName: string;
  readonly fullName: string;
  readonly frequency: number;
}

export interface ChordAnalysis {
  readonly name: string;
  readonly quality: string;
  readonly root: string;
  readonly notes: readonly VertexNoteInfo[];
  readonly pitchClasses: readonly number[];
  readonly uniqueNoteNames: readonly string[];
}

export interface AudioSpatialParams {
  readonly filterCutoffHz: number;
  readonly stereoPan: number;
}

export interface AdjacentCellOption {
  readonly cell: HcpCell;
  readonly sharedVertices: number;
  readonly sharedTones: number;
  readonly chord: ChordAnalysis;
}

// ============================================================================
// Exact HCP Geometry & Pitch Functions
// ============================================================================

/** Return the canonical parity bit for any safe integer, including negatives. */
function parity01(value: number): number {
  return ((value % 2) + 2) % 2;
}

function assertSafeIntegerCoordinate(value: number, name: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${name} must be a safe integer coordinate`);
  }
}

function assertLatticeCoordinates(ix: number, iy: number, iz: number): void {
  assertSafeIntegerCoordinate(ix, 'ix');
  assertSafeIntegerCoordinate(iy, 'iy');
  assertSafeIntegerCoordinate(iz, 'iz');
}

export function hcpNeighbors(
  ix: number,
  iy: number,
  iz: number
): [number, number, number][] {
  assertLatticeCoordinates(ix, iy, iz);
  const s = (parity01(iy) + parity01(iz)) % 2;
  const pz = parity01(iz);
  const offsets: [number, number, number][] = [
    [-1, 0, 0],
    [1, 0, 0],
    [s - 1, -1, 0],
    [s, -1, 0],
    [s - 1, 1, 0],
    [s, 1, 0],
  ];
  for (const dz of [-1, 1]) {
    offsets.push([s - 1, 0, dz]);
    offsets.push([s, 0, dz]);
    offsets.push([0, 2 * pz - 1, dz]);
  }
  return offsets;
}

export function toCartesian(
  ix: number,
  iy: number,
  iz: number
): [number, number, number] {
  assertLatticeCoordinates(ix, iy, iz);
  const s = (parity01(iy) + parity01(iz)) % 2;
  const pz = parity01(iz);
  const x = ix + 0.5 * s;
  const y = (Math.sqrt(3) / 2) * iy + (Math.sqrt(3) / 6) * pz;
  const z = Math.sqrt(2 / 3) * iz;
  return [x, y, z];
}

export function pitchSemitones(
  ix: number,
  iy: number,
  iz: number,
  mode: HarmonicMode = 'diatonic'
): number {
  assertLatticeCoordinates(ix, iy, iz);
  const s = (parity01(iy) + parity01(iz)) % 2;
  const pz = parity01(iz);
  const k = MODE_K[mode];
  const numerator = 7 * s + iy + k * pz;
  const fifths = 7 * ix;
  const octaves = 12 * Math.floor(iz / 2);
  if (!Number.isSafeInteger(numerator) || numerator % 2 !== 0 ||
      !Number.isSafeInteger(fifths) || !Number.isSafeInteger(octaves)) {
    throw new RangeError('pitch calculation exceeds the safe integer arithmetic domain');
  }
  const partial = fifths + numerator / 2;
  const result = partial + octaves;
  if (!Number.isSafeInteger(partial) || !Number.isSafeInteger(result)) {
    throw new RangeError('pitch result exceeds the safe integer range');
  }
  return result;
}

// ============================================================================
// Coordinate & Lattice Helpers
// ============================================================================

export function coordKey(c: LatticeCoord): string {
  return `${c[0]},${c[1]},${c[2]}`;
}

export function compareCoords(a: LatticeCoord, b: LatticeCoord): number {
  if (a[0] !== b[0]) return a[0] - b[0];
  if (a[1] !== b[1]) return a[1] - b[1];
  return a[2] - b[2];
}

export function inBounds(
  c: LatticeCoord,
  bounds: LatticeBounds = DEFAULT_BOUNDS
): boolean {
  return (
    c[0] >= bounds.ixMin &&
    c[0] <= bounds.ixMax &&
    c[1] >= bounds.iyMin &&
    c[1] <= bounds.iyMax &&
    c[2] >= bounds.izMin &&
    c[2] <= bounds.izMax
  );
}

export function getNeighborCoords(c: LatticeCoord): LatticeCoord[] {
  const [ix, iy, iz] = c;
  return hcpNeighbors(ix, iy, iz).map(
    ([dx, dy, dz]) => [ix + dx, iy + dy, iz + dz] as const
  );
}

export function areNeighbors(a: LatticeCoord, b: LatticeCoord): boolean {
  const [ax, ay, az] = a;
  const [bx, by, bz] = b;
  const offsets = hcpNeighbors(ax, ay, az);
  for (let i = 0; i < offsets.length; i++) {
    const [dx, dy, dz] = offsets[i];
    if (ax + dx === bx && ay + dy === by && az + dz === bz) {
      return true;
    }
  }
  return false;
}

export function computeCentroid(vertices: readonly LatticeCoord[]): CartesianCoord {
  let sx = 0;
  let sy = 0;
  let sz = 0;
  for (let i = 0; i < vertices.length; i++) {
    const [x, y, z] = toCartesian(vertices[i][0], vertices[i][1], vertices[i][2]);
    sx += x;
    sy += y;
    sz += z;
  }
  const n = vertices.length || 1;
  return [sx / n, sy / n, sz / n];
}

/**
 * Ensures each triangular face is wound counter-clockwise when viewed from outside the cell
 * (normal pointing away from the cell centroid).
 */
function orientFaceOutward(
  indices: readonly [number, number, number],
  cartesianVerts: readonly CartesianCoord[],
  centroid: CartesianCoord
): readonly [number, number, number] {
  const [i0, i1, i2] = indices;
  const p0 = cartesianVerts[i0];
  const p1 = cartesianVerts[i1];
  const p2 = cartesianVerts[i2];

  const e1x = p1[0] - p0[0];
  const e1y = p1[1] - p0[1];
  const e1z = p1[2] - p0[2];

  const e2x = p2[0] - p0[0];
  const e2y = p2[1] - p0[1];
  const e2z = p2[2] - p0[2];

  // Cross product e1 x e2
  const nx = e1y * e2z - e1z * e2y;
  const ny = e1z * e2x - e1x * e2z;
  const nz = e1x * e2y - e1y * e2x;

  // Vector from centroid to face center
  const fcx = (p0[0] + p1[0] + p2[0]) / 3 - centroid[0];
  const fcy = (p0[1] + p1[1] + p2[1]) / 3 - centroid[1];
  const fcz = (p0[2] + p1[2] + p2[2]) / 3 - centroid[2];

  const dot = nx * fcx + ny * fcy + nz * fcz;
  return dot >= 0 ? [i0, i1, i2] : [i0, i2, i1];
}

export function createCell(rawVertices: readonly LatticeCoord[]): HcpCell {
  const vertices = [...rawVertices].sort(compareCoords);
  const type: CellType = vertices.length === 4 ? 'tetrahedron' : 'octahedron';
  const id = `${type === 'tetrahedron' ? 'T' : 'O'}:${vertices.map(coordKey).join('|')}`;
  const centroid = computeCentroid(vertices);
  const cartesianVerts = vertices.map((v) => toCartesian(v[0], v[1], v[2]));

  // Build adjacency table among vertices to find all edges & triangular faces
  const n = vertices.length;
  const adj: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const edges: [number, number][] = [];

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (areNeighbors(vertices[i], vertices[j])) {
        adj[i][j] = true;
        adj[j][i] = true;
        edges.push([i, j]);
      }
    }
  }

  const faces: (readonly [number, number, number])[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!adj[i][j]) continue;
      for (let k = j + 1; k < n; k++) {
        if (adj[i][k] && adj[j][k]) {
          faces.push(orientFaceOutward([i, j, k], cartesianVerts, centroid));
        }
      }
    }
  }

  return {
    id,
    type,
    vertices,
    centroid,
    faces,
    edges,
  };
}

export const INITIAL_TETRAHEDRON_COORDS: readonly LatticeCoord[] = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

export function createInitialCell(): HcpCell {
  return createCell(INITIAL_TETRAHEDRON_COORDS);
}

// ============================================================================
// Lattice Enumeration (All Nodes & Nearest-Neighbor Edges in Bounds)
// ============================================================================

export interface LatticeGraph {
  readonly nodes: readonly LatticeCoord[];
  readonly nodeIndexByKey: ReadonlyMap<string, number>;
  readonly cartesianPositions: readonly CartesianCoord[];
  readonly edges: readonly (readonly [number, number])[];
}

export function buildLatticeGraph(bounds: LatticeBounds = DEFAULT_BOUNDS): LatticeGraph {
  const nodes: LatticeCoord[] = [];
  const nodeIndexByKey = new Map<string, number>();
  const cartesianPositions: CartesianCoord[] = [];

  for (let iz = bounds.izMin; iz <= bounds.izMax; iz++) {
    for (let iy = bounds.iyMin; iy <= bounds.iyMax; iy++) {
      for (let ix = bounds.ixMin; ix <= bounds.ixMax; ix++) {
        const coord: LatticeCoord = [ix, iy, iz];
        const idx = nodes.length;
        nodes.push(coord);
        nodeIndexByKey.set(coordKey(coord), idx);
        cartesianPositions.push(toCartesian(ix, iy, iz));
      }
    }
  }

  const edges: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++) {
    const neighbors = getNeighborCoords(nodes[i]);
    for (let j = 0; j < neighbors.length; j++) {
      const nbIdx = nodeIndexByKey.get(coordKey(neighbors[j]));
      if (nbIdx !== undefined && nbIdx > i) {
        edges.push([i, nbIdx]);
      }
    }
  }

  return {
    nodes,
    nodeIndexByKey,
    cartesianPositions,
    edges,
  };
}

// ============================================================================
// Cell-Adjacency Traversal Using hcpNeighbors
// ============================================================================

function commonNeighbors(coords: readonly LatticeCoord[]): LatticeCoord[] {
  if (coords.length === 0) return [];
  let commonMap = new Map<string, LatticeCoord>();
  for (const nb of getNeighborCoords(coords[0])) {
    commonMap.set(coordKey(nb), nb);
  }
  for (let i = 1; i < coords.length; i++) {
    const nextSet = new Set(getNeighborCoords(coords[i]).map(coordKey));
    const filtered = new Map<string, LatticeCoord>();
    for (const [k, v] of commonMap.entries()) {
      if (nextSet.has(k)) {
        filtered.set(k, v);
      }
    }
    commonMap = filtered;
  }
  return Array.from(commonMap.values());
}

/**
 * Returns all valid in-bounds adjacent cells (4-vertex Tetrahedra or 6-vertex Octahedra)
 * reachable across triangular faces from the given cell.
 */
export function getAdjacentCells(
  cell: HcpCell,
  bounds: LatticeBounds = DEFAULT_BOUNDS
): HcpCell[] {
  const results = new Map<string, HcpCell>();
  const currentKeys = new Set(cell.vertices.map(coordKey));

  if (cell.type === 'tetrahedron') {
    // 4 triangular faces: each 3-vertex subset F with opposite 4th vertex d
    for (let oppIdx = 0; oppIdx < 4; oppIdx++) {
      const d = cell.vertices[oppIdx];
      const dKey = coordKey(d);
      const faceVerts = cell.vertices.filter((_, idx) => idx !== oppIdx);
      const [a, b, c] = faceVerts;

      // 1. Check if all 3 vertices share another common neighbor d' != d in the HCP lattice
      const sharedAllThree = commonNeighbors([a, b, c]).filter(
        (v) => coordKey(v) !== dKey
      );

      if (sharedAllThree.length > 0) {
        for (const dPrime of sharedAllThree) {
          if (inBounds(dPrime, bounds)) {
            const adjTet = createCell([a, b, c, dPrime]);
            results.set(adjTet.id, adjTet);
          }
        }
        continue;
      }

      // 2. Otherwise, find the 3 vertices outside the cell forming the opposite
      //    triangular face of the adjacent 6-vertex Octahedron:
      //    each new vertex is a common neighbor of two vertices of F,
      //    and the 3 new vertices are mutually neighbors.
      const cAB = commonNeighbors([a, b]).filter(
        (v) => !currentKeys.has(coordKey(v)) && inBounds(v, bounds)
      );
      const cBC = commonNeighbors([b, c]).filter(
        (v) => !currentKeys.has(coordKey(v)) && inBounds(v, bounds)
      );
      const cCA = commonNeighbors([c, a]).filter(
        (v) => !currentKeys.has(coordKey(v)) && inBounds(v, bounds)
      );

      for (const p of cAB) {
        const pKey = coordKey(p);
        for (const q of cBC) {
          const qKey = coordKey(q);
          if (qKey === pKey || !areNeighbors(p, q)) continue;
          for (const r of cCA) {
            const rKey = coordKey(r);
            if (rKey === pKey || rKey === qKey) continue;
            if (areNeighbors(p, r) && areNeighbors(q, r)) {
              const adjOct = createCell([a, b, c, p, q, r]);
              if (adjOct.faces.length === 8) {
                results.set(adjOct.id, adjOct);
              }
            }
          }
        }
      }
    }
  } else {
    // 6-vertex Octahedron: find all 8 triangular faces (3-subsets mutually neighbors)
    // and for each face find the unique outside common neighbor -> adjacent Tetrahedron.
    for (const [i0, i1, i2] of cell.faces) {
      const a = cell.vertices[i0];
      const b = cell.vertices[i1];
      const c = cell.vertices[i2];

      const outsideCommon = commonNeighbors([a, b, c]).filter(
        (v) => !currentKeys.has(coordKey(v)) && inBounds(v, bounds)
      );

      for (const w of outsideCommon) {
        const adjTet = createCell([a, b, c, w]);
        results.set(adjTet.id, adjTet);
      }
    }
  }

  return Array.from(results.values()).sort((x, y) => x.id.localeCompare(y.id));
}

// ============================================================================
// Pitch, MIDI, Common Tones & Chord Detection
// ============================================================================

const NOTE_NAMES_SHARP = [
  'C',
  'C#',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const;

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToPitchClass(midi: number): number {
  return ((Math.round(midi) % 12) + 12) % 12;
}

export function pitchClassToName(pc: number): string {
  return NOTE_NAMES_SHARP[((pc % 12) + 12) % 12];
}

export function midiToNoteName(midi: number): {
  noteName: string;
  octave: number;
  fullName: string;
} {
  const rounded = Math.round(midi);
  const pc = midiToPitchClass(rounded);
  const octave = Math.floor(rounded / 12) - 1;
  const noteName = NOTE_NAMES_SHARP[pc];
  return { noteName, octave, fullName: `${noteName}${octave}` };
}

export function getCellNotes(
  cell: HcpCell,
  mode: HarmonicMode,
  transposeSemitones = 0
): VertexNoteInfo[] {
  return cell.vertices
    .map((coord) => {
      const semi = pitchSemitones(coord[0], coord[1], coord[2], mode);
      const midi = 60 + semi + transposeSemitones;
      const pc = midiToPitchClass(midi);
      const { noteName, fullName } = midiToNoteName(midi);
      return {
        coord,
        key: coordKey(coord),
        cartesian: toCartesian(coord[0], coord[1], coord[2]),
        midi,
        pitchClass: pc,
        noteName,
        fullName,
        frequency: midiToFrequency(midi),
      };
    })
    .sort((a, b) => a.midi - b.midi);
}

interface ChordTemplate {
  readonly suffix: string;
  readonly quality: string;
  readonly intervals: readonly number[];
  readonly priority: number;
}

const CHORD_TEMPLATES: readonly ChordTemplate[] = [
  // Open dyads & quartal voicings (beginning of consonance spectrum)
  { suffix: '5', quality: 'Open Power 5th', intervals: [0, 7], priority: 48 },
  { suffix: 'quartal', quality: 'Quartal Triad', intervals: [0, 5, 10], priority: 74 },
  { suffix: 'quartal4', quality: 'Quartal 4-Note', intervals: [0, 3, 5, 10], priority: 82 },

  // 4-note seventh / sixth / suspended voicings
  { suffix: 'maj7', quality: 'Major 7th', intervals: [0, 4, 7, 11], priority: 100 },
  { suffix: 'm7', quality: 'Minor 7th', intervals: [0, 3, 7, 10], priority: 98 },
  { suffix: '7', quality: 'Dominant 7th', intervals: [0, 4, 7, 10], priority: 96 },
  { suffix: 'm(maj7)', quality: 'Minor Major 7th', intervals: [0, 3, 7, 11], priority: 95 },
  { suffix: 'm7b5', quality: 'Half-Diminished', intervals: [0, 3, 6, 10], priority: 94 },
  { suffix: 'dim7', quality: 'Diminished 7th', intervals: [0, 3, 6, 9], priority: 93 },
  { suffix: 'maj7#5', quality: 'Augmented Maj7', intervals: [0, 4, 8, 11], priority: 92 },
  { suffix: 'dim(maj7)', quality: 'Diminished Maj7', intervals: [0, 3, 6, 11], priority: 91 },
  { suffix: '7#5', quality: 'Augmented 7th', intervals: [0, 4, 8, 10], priority: 91 },
  { suffix: '7b5', quality: 'Dominant 7b5', intervals: [0, 4, 6, 10], priority: 90 },
  { suffix: 'maj7b5', quality: 'Lydian Maj7b5', intervals: [0, 4, 6, 11], priority: 90 },
  { suffix: '6', quality: 'Major 6th', intervals: [0, 4, 7, 9], priority: 89 },
  { suffix: 'm6', quality: 'Minor 6th', intervals: [0, 3, 7, 9], priority: 88 },
  { suffix: '7sus4', quality: 'Dominant 7sus4', intervals: [0, 5, 7, 10], priority: 86 },
  { suffix: 'add9', quality: 'Major add9', intervals: [0, 2, 4, 7], priority: 85 },
  { suffix: 'm(add9)', quality: 'Minor add9', intervals: [0, 2, 3, 7], priority: 84 },
  { suffix: 'maj7sus4', quality: 'Maj7 sus4', intervals: [0, 5, 7, 11], priority: 83 },
  { suffix: 'add#11', quality: 'Lydian Triad', intervals: [0, 4, 6, 7], priority: 83 },
  { suffix: '7sus2', quality: 'Dominant 7sus2', intervals: [0, 2, 7, 10], priority: 82 },
  { suffix: 'addb9', quality: 'Phrygian Triad', intervals: [0, 1, 4, 7], priority: 82 },
  { suffix: 'maj7sus2', quality: 'Maj7 sus2', intervals: [0, 2, 7, 11], priority: 81 },
  { suffix: 'cluster4', quality: 'Chromatic Tetrachord', intervals: [0, 1, 2, 3], priority: 80 },

  // 5-note extended & altered voicings
  { suffix: 'maj9', quality: 'Major 9th', intervals: [0, 2, 4, 7, 11], priority: 105 },
  { suffix: 'm9', quality: 'Minor 9th', intervals: [0, 2, 3, 7, 10], priority: 104 },
  { suffix: '9', quality: 'Dominant 9th', intervals: [0, 2, 4, 7, 10], priority: 103 },
  { suffix: 'm(maj9)', quality: 'Minor Maj9', intervals: [0, 2, 3, 7, 11], priority: 102 },
  { suffix: '7b9', quality: 'Dominant 7b9', intervals: [0, 1, 4, 7, 10], priority: 101 },
  { suffix: '7#9', quality: 'Dominant 7#9', intervals: [0, 3, 4, 7, 10], priority: 101 },
  { suffix: '7#11', quality: 'Lydian Dominant', intervals: [0, 4, 6, 7, 10], priority: 100 },
  { suffix: 'maj7#11', quality: 'Lydian Maj7', intervals: [0, 4, 6, 7, 11], priority: 100 },
  { suffix: '6/9', quality: 'Major 6/9', intervals: [0, 2, 4, 7, 9], priority: 99 },
  { suffix: 'm6/9', quality: 'Minor 6/9', intervals: [0, 2, 3, 7, 9], priority: 98 },
  { suffix: 'm11', quality: 'Minor 11th', intervals: [0, 3, 5, 7, 10], priority: 97 },
  { suffix: 'maj11', quality: 'Major 11th', intervals: [0, 4, 5, 7, 11], priority: 97 },
  { suffix: '9sus4', quality: 'Dominant 9sus4', intervals: [0, 2, 5, 7, 10], priority: 96 },
  { suffix: '7alt', quality: 'Altered Dominant', intervals: [0, 1, 3, 4, 10], priority: 95 },
  { suffix: '7alt', quality: 'Altered Dominant', intervals: [0, 1, 4, 8, 10], priority: 95 },
  { suffix: '7alt', quality: 'Altered Dominant', intervals: [0, 3, 4, 8, 10], priority: 95 },
  { suffix: 'm9b5', quality: 'Half-Dim 9', intervals: [0, 2, 3, 6, 10], priority: 94 },
  { suffix: 'm11b5', quality: 'Half-Dim 11', intervals: [0, 3, 5, 6, 10], priority: 94 },
  { suffix: 'cluster5', quality: 'Chromatic Pentachord', intervals: [0, 1, 2, 3, 4], priority: 93 },

  // 6-note hexachord / 11th / 13th / symmetric / cluster voicings
  { suffix: 'whole-tone', quality: 'Whole-Tone Hexachord', intervals: [0, 2, 4, 6, 8, 10], priority: 113 },
  { suffix: 'cluster6', quality: 'Chromatic Hexachord', intervals: [0, 1, 2, 3, 4, 5], priority: 113 },
  { suffix: '13', quality: 'Dominant 13th', intervals: [0, 2, 4, 7, 9, 10], priority: 112 },
  { suffix: 'maj13', quality: 'Major 13th', intervals: [0, 2, 4, 7, 9, 11], priority: 112 },
  { suffix: 'm13', quality: 'Minor 13th', intervals: [0, 2, 3, 7, 9, 10], priority: 111 },
  { suffix: 'm11', quality: 'Minor 11th', intervals: [0, 2, 3, 5, 7, 10], priority: 110 },
  { suffix: 'maj9#11', quality: 'Lydian Maj9', intervals: [0, 2, 4, 6, 7, 11], priority: 110 },
  { suffix: 'mystic', quality: 'Mystic Hexachord', intervals: [0, 2, 4, 6, 9, 10], priority: 110 },
  { suffix: '11', quality: 'Dominant 11th', intervals: [0, 2, 4, 5, 7, 10], priority: 109 },
  { suffix: '9#11', quality: 'Lydian Dom 9', intervals: [0, 2, 4, 6, 7, 10], priority: 109 },
  { suffix: 'm(maj9)11', quality: 'Minor Maj11', intervals: [0, 2, 3, 5, 7, 11], priority: 108 },
  { suffix: 'm(maj13)', quality: 'Melodic Minor 13', intervals: [0, 2, 3, 7, 9, 11], priority: 108 },
  { suffix: '7b9#11', quality: 'Diminished Dom', intervals: [0, 1, 4, 6, 7, 10], priority: 107 },
  { suffix: '7#9#11', quality: 'Dom 7#9#11', intervals: [0, 3, 4, 6, 7, 10], priority: 107 },
  { suffix: '7alt', quality: 'Altered Hexachord', intervals: [0, 1, 3, 4, 8, 10], priority: 107 },
  { suffix: 'octatonic', quality: 'Octatonic Hexachord', intervals: [0, 1, 3, 4, 6, 9], priority: 107 },
  { suffix: '13b9', quality: 'Dominant 13b9', intervals: [0, 1, 4, 7, 9, 10], priority: 106 },
  { suffix: '13#9', quality: 'Dominant 13#9', intervals: [0, 3, 4, 7, 9, 10], priority: 106 },
  { suffix: '13#11', quality: 'Lydian Dom 13', intervals: [0, 4, 6, 7, 9, 10], priority: 106 },
  { suffix: 'maj13#11', quality: 'Lydian Maj13', intervals: [0, 4, 6, 7, 9, 11], priority: 106 },
  { suffix: '7#9b13', quality: 'Altered #9b13', intervals: [0, 3, 4, 7, 8, 10], priority: 105 },
  { suffix: '7b9b13', quality: 'Altered b9b13', intervals: [0, 1, 4, 7, 8, 10], priority: 105 },
  { suffix: 'maj9#5', quality: 'Lydian Aug 9', intervals: [0, 2, 4, 8, 11], priority: 104 },
  { suffix: 'm9(b13)', quality: 'Aeolian m9b13', intervals: [0, 2, 3, 7, 8, 10], priority: 104 },
  { suffix: 'm11(b9)', quality: 'Phrygian m11', intervals: [0, 1, 3, 5, 7, 10], priority: 103 },

  // 3-note triads (fallback when vertices double pitch classes)
  { suffix: 'maj', quality: 'Major Triad', intervals: [0, 4, 7], priority: 70 },
  { suffix: 'm', quality: 'Minor Triad', intervals: [0, 3, 7], priority: 69 },
  { suffix: 'dim', quality: 'Diminished Triad', intervals: [0, 3, 6], priority: 65 },
  { suffix: 'aug', quality: 'Augmented Triad', intervals: [0, 4, 8], priority: 64 },
  { suffix: 'sus4', quality: 'Suspended 4th', intervals: [0, 5, 7], priority: 60 },
  { suffix: 'sus2', quality: 'Suspended 2nd', intervals: [0, 2, 7], priority: 59 },
];

export function detectChord(
  cell: HcpCell,
  mode: HarmonicMode,
  transposeSemitones = 0
): ChordAnalysis {
  const notes = getCellNotes(cell, mode, transposeSemitones);
  const pcSet = new Set<number>();
  for (const n of notes) pcSet.add(n.pitchClass);
  const pitchClasses = Array.from(pcSet).sort((a, b) => a - b);
  const uniqueNoteNames = pitchClasses.map(pitchClassToName);
  const lowestPc = notes[0]?.pitchClass ?? 0;

  let bestScore = -1;
  let bestRootPc = lowestPc;
  let bestTemplate: ChordTemplate | null = null;

  for (const rootPc of pitchClasses) {
    const relSet = new Set<number>(
      pitchClasses.map((pc) => (pc - rootPc + 12) % 12)
    );

    for (const tpl of CHORD_TEMPLATES) {
      let matched = 0;
      for (const iv of tpl.intervals) {
        if (relSet.has(iv)) matched++;
      }

      const missingFromTpl = tpl.intervals.length - matched;
      const extraInChord = relSet.size - matched;

      // Exact pitch-class match receives massive bonus
      if (missingFromTpl === 0 && extraInChord === 0) {
        const bassBonus = rootPc === lowestPc ? 4 : 0;
        const score = 1000 + tpl.priority + bassBonus;
        if (score > bestScore) {
          bestScore = score;
          bestRootPc = rootPc;
          bestTemplate = tpl;
        }
      } else if (missingFromTpl === 0 && extraInChord <= 2 && tpl.intervals.length >= 4) {
        // Subset match (e.g., 6-note cluster containing a clear 4-note or 5-note core)
        const bassBonus = rootPc === lowestPc ? 3 : 0;
        const score = 500 + tpl.priority - extraInChord * 40 + bassBonus;
        if (score > bestScore) {
          bestScore = score;
          bestRootPc = rootPc;
          bestTemplate = tpl;
        }
      }
    }
  }

  const rootName = pitchClassToName(bestRootPc);

  if (bestTemplate) {
    // Check if there are extra tensions beyond an exact template match
    const relSet = new Set<number>(
      pitchClasses.map((pc) => (pc - bestRootPc + 12) % 12)
    );
    const tplSet = new Set<number>(bestTemplate.intervals);
    const extras: number[] = [];
    for (const iv of relSet) {
      if (!tplSet.has(iv)) extras.push(iv);
    }

    let suffix = bestTemplate.suffix === 'maj' ? '' : bestTemplate.suffix;
    if (extras.length > 0 && bestScore < 1000) {
      const extLabel = extras
        .sort((a, b) => a - b)
        .map((iv) => {
          switch (iv) {
            case 1:
              return 'b9';
            case 2:
              return '9';
            case 3:
              return '#9';
            case 5:
              return '11';
            case 6:
              return '#11';
            case 8:
              return 'b13';
            case 9:
              return '13';
            default:
              return '';
          }
        })
        .filter(Boolean)
        .slice(0, 2)
        .join('');
      if (extLabel && !suffix.includes(extLabel)) {
        suffix = `${suffix}(${extLabel})`;
      }
    }

    return {
      name: `${rootName}${suffix}`,
      quality: bestTemplate.quality,
      root: rootName,
      notes,
      pitchClasses,
      uniqueNoteNames,
    };
  }

  // Fallback for exotic symmetric/hexachordal clusters
  return {
    name: `${rootName} Cluster [${pitchClasses.length}]`,
    quality: `${pitchClasses.length}-Tone Voicing`,
    root: rootName,
    notes,
    pitchClasses,
    uniqueNoteNames,
  };
}

/**
 * Counts how many common/shared pitch classes are retained between the previous cell and current cell.
 * Also returns which exact vertex keys in the current cell share a pitch class with the previous chord.
 */
export function computeSharedTones(
  previousCell: HcpCell | null,
  currentCell: HcpCell,
  mode: HarmonicMode
): {
  sharedPitchClasses: number;
  sharedVertexCount: number;
  retainedPitchClassSet: ReadonlySet<number>;
} {
  if (!previousCell) {
    return {
      sharedPitchClasses: 0,
      sharedVertexCount: 0,
      retainedPitchClassSet: new Set<number>(),
    };
  }

  const prevNotes = getCellNotes(previousCell, mode);
  const currNotes = getCellNotes(currentCell, mode);

  const prevPcSet = new Set(prevNotes.map((n) => n.pitchClass));
  const currPcSet = new Set(currNotes.map((n) => n.pitchClass));
  const retained = new Set<number>();
  for (const pc of currPcSet) {
    if (prevPcSet.has(pc)) retained.add(pc);
  }

  const prevVertKeys = new Set(previousCell.vertices.map(coordKey));
  let sharedVertexCount = 0;
  for (const v of currentCell.vertices) {
    if (prevVertKeys.has(coordKey(v))) sharedVertexCount++;
  }

  return {
    sharedPitchClasses: retained.size,
    sharedVertexCount,
    retainedPitchClassSet: retained,
  };
}

/**
 * Maps a cell's 3D centroid into safe Web Audio filter cutoff (Hz) and stereo pan [-0.85, 0.85].
 * z-centroid modulates BiquadFilterNode low-pass cutoff.
 * x-centroid modulates StereoPannerNode pan.
 */
export function centroidToAudioParams(
  centroid: CartesianCoord
): AudioSpatialParams {
  const [x, , z] = centroid;

  // In default bounds ix in [-2, 2], x ranges roughly [-2, 2.5].
  const clampedPan = Math.max(-0.85, Math.min(0.85, (x / 2.2) * 0.85));

  // In default bounds iz in [-1, 1], z ranges roughly [-0.8165, 0.8165].
  const zNorm = Math.max(0, Math.min(1, (z + 0.85) / 1.7));
  // Exponential frequency sweep from 750 Hz (deep warm) to 4600 Hz (bright crystalline)
  const filterCutoffHz = Math.round(750 * Math.pow(4600 / 750, zNorm));

  return {
    filterCutoffHz,
    stereoPan: Number(clampedPan.toFixed(3)),
  };
}

/**
 * Computes enriched adjacent cell options with shared-tone counts and chord names.
 */
export function getAdjacentCellOptions(
  currentCell: HcpCell,
  mode: HarmonicMode,
  bounds: LatticeBounds = DEFAULT_BOUNDS,
  transposeSemitones = 0
): AdjacentCellOption[] {
  const adj = getAdjacentCells(currentCell, bounds);
  return adj.map((cell) => {
    const shared = computeSharedTones(currentCell, cell, mode);
    const chord = detectChord(cell, mode, transposeSemitones);
    return {
      cell,
      sharedVertices: shared.sharedVertexCount,
      sharedTones: shared.sharedPitchClasses,
      chord,
    };
  });
}

/**
 * Picks a musically compelling next adjacent cell during Auto-Walk, preferring cells
 * not in the recent trail history while alternating gracefully across the lattice.
 */
export function pickNextWalkCell(
  currentCell: HcpCell,
  recentHistoryIds: readonly string[],
  bounds: LatticeBounds = DEFAULT_BOUNDS,
  rng: () => number = Math.random
): HcpCell | null {
  const adjacent = getAdjacentCells(currentCell, bounds);
  if (adjacent.length === 0) return null;

  const recentSet = new Set(recentHistoryIds);
  const fresh = adjacent.filter((c) => !recentSet.has(c.id));
  const pool = fresh.length > 0 ? fresh : adjacent;

  // Slight bias toward keeping near the center of the lattice so walks explore richly
  const weights = pool.map((cell) => {
    const [cx, cy, cz] = cell.centroid;
    const dist = Math.hypot(cx, cy, cz);
    const centerBias = 1 / (1 + dist * 0.35);
    const varietyBias = cell.type !== currentCell.type ? 1.25 : 1.0;
    return centerBias * varietyBias;
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  let r = rng() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}
