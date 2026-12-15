# The night patrol folds into weather (HA18, lane nal-fights-2)

nal-fights left `timed` on refusing to build (TIMED_FOLD_REFUSAL): the patrol
brain's frame plus weather's was 290 fields and 314 channels, and no module slot
was free. The coordinator's call (Jake away): shrink the brain, as nal-fights
recommended. No cap raised, no other module merged.

- timedBrain.as: ten verbs a call (`again` carries the rest), and the columns
  the host never reads packed into one word a rider (on, quiet, fx, group,
  slot, variant, steer, seq) and one a line (on, mode, dir, seq). `kills`,
  `r<k>.dead`, `r<k>.dying` stay. 82 memory slots. The engine's fixture is a
  byte copy, proved against the old PatrolLaw (engine plan/nal-fights-2).
- generators/timedBrain.ts (new): the brain row, its encounter
  (`nalati.night-patrol`, kind elite, the bowl as its arena, no actor), the
  joined names, and the fold. weatherTimed.as is the module's entry: it sends
  presence, shot and ask to the law and every other signal to weather. The law
  calls a copy of the plain weather.as (`timedWeather.as`) whose binding is
  timedSub.as, the in-module frame. timedSub.as and timedRows.as are
  generated as in the engine's helper, with aliases from the joined names
  (weather's own names win a clash, e.g. `kills` and `hold`).
- The joined frame is 239 fields and 203 channels, output room 102 with
  weather's batch (four pages). That needed format 0.115's `shares.batch` and
  the "memory, a verb and `again`" output room (format 767fae05).
- Until the sdk ships 0.115, two pnpm patches carry it: shard-format 0.114.0
  (the same diff the engine carries) and the build bundle, where 0.115's
  encounter-brain.ts is spliced in place, transpiled by Node's type stripper
  (tmp script, not kept; the patch is the record).

`timed` stays off. The test that asserted the refusal now asserts the fold: the
brain's frame, room and batch, its row admitted, its names joined once.
