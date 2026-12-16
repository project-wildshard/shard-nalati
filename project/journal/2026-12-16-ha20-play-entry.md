# HA20: the stealth entry as play.entry, behind `stealth` (lane ha20)

The senses already carry Nalati's stealth (grassCover.ts), so the plan's
`stealth.entry` only attached the night patrol to the play's animals,
entered the ride and sent a shot's landing to the herd and the mount.
`stealth` on writes those three as the generic `play.entry` row (format
plan/ha20, 0.118) and stops shipping `player/stealth`, which only the old
host read. Off is the shipped build. Both patches gain the row.
