# Out of the Kunes on foot (lane nal-river)

Written by: Claude (agent), lane nal-fights / nal-river (HOST-AUDIT Z-NALATI).

The ship walk found it (`2026-12-12-nalati-ship.md`): from (3.5, 150) a walker heading north drops into the river and
sits at z 164.4, y -11.0 for good, on every build. It is the old bank, not a port.

First the test, so the trap is on record before anything moves: `test/ci/river-climb.test.mjs` walks from the spawn
over the bridge to the south bank, steps 3.5 m east of the deck, then runs north to (3.5, 186) on real movement
frames. On the unfixed build it fails at z 164.43, y -10.87. It joins CI beside the other journeys (about 16 s, most
of it the boot).
