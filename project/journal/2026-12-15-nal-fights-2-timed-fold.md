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

## The on build (later the same day)

The first `timed` build refused: "Module requires at least 5 pages".
The format check counts the I/O (4 pages hold it), but the module's
statics sit above it. The batch scratch alone is 144 bytes a field,
and the joined frame has 239 fields. At weather's 16 requests a call
the I/O is 261,424 bytes. The fold now runs at 8 requests (163,952
bytes of I/O). The host splits a longer list into calls of eight
(ReturnProjectionV2.batch), and every request stands alone, so the
answers are the same, in more calls. The harnesses below prove it.
Off keeps 16.

The second build refused because the encounter named no respawn post
(format 0.113). `timedPost` puts the patrol's post at the shard's
spawn, where a fallen player already wakes. It is a no-gate patrol,
not a set fight.

Proven (engine plan/nal-fights-2 caa445649, builds off and on):

- Off is byte-equal to a build of its parent 13c1d61, 714 files.
  Only the source-identity hashes differ: `build.sourceHash`,
  `map.tilesHash`, and the index and section hashes over them.
- The room's night on the on build's own folded brain against the
  off build's old law: tick-equal over 4,200 ticks, with two kills,
  a mid-line save and the dawn.
- ha-port-compare (2,940 ticks), ha-ride-compare WS_FIGHT (13,736,
  restore at breaking 250 equal), and the argymaq elite (41,500,
  restore equal): identical every tick.
