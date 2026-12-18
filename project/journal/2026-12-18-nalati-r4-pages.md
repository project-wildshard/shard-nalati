# `pages`: the night and the elites on the patrol's page (lane nalati-r4)

Nalati is the last zone writing `timed.encounters`, `elite.construct`
and `elite.entry`. The new switch `pages` (off for now) moves the three
plan rows onto the night patrol stand's `page` (format 0.122.2):
patrolPage.ts builds the page from the same rows, drops the two fields
no engine reads (`species`, `fight`) and the construct's own night and
weather (the page's). Off, the build equals main's but for its source
hashes (shard.json, validation.json, look/map). It turns on with the
sdk whose engine stands the rows from the page.

## sdk 0.11.0

`wildshard upgrade 0.11.0` moved the pins (format 0.121.0, engine
0.1.154) and then refused at build: "Registered JSON requires its
defining schema". Seven blobs took their JSON Schema by a fixed name that
format 0.121 retired (audio/scene, cloud-specimen, meadow, water,
weather-fx, shape-book, dressing-<tier>), though the files themselves sit
under their folder names. Each now takes its own name's schema. The
build on 0.11.0 equals r31's but for source hashes; `wildshard check`
passes (hero re-stamped).

## `pages` on, before the sdk (scratch toolchain)

A copy of the 0.11.0 build bundle in tmp, its patrol stand taught a
loose `page`, over format 0.122.2 (store untouched), built `pages` on.
Against r31's build, only client/plan, server/plan, combat/encounters
and the hashes change; neither plan names the three kinds. On the engine
worktree that stands them from the page (engine ad0d9167e + the page
reader): port 3,180 ticks identical (3 blows); ride 13,736 identical,
4 blows 114 damage, r31's saves at breaking 250 and ride 300 restore
identical; argymaq 41,500 identical, 23 blows 608 damage, saves 250 and
700 identical.

## sdk 0.12.0

The upgrade (format 0.122.3, engine 0.1.155) brought one new refusal:
lint's no-generated-import on `bootFiles.ts` reading `ktx2.generated.ts`.
That table has been empty since SF6 (the cook makes every KTX2) and no
script writes it any more, so `bootFiles.ts` holds the empty table and
the generated file is gone. `wildshard check` passes.

## `pages` on

`pages` joins ON. The build (sdk 0.12.0) against r31's: only client/plan,
server/plan, combat/encounters, look/map and the hashes change, and no
served file names the three kinds. On engine v0.1.155 (4f6f707a2): port
3,180 identical; ride 13,736 identical, 4 blows 114 damage, r31's saves
at 250 and 300 restore identical; argymaq 41,500 identical, 23 blows 608
damage, saves 250 and 700 identical. test:shards 149/149.

The mounted-specimen test read `riding/mounted-figure.json` from a
folder; format 0.122 retired that file (the figure rides the mount
session), and engine 0.1.155 refuses the unregistered name. The test now
checks the same figure and the same four bad seats against the seat
schema itself.

## CI21's strict compile on sdk 0.12.0

CI21's candidate compile (exactOptionalPropertyTypes, the engine's own
row unions) refused what format 0.121/0.122 deleted: the off builds'
host rows, `stealth.entry`, `state.adventure`, player/stealth,
look/colour-functions and the server host sections, and a schema lookup
that may now be absent. Each off-only row has a local type, the lookups
go through `namedSchema.ts` (`schemaOf` keeps an unregistered name
schema-less, as shipped), and the build is byte-identical to the proven
one. Two retained CI21 cases read `weapons/bow-page.json` and
`weapons/rifle-page.json`, retired names; they read the held names the
build ships (`nalatiWeaponFile`), as round 3's fixtures do, and the
creature-files fixture calls the two-argument `readSpeciesProgram`.
Three CI21 port pins rebound. Locally the candidate suite fails the
same product-reading cases on main as here (it needs CI's sealed
product); the held cases pass.

## 0.0.31 for staging

package.json and src/shard.json at 0.0.31 (production holds 0.0.30,
round 3). `wildshard check` passes and re-stamps the hero (curated art
unchanged). Play did not change, so the proof tape stays.

## Staging r32, then 0.0.32 for production

Nalati CI 50261870635 green at db26203 (check, CI21 source, ring 2,
build-twice); journeys contract 50261870767 green. Publish 50272993336
put 0.0.31 r32 on staging (hash 8aa772cc...). Headless entry on staging
(one browser, fps=30): in the world at 60 s, bow/sabre/spear HUD up, no
page errors. Production takes 0.0.32; `wildshard check` passes and
re-stamps the hero (curated art unchanged).
