# Nalati ready: HA15 and HA17 on real format 0.119.1 (lane nalati-ready)

r25 is live on main (89a95d2, b098672). The HA lanes' Nalati work
(ha17-3 to ha17-9, ha15-3 to ha15-6, head 8c8679b) sat on the old 0.114
toolchain with two pnpm patches: shard-format 0.114.0 and build 0.10.13's
bundle. The merge takes main's side for both: main has no patches, and
published format 0.119.1 holds every hunk of the format patch.

Two conflicts: main had split the Titan compile into
`nalatiTitanCompiled` (shared with the CI21 compile child), and ha17-8
had added the hunt's trample to the pasture module. The hunt now rides
`nalatiTitanCompiled` as a parameter that defaults to the `mounts`
switch, so the CI21 child compiles what the build does. `ON` keeps
main's twelve.

## The switches and the toolchain

The `ON` list against the switches table: off were `arms`, `creatures`
and `mounts`. `creatures` and `mounts` have their proofs (ha17-9, ha15-5,
ha15-6), so both join `ON`. `arms` still waits for its staging walk
(W4-ha14.md), which needs a browser, so it stays off.

The format pins move from 0.116.0 to the published 0.119.1. That alone
does not build: sdk 0.10.15's `dist/build.mjs` inlines format 0.116, and
it refuses 0.119's registered JSON ("Registered JSON requires its exact
defining format contract"), even with every switch off. Porting 0.119
into that bundle as a pnpm patch would be a 3 MB diff (esbuild renames
every symbol), so this branch waits for sdk 0.10.16 on format 0.119.1
(sharddev `plan/sdk-ready`). The proofs ran on that build compiled in
scratch: sdk-ready's commits, format 0.119.1, validator from engine
release/v0.1.151.

The tests pinned each switch's off side by clearing `WS_HA_PORTS`. With
both in `ON` that no longer reaches off, so `WS_HA_OFF` (comma
separated) turns a switch in `ON` off. The tests and the off-vs-on proofs
use it. A `WS_HA_OFF` build needs its own `WILDSHARD_GEN_CACHE`, because
the sdk's cache key reads only `WS_HA_PORTS`.

The committed default build equals the `WS_HA_PORTS=creatures,mounts`
build, and a `WS_HA_OFF=creatures,mounts` build equals the off build,
each but for the source hash. hero.json takes the default build's
re-stamp.
