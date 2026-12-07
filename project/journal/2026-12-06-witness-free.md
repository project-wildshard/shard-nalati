# Nalati ships witness-free (WASM-HOST H13)

> Written by: Claude (opus-wasm-ports), 2026-12-06.

- sdk 0.9.19 compiles a return projection to `{script, candidate, binary,
  program}`: the program's script names its own v2 module, and no ABI-1
  witness bytes exist any more. Engine v0.1.124 admits that shape.
- Every Nalati return program now ships only its program and its v2
  module: weather, Kokpar (round and course), riding, admission, the
  Titan and its pasture wind, and the species and held weapons. No
  witness blob, no blob dependencies, no `witnessBytes` in the shardfile
  sums. Cache ids moved to `*-v2-only` so no stale witness entry is read.
- The Kokpar course is now its own v2 module, compiled with sdk's
  `courseProjectionOptions`; its params are compiled in, so the riding
  course test compiles the orchard course rather than editing params.
- Qara's charge declares ABI 2.0 (proven earlier against the pinned 1.0
  charge: 600 ticks, identical effects, positions and rng).
- `sim/reads` joins the platform sections, from `nalatiSimReads(ctx)`.
- Fixtures: every loan lends one module map in which each script names
  a module the map holds. The CI21 pins moved only where a witness went:
  the species file inventory is four files, the held metadata names the
  v2 module, and the two native oracles keep their byte lengths with new
  hashes (each module name is the same length).
- Checked: `wildshard check`, `pnpm check`, `pnpm test:shards` (45
  files), and the CI21 candidate suite on a locally sealed producer
  (42 files, 113 tests).
