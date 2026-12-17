# Nalati round 2: sdk 0.10.17 and `encounters` (lane f114-nalati2)

The last upload before the final deletes. Round 1 (lane f114-nalati)
shipped r26 on sdk 0.10.16; this round moves to sdk 0.10.17 (format
0.120.0, engine 0.1.152) and turns on enc-home's `encounters`.

## sdk 0.10.17

`wildshard upgrade 0.10.17` moved the pins together (the engine
override to 0.1.152), ran no migration and ended at check pass; the
hero re-stamped for the moved source, the walk tape unchanged.

## `encounters` on (lane enc-home, cc9e716)

cc9e716 sat on nalati-ready, so only its switch came over (cherry-pick
of the one commit). Round 1 had grown the same three files: the
imports took both sides, the world assembly is now
`withFightFiles(withShapeBook(...))`, the timed entry keeps
`nalatiPlayEntry()` beside its `withFightFiles`. The candidate leg's
exact optional types refused two new spots (four fight schemas looked
up by a switch-picked name, now `namedSchema`; `withStands` read `id`
off rows the candidate types as records, now read by `Reflect`).

Off (`WS_HA_OFF=encounters`) against on, both on 0.10.17: the four
fight files move to `combat/rooms/king`, `combat/fights/titan`,
`combat/fight-geometry/titan` and `combat/schedules/night` with the
same bytes, `server/boss` and `server/patrol` go, and only client/plan,
combat/encounters, server/plan and server/world change (the stands,
the page rows). On engine v0.1.152: port 3,180 ticks identical; ride
13,736 identical, 4 blows 114 damage, the off build's saves at 250 and
300 restore identical in the on build; argymaq 41,500 identical, 23
blows 608 damage, saves 250 and 700 identical. A phone WebKit prepare
of the on build enters (113 programs). Ring-2 journeys all pass
(owned, taming, stealth, aqbars, titan, kurgan, walk, navigation,
limits); the CI21 leg on a sealed on producer is 42 files, 106 tests.

Tests that read where the off build wrote now name the files through
`fightFile` (balbal, patrol, chapter, Titan fixtures, the Titan
proof and reward pilot); the creatures/mounts cases in ha-ports keep
`encounters` off (they read the patrol host row it drops), and the
timed writer test allows the `fightFile` wrapper.

## 0.0.27 for staging

package.json and src/shard.json say 0.0.27 (0.0.26 is production's
r26). `wildshard check` on the encounters tree passes and re-stamps
the hero: curated art unchanged, content moved; this sdk's stamp no
longer writes a `look` hash (looks is off). Play did not change (the
off/on proofs above), so the proof tape stays.

## The night patrol's 30 s

ci 50006320414 on 2a61152: CI21's nalati-patrol-verbs timed out at
30 s, still waiting for natural night at tick 24,000 (night is 24,558).
On bce7c21 the same run took 15.8 s. Not `encounters`: the fixture
against the scratch off and on builds, back to back, ran 3.3 s per
6,000 ticks each. The runner on 0.10.17 was slower (6.3 s per 6,000).
The other candidate runs have 150 to 175 s; this one now has 120 s.

## 0.0.28 for production

Staging took 0.0.27, and the catalogue refuses a version it holds, so
production takes the next patch, as round 1 did: package.json and
src/shard.json at 0.0.28, the hero re-stamped (same built world),
`wildshard check` passes. Committed from a clean clone of ed99f2b, so
round 3's uncommitted switches in the shared checkout stay out of it.
