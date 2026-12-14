# The Titan on again, the two readers fixed (lane f114)

Written by: Claude (agent), lane f114 (HOST-AUDIT HA18).

2bafe7a switched `titan` off after main ci went red in two places that read only the old fight. Both read the brain
now, and the switch is back on.

- **ring-2's mounted journey.** The Titan stage reads the boss through `nalati.titan` (the brain's encounter adapter
  carries the same `boss` record) and the lines through `nalati.titan.host`. The old stage pressed the strip where the
  rider stopped, 5 m from the prompt (the arena anchor, 3 m north of the cairn; the brain's prompt reach is 4.6 m). The
  old fight took that press; the brain's did not (not read further: which reach the old law set there is open). So with the brain the rider
  walks the last metres to the prompt pressing, as a player holds it, until the storm comes. On the titan build it
  earns the intro (tick 12,542) with the toast and both saved records checked. On the off build the stage is as it was.
  The local run timed out in the taming leg under load (252 s against 72 s on a quiet machine); ci judges it.
- **ci21-source.** The CI21 compile child (`test/fixtures/nalati-titan-compile.mjs`) built the old two programs only,
  so a titan build had no brain (`A titan build compiles the Titan's brain`). The build and the child now share one
  helper, `nalatiTitanCompiled` in `stormTitanProgram.ts`: a titan build compiles the brain in both. The child's CI21
  blob is re-recorded.
