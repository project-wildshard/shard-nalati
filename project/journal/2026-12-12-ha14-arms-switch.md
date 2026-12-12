# HA14: the arms switch (lane w4-deletes-2)

Switch `arms` (`generators/haPorts.ts`, off) writes the arsenal as `combat/items` `arms` over the item rows instead of
the one-zone `held/slots.json`, and moves the four weapon documents under their held class: `weapons/sabre.json` to
`items/held/blade/sabre.json`, `spear` to `items/held/polearm/spear.json`, `bow-page` to `items/held/bow/bow.json`,
`rifle-page` to `items/held/firearm/rifle.json`. Each slot's item row names its document (`held`). `heldArms.ts` builds
the arms from the slots document's own rows (the golden bow's power keeps the build's Kokpar program), so the engine's
`armsSlots` (fb95369ca, on every engine since v0.1.134) projects them back onto the same slot grammar; slot ids stay, so
saves keyed on a slot id restore either way. The documents keep their bytes (same blobs, new names). The plan's
`held.claims.prepare` row still names `held/slots.json`: the arms win over the file, as the engine reads them.

Off is the shipped build: the same named files and bytes as main; only the source hash and the map tiles hash it feeds
move. On drops 5 one-user names from HA24's counter once pinned (HA14 12 to 7).

Proofs, engine main 765c22ae9 (clean), `b-off2` (main, arms off) against `b-arms` (`WS_HA_PORTS=arms`):

| Proof (`src/scripts/`)                          | Ticks  | Result                               |
|-------------------------------------------------|--------|--------------------------------------|
| ha-port-compare: tape, 1200 walk, wolf fight    | 2940   | player, 36 bodies equal; 3 blows     |
| ha-ride-compare WS_FIGHT WS_ACROSS: taming, ride| 13736  | equal; bonded 12236; 4 blows, 114 dmg|
| the same: old saves (breaking, mounted) in new  | 9915   | equal                                |
| ha-ride-compare WS_STALLION=argymaq: the elite  | 41500  | equal; 26 blows, 680 damage          |

The ride tape's crouched walk on foot is the stealth leg. Not proven: the page (claims, the bow page's draw, the swap
UI) on staging; it stays off until a staging walk with it on.
