# f114-nalati3: looks and arms on, no new engine

Round 3 of lane f114-nalati: `looks` (HA7) and `arms` (HA14) join ON on
sdk 0.10.17 and engine 0.1.152. The final deletes (format 0.121.0) refuse
what the two switches drop, so Nalati's live upload has to stop writing
them before that cut.

## Why `looks` stopped at "no file look/post.json"

Round 1 blamed the engine: 0.1.151's page read look/post.json. It does
not, or not by itself. The page's `declaredPost` and the grid's
`cellDataPost` both prefer the look's own rows (`LOOK_ROWS`, through
`postLookOf`, which returns our look/look row on format 0.120), and the
server's trail falls back cleanly. The reader was ours: src/manifest.json
`bindings.render` named `look/post.json`, the sdk writes it into
discovery.json as `native.render = renderPost({file: "look/post.json"})`,
and discovery's `renderPost` runs `postGraphLook` on that file.

Dropping the binding moved the error ("No painted world ... its look
builds it before its world wiring"): the painted world has to be built
by the render binding, before the world wiring reads it. So the binding
stays and names the rows instead: `{file: "look/look", field: ["look"]}`,
which `postGraphLook` already reads (`lookRowsOf`). Phone WebKit prepare
on v0.1.152 enters with 113 programs and 210 shaders, as the off build.
The cost: an off build (`WS_HA_OFF=looks`) keeps the look/look binding
and so draws no page post look. The sims never read it.

## Why `arms` refused to build

"Registered JSON requires its exact defining format contract": the four
weapon documents moved to `items/held/<class>/` but kept the old
`weapons/*` JSON Schema, and format 0.120 registers `items/held/<class>/`
under its own contract. Each now takes its held name's schema
(`namedSchema(heldName(...))`); off, the names and bytes are the old ones.

## Proofs (engine v0.1.152, round 2's build against looks and arms on)

- Files: look/post.json, held/slots.json and the four weapons/* go; the
  four come back under items/held/ with the same bytes; the
  look/colour-functions section goes; client/plan, combat/items,
  look/look, look/map, server/plan and ui/level change.
- `ha-port-compare` 3,180 ticks identical; `ha-ride-compare` 13,736
  identical, 4 blows 114 damage, saves at 250 and 300 restore identical;
  argymaq 41,500 identical, 23 blows 608 damage, saves 250 and 700.
- Ring-2 journeys all pass; test:shards 148/148.
- 0.121 (f114-del121): every section, plan row, named and server file
  through its own validators. Round 2 wrote 11 refused names; with both
  switches on only elite.entry, elite.construct and timed.encounters are
  left, which 0.121.0 keeps (f114's call: the engine still installs them).

## Tests

The switch tests turn looks and arms off through `WS_HA_OFF`. The CI21
fixtures that read `held/slots.json` or a `weapons/*` file by name read
through `test/fixtures/nalati-held-files.ts` (the engine's own
`readHeldSlots`, and `heldName`), as do the Titan proof and the reward
pilot; ports re-pinned.

## 0.0.29 for staging

package.json and src/shard.json at 0.0.29 (production holds 0.0.28,
round 2). `wildshard check` passes and re-stamps the hero: curated art
unchanged, content moved. Play did not change (the compares above), so
the proof tape stays.

## 0.0.30 for production

The catalogue holds 0.0.29 on staging, so production takes 0.0.30.
`wildshard check` passes and re-stamps the hero again (curated art
unchanged); nothing else moves.
