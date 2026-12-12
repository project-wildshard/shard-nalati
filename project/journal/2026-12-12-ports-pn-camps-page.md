# Nalati's camps enter on a page with plan/w3-nalati-camps (lane ports-pn)

Written by: Claude (agent), lane ports-pn.

The nalati-walk lane held `camps` on one open point: engine branch `plan/w3-nalati-camps` (e7ed8148e, the page keeps
its `population.wildlife` when a shard declares camps) passed its unit tests but was never proven on a page, because a
plain `build:game` preview doesn't serve the candidate. This lane did the local preparation the engine's AGENTS.md
describes for an unpublished build.

## Setup (all scratch, nothing pushed)

- Engine: the branch rebased onto engine main a308ccc39 with no conflict, local branch `ports-pn-camps` (ecadd9624)
  in `engine/tmp/ports-pn/engine-camps`; patch series `engine/tmp/ports-pn/patches-w3-nalati-camps/`. Its
  `test/camp-page-wildlife.test.ts` passes after the rebase.
- Nalati: origin main ac63d68, built twice on sdk `plan/w3-sdk-all` plus w3-cut's format 0.111 bump (linked), format
  0.111.0 from npm: off (`WS_HA_PORTS` empty) and `camps`.
- The page: `node src/scripts/pins.ts install`, then `pins.ts install --from-dir <camps product>`, a devserver client
  (`build-app.mjs --mode devserver`), `src/scripts/dev.mjs --shard nalati-grasslands --dist <client>`. Entered in
  muted phone WebKit (402x874) with the sdk's `enterZone`, as the nalati-walk lane's walk does.

## Results

- **The page.** On the branch the camps build enters in 10 s: the player stands at the nomad camp, the herds graze
  on the ridge, no error. The same build on engine main (control, same steps) stops at its card in 6 s: "Nalati
  Grasslands could not load · STAGE level.world · Wildlife feature is not installed". So the branch is the fix, and the
  page really served the camps candidate.
- **Tick for tick**, camps off against camps on, every run on engine ecadd9624 (`WS_ENGINE`):
  - `ha-port-compare` tape + 1200 walk + the wolf pack (creature:0, 1800): 3240 ticks, player and 36 bodies identical
    every tick, 5 and 5 blows;
  - `ha-ride-compare WS_FIGHT WS_ACROSS` (taming, the ride with blows from the saddle, the crouched walk on foot):
    13736 ticks identical, bonded at 12236, 21 events, 4 blows for 114 damage; the restore at breaking tick 250 and
    both old saves (breaking 250, ride 300) restore and play on identical;
  - `ha-ride-compare WS_STALLION=argymaq WS_ACROSS` (the elite): 41500 ticks identical, beaten after 683 fight ticks
    both, 23 blows for 608 damage, 24 events; the old saves (breaking 250, ride 700) restore identical.

## Verdict

`plan/w3-nalati-camps` is ready to land: a two-file client change (`clientPlan.ts`, its test), rebased clean on main,
proven on a page and tick-equal on the server (whose code it doesn't touch). It lands in the next engine land window;
then `camps` can join `ON` in `generators/haPorts.ts` with Nalati's next upload on that engine. Not done here: a
`wildshard prepare` receipt (that is the publish step) and a staging walk.
