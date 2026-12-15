# elites-3: Qyran's rows ride the roster

HA18 (lane elites-3). With `elites` on, server/elites.json, the rows
riding.elites reads, also carries `wind`. That is Qyran's profile (lair,
spec, offset), the elite strike rows and Eagle Rock, the same rows the
plan's `elite.construct` and `elite.entry` hold. Engine plan/elites-3
4ad7c8cb8 reads them from there and leaves the plan alone.

- The off build is byte-equal to this branch's earlier off build (all
  714 files). The on build changes only in the elites json and the
  index.
- On that on build, the wind, pouncer and howler product tests still
  play tick-equal against off.
- The plan rows stay in both builds for now: products that predate
  `wind` still need them. They go when the delete lands (HA18).
