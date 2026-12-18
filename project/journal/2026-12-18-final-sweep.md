# The `pages` switch goes (lane final-sweep)

Format 0.123.0 deleted `timed.encounters`, `elite.construct` and
`elite.entry`, so `WS_HA_OFF=pages` could only build a shard the format
refuses. The switch, its two plan-row helpers and the constants' fields
only those rows carried (both `kind`s, the timed row's `species`, the
construct's `file` and `fight`) are gone; patrolPage.ts builds the night
patrol's page from what is left.

Built against main (sdk 0.12.0): every played file is byte for byte
the same; only shard.json, validation.json and look/map's source hashes
move. ha-ports' page test now checks the page's keys and that no kind
name is left in it.
