# HOST-AUDIT w2-nalati, sixth session: the finds book as a panel, the elite breaking

Written by: Claude (agent), lane w2-nalati.

The finds book was the last thing the old host drew from a file of its own (`bag.finds` over `quests/finds.json`). The
`panels` switch (generators/haPorts.ts) moves it into the quest table: the two sections become `collections` (Elites,
Places; each find an item's flag, declared, `rewards: []` because the old book paid nothing) and the book itself a `ui/ui`
panel with `source: quests` (generators/finds.ts `nalatiFindsPanel`). The panel spells out renderFinds node for node:
counters, a label and a sticker grid a section, each sticker its icon, its label or `???`, and its prize lines, read
from lookups keyed by the find's id. With the switch on, the finds file and its client row go.

Proof (src/scripts/ha-panels-compare.mjs, engine plan/w2-nalati 54d21c9be): each product's Finds tab through the
engine's own BagMenu and tab registry on happy-dom. Tab bar (closed) and page DOM (open) are equal with 0, 2, 4 and 22
of 22 finds, and on one live Bag shut, opened, after a collection event (a find of each collection, the quest's flags
moved and published again) and after every find: 185 chars of tab bar, 6872 to 7214 of page, byte for byte. The
harness cannot use the sim loader for the client (it refuses renderer modules), so a child process loads the products
and the parent draws with a small resolve hook. Chapters: the engine serves them to a panel, but Nalati has no old
chapter page to match (its chapter chip and reward caption are HUD), so there is nothing here to port.

Argymaq, the elite stallion: it must be beaten under a quarter of its hp before it can be broken, and the default
pilot was thrown at round 5. The ride harness now beats it first (WS_STALLION=argymaq), and waits 150 ticks for the
mount (WS_WAIT): that pilot bonds. Off build against the ride build (engine 54d21c9be): beaten at tick 833 (683 fight
ticks, 166 of 750 hp), breaking from 1050, bonded at 1884 in both, 3684 ticks with 0 rows differing and the 23 blows
identical; the new build saved mid-breaking and restored, and the old build's saves mid-breaking and mid-ride restored
in the new, go on identical (2600, 2600 and 1100 rows).

Found on the way, the old host's too: after a failed breaking the stallion's `beaten` flag stays set while its state
leaves `beaten`, so in that world it can never be beaten or broken again.

HA6 sky, the part the lane could do: Nalati's painted sky ran its own hour clock beside the `world/days` row. The
engine's painted sky now falls back to the first days row when it names no clock (engine ec51ea1fd, format b8ac53e,
both additive), and the `sky` switch drops the page clock and gives the days row the page clock's `pauseOnPin`.
src/scripts/ha-sky-clock-compare.mjs reads both builds' clocks through the engine's own `paintedSkyClock`: 32,004
readings, 0 differ. That is the clock the sky's keys, dome and badge read, not a captured frame: a browser frame probe
needs a build on the linked format, which waits on the pin. The rest of the painted look (elevation keys, the
sun/moon switch, night key colour, stars, grade, flash, the fog/shade/rim overrides) has no `world/days` field yet; that
is w2-generic's painted-look work, not duplicated here.
