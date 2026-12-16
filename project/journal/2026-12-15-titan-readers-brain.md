# The Titan's readers read the brain (lane f114)

Written by: Claude (agent), lane f114 (HOST-AUDIT HA18).

db24e13 turned `titan` on and main's ci went red on every test that read the old fight's owner. These are now
ported so they pass on both builds; `titan` itself is switched in its own commit.

- **One way to read the Titan.** `nalatiTitanOf` (test/fixtures/nalati-titan-native.ts) returns one view on either
  build: the old fight's owner (`openArenaOf`), or the brain's (`openArenaBrainOf`, exported by sdk 0.10.14), read
  through the old fight's names. The brain's memory is the fight's rows, so `phase`, `hp`, `tied`, the shield step,
  `open`, the pose, the clocks and each support rider's `mode` and `t` are its columns (`life.*`, `pose.*`,
  `clocks.*`, `rider.<i>.*`). The view is cached per owner, so the chapter fixture's same-owner check holds.
- **The pilots** (`titanCombat.ts`) read the support riders and their charge through the view, not through the
  old fight's readout and its snapshot. The Titan run fixture reads the lines from the brain's host half when it
  stands. The saddle case reads the view.
- **The decision oracles.** With `titan` on, titan's module is the brain's, but the attack program's row still names
  its own module's hash; the CI21 decision, herd, wind and balbal cases paired that hash with titan's bytes ("Raw
  return module hash mismatch"). `nalatiTitanCompiled` now also returns the attack program's own module (`fight`)
  with `titan` on; the compile child prints it and the fixtures lend it by the attack row's hash. Both builds pass
  these four files (11 tests).
- **A served world's intro.** The old fight held a rider still through its intro in every world. A brain fight holds
  him only in a served world (`actRoutes(host).introLocks`, which the engine's cell world sets). Played headless, the
  brain's rider galloped through the intro, reached the fight elsewhere, was thrown and died, and the saddle case
  never earned its phase. The saddle case and the Titan's own runtime (its capture and replay workers) now set the
  route, as a served world does. Neither changes the off build, where the old fight locks regardless.
- **The retry's quiver.** On the brain, a rider who fell stood again on foot with the arrows he had left, and the
  natural fight ran dry at 780 health in the titan-verbs victory leg. The off and on builds played the same ticks up
  to that death. This one is the engine's (the brain arena left its party's `returned` port empty), fixed in engine
  0.1.149, which this commit's sdk pins.
- The CI21 blobs of the changed support files are re-recorded.

## The ship build (2026-12-16)

- **On, in one build.** `titan`, `timed` and `elites` join ON (haPorts.ts); `panels` stays on (off, the build writes
  quests/finds.json, which format 0.117 refuses: lane ha22). The pins are sdk 0.10.15, engine 0.1.149 and
  shard-format 0.116.0 from npm; the two 0.10.13/0.114.0 patches go with the old pins.
- **The riding child.** With `elites` on, the mounts program carries the wind, Aqbars, Kokbori and argymaq laws, so
  the CI21 riding child compiles its rows with them (`nalati-riding-compile.mjs`), as the build does.
- **The boot oracle grows.** The weather program now carries the patrol brain and the mounts program the elites'
  laws, so the fenced boot wire is 143,818 bytes (was 109,341). With the three ports out of ON it is the old wire,
  byte for byte, which is how the new size and hash were accepted.
- **Proofs, off build against on, on the published pins:** port 2,940 ticks (36 bodies, 3 events), ride 13,736
  (4 blows, 114 damage) and argymaq 41,500 (23 blows, 608 damage), each identical every tick, mid-breaking restores
  included. CI21 candidates: 42 files, 106 tests. An off save restored exactly in the on build is refused by name, as
  HA29 means it to be (the server carries its record); the engine's room test proves that leg.
- **Two gates the merged lanes never met.** `wildshard check` on sdk 0.10.15 refused `[...ARGS]` (a string spread,
  only its length used) in the five brain generators: now `Array.from({ length: ARGS.length }, ...)`. The CI21
  candidate tsconfig (exact optional types) refused `{ ...brain, shares: undefined }` in aqbars, argymaq and kokbori:
  a local `unshared(brain)` drops the key instead. The built programs are byte for byte the proven build's.
  `format:check` finds no target file on main as here (every file is ignored); CI does not run it.
