# HCP Tonnetz

HCP lattice geometry, harmonic pitch mapping, and musical tuning by Bobby Ray
Crisler. The package builds directly from the TypeScript modules used by the
HCP Tonnetz web app. It provides ECMAScript modules and TypeScript declarations
with zero runtime dependencies.

## Build and install

Run from a checkout of the [HCP Tonnetz repository](https://github.com/bobbyray666/Hcp-tonnetz):

```sh
cd packages/core
npm ci
npm pack
```

Then install the resulting tarball from your project:

```sh
npm install /path/to/Hcp-tonnetz/packages/core/hcp-tonnetz-0.1.0.tgz
```

## Use

```js
import { hcpNeighbors, pitchSemitones, toCartesian } from 'hcp-tonnetz';
import { midiToTunedFrequency } from 'hcp-tonnetz/tuning';

const position = toCartesian(1, 0, 0); // [1, 0, 0]
const offsets = hcpNeighbors(1, 0, 0); // 12 relative neighbor offsets
const semitones = pitchSemitones(1, 0, 0, 'diatonic'); // 7
const frequency = midiToTunedFrequency(69); // 440 Hz
```

The main entry point also provides bounded lattice graphs, tetrahedral and
octahedral cells, and chord analysis. The tuning entry point provides tuning
definitions, MIDI-to-frequency conversion, and interval-vector analysis.

Licensed under Apache 2.0. See the LICENSE and NOTICE files in the tarball.
