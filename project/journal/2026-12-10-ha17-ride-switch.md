# HA17: the ride switch, the horse's reins rows (lane w2-nalati, third session)

Switch `ride` (`generators/haPorts.ts`) gives the horse's species `mount` the old ride host's own numbers as rows (format
plan/w2-format-nalati 0.110 fields; engine plan/w2-nalati reads them): `stride` (nativeRiding.json's trot 3, gallop
6.4), `roads` (tag `road`; the 12 road lines of headlessBoot.json become a `world/tags` section, each line a chain of
points and links), `dismount` (the riding program's sides 1.15 and 2.2) and `spook` (its panic: scare and lightning by
distance, 12 m and 35 m for 2.2 s and 1.5 s, a bite on the rider 0.9 s). `generators/rideRows.ts`.

`thrown` stays off. The old host's stampede only took a body as a capsule's owner and a body's capsule names it by
id, so on the server it never threw anyone; the declared mount does, which would change play (Jake's call).

Engine proof (test/mount-reins.test.ts on plan/w2-nalati 74ee6490f): the old ride law with this shard's own riding
program and the declared mount with these rows ride one reins tape tick for tick, spur taps, roads, five creature
signals and a dismount included.

Off is the shipped build: the horse row is `{ gaits }` as before and no section is added. On cannot build on this
sdk (format 0.101 refuses the fields) and changes nothing while `riding.mounted` owns the ride; it flips with the rest
of HA17 (breaking and bonds, the roster, the readers of the old seat: held arms, stealth, weather, population).
`test/ha-ports.test.ts` checks the rows against the old files and that the links draw the old road lines again.
