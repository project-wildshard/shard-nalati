# HA17 (lane ha17-5): the environment folds into admission

`mounts` on drops the `riding.environment` row. Its four numbers live in
`grassEnvironment.ts` (one source: the off row reads them too) and become a
generated AS law, `behaviour/grassEnvironment.as`, folded into the admission
module (entry `admissionGrass.as`: the two grass signals first, then
`admissionKing.as`). The plan's `environment` (server/world, format 0.118)
names admission's program row; the King's brain shares the new names.

Not pasture, as ha17-4 recommended: the herd and pack group steps run in
pasture and read the grass mid-call (the `visibility` word, the stalker's
cover), and the on build stopped with "Reentrant return projection".
Admission's own projections take their grass as fields read before the call.
Admission grows by 2 fields, 4 channels, 2 signals; still 8 modules.

Build env: both patches gain format plan/ha17-5's `environment` (the plan
and the server/world section), by `pnpm patch`; the bundled build.mjs copy
by hand. The bundled riding/session schema also gains ha17-3's optional
`profile` and `roads`: without it a fresh install refuses even 66b5246's off
build ("Registered JSON requires its exact defining format contract:
riding/session.json"), so the base build used this toolchain too. Off, nothing the build writes moves.
