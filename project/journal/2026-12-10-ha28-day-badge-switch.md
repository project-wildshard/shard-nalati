# HA28: the day badge as a ui/ui row, behind switch `hud` (lane w2-nalati, second session)

Nalati's day badge (the sun or the moon on the minimap's rim, no text) came from the level manifest's `hud.dayBadge`, a
fixed engine word. Format's `ha28-hud-rows` migration names its row: a `readout` of `clock.phase` in the `mini` slot,
`format: 'clock'`. The engine drew no `mini` slot, so the row would have waited and the badge gone with the flag.

Engine `plan/w2-nalati` aa7504b8b ("feat(hud): mini clock readout is the day badge"): that row now draws as the minimap's
own badge (`Minimap.showDayBadge`, the same call the flag makes), not as text in a band.

Here, switch `hud` (`generators/haPorts.ts`) adds the row as `widgets` (`NALATI_DAY_READOUT` in `shardfile.ts`) and keeps
the manifest flag until the D step, as the migration does ("fills, never moves"). Format 0.101 (the pinned sdk's) already
admits a `mini` readout, so the switch is safe on the shipped engine too: there the row just waits and the flag draws.

Proof (linked: sharddev plan/w1-sdk b675e080, format 0.109.0): the `hud` build differs from the off build only in
`ui/ui` (the one widget row) and the source-hash stamps (`shard.json` build hash, `look/map.json`'s tiles hash, the map
image the same bytes, as in the HA10 build). Frames: one drawing call either way, so the badge is pixel-for-pixel its
own; no browser was opened. Flip: add `hud` to `ON` when the pin carries aa7504b8b, then drop `hud.dayBadge` at D.
