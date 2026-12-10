# HA10: the Kunes as a declared stream, behind a switch (lane w2-nalati)

HOST-AUDIT Wave 2, Nalati's Z step. Driftwood's switch pattern copied in: `generators/haPorts.ts` (`WS_HA_PORTS`, an
`ON` set that grows at the pin that reads a port's rows) and `src/scripts/ha-port-compare.mjs` (Driftwood's harness,
which prints the engine sha it runs, plus two hooks: `WS_WALK_FROM=x,z` stands the player somewhere before the walk,
`WS_PROBE=<module>` compares one more string every tick). Off, the build is the shipped one: the switch adds nothing.

Switch `water` (`generators/riverBody.ts`, wired in `shardfile.ts`): one `world/water` stream body `river` along the
corridor's centreline (113 points, level -10, 47 m wide, the widest wet reach; a stream's banks must fit the cell, so it
stops 23.5 m short of each edge). Its id is the `world.water` draw row's, so the page pairs the two and draws no second
surface. The shipped server water was the riding population's baked pond field (`surfaceAt`); a declared body never
reached the server while that field existed, so the engine half is on engine `plan/w2-nalati` (08c91cdd5, "declared
bodies over a field's water"; see "Held").

## Numbers (linked: sharddev plan/w1-sdk b675e080, format 0.109.0, engine 08c91cdd5 = w1-engine eef2a69d6 + the HA10 commit)

- Water depth over a 2 m grid of the cell (surface over ground): 1098 wet samples old, 1093 new, the same depth on every
  shared one; the 5 apart lie at x = ±248 to 250, past the stream's end on the cell's edge berm. A mouth pool would
  close them, but the page draws an undrawn pool as a plain plane, so it is left out.
- Proof tape plus 1200-tick walks across the ford from (60, 205), (-120, 200) and (150, 195): the player's place,
  footing depth and swim state equal every tick, every body equal, no events either side (165, 314 and 69 wading
  ticks, 1.244 m deepest).
- Old and new builds both 2 minutes; `look/map.json`'s `tilesHash` moves (the map image is the same bytes).

## Held

- Not looked at in a browser. The page now has a declared river: client prediction wades where the server already did,
  and `installClientSplash` may splash in it. That is the staging walk's call at the flip (Wave 2's bar).
- `world/water.json` stays: its `surface` feeds the draw row, `terrain` the meadow (HA13), `placeSets` are shipped as
  `world.sets` already, `practice` is the course (G17 gap).
- The engine half could not be pushed yet: a branch on `plan/w1-engine` runs that branch's own 0.109 pin diff through
  engine's push gate against main's known reds (20 new reds, all in pinned-product suites). It pushes once Wave 1 lands
  w1-engine, rebased on main. With today's engine the switch is safe too: the server keeps the field (same numbers,
  first run), so only the river's declaration moves.

Flip: add `water` to `ON` when the pin carries engine 08c91cdd5's change, refresh the walk tape's checkpoint, walk it.
