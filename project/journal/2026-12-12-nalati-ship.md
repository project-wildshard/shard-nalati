# Nalati 0.0.16: the seven ports; `arms` tried, held (lane nalati-ship)

Written by: Claude (agent), lane nalati-ship (HOST-AUDIT).

Why now: production still serves r14 (0.0.13), and Nalati's pin is what holds three of Wave 4's deletes (HA19
`bag.finds`, HA17 `riding.mounted`, HA14's five arms names). r16 (0.0.15, water/held/hud/weather/ride/panels/sky) only
ever reached staging and was put back to r14 by the v0.1.139 go-live. So this upload is r16's source plus `arms` on,
on the release both channels run (v0.1.143), with `camps` still off: its page fix (engine c627501be) rides v0.1.144.

## The build

`generators/haPorts.ts` ON gains `arms`: the arsenal as `combat/items` `arms` over the item rows' `items/held/`
documents, `held/slots.json` and the four `weapons/*` names gone (2026-12-12-ha14-arms-switch.md). The test's off half
now reads the slots document as written (what 0.0.15 shipped), since no env can turn an ON port off. The version stays
0.0.16 (ba894fa raised it and it never uploaded); the curated hero is untouched (the build did not re-stamp it).

## Proof: tick-equal against the all-off build, on v0.1.143

Old: the all-off source (7f406a8, the 0.0.14 source on sdk 0.10.8, what w2-ship-nalati compared against) built in a
scratch clone. New: main with the eight ports. Engine: a clone at tag v0.1.143 (66270a551, clean), under
`engine/tmp/nalati-ship/engine`. Script `tmp/nalati-ship/compare.sh`, one leg at a time:

| Proof (`src/scripts/`)              | Ticks | Result                      |
|-------------------------------------|-------|-----------------------------|
| ha-port-compare: tape, walk, wolves | 2940  | 36 bodies equal; 3 blows    |
| ha-ride-compare FIGHT ACROSS        | 13736 | equal; bonded 12236; 4 blows|
| the same: old saves (break, ride)   | 9915  | equal in the new build      |
| ha-ride-compare argymaq (the elite) | 41500 | equal; 26 blows, 680 damage |
| ha-port-compare WS_IDLE: weather    | 96240 | 47 bodies equal; 6 events   |

The ride tape's crouched walk on foot is the stealth leg, so `arms` is under every one of these.

## `arms` broke main's ci: off again

fb05322's ci (48990628896) went red in two jobs, both on the page or fixture side the tick proofs never touch:

- ring-2's cook-play prepares in phone WebKit on the sdk's pinned client (v0.1.138), and the page stopped at its error
  card: "nalati-grasslands: Held slot preparation requires its declared world sources" (STAGE finish). The arms
  journal had left exactly this unproven (the page's claims, the bow draw, the swap UI).
- ci21-source: 19 cases, all from fixtures that read the folder's `held/slots.json` by name
  (`test/fixtures/headless/nalati-chapter-one-run.ts` `carvingInputs`), which `arms` drops.

So the server half of `arms` is tick-equal and the page half is not there on v0.1.138. Fixed forward: `arms` out of ON,
the test back to its off form. The publish run (48990636783) stopped at its gate, so nothing uploaded. `arms` goes back
in ON only after the page's held-slot preparation reads the arms (on a page engine the sdk pins) and the ci21 fixtures
read the held documents. HA14's Nalati pin waits for that; HA17 and HA19 do not (ride and panels ship without it).

## Camps folded in, proven ahead on engine main

v0.1.144 (format 0.112) carries the camps page fix (c627501be), and the coordinator cleared folding `camps` into the
production build once proven. Built ahead: `WS_HA_PORTS=camps` on fb05322 (the seven ports, `arms`, camps), against the
same all-off build, on a fresh engine clone at origin/main 0e159c42d (after c627501be, before the cut):

| Proof (`src/scripts/`)              | Ticks | Result                      |
|-------------------------------------|-------|-----------------------------|
| ha-port-compare: tape, walk, wolves | 2940  | 36 bodies equal; 3 blows    |
| ha-ride-compare FIGHT ACROSS        | 13736 | equal; 4 blows; saves across|
| ha-ride-compare argymaq (the elite) | 41500 | equal; 26 blows             |
| ha-port-compare WS_IDLE: weather    | 96240 | 47 bodies equal; 6 events   |

These rerun on the v0.1.144 tag before the camps upload; the page half (phone WebKit entry with camps) is the staging
walk on v0.1.144.
