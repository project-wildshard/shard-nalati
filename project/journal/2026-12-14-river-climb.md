# Out of the Kunes on foot (lane nal-river)

Written by: Claude (agent), lane nal-fights / nal-river (HOST-AUDIT Z-NALATI).

The ship walk found it (`2026-12-12-nalati-ship.md`): from (3.5, 150) a walker heading north drops into the river and
sits at z 164.4, y -11.0 for good, on every build. It is the old bank, not a port.

First the test, so the trap is on record before anything moves: `test/ci/river-climb.test.mjs` walks from the spawn
over the bridge to the south bank, steps 3.5 m west of the deck, then runs north to (3.5, 186) on real movement
frames. On the unfixed build it fails at z 164.43, y -10.87. It joins CI beside the other journeys (about 16 s, most
of it the boot).

## The cause

No rubble: the braided channels themselves. `terrainRecipe.ts` cut each channel with a smoothstep wall 0.06 to 0.13 of
the corridor's half-width wide, 1 to 2.5 m for up to 1.95 m of depth, so 50 to 62 degrees, and every column of the
river had one. Over the 2 m terrain collider's cells that is still 41 to 54 degrees (median 45, 204 columns every 2 m
outside the sky road's embankment): at x 3.5 the first channel's north wall rises from -11.71 to -9.76 between z
163.75 and 165.75. The water is 1.75 m deep there, so the walker swims (past SWIM_IN 1.2); the swim law stands it up
once the bottom comes within SWIM_OUT (1.05 m) of the surface, and on foot the motor will not walk past 40 degrees. It
slides back, floats, stands, and so on for good. The second channel's north wall by the bridge was the same again
(-9.68 to -7.68 over 2 m), steepened by the N entry road's mandated ramp, which starts lifting the ground at z 165.

## The fix

A channel wall now runs at least 2.6 m per metre of depth (30 degrees at its steepest), re-cut about the old
waterline, so the water keeps its width (wet area within the corridor -0.9 %) and a narrow channel is shallower in its
middle instead of wider. Mean height change over the corridor 0.11 m, at most 1.1 m. The sky road's bench, which
stopped dead at z 162 under the bridge, now fades over the 5 m before it: cut off there, it stood a 2 m step over the
re-cut channel. After: 31 to 40 degrees over 2 m, median 35 (the worst at the N road's ramp by the bridge). The sky
road's own embankment east of the bridge (x 32 to 62, z 147 to 152, up to 61 degrees) is not riverbed and is left
alone.

The surprise, twice: the ground does not come from the recipe at all. The render tiles and the query terrain come from
the committed WSTR lattice, `src/static/assets/nalati-grasslands/baked/terrain.bin`, and the room's collider from a
second committed copy of the same heights, `src/data/physics-ground.bin` (Rapier's column order), both lifted from the
old repo with no baker left behind. So the first rebuild with the new recipe stuck at exactly the same spot, and the
second (new lattice, old collider) stuck 0.36 m under the new ground. New author tool
`src/scripts/bake-nalati-terrain.mjs` samples the recipe onto the lattice (heights as f32, splat rounded to bytes
summing to 255) and rewrites `terrain.bin`, `terrain.json` and the collider's cells whose height moved (the collider
holds 0 where 110 road cells of the lattice hold under 1e-13 m, so it is patched, not rewritten). On 7dfffec's recipe
it reproduces all three byte for byte, so the new bytes are the recipe change and nothing else; 2457 lattice cells
moved. `--check` reports stale files. The crag bank, which reads the lattice, is unchanged.

Left: the hero and proof goldens need a refresh before the next upload (the world moved; not done here).
