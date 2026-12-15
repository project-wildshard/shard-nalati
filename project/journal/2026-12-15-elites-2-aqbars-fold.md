# Aqbars folds into mounts beside the wind (HA18, lane elites-2)

Behind `elites` (still off), Aqbars, the pouncer elite, now runs by an
in-step encounter brain too. His law is `behaviour/aqbarsBrain.as`, a byte
copy of the engine's fixture. It plays the old StalkerBrain pouncer law
tick for tick (engine plan/elites-2).

- generators/aqbarsBrain.ts (new): his rows, his brain row (format 0.116
  `elite`), his encounter, its respawn post, his strike rows and
  `aqbarsRows.as`. The rows are his profile, his lair, the six crag ledges
  the bake carries (physicsRows.json), the leopard's head and the elites'
  knockdown.
- generators/elitesFold.ts (new) replaces the wind's own fold. A level runs
  eight modules and all of Nalati's are taken, so both laws fold into the
  mounts module. `mountsElites.as`, the module's new entry, sends brain
  calls to the laws and everything else to the mounts. A brain call is
  Aqbars' when its frame carries his memory: a brain's memory rides every
  call it makes, and the wind's frame never has his.
- He has ten verb slots, as the wind has, so the two share their verb
  channels and frame fields. He adds only his memory: 12 fields and 12
  channels. He alone asks `groundHeight`.
- Both pnpm patches carry format plan/elites-2 86972958: the `elite` piece,
  the `path` and `offset` verbs, and the encounterRules exemption. The
  shard-format patch is `git diff v0.114.0 86972958` over its two files.
  The build bundle's patch has the same three edits in its inlined copy.
- One module has one I/O layout, so the wind brain now declares `ground`
  as well (its law never asks). The build's frame rule refused the wind
  row without it.

Proven (engine plan/elites-2 0d0854887, builds off and on):

- Off is byte-equal to a build of its parent db7b9af, 714 files. Only
  the source hashes differ: `build.sourceHash`, `map.tilesHash`, and the
  index and section hashes over them.
- encounter-brain-pouncer-product (on build vs off): Aqbars' pounce,
  swipe and leash plays are tick-equal. That holds for the on build
  saved mid-tell and stood again, and for the off build's own save stood
  in the on build. encounter-brain-wind-product still passes on the same
  builds.
- ha-port-compare, tape + wolf fight (creature:0), 2,940 ticks:
  identical, 3 blows each.
- ha-ride-compare WS_FIGHT WS_ACROSS, 13,736 ticks: identical, restores
  equal.
- ha-ride-compare WS_STALLION=argymaq WS_ACROSS, 41,500 ticks:
  identical, restores equal.

`elites` stays off until the sdk carries format 0.116.
