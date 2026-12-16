# HA15/HA17: the population table and the roster's row (lane ha15-6)

With `creatures` on, the page wildlife rows go to
`actors/populations/grasslands.json` and the habitat to
`world/habitats/grasslands.json` (format 0.119 folder homes). The camps'
herd, the elite entry's admission and the bake's owners name them. The
patrol row names no species book: its rows carry `directed` and the look
book carries `program`, so the engine never opened it.

With `mounts` on, the `riding.roster` row goes. It read nothing beyond the
boot rows, whose `roster` the engine now stands in the row's place. No
riding row is left, so the `server/riding` section goes with it. Both
patches carry the format homes and the optional patrol book.

## The crowd body's wire root

The first `creatures,mounts` build refused: "Named JSON provenance
requires a defining shared format root", from
`registeredJsonSchema('look/crowd-bodies/sheep.json')`. ha15-5 made
`CrowdBodySchema` a wire root in shard-format, but Nalati's 0.114
patch never carried json-schema.ts, so the build's own bundle and the
SDK's bundle of the format source both lacked it. Both patches now
add it (the wire root and the sheep document's shared definitions),
as format plan/ha15-5 has it. Off is rebuilt on the same toolchain.
