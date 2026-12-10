# Hiding in the grass moves to actors/senses (HOST-AUDIT HA20)

Lane ha-sdk. This commit moves Nalati to sdk 0.10.5 (engine 0.1.134, format 0.101.0) and ports the stealth to the
generic senses host. The player is hidden when crouched in grass at least as tall as the old hidden line. Before, the
old `player/stealth` host decided that by reading the grass groups' `grassStandingAt` live. Now an `actors/senses`
field cover reads a baked world field. With senses declared, the old host stands down. The `player/stealth` rows stay,
because `stealth.entry` admission still reads them, and so does the page.

- `src/scripts/bake-grass-cover.mjs` opens the built world and samples `grassStandingAt / 1.25` at each cell centre
  over the tall-grass box (-240..238, -144..204). It writes the result with sdk `bakeWorldField` as
  `src/assets/grass-cover-<sha256>` (u8, 1 m cells, 166 KB). Run it again when the grass moves; `--check` says
  whether the bake is current.
- `generators/grassCover.ts` holds the field row, the cover and the ambush (the sneak multiplier, x2, as before). The
  cover's `min` is the old hidden line, `floor + hiddenCover * (low - floor)`, over the same 1.25 span.
- The file is sim data, like the navigation: it's in `critical` and charged to the sim budget. At 0.5 m cells it pushed
  the critical download over 2 MB. At 1 m the critical closure is 1.40 MB. Over 200k random points, 1 m cells
  disagree with the live grass on 0.12% of places (0.5 m: 0.04%), all at grass edges.

Proof, a scratch run of the old build beside the port on the same 3000-tick crouch walk in and out of the grass east
of the camp: the player turns hidden and unhidden at the same four moments, 2 to 7 ticks earlier on senses (the old
host's state eased in; senses answers on the tick). `stealth-journey` and `product-play` (checkpoint baseline) pass.

The arrow from hiding: on the old host it's 86 (x2), on engine 0.1.134's senses 43. Ambush there only hits a body
whose senses were asked, and no Nalati species carries senses. The coordinator's call: engine counts a body with no
senses as unaware, so the x2 applies (engine 2a068c3a0, in v0.1.135); no species senses rows here. The upload waits
for v0.1.135 on both channels anyway (the room-save fix). Version 0.0.14.
