# The wind elite folds into the mounts module (HA18, lane elites)

Qyran, the wind elite, now flies by an in-step encounter brain behind a new
switch, `elites` (off). His law is `behaviour/windBrain.as`, a byte copy of
the engine's fixture, which plays the old DiverBrain wind law tick for tick
(engine plan/elites).

- generators/windBrain.ts (new): his rows (the profile, the eagle rock, his
  stand off the lair, the elites' knockdown, the eagle's head), the brain row,
  his encounter (`qyran`), its respawn post at the spawn, the stoop's strike
  row, the joined names and the fold.
- The fold goes into the mounts module: 163 fields, 94 channels, output room
  96, one page, no batch. Joined with the brain's 48 and 71 it fits 256.
  The mounts answer none of the brain's entries, so mountsWind.as, the
  module's new entry, sends the six to the law and the rest to the mounts.
- Off, the mounts compile is unchanged. windBrain.as is a brain source,
  so no other program compiles it or pays for its lines.
- The format needed one change, on format plan/elites 02dfc567. A `wind`
  brain names no declared actor, because his body is the elite roster's.
  Both pnpm patches carry it: shard-format (v0.114.0..02dfc567) and the
  build bundle's encounterRules line.
- EliteCore still keeps his lair, record and leash from the old rows
  (riding.elites and the plan's `elite.*`).

Proven (engine plan/elites 0116f58fb, builds off and on):

- Off is byte-equal to a build of its parent 3a9af84, 714 files. Only the
  source hashes differ: `build.sourceHash`, `map.tilesHash`, and the index
  and section hashes over them.
- The room's storm fight, the on build's folded brain against the off
  build's old law, is tick-equal (encounter-brain-wind-product.test.ts). It
  holds when the on build is saved mid-tell and stood again, and when the
  off build's own save is stood in the on build.
- ha-port-compare, 2,940 ticks: identical.
- ha-ride-compare WS_FIGHT WS_ACROSS, 13,736 ticks: identical, restores
  equal.
- ha-ride-compare WS_STALLION=argymaq WS_ACROSS, 41,500 ticks: identical,
  restores equal.

`elites` stays off until the sdk carries the format change.
