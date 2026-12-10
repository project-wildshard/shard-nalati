# Wave 2, lane w2-nalati: where Nalati's ports stand

Both switches re-proven on the newer Wave 1 head (the coordinator moved `plan/w1-engine` to f6ee1a60a): engine
83185c5ec (f6ee1a60a plus the lane's two commits), all three builds remade. `water`: proof tape plus the three ford
walks equal every tick (165, 314 and 69 wading ticks), depth grid 1098 against 1093 as before. `held`: the admitted
plans' install steps equal.

What did not port, and why (meta `support/host-audit/Z-NALATI.md`, "Wave 2 results", has the table):

- Camps (HA15): a camps build refuses to boot, "Missing or repeated declared boot spawn creature:0". The old riding
  roster adopts the wolves and horses by id from `creatures.spawns`, so they move with the mount rows (HA17).
- Weather (HA9): `data/weather.json` is a program (ramps over a state's progress, an integrated wet, registers for gusts
  and bolts, a first length, a salted draw). The climate's constant values with an ease can't play it tick for tick.
- Saves (HA29): the bond and cosmetics are written through `state.adventure` by the riding and held hosts; they move
  with their writers (HA17, HA18's persist).
- Finds and chapters (HA19): no widget draws a collection or a chapter's cards yet (HA28).
- Day badge (HA28) and sky (HA6): view only, each wants a frame board; not done in this lane.

Scratch: `tmp/w2-nalati/linked` (this repo linked to sdk plan/w1-sdk, format 0.109.0 and engine `.worktrees/ha-zones`)
and `tmp/w2-nalati/sharddev` stay for the flips; the engine and format clones went once their branches were pushed.
