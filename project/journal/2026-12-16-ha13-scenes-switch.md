# ha13: switch `scenes`, the meadow on the generic grass row

Nalati's meadow was the only user of `world.meadow` and
`world/meadow.json`. Switch `scenes` (off) writes the generic
`world.grass-field` row in their place and moves the field file to
`world/population-fields/grasslands.json`. The file's bytes and its JSON
Schema are the same. The server finds the field through the row's `file`
(engine plan/ha13), not through the old exact name.

`scenesPlanRows` rewrites the row where it stands in `planFeatures`, so
the giant plan line in `output.ts` is untouched; the blob line changes by
one token. Off, the build is the shipped one. `scenes` needs format 0.118
(the row and the folder) and the engine that installs it.

## The dressing row

With `scenes` on, the fieldless `world.dressing` row also goes. The
engine (plan/ha13 4525b0a54) stands the dressing from `world/scenes`'
`dressing` tiers, which the plan already declares, so the row said
nothing new. The build then differs from the meadow-only `on` in that
row alone, in both plans.
