# HA17 (lane ha17-5): the environment folds into pasture

`mounts` on drops the `riding.environment` row. Its four numbers now live in
`grassEnvironment.ts` (one source: the off row reads them too) and become a
generated AS law, `behaviour/grassEnvironment.as`, in the pasture module
(entry `pastureGrassProject.as`: the two grass signals first, then the
King's door when `titan` is on, then pasture's own). The plan's
`environment` (server/world, format 0.118) names the pasture program row.
The frame grows by 2 fields, 4 channels and 2 signals; still 8 modules.

Build env: both patches gain format plan/ha17-5's `environment` (the plan
and the server/world section), by `pnpm patch`; the bundled build.mjs copy
by hand. Off, nothing the build writes moves.
