// HOST-AUDIT Z step (lane w2-nalati): each port off an engine host onto its generic row is built and proven behind a
// switch, so main keeps building on the pinned sdk until the engine that reads the new rows is live. A switch is on when
// `WS_HA_PORTS` (comma separated) names it, or when it is in ON below. ON grows at the pin that carries its reader.
// Off, the build is byte for byte the shipped one.
export type HaPort = 'pages' | 'water' | 'held' | 'hud' | 'weather' | 'ride' | 'camps' | 'panels' | 'sky' | 'arms' | 'king' | 'titan' | 'timed' | 'elites' | 'mounts' | 'creatures'
  // lane gaps, both off: `names` (HA4) ships the audio scene as `audio/scenes/grasslands.json`, the folder family format
  // 0.117 adds, named by the audio row's `sceneFile`; `debug` (S52) drops the deprecated `debug.expose` plan rows.
  // Lane gaps-2 widens `names` to the weather, water and dressing files (HA9, HA10, HA13): each moves to its format 0.117
  // folder family, and the row that already names it (weather page `file`, recipe and practice `file`, `world/scenes`
  // `dressing`, scatter `file`) names the new home. A moved file keeps its old exact name's JSON Schema (one contract).
  | 'names' | 'debug'
  // lane ha7-2, off: `looks` (HA7) moves the painterly light from the `look.painterly` page row to `look/look`'s style
  // `painterly` lighting preset (painterlyStyle.ts); it waits for the engine that installs the preset (engine plan/ha7-2).
  // Lane ha7-3 widens it: the ground's colour function moves from `look/colour-functions` to `look.materials`' `terrain`
  // with its lowering (format 0.118, engine plan/ha7-3's reader); on needs an sdk whose graph lowering keeps it inline.
  // Lane ha7-4 widens it again: look/post.json (the grade, its bloom and the painted world) moves to `look/look`'s rows
  // (a lowered `look.post` pass, `look.style.chain`, `look.painted`; format 0.118, engine plan/ha7-4's reader).
  | 'looks'
  // lane ha13, off: `scenes` (HA13) names the meadow's grass by the generic `world.grass-field` row and moves its field
  // to `world/population-fields/grasslands.json` (format 0.118); it waits for the engine that installs the row (plan/ha13).
  // It also drops the fieldless `world.dressing` row: that engine stands the dressing from `world/scenes`' `dressing` tiers.
  | 'scenes'
  // lane nal-quests, off: `quests` (HA19)
  | 'quests'
  // lanes ha20 and ha21: `stealth` (HA20) and `saves` (HA21), below
  | 'stealth' | 'saves'
  // lane enc-home: `encounters` (HA18), below
  | 'encounters';

// sdk 0.10.11 (format 0.112.0, engine v0.1.144): `camps` joins Wave 2. `thrown` stays off in the ride fields. `camps`
// waited for c627501be, which v0.1.144 carries: before it, a camped page stopped at "Wildlife feature is not installed"
// because riding, taming, elite and stealth still borrowed `population.wildlife`.
// sdk 0.10.12 (format 0.113.0, engine v0.1.146): `panels` and `king` join. `panels` (HA19): the Bag's Finds are quest
// book panels. Engine d8b1032a7 installed them only where a home had a declared client page, which Nalati's compiled
// runtime has not, so r17 and r20 drew no Finds tab; v0.1.146 carries 9bcaa79ee (runtime homes draw quest book panels),
// and the old `bag.finds` host goes. `king` (HA18 step 5b): the Golden King's fight as an in-step encounter brain, his
// law folded into the admission projection, the `golden-king` encounter row and its hazards' strike rows
// (goldenKingBrain.ts), on format 0.113's brain and floor and the sdk's `Read.present`.
// `arms` (HA14) is off: the arsenal as `combat/items` `arms` over the item rows' `items/held/` documents,
// in place of `held/slots.json` and the four `weapons/*` documents
// (heldArms.ts). On, v0.1.138's page stops at "Held slot preparation requires its declared world sources" and the
// ci21 chapter fixtures read `held/slots.json` by name (ci 48990628896), so it waits for a page proof.
// sdk 0.10.13 (format 0.114.0, engine v0.1.147): `titan` (HA18) is built and proven but off again on main (lane f114):
// ring-2's journeys and the CI21 candidate cases still read the old fight (db24e13 fixed the mounted journey and the
// compile child; titan-journey, balbal-v2's module hashes and the chapter binding still need the brain). It needs `king`. The Storm Titan's fight as an
// encounter brain, his law the AS module `behaviour/titanBrain.as` over his own projections, his retry place the
// `storm-titan.respawn` waypoint post; the brain row's pieces (strike, seal, arm, ground) are format 0.114's.
// `quests` (HA19, lane nal-quests) is off: the chapter view's plan row and its three files (`quests/content`,
// `chapters`, `carried`) as quest table rows (chapterTable.ts). It waits for an sdk on format 0.118.
// `timed` (HA18, lane nal-fights) is off: the night patrol's law as an in-step encounter brain (format 0.115: `presence`,
// `day`, `arrows`, `variants`), its AS law `behaviour/timedBrain.as` over the weather module's own patrol projections.
// Off, the weather program is byte for byte the shipped one. On, it waits for a frame: the patrol brain's own frame
// (199 fields, 253 channels) joined with the weather module's passes a projection's 256 names (weatherDecisionSource.ts).
// `elites` (HA18, lane elites) is off: the wind elite, Qyran, as an in-step encounter brain over his body (format 0.115
// `wind`), his AS law `behaviour/windBrain.as` folded into the mounts module (windBrain.ts). Off, the mounts program is
// byte for byte the shipped one. EliteCore still keeps his lair, record and leash from the old rows. Lane elites-2 folds
// Aqbars' law (`behaviour/aqbarsBrain.as`, format 0.116 `elite`) in beside it (elitesFold.ts).
// `mounts` (HA17, lane ha17) was off: the mount primitive's rows in place of the `riding.*` hosts, one at a time. So far
// the player's trail: no `riding.trample` row, the engine (plan/ha17) tramples by the page's own painted grass trail rows
// (`grassView.json`, the same numbers). And the taming poses (lane ha17-2): no `sim/taming-poses.json`, the engine
// (plan/ha17-2) reads the tamed kinds' joints from the look book. And the page's riding session (lane ha17-3): the
// horse's `mount` row carries it (format 0.118's mount `session`), so no `riding/session.json`, no
// `riding/mounted-figure.json`, and no `riding.session` or `taming.entry` plan rows; the engine (plan/ha17-3) stands both
// rows in under the session's owner. Off, the build is byte for byte the shipped one.
// `creatures` (HA15, lane ha15-3) was off: the page herd's files into generic homes, one at a time. So far the species
// book's records: each declared species row carries its kind's `sim` record (format 0.119), the look book row's own
// metadata, and the engine (plan/ha15-3) raises an encounter's body from the row, not from `actors/sheep.json`.
// Then (lane ha15-4) the look book: `actors/species-looks.json` becomes `look/creature-books/grasslands.json` with each
// look row's skeleton bones, the rows name it (`book`), and the engine (plan/ha15-4) poses from it alone.
// Off, the build is byte for byte the shipped one.
// sdk 0.10.15 (format 0.116.0, engine v0.1.149, lane f114): `titan`, `timed` and `elites` join, in one build (the CI21
// candidates green with all three on). `panels` stays on: off, the build writes quests/finds.json, which format 0.117
// refuses (lane ha22).
// sdk 0.10.16 (format 0.119.1, engine v0.1.151, lane nalati-ready): `creatures` and `mounts` join (HA15 homes (1) to (4),
// HA17's riding rows; proven on vs off by ha17-9, ha15-5, ha15-6 and again on the published format). `arms` still waits
// for its staging walk. `WS_HA_OFF` (comma separated) turns a switch in ON off: the shipped side, for the off-vs-on
// proofs and the tests; such a build takes its own WILDSHARD_GEN_CACHE.
// Lane f114-nalati, same sdk: `names` and `debug` join (gaps, gaps-2, ha11-books; engine 0.1.151 reads the folders and
// owns the harness handles), then `scenes` (ha13; engine 0.1.151 installs world.grass-field), then `looks` (ha7-2, ha7-3, ha7-4 with
// ha11-pine's bark mount; sdk 0.10.16 keeps the lowering inline, engine 0.1.151 reads the rows), then `quests`
// (nal-quests; engine 0.1.151 reads the chapter view from the table), each proven against the build before it.
// `stealth` (HA20, lane ha20) is off: the plan's `stealth.entry` as the generic `play.entry` row (format 0.118), the night
// taking the play's animals, the ride's entry and a shot's landing, and no `player/stealth` rows (playEntry.ts). The senses
// already carry the stealth itself. It needs an engine that reads `play.entry` (plan/ha20).
// `saves` (HA21, lane ha21) is off: the plan's `state.adventure` and its fixed file `quests/persistence.json` as the generic
// `state.records` row (format 0.118) with the same saved-record policy in it, so the same `state/state` fields and every
// old save loads as it did (savedRecords.ts). It needs an engine that reads `state.records` (plan/ha21).
// Lane f114-nalati: `stealth` and `saves` join on engine 0.1.151, which reads `play.entry` and `state.records`.
// Lane f114-nalati, ring 2 on 2af66db: `looks` is off again. The sims are client-blind, and engine 0.1.151's page
// still reads look/post.json (phone WebKit prepare: "the built shard names no file look/post.json"). It waits for the
// engine whose page reads the look/look rows.
// Lane f114-nalati3, sdk 0.10.17 (engine 0.1.152): `looks` and `arms` join. The page never needed a new engine: the
// manifest's render binding named look/post.json, and discovery's `renderPost` read that file; it now names the look's
// own rows (`look/look` field `look`, which postGraphLook reads by postLookOf), so the painted world still builds before
// its world wiring. The arms' held documents carried the old weapons/* JSON Schema under their items/held/<class> names,
// which format 0.120 registers with its own contract; each now takes its held name's schema (output.ts).
// An off build (`WS_HA_OFF=looks`) keeps the look/look binding and so draws no page post look; the sims are client-blind.
const ON: ReadonlySet<HaPort> = new Set<HaPort>(['water', 'held', 'hud', 'weather', 'ride', 'sky', 'camps', 'panels', 'king', 'titan', 'timed', 'elites',
  'creatures', 'mounts', 'names', 'debug', 'scenes', 'quests', 'stealth', 'saves', 'encounters', 'looks', 'arms', 'pages']);
const names = (variable: string): string[] => (process.env[variable] ?? '').split(',').map((name): string => name.trim());

// `encounters` (HA18, lane enc-home) was off: the fight hosts' rows (`boss.arena`, `boss.open-arena`, `encounter.patrol`)
// become their encounters' `stand` and the arena entries its `page` (format 0.120), so no `server/boss` or
// `server/patrol` section and no `arena-room.entry` page rows; the four fight files take their folder homes
// (`fightFile`). It needs `king`, `titan` and `timed`, whose encounter rows the stands ride. Off, the build is byte for
// byte the shipped one. sdk 0.10.17 (format 0.120.0, engine 0.1.152, lane f114-nalati2): `encounters` joins ON.
// `pages` (HA18, lane nalati-r4) is off: the plan's `timed.encounters`, `elite.construct` and `elite.entry` rows become the
// night patrol stand's `page` (format 0.122.2; patrolPage.ts), so the plan writes none of the three kinds. It needs
// `encounters` and `elites`, and an engine that stands the three rows from the page. Off, the build is byte for byte
// the shipped one. sdk 0.12.0 (format 0.122.3, engine 0.1.155): `pages` joins ON.
/** Whether a HOST-AUDIT port is switched on for this build. */
export function haPort(port: HaPort): boolean {
  if (port === 'titan' && !haPort('king')) return false;
  if (port === 'encounters' && !(haPort('titan') && haPort('timed'))) return false;
  if (port === 'pages' && !(haPort('encounters') && haPort('elites'))) return false;
  if (names('WS_HA_OFF').includes(port)) return false;
  if (ON.has(port)) return true;
  return names('WS_HA_PORTS').includes(port);
}

/** HOST-AUDIT HA4 (switch `names`): the audio scene's file, a generic `audio/scenes/<id>` with `names` on. */
export const AUDIO_SCENE_FILE: string = haPort('names') ? 'audio/scenes/grasslands.json' : 'audio/scene.json';

/** HOST-AUDIT HA9 (switch `names`, lane gaps-2): the weather presentation and sky, `world/weather-effects/<id>` with `names` on. */
export function weatherFxFile(): string {
  return haPort('names') ? 'world/weather-effects/grasslands.json' : 'world/weather-fx.json';
}

/** HOST-AUDIT HA10 (switch `names`, lane gaps-2): the water world (surface, the painted recipe's terrain, place sets, the
 *  practice course), `world/waters/<id>` with `names` on; the recipe row and the practice card name it. */
export function waterFile(): string {
  return haPort('names') ? 'world/waters/grasslands.json' : 'world/water.json';
}

/** HOST-AUDIT HA13 (switch `names`, lane gaps-2): a tier's dressing book, `world/dressings/<id>` with `names` on; the
 *  `world/scenes` row's `dressing` names both tiers. */
export function dressingBook(tier: 'phone' | 'desktop'): string {
  return haPort('names') ? `world/dressings/grasslands-${tier}.json` : `world/dressing-${tier}.json`;
}
/** HOST-AUDIT HA13 (switch `names`, lane gaps-2): a scatter page, `world/scatter-pages/<id>` with `names` on; each
 *  dressing layer's `file` names its page. */
export function scatterPage(page: number): string {
  return haPort('names') ? `world/scatter-pages/grasslands-${page}.json` : `world/dressing-pages/${page}.json`;
}

// Lane ha11-books widens `names` to the model books (HA11, S16): the cover books, the gear book, the cloud specimen and
// the shape book move to format 0.117's `models/specimen-books`, `models/cloud-specimens` and `models/fixed-draws`. The
// rows that already name them (the explorer's specimen `books` and cloud `json`, the foragers' `books`, the arsenal's
// claims `library`, world assembly's `prelude.draws`) name the new homes; each keeps its exact name's JSON Schema.

/** HOST-AUDIT HA11 (switch `names`, lane ha11-books): a cover tier's specimen book. */
export function coverBook(tier: 'phone' | 'desktop'): string {
  return haPort('names') ? `models/specimen-books/grasslands-${tier}.json` : `models/cover-${tier}.json`;
}
/** HOST-AUDIT HA11 (switch `names`, lane ha11-books): both cover tiers, as a specimen row's `books`. */
export function coverBooks(): { phone: string; desktop: string } {
  return { phone: coverBook('phone'), desktop: coverBook('desktop') };
}
/** HOST-AUDIT HA11 (switch `names`, lane ha11-books): the held gear's specimen book, one for both tiers. */
export function gearBook(): string {
  return haPort('names') ? 'models/specimen-books/gear.json' : 'models/gear-book.json';
}
/** HOST-AUDIT HA11 (switch `names`, lane ha11-books): the Storm Titan's cloud specimen, the explorer's cloud `json`. */
export function cloudSpecimenFile(): string {
  return haPort('names') ? 'models/cloud-specimens/storm-titan.json' : 'models/cloud-specimen.json';
}
/** HOST-AUDIT HA11 (switch `names`, lane ha11-books): the place shapes' fixed draws, world assembly's `prelude.draws`. */
export function shapeBookFile(): string {
  return haPort('names') ? 'models/fixed-draws/grasslands.json' : 'models/shape-book.json';
}
/** HOST-AUDIT HA11 (switch `names`, lane ha11-books): world assembly's rows, the prelude naming the shape book's home. */
export function withShapeBook<T extends { construction: { prelude: { draws: string } } }>(rows: T): T {
  return haPort('names') ? { ...rows, construction: { ...rows.construction, prelude: { ...rows.construction.prelude, draws: shapeBookFile() } } } : rows;
}
/** HOST-AUDIT HA13 (switch `scenes`, lane ha13): the population field (grass, pond, drift), the grass row's `file`. */
export function populationFieldFile(): string {
  return haPort('scenes') ? 'world/population-fields/grasslands.json' : 'world/meadow.json';
}
/** HOST-AUDIT HA13 (switch `scenes`, lane ha13): the plan's rows with the meadow row as the generic grass row, in place,
 *  and no `world.dressing` row (the engine stands it from the scene tiers). */
export function scenesPlanRows<Row extends { readonly kind: string }>(rows: readonly Row[]): Row[] {
  if (!haPort('scenes')) return [...rows];
  // the row's own shape moves to its successor kind; Row stays the plan row type the caller spreads into the plan
  return rows.filter(row => row.kind !== 'world.dressing').map(row => row.kind === 'world.meadow' ? { kind: 'world.grass-field', file: populationFieldFile() } as unknown as Row : row);
}

/** HOST-AUDIT HA18 (lane enc-home): each fight file's folder home (format 0.120's `combat/*` families), by its old name. */
const FIGHT_FILES: Readonly<Record<string, string>> = { 'combat/room-entry.json': 'combat/rooms/king.json',
  'combat/titan-fight.json': 'combat/fights/titan.json', 'combat/titan-geometry.json': 'combat/fight-geometry/titan.json',
  'combat/timed-encounters.json': 'combat/schedules/night.json' };
/** A fight file's name: its folder home with `encounters` on, else the old exact name. */
export function fightFile(name: string): string {
  return haPort('encounters') ? FIGHT_FILES[name] ?? name : name;
}
/** A written value with every fight file name in it (a row's read, a brain's rows) at its folder home, `encounters` on;
 *  only whole strings equal to an old name change. Off, the value itself. */
export function withFightFiles<T>(value: T): T {
  if (!haPort('encounters')) return value;
  const walk = (item: unknown): unknown => typeof item === 'string' ? FIGHT_FILES[item] ?? item : Array.isArray(item) ? item.map(walk)
    : item !== null && typeof item === 'object' && !ArrayBuffer.isView(item) ? Object.fromEntries(Object.entries(item).map(([key, entry]) => [key, walk(entry)])) : item;
  return walk(value) as T;
}
