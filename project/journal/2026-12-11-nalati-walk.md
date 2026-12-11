# Nalati's staging walk, held for the Wave 3 cut (lane nalati-walk)

Written by: Claude (agent), lane nalati-walk.

## Re-serving r16 on staging

v0.1.139's go-live restarted staging's rooms on the signed file, which names Nalati's pin (r14, 0.0.13); the API's
staging pointer still names r16 (d4195a3d). A pointer flip moves only the API, and a room takes a late upload only from
its upload notice (engine `uploadActivation.ts`, a box-local route), so the documented way back is a fresh upload. The
same source with the same version is the same bytes, which the publish treats as a no-op, so ba894fa raises the version
to 0.0.16 (package.json, shard.json, hero re-stamp) with no other change.

Two publish runs, neither uploaded: 48870941809 got no macos-15 runner and was cancelled after 16 minutes; 48873715856
was waiting on main's ci when the coordinator held staging (lane w3-cut is cutting the Wave 3 engine, format 0.111,
and its go-live would put staging's Nalati back on r14 again), so I cancelled it. 0.0.16 is still free; the next publish
(`-f channel=staging -f preparation=<the new release>`) ships it once that release serves staging.

## What staging shows now (r14, v0.1.139), one headless Chromium

`tmp/nalati-walk/walk.mjs` (frames `tmp/nalati-walk/frames/r14/`, log `walk.log` there): five tries, one walked.

- Entry is flaky, and not Nalati's bytes. Two tries died before the world: "Something broke · Discovery of
  nalati-grasslands answered 404" (and once driftwood-isle), with "Packs book unavailable (404)". The page waits at most
  3 s for the baked zones' cooked indexes (engine `entry.ts` `PLACED_DEADLINE_MS`), then goes on; a zone not learned by
  then is read from the build's own `shardfiles/<slug>/discovery.json` and retired packs book, which no longer exist. This
  MacBook's network was slow at the time (catalogue reads up to 9.6 s, rooms-watch and Sentry reads failing), so on a
  slow phone the same race should refuse entry. Engine's to fix: wait for the read it started, or retry, never fall back.
- "Terrain seams · 0 batches": seen on every try that got that far, at t+72 s and t+171 s, clearing after 20 to 60 s
  (25 cells, 40 seams; assembly 101 s once). One try entered assembly, then sat on "Joining the world" for 186 s and
  stopped ("boot stopped at step assembly, no progress for 60 s"), with `worker grain/signs: worker deadline` warnings
  and WebSocket closes to rooms-staging. The stall comes and goes with the network here; it is not r16's.
- The walk that entered (228 s, START alone 154 s for 95 MB): the cooked reads name
  `shards/nalati-grasslands/0.0.13/...`, so the page follows the rooms (r14), as v0.1.139's fix means. The sky clock
  runs 2 game hours a real minute (12.4 to 16.9 over the frames), so a whole day is 12 minutes; the walk now takes seven
  sky frames two minutes apart. The body probe found no horse in `world.wildlife`, so the ride went untried; the harness
  now walks to the saddled camp horse the engine's online ride proof uses (69.1, 213.4).
- The bond: the walk seeds `nalati.bond` = "1" (the horse's bond, `headlessAssembly.json` binding) and the legacy
  `tulpar` slot in the device's `nalati-grasslands` save before boot. Not yet tried against r16's server-owned taming.

Baselines: `tmp/w2-ship-nalati/frames/old/` is 0.0.14 (r15) on staging; `tmp/nalati-walk/frames/r14/` is 0.0.13 (r14),
what production serves.

## The camps gap, on engine branch plan/w3-nalati-camps

With `camps` the build only adds the herds' camps; the plan still ships `population.wildlife`, and the engine page
skipped it (HA15). What riding, taming, elite and stealth borrow from it is no body: a page's wildlife view stands no
pack, herd or mount (each is a row), it lends the predators among the row bodies, `pageAir`'s wind, wet and rider flag,
the sheep crowds a shot scares and the foragers. So the smallest generic fix keeps the page's wildlife for a camped
shard (engine e7ed8148e, two commits on the branch, `test/camp-page-wildlife.test.ts`; the camp, wildlife, stealth and
entry suites pass). The other road (the entries read the declared creature path) is larger, since stealth still needs
`pageAir` entered from the wildlife file; the engine journal on the branch has both.

Not proven on a page yet: Nalati's camps build (`WS_HA_PORTS=camps wildshard check . tmp/nalati-walk/camps` passes)
needs a D5 preparation preview of the branch (the preview must serve the candidate's own `shard.json`; a plain
`build:game` preview is refused, "no exact candidate header"). Camps stay off.
