// HCP Tonnetz — Peano-guided traversal of the finite HCP lattice.
// This is a discrete, graph-aware traversal ordering; it does not claim to be
// a continuous Peano curve or a proof of globally optimal locality.

import {
  areNeighbors,
  buildLatticeGraph,
  coordKey,
  DEFAULT_BOUNDS,
  hcpNeighbors,
  toCartesian,
  type LatticeBounds,
  type LatticeCoord,
} from './hcp';

export interface HcpPeanoTraversalStats {
  readonly nodeCount: number;
  readonly transitionCount: number;
  readonly adjacentTransitions: number;
  readonly forcedJumps: number;
  readonly adjacencyRatio: number;
  readonly meanEuclideanStep: number;
  readonly maxEuclideanStep: number;
}

export interface HcpPeanoTraversal {
  /** Every in-bounds HCP lattice coordinate exactly once, in traversal order. */
  readonly coordinates: readonly LatticeCoord[];
  /** Coordinate keys aligned with coordinates. */
  readonly keys: readonly string[];
  readonly stats: HcpPeanoTraversalStats;
}

interface RankedNode {
  readonly coord: LatticeCoord;
  readonly key: string;
  readonly rank: bigint;
}

/** Smallest power of three that is at least the requested positive span. */
function nextPowerOfThree(span: number): number {
  let side = 1;
  while (side < span) {
    side *= 3;
    if (!Number.isSafeInteger(side)) {
      throw new RangeError('HCP Peano traversal bounds exceed safe integer indexing');
    }
  }
  return side;
}

/**
 * Peano-inspired ternary serpentine rank on a padded 2D square.
 *
 * Each recursive level subdivides the square into a 3x3 arrangement and
 * visits each row in alternating directions. This gives a deterministic
 * recursive locality heuristic. The HCP graph walk below then prioritizes
 * actual HCP nearest-neighbor edges, so no continuity property is assumed
 * for the rank function itself.
 */
function ternaryPeanoRank(x: number, y: number, side: number): bigint {
  let rank = 0n;
  for (let divisor = side / 3; divisor >= 1; divisor /= 3) {
    const xDigit = Math.floor(x / divisor) % 3;
    const yDigit = Math.floor(y / divisor) % 3;
    const serpentineX = yDigit % 2 === 1 ? 2 - xDigit : xDigit;
    rank = rank * 9n + BigInt(yDigit * 3 + serpentineX);
  }
  return rank;
}

function compareRankedNodes(a: RankedNode, b: RankedNode): number {
  if (a.rank < b.rank) return -1;
  if (a.rank > b.rank) return 1;
  return a.key.localeCompare(b.key);
}

/**
 * Build a deterministic Peano-guided walk over the existing finite HCP lattice.
 *
 * The HCP coordinates are embedded into a stagger-aware 2D address plane per
 * layer using u = 2*ix + parity(iy + iz), v = iy. A recursive base-3
 * serpentine rank proposes locality; the walk prefers unvisited HCP
 * nearest-neighbors and only makes a non-neighbor jump when it reaches a
 * greedy dead end. All original lattice coordinates are retained exactly.
 */
export function buildHcpPeanoTraversal(
  bounds: LatticeBounds = DEFAULT_BOUNDS
): HcpPeanoTraversal {
  const graph = buildLatticeGraph(bounds);
  const nodes = graph.nodes;

  if (nodes.length === 0) {
    return {
      coordinates: [],
      keys: [],
      stats: {
        nodeCount: 0,
        transitionCount: 0,
        adjacentTransitions: 0,
        forcedJumps: 0,
        adjacencyRatio: 1,
        meanEuclideanStep: 0,
        maxEuclideanStep: 0,
      },
    };
  }

  const staggered = nodes.map((coord) => ({
    coord,
    key: coordKey(coord),
    u: 2 * coord[0] + (((coord[1] + coord[2]) % 2 + 2) % 2),
    v: coord[1],
  }));

  const minU = Math.min(...staggered.map((node) => node.u));
  const minV = Math.min(...staggered.map((node) => node.v));
  const maxU = Math.max(...staggered.map((node) => node.u));
  const maxV = Math.max(...staggered.map((node) => node.v));
  const side = nextPowerOfThree(Math.max(maxU - minU + 1, maxV - minV + 1));

  const ranked: RankedNode[] = staggered.map(({ coord, key, u, v }) => ({
    coord,
    key,
    rank: ternaryPeanoRank(u - minU, v - minV, side),
  }));
  ranked.sort(compareRankedNodes);

  const nodeByKey = new Map<string, RankedNode>(ranked.map((node) => [node.key, node] as const));
  const neighborKeys = new Map<string, string[]>();
  for (const node of ranked) {
    const [ix, iy, iz] = node.coord;
    const neighbors = hcpNeighbors(ix, iy, iz)
      .map(([dx, dy, dz]) => coordKey([ix + dx, iy + dy, iz + dz]))
      .filter((key) => nodeByKey.has(key));
    neighborKeys.set(node.key, neighbors);
  }

  const remaining = new Set(ranked.map((node) => node.key));
  const ordered: RankedNode[] = [];
  let current = ranked[0];

  while (remaining.size > 0) {
    ordered.push(current);
    remaining.delete(current.key);
    if (remaining.size === 0) break;

    const candidates = (neighborKeys.get(current.key) ?? [])
      .filter((key) => remaining.has(key))
      .map((key) => nodeByKey.get(key)!)
      .sort(compareRankedNodes);

    // Prefer an actual HCP edge. If the greedy walk is trapped, restart at
    // the lowest-ranked remaining site and expose that discontinuity in stats.
    current = candidates[0] ?? ranked.find((node) => remaining.has(node.key))!;
  }

  let adjacentTransitions = 0;
  let totalStep = 0;
  let maxEuclideanStep = 0;
  for (let i = 1; i < ordered.length; i++) {
    const previous = ordered[i - 1].coord;
    const next = ordered[i].coord;
    if (areNeighbors(previous, next)) adjacentTransitions++;

    const a = toCartesian(...previous);
    const b = toCartesian(...next);
    const step = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    totalStep += step;
    maxEuclideanStep = Math.max(maxEuclideanStep, step);
  }

  const transitionCount = Math.max(0, ordered.length - 1);
  return {
    coordinates: ordered.map((node) => node.coord),
    keys: ordered.map((node) => node.key),
    stats: {
      nodeCount: ordered.length,
      transitionCount,
      adjacentTransitions,
      forcedJumps: transitionCount - adjacentTransitions,
      adjacencyRatio: transitionCount === 0 ? 1 : adjacentTransitions / transitionCount,
      meanEuclideanStep: transitionCount === 0 ? 0 : totalStep / transitionCount,
      maxEuclideanStep,
    },
  };
}
