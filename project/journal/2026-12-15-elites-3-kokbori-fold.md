# elites-3: Kokbori folds into mounts

HA18, lane elites-3 (Claude). With `elites` on, Kokbori's law
(`behaviour/kokboriBrain.as`, a byte copy of the engine fixture) now
lives in the mounts module next to the wind's and Aqbars'.

- `mountsElites.as` sends a brain call to Aqbars when its frame carries
  his memory, to Kokbori when it carries hers, and otherwise to the wind.
- She has ten verbs like the other two, so the three share verb channels.
  She adds her 7 memory slots, plus the five fields of format 0.116's
  `howler` piece (lookX, lookZ, crouched, grass, struck). The fold test
  still holds the frame to 256.
- Both pnpm patches carry format 33e91a65: the shard-format patch through
  `pnpm patch`, and the build bundle's inlined copy by hand.
- The build adds her encounter, her respawn post and her bite's strike
  row.

Proven (engine plan/elites-3, builds off and on):
- Off matches a build of its parent 0ad224e byte for byte across 714
  files, except the source hashes: `build.sourceHash`, `map.tilesHash`,
  the map section's hash, and the index hash.
- encounter-brain-howler-product (on build against off): her howl, hunt
  and leash plays match tick for tick. The on build's own mid-howl save
  matches, and so does the off build's save stood up in the on build. The
  pouncer and wind product tests still pass on the same builds.
