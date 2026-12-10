# HA15 camps, and one build with every switch on (lane w2-nalati, fifth session)

**Switch `camps`** (`generators/haPorts.ts`): the 32 boot rows are tagged with their herd and sdk `spawnGroupCamps` makes
one camp per herd, a point per body (id, place, yaw, variant, scale, seed kept): `herd.0` (the wolf pack, 5),
`herd.1` (15 horses), `herd.3` (9 horses); the three saddled camp horses (no herd) stay rows. Population row `seed 0,
windup.min 0.05` (no strike of the shard winds up faster, so the floor moves nothing). The roster still drives every
body: engine plan/w2-nalati 0f6d6ec04 lets it adopt a camp's points by id, as it adopted the rows (the old failure,
"Missing or repeated declared boot spawn creature:0", was the roster reading only the rows), stops the ordinary creature
host standing those points a second time, and adds no population family beside the plan's own roster.
`test/ha-ports.test.ts`: the camps and the rows left are the boot rows exactly.

**One linked build with everything on** (`WS_HA_PORTS=water,held,hud,weather,ride,camps`, b-allc) against the all-off
build (b-off2), same toolchain (sharddev plan/w2-sdk-nalati 21004734, format plan/w2-format-nalati 4370164, engine
plan/w2-nalati 8b989a06f plus the camps fix, then 0f6d6ec04). Senses (HA20) are on main in both.

| Proof (`src/scripts/`)                        | Ticks  | Result                                   |
|-----------------------------------------------|--------|------------------------------------------|
| ha-port-compare: tape + 1200 walk, weather    | 1440   | player, 36 bodies, sky: equal every tick |
| ha-port-compare: a whole weather cycle        | 96240  | equal; 27 flashes, 13 strikes, 2 burns   |
| ha-port-compare: wolf pack fight (creature:0) | 3240   | equal; 5 blows each                      |
| ha-ride-compare WS_FIGHT WS_ACROSS: taming    | 13736  | equal; bonded at 12236 both              |
| the same: blows from the saddle               | (600)  | 4 blows, 114 damage, equal               |
| the same: old saves restored in new           | 8715   | equal (breaking tick 250)                |
| the same: old save mid-fight, mounted         | 1200   | equal (ride tick 300)                    |

The same proofs on everything but camps (b-all) were equal too (1440 and 13736 ticks). On this tape the river's wetter
banks (HA10) never part the ride.

**Not proven here, for the flip:**

- the page: with camps declared, the page's `population.wildlife` feature stops and the declared creature path draws the
  herds; the switched page has the river, the climate and the declared ride's words. A staging walk judges the look and
  the ride feel (the page keeps its own ride law; the server sends the declared ride's words).
- the argymaq's real breaking (its elite herd never took the pilot's offer in either build).
- the HA15 herd and hunt logic as v2 group steps: the roster still drives the camps' bodies, so `server/boot.json`,
  `server/population.json` and the `riding.*` family stay until HA17's D.
