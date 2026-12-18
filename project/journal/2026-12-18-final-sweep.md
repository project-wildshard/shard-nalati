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

## Main red, fixed forward

CI21's candidate suite went red on 6240fe8: the fenced native oracle
pins the typed assembly's bytes, and the constants' five plan-row fields
were 143 of them (32,374 to 32,231). The oracle now counts the new bytes
and its comment names the change; nothing else in it moved.
## sdk 0.13.1 and 0.0.33 for staging

`wildshard upgrade 0.13.1` (format 0.123.0, engine 0.1.157) needed no
migration and no fix; the offline policy field (cd25ceb) keeps the
offline check on warn. Its build against main's: again only the source
hashes move. Proofs, shipped r33 against this build, on engine v0.1.157:

- port, 3,180 ticks: identical, 3 blows;
- ride, 13,736 ticks: identical, 4 blows, 114 damage; r33's saves at
  breaking 250 and ride 300 restore identical;
- argymaq, 41,500 ticks: identical, 23 blows, 608 damage; saves at 250
  and 700 restore identical;
- test:shards 149 of 149; `wildshard check` passes (hero re-stamped,
  curated art unchanged).

Production holds 0.0.32, so staging takes 0.0.33.
