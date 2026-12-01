import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_BOUNDS, buildLatticeGraph, coordKey } from './hcp.ts';
import {
  SONG_LIBRARY,
  enumerateBoundedHcpCells,
  getSongById,
  getSongDurationMs,
  resolveSongOnLattice,
} from './songs.ts';

test('SONG_LIBRARY spans Classical, Rap, Jazz, and Electronic genres with valid note schedules', () => {
  const genres = new Set(SONG_LIBRARY.map((s) => s.genre));
  assert.ok(genres.has('Classical'), 'includes Classical songs');
  assert.ok(genres.has('Rap'), 'includes Rap songs');
  assert.ok(genres.has('Jazz'), 'includes Jazz songs');
  assert.ok(genres.has('Electronic'), 'includes Electronic songs');

  for (const song of SONG_LIBRARY) {
    assert.ok(song.bpm >= 50 && song.bpm <= 170, `${song.id} bpm in range`);
    assert.ok(song.chords.length >= 4, `${song.id} has multiple chord measures`);
    assert.ok(song.notes.length >= 16, `${song.id} has rich note events`);
    assert.ok(
      getSongDurationMs(song, song.bpm) > 4000,
      `${song.id} duration > 4s`
    );
  }

  // Rap songs include synthesized drum grooves
  const boomBap = getSongById('rap-boom-bap');
  const trap = getSongById('rap-trap-808');
  assert.ok(boomBap.drums.length > 20);
  assert.ok(trap.drums.length > 20);
});

test('enumerateBoundedHcpCells discovers bounded tetrahedra and octahedra deterministically', () => {
  const cells = enumerateBoundedHcpCells(DEFAULT_BOUNDS);
  assert.ok(cells.length > 40, `expected > 40 bounded cells, got ${cells.length}`);
  const tets = cells.filter((c) => c.type === 'tetrahedron');
  const octs = cells.filter((c) => c.type === 'octahedron');
  assert.ok(tets.length > 20, 'has bounded tetrahedra');
  assert.ok(octs.length > 10, 'has bounded octahedra');
});

test('resolveSongOnLattice maps every chord and note in every song to valid in-bounds HCP geometry', () => {
  const graph = buildLatticeGraph(DEFAULT_BOUNDS);

  for (const song of SONG_LIBRARY) {
    const resolved = resolveSongOnLattice(song, graph, DEFAULT_BOUNDS);
    assert.equal(resolved.chordSteps.length, song.chords.length);
    assert.equal(resolved.noteEvents.length, song.notes.length);

    const uniqueCellIds = new Set<string>();
    for (const step of resolved.chordSteps) {
      uniqueCellIds.add(step.cell.id);
      assert.ok(
        step.cell.vertices.length === 4 || step.cell.vertices.length === 6,
        `${song.id} step ${step.index} has valid vertex count`
      );
      for (const v of step.cell.vertices) {
        assert.ok(
          graph.nodeIndexByKey.has(coordKey(v)),
          `${song.id} vertex ${coordKey(v)} is in lattice bounds`
        );
      }
    }
    assert.ok(
      uniqueCellIds.size >= 3,
      `${song.id} traverses at least 3 distinct 3D HCP cells (got ${uniqueCellIds.size})`
    );

    const uniqueNodeKeys = new Set<string>();
    for (const ev of resolved.noteEvents) {
      assert.ok(
        graph.nodeIndexByKey.has(ev.latticeVertexKey),
        `${song.id} note ${ev.fullName} mapped to valid lattice node`
      );
      assert.ok(ev.frequency > 30 && ev.frequency < 4000);
      uniqueNodeKeys.add(ev.latticeVertexKey);
    }
    assert.ok(
      uniqueNodeKeys.size >= 5,
      `${song.id} illuminates at least 5 distinct lattice vertices (got ${uniqueNodeKeys.size})`
    );
  }
});
