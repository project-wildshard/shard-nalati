# The night patrol's law in AS, behind `timed` (HA18, lane nal-fights)

`behaviour/timedBrain.as` is the night patrol's law as an in-step
encounter brain with no body (format 0.115). It ports the engine's
`timedReference` line for line, calling weather.as's own patrol
projections through an in-module frame (the Titan's way). The engine
proves it on plan/nal-fights in test/encounter-brain-timed-law-as.test.ts:

- it matches the old PatrolLaw over 2,220 ticks: 4 shots, 293 tears,
  4 retired, 9 riders;
- it is saved and restored at ticks 270, 700, 1500 and 2100;
- the wrapper breaks turn it red.

`timed` (haPorts.ts) is off, and only WS_HA_PORTS turns it on. The law
is a brain source (TIMED_SOURCES in BRAIN_SOURCES), so kokpar's and the
Titan's directory sweeps leave it out. Off, every program's inputs and
bytes are as they were; projection-layouts passes.

## Blocker: the fold into weather does not fit

The plan was to fold the law into nalati.weather, the King-into-
admission way, because the product is capped at 9 sim modules and
already has 8. A folded brain shares its module's frame, though, and a
projection frame takes at most 256 fields and 256 channels:

| frame                    | fields | channels |
|--------------------------|-------:|---------:|
| patrol brain alone       |    199 |      253 |
| weather module (climate) |     97 |       62 |
| joined (`shares`)        |    290 |      314 |

The brain's channels are its 133 memory slots plus 20 verbs of 6, so it
is near the cap on its own. With `timed` on, weatherDecision stops
with TIMED_FOLD_REFUSAL, and the brain and module rows are not
generated.

Ways out, for the lane lead or Jake:

1. Give the law its own module, as the Titan has. That makes 9 of 9.
   The engine proof already compiles exactly that module, so it is the
   shortest path. This is my recommendation.
2. Shrink the brain to fit the fold: fewer verbs a call (the AS law
   already splits its verbs by its outputs), packed rider memory, and
   the weather host frame stripped of the patrol names that only the
   law then reads. This changes the reference's memory columns, which
   the host reads (`kills`, `r{k}.dead`, `r{k}.dying`).
