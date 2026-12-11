# Wave 2 ship: Nalati's switches on (lane w2-ship-nalati)

Written by: Claude (agent), lane w2-ship-nalati.

`wildshard upgrade 0.10.8` (format 0.110.0, engine 0.1.138): no migrations, check pass, every switch still off, the
hero's look hash re-recorded. This commit is the plain upgrade; the switch flip is the next one, so a red in the flip
reverts on its own.

## The flip

`generators/haPorts.ts` ON now holds every proven port: water, held, hud, weather, ride, camps, panels, sky (senses
went in with 0.0.14 and has no switch). `thrown` stays off in the ride fields (the old stampede never threw anyone on
the server); bonds stay book flags plus room bodies. Version 0.0.15. `test/ha-ports.test.ts` now checks every port is
on; the off halves of the switches stay in the generators until Wave 3's D deletes the old hosts, but no env can turn
one off any more: holding a port is an edit to ON.

Proof: the all-off build (the 0.0.14 source on sdk 0.10.8) against the all-on build, both built here, played by the
lane's harnesses on an engine clone at tag v0.1.138 (26c3feb2247c38dd40115c178863d28e7fcca5a2, the engine live on
staging and production), under `engine/tmp/w2-ship-nalati/`:

| Proof (`src/scripts/`)               | Ticks | Result                      |
|---------------------------------------|-------|-----------------------------|
| port-compare: tape + 1200 walk, sky   | 1440  | player, 36 bodies, sky same |
| port-compare WS_IDLE: weather cycle   | 96240 | same; 14 strikes, 28 flash  |
| port-compare: wolf pack (creature:0)  | 3240  | same; 3 blows each          |
| ride-compare WS_FIGHT: taming, bond   | 13736 | same; bonded 12236, 21 evts |
| the same: blows from the saddle       | (600) | 4 blows, 114 damage, same   |
| the same: old saves (break 250, ride) | 9915  | same in the new build       |
| ride-compare argymaq, WS_WAIT=150     | 3684  | same; beaten 833, 23 blows  |
| panels-compare: tab bar and page DOM  | 8     | byte for byte, 0 to 22 finds|
| sky-clock-compare                     | 32004 | 0 differ                    |

The old saves restoring are the `nalati.mounted` -> `riding.declared` alias (engine `adoptAdapter`), now on the release.
`wildshard check .` passes (the walk tape plays, checkpoint 120 replays exactly; the tape needs no change),
`pnpm test:shards` 46 files, 110 tests green.

Harness notes: Node 26 has no `--experimental-transform-types` (run the harnesses bare; ha-panels-compare's child still
passes the flag, so that one runs on Node 24), and an engine clone's `@wildshard/format` from the pnpm store sits under
`node_modules`, where Node will not strip types: the panels harness needs it linked from a copy outside one.

## Main's ci was red before the flip

`ci21-source` had been red since da6c92c: `test/tsconfig.ci21-candidate.json` (exactOptionalPropertyTypes) refused
`rideRows.ts`'s cast of the JSON roads to tuples, and on format 0.110 also the mount's `spook.signals` as readonly
(the format's `CreatureMount` now types it, as a plain `string[]`). The roads are mapped into tuples now and
`signals` is a plain array; the values are the same, so the build is too. Fixed forward with the flip, since publish
gates on a green main.

## Main's ci, the rest of it

With the types fixed, `ci21-source` ran its vitest for the first time since ffb00a2 and `ring-2-content` ran on the
switched build. Three causes, none the ports' behaviour:

- engine v0.1.138's headless resident installs the product's `sim/reads` itself (`headlessRuntime` `first`), and the
  Titan fixture installed them again: "Invalid simulation registration sim-read.nalati.balbal-heights", which took
  the whole chapter-one chain down. The fixture now installs them only when the resident has not.
- the native assets fixture handed the senses (HA20, 0.0.14) no grass cover file: it now lends the committed bake.
- ring-2's owned journey compares the product's quest table with an independent read of the author leaves; with
  `panels` on the table has the finds book's two collections and their flags, so the leaves read now builds them too.

The two retained fixtures' blobs move in `test/ci21-candidate-ports.json` with them (as fe09e7f did).

## `camps` held

Ring 2's cook-play prepares the product in phone WebKit, and the switched page stopped at its error card: "STAGE finish ·
Wildlife feature is not installed". With `camps` the plan drops the page's `population.wildlife`, but the page's
riding session, taming, elite and stealth entries still borrow that wildlife (`ridingPopulation`,
`clientWildlifeState`), so the page cannot enter. That is the fifth session's open point ("with camps the page's
`population.wildlife` stops and the declared creature path draws the herds"): the server half is proven, the page half
is not. Rule 9: `camps` is off (a proof build still turns it on with `WS_HA_PORTS=camps`), the rest ships.

The camps-off build prepares in local phone WebKit (entered in 9 s, 113 programs), and the proofs against the all-off
build on v0.1.138 are equal again: tape + 1200 walk with the sky probe (1440 ticks), a whole weather cycle (96240, 14
strikes), the wolf pack fight (3240, 3 blows), taming and saddle fight with old saves across (13736 + 8715 + 1200, 4
blows, 114 damage), argymaq (beaten 833, 23 blows, saves across), panels DOM equal. The camps need the page's riding,
taming, elite and stealth entries to read the declared creatures, or the wildlife feature kept beside the camps: the
next Opus lane's.

## Staging r16, and why production waits

publish.yml run 48681590980 (main green for the first time today, ci 9f4eca7) uploaded 0.0.15 r16 to staging (hash
d4195a3d…, cook 1.42.0 index written 01:42:59Z) and recorded published.json (c13f522, tag r16). Production stays on
0.0.14 r15: the coordinator held it until a staging walk passes.

The walk never got in. One headless Chromium, `tmp/w2-ship-nalati/walk.mjs`, five tries over about 90 minutes:

- Most tries: the page enters, the rooms say "nalati-grasslands runs d4195a3dd675", the page unloads ("rooms ahead"),
  and the reload sits on "Nalati Grasslands is updating" for good. The page's own log says why: "placement serial 145
  … behind the rooms driftwood-isle, far-reach, nalati-grasslands, nine-dragon-stack, pine-hollow, sunscar-dunes".
  Every zone uploaded since the v0.1.138 cut is behind on staging, not only Nalati. The page follows a baked zone's new
  upload only through the placement file or the build's zone table (`placedCells.ts` `cookContent` finds no placed
  row for a baked slug), and neither names r16 until its pin moves them. A one-cell entry (`alone`) goes the same way.
- Two tries: the first load (the build's baked Nalati plus 22 cells) stalled at "World assembly · Terrain seams · 0
  batches" (60 s with no progress, "boot stopped at step assembly"; 229 s once), with "worker grain/signs: worker
  deadline" warnings. The old 0.0.14 walk earlier today entered in 24 s, and the camps-off build entered in 9 s in local
  phone WebKit prepare, so this stall is unexplained. It came on the baked copy, before the page switched to r16,
  which points at the grid's seams with six zones behind rather than at r16's bytes. Not proven.

Baseline frames of 0.0.14 on staging (spawn, sky, the camp's saddled horses, the river at the bridge, the finds panel)
are in `tmp/w2-ship-nalati/frames/old/`. The page's saddled camp horses take no E without a bond, so a ride on a live
page needs a bonded save; the ride feel stays the walk lane's.

Pin: shard-pin run 48701011890 (engine) for r16 on staging, not landed here. Landing it bakes r16 into the next cut,
which is the coordinator's call while production holds.
