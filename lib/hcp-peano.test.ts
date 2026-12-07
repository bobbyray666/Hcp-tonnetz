import test from 'node:test';
import assert from 'node:assert/strict';
import { buildHcpPeanoTraversal } from './hcp-peano';
import { areNeighbors, buildLatticeGraph, coordKey, DEFAULT_BOUNDS } from './hcp';

test('HCP Peano traversal visits every default lattice node exactly once', () => {
  const graph = buildLatticeGraph(DEFAULT_BOUNDS);
  const traversal = buildHcpPeanoTraversal(DEFAULT_BOUNDS);

  assert.equal(traversal.coordinates.length, graph.nodes.length);
  assert.equal(traversal.stats.nodeCount, graph.nodes.length);\n  // Deterministic baseline for the repository's default 5x5x3 lattice.\n  assert.equal(traversal.stats.adjacentTransitions, 69);\n  assert.equal(traversal.stats.forcedJumps, 5);\n  assert.ok(Math.abs(traversal.stats.adjacencyRatio - 69 / 74) < 1e-12);
  assert.equal(new Set(traversal.keys).size, graph.nodes.length);
  assert.deepEqual(
    [...traversal.keys].sort(),
    graph.nodes.map(coordKey).sort()
  );
});

test('HCP Peano traversal is deterministic and reports graph-local transitions', () => {
  const first = buildHcpPeanoTraversal(DEFAULT_BOUNDS);
  const second = buildHcpPeanoTraversal(DEFAULT_BOUNDS);

  assert.deepEqual(first.keys, second.keys);
  assert.equal(first.stats.transitionCount, first.coordinates.length - 1);
  assert.equal(
    first.stats.adjacentTransitions + first.stats.forcedJumps,
    first.stats.transitionCount
  );
  assert.ok(first.stats.adjacencyRatio >= 0 && first.stats.adjacencyRatio <= 1);
  assert.ok(Number.isFinite(first.stats.meanEuclideanStep));
  assert.ok(Number.isFinite(first.stats.maxEuclideanStep));

  for (let i = 1; i < first.coordinates.length; i++) {
    const adjacent = areNeighbors(first.coordinates[i - 1], first.coordinates[i]);
    if (adjacent) assert.ok(first.stats.adjacentTransitions > 0);
  }
});

test('HCP Peano traversal handles signed, non-cubic bounds and empty bounds', () => {
  const small = {
    ixMin: -1, ixMax: 1,
    iyMin: -2, iyMax: 1,
    izMin: -1, izMax: 0,
  };
  const graph = buildLatticeGraph(small);
  const traversal = buildHcpPeanoTraversal(small);

  assert.equal(traversal.coordinates.length, graph.nodes.length);
  assert.equal(new Set(traversal.keys).size, graph.nodes.length);

  const empty = buildHcpPeanoTraversal({
    ixMin: 1, ixMax: 0,
    iyMin: 0, iyMax: 0,
    izMin: 0, izMax: 0,
  });
  assert.deepEqual(empty.coordinates, []);
  assert.equal(empty.stats.nodeCount, 0);
});
