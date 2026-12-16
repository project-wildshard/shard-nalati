# HA15: species rows carry their sim records (lane ha15-3, switch `creatures`)

The engine raised the night riders, the arena guest, the slots and the wind
elite from `actors/sheep.json`, the page herd's own species book. With the
new `creatures` switch on, each declared species row carries its look book
row's metadata as `sim` (format 0.119), and the engine (plan/ha15-3) reads
the row. The file stays: the page herd and the poses still read it.

Off is the shipped build but for source hashes. On differs only in the
species rows (shard.json, sections/actors/species.json, validation.json),
and the three compares (port 3,180, ride 13,736, argymaq 41,500, restores
and old saves) are identical. Both patches carry the row; the builds ran
against scratch copies of the patched packages, never a store install.
