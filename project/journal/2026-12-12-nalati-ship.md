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

## 0.0.16 r17 on staging, and why the v0.1.143 page could not enter it

The v0.1.144 train started (16:48Z) while a21e50e's ci ran, so the first staging dispatch (48998796336) was cancelled
rather than upload into it. The train stopped at 17:58Z ("No passing candidate and matching staging alias for npm
next"), and publish 49008280629 then uploaded a21e50e (the seven ports, `arms` and `camps` off) as 0.0.16 r17 (hash
8b5e929d, 18:33Z); the cook's verdict came in 2 minutes and published.json was recorded (a75662c).

The walk (`tmp/nalati-ship/walk.mjs`, one headless Chromium) entered the pinned 0.0.13, saw "rooms ahead
(nalati-grasslands runs 8b5e929ddbc2)", reloaded, and sat on "NALATI GRASSLANDS IS UPDATING ... its files for this game
build are still being prepared" for five minutes. The page (v0.1.143) reads cooked indexes under its own cook key,
`cooks/1.42.0/b5d81cce…` (engine `src/cook/game/cook-version.json`); 0.0.16 had none there (404, still at 18:58Z), while
it had one under v0.1.144's key `b4d85ed4…` (200). Staging's rooms and cook already ran the v0.1.144 candidate (bb999a46),
whose staging release passed before the train stopped, so the cook keyed the new upload for the next page only. It
serves once staging's page is v0.1.144. Dunes 0.0.16 and Pine 0.0.26 went up before the candidate reached staging,
which is why they had the old key. On production the same gap would show players the updating card: an upload cooked
by a newer cook than the page reads.

## The r17 walk on v0.1.144, and `panels` off again

After v0.1.144 went live (20:29Z) staging's page read the new cook key and r17 served. One headless Chromium
(`tmp/nalati-ship/walk.mjs r17`, frames `tmp/nalati-ship/frames/r17/`, boards `board-1.jpg` old 0.0.14 against r17
and `board-2.jpg` r14 against r17):

- Entry: the page booted the pinned 0.0.13, saw the rooms ahead, reloaded and loaded 0.0.16 in 38 s.
- Arms (slots, `arms` off): keys 1 to 3 swap bow, sabre and spear in the HUD and the hands. Crouched (C) the walk
  falls from 3.09 to 1.70 m/s.
- Sky: 2 game hours a real minute, as r14 (r14's frames were a minute apart, these two). Noon is as dark as r14's.
- Riding: untested. The saddled camp horse took no E with the seeded bond (`nalati.bond`, `tulpar`), as in the old
  walk; the gait numbers in the log are on foot.
- River: on foot from the south the walk sat in the riverbed (y -11.2, z 164) and never climbed the north bank.
  Whether r14 does the same is being checked.
- **Finds: gone.** The Bag lists Map, Gear, Settings (a probe of the tab bar); r14 has Map, Gear, Finds with Places 2/17.
  `panels` drops the `bag.finds` host for a `ui/ui` panel with `source: quests`, and the live page draws no tab for it.

Coordinator's call: never ship a player-facing regression. `panels` leaves ON (the old finds host ships again), the
ring-2 quest source reads the switch, and the rest goes to production. HA19's delete waits for the engine's page to
draw the panel; HA17's does not.

## What ships: 0.0.17, six ports, proven on v0.1.144

The river first: from (3.5, 150) walking north, the all-off build and the ported build stop at the same spot, z 164.4 and
y -11.0, every sample identical (`tmp/nalati-ship/river-climb.mjs`, server-side on v0.1.144). It is the old bank, not a
port. The panels bug is the engine's: in grid mode every home enters through `regionalRuntime`, which never builds a
ShardfileClient, so `installQuestBookPanels` never ran. Fixed on engine main as d8b1032a7 (a sub-lane of this lane, test
`data-cell-quest-book.test.ts`); `panels` goes back in ON after v0.1.145 carries it.

4c7db0c (water, held, hud, weather, ride, sky) against the all-off build, engine tag v0.1.144 (bb999a463, clean):

| Proof (`src/scripts/`)              | Ticks | Result                      |
|-------------------------------------|-------|-----------------------------|
| ha-port-compare: tape, walk, wolves | 2940  | 36 bodies equal; 3 blows    |
| ha-ride-compare FIGHT ACROSS        | 13736 | equal; 4 blows; saves across|
| ha-ride-compare argymaq (the elite) | 41500 | equal; 26 blows             |
| ha-port-compare WS_IDLE: weather    | 96240 | 47 bodies equal; 6 events   |

`camps` cannot ride with it: main's ring-2 prepares on the sdk's pinned client (v0.1.138), which stops a camped page at
"Wildlife feature is not installed". It goes in with the sdk upgrade to one that pins v0.1.144 or later.

## r18 on staging: the Finds tab is back

0.0.17 r18 (62bd1dad) went to staging, and the walk ran on v0.1.144. The page booted the pin, saw the rooms ahead and
reloaded onto 0.0.17. The Bag draws its Finds tab again: 0 / 5 elites and 3 / 17 places, served by the old `bag.finds`
host. Everything else is r17's: the arms slots swap; crouch is 2.09 m/s against 2.72 on foot; the sky runs 4 game hours
per 2-minute frame. The river stall at z 164.3 and y -11 is the old bank. Riding is still untested: the camp horse takes
no E with the seeded bond, as in the old walk. The frames are in `tmp/nalati-ship/frames/r18/`.

Production publishes the same bytes as 0.0.17, with version=repo. publish-version's same-source rule leaves out
`project/` and `published.json`, so the upload takes its idempotent path. A 0.0.18 override is refused: the version must
be named in package.json and shard.json. The first prod dispatch (run 49046274493) failed at the gate with "no ci push
run for f35485c". The publish record commit runs no ci, so this journal commit is what gives main's tip a ci push run.

The second prod dispatch (49048867647) passed the gate, but the version step then refused it: "package.json version
0.0.17 is not above the catalogue's 0.0.17 (CP13)". A prod upload reaches the staging cook as well, so it needs a version
above the staging one. 0.0.18 is 0.0.17's source with only the version raised: the six ports, and the same hero.

## The camps round: sdk 0.10.11, `camps` on, 0.0.19

sdk 0.10.11 writes format 0.112 and pins engine 0.1.144, so main's ring-2 now prepares on a client that carries
c627501be, the wildlife fix `camps` waited for. `wildshard upgrade 0.10.11` ran clean (no codemods; check pass in 320 s)
and its build re-stamped the hero's content hash; turning `camps` on moved nothing further in the hero. Against the
all-off build on engine tag v0.1.144, the camps build (seven ports) is tick-equal on all four proofs: the tape at 2940
ticks, FIGHT ACROSS at 13736, the elite at 41500 and the weather at 96240, with bodies, events and saves identical.
`panels` stays off until v0.1.145, and `arms` until its page preflight and the ci21 fixtures are fixed. The version is
0.0.19, because 0.0.18 is the production copy of 0.0.17. Still to do: a staging walk, then production as 0.0.20.

## Handoff to nalati-pin: r19 is live, its pin is not

Production and preview serve 0.0.18 r19 (b11269d7, publish 49052227477). The catalogue lists it, and the cooked index
under b4d85ed4 answers 200. shard-pin run 49058255826 pushed plan/pin-nalati-grasslands-r19 with two commits:
237906628 (the pin) and f7a61dc96 (the darwin Ring 1 digest).

The pin is not on engine main. main-push's pre-push gate failed 12 tests that run the pinned product. The full log is
`engine/tmp/nalati-ship/pin/.git/main-push-gate-86609.log`.

- dedicated-rewards: "No seat for actor.player" at declaredRiding.mount.
- ride-verbs: the camp walk to a mount.
- net-sneak-shot: "The room has no server stealth". senses-stealth-parity (HA20) and save-host-ports x2 fail too.
- native-ground-assembly: "actors/senses cover tall-grass: its baked file 406a28d2… is not among the server's files".
- headless-population-raid (the system list differs) and room-frame-bytes x2.
- host-register-feed x2: single-shard-server-hosts counts 13 against 14, so the register needs its HOST-AUDIT update.

The riding and stealth failures may be real for rooms. They may also be engine main's HA18-HA20 code meeting an
sdk-0.10.8 product. That split is the first question.

Pin clone state: `engine/tmp/nalati-ship/pin` is installed. Its local main is origin/main ec7fa940f plus three
commits: the two pin commits and f6891969, this lane's journal commit. f6891969 names ALLOW_CARRY=1 for the pin commits
and adds `project/journal/2026-12-13-nalati-pin-r19.md`. Nothing is pushed. Land it with `WS_LANE_NAME=<lane>
ALLOW_CARRY=1 node src/scripts/.kit/main-push.mjs`, or re-run shard-pin onto a fresher main.

The camps round: e5e0d8d (sdk 0.10.11, `camps` on, 0.0.19) is on main and its ci is running. It is tick-equal on
v0.1.144 (see above). Next: publish to staging, then walk it with `tmp/nalati-ship/walk.mjs` (add the new hash to
HASHES, WANT=0.0.19). Then raise to 0.0.20 for production (CP13: a prod upload must sit above staging's version), and
publish, pin and land. `panels` goes back on after v0.1.145 (engine d8b1032a7). The shared checkout's node_modules are
still on sdk 0.10.8, so pull and run `pnpm install` there first.
