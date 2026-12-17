import { nalatiClimateRow } from './climateProgram';
import type { NalatiChapterTable } from './chapterTable';
import type { NalatiGrassCover } from './grassCover';
import type { NalatiWeather } from './weatherProgram';
import { NALATI_VIEW_PAGES } from './viewPrograms';
import { parseClientChannels } from '@wildshard/sdk/rows';
import NALATI_FEATS from '../data/feats.json' with {type:'json'};
import type { NalatiRidingPrograms } from './ridingRows.mjs';
import { compactChannels } from './channelRows';
import { SPECIES_POSES } from './speciesPoses';
import skyDome from '../data/skyDome.json' with { type: 'json' };
import type { NalatiCharge } from './chargeRows';
import { NALATI_ECOLOGY as ecology } from './ecology.mjs';
import { peoplePrograms } from './peopleMotion';
import { emptyShardfile } from '@wildshard/sdk/author';
import { parseShardfile } from '@wildshard/format/shardSchema';
import { lowerMaterialGraphs } from '@wildshard/sdk/internal/materialGraphFiles';
import type { BakedQueryTerrain } from '@wildshard/sdk/bake/terrain';
import { nalatiAudioRows } from './audioRows';
import { NALATI_EDGES } from './edges';
import NALATI_RUNTIME_COST from '../data/runtimeCost.json' with { type: 'json' };
import questContent from '../data/questContent.json' with { type: 'json' };
import NALATI_LEDGER from '../data/ledger.json' with { type: 'json' };
import { parseLedgerRules } from '@wildshard/sdk/ledger';
import NALATI_STATE from '../data/state.json' with { type: 'json' };
import { nalatiItems } from './heldArms';
import NALATI_RUNTIME_SPAWNS from '../data/spawns.json' with { type: 'json' };
import type { nalatiNavigationProgram } from './navigation';
import lookGraphs from '../data/lookGraphs.json' with { type: 'json' };
import presentationGraphs from '../data/painterlyGraphs.json' with { type: 'json' };
import type { NalatiKokpar } from './kokparRows';
import { titanModuleV2, type NalatiTitanPrograms } from './stormTitanRows.mjs';
import { titanEncounter, titanFightRows, titanStrikeRows } from './titanBrain';
import { timedEncounter, timedProductBrain } from './timedBrain';
import { windEncounter, windStrike } from './windBrain';
import { aqbarsEncounter, aqbarsStrikes } from './aqbarsBrain';
import { kokboriEncounter, kokboriStrikes } from './kokboriBrain';
import { argymaqEncounter } from './argymaqBrain';
import { weatherNames } from './weatherDecisionSource';
import { nalatiGoldenKingPose, nalatiGoldenKingRows } from './kurganRows';
import { nalatiAdmissionNames, type NalatiAdmission } from './admissionProgram';
import type { CreatureLookRows } from './declaredCreatureLook';
import { nalatiDeclaredBootSpawns, nalatiHerdSpawns } from './physics';
import { spawnGroupCamps } from '@wildshard/sdk/hostRows';
import { nalatiDaysRow } from './dayClock';
import { nalatiPageHerd } from './speciesSim';
import { AUDIO_SCENE_FILE, haPort, withFightFiles } from './haPorts';
import { nalatiGroundColour, nalatiLookStyle, nalatiStyleWithChain } from './painterlyStyle';
import type { nalatiPostRows } from './postRows';
import { nalatiFightStands } from './nativeServer';

import { nalatiFindsBook, nalatiFindsPanel } from './finds';
import { nalatiRiverBody } from './riverBody';
import { goldenKingSections, goldenKingStrikes } from './goldenKingBrain';
import bossArenaRoom from '../data/bossArenaRoom.json' with { type: 'json' };
/** Lane ha7-4 (`looks`): look/post.json's rows for `look/look`. */
type NalatiPostRows = ReturnType<typeof nalatiPostRows>;
/** HA18 (`king` on): the King's rows, as the room entry finds them by his encounter's id. */
/** Where a fresh player stands: the shardfile's spawn and the start post a `king` build writes beside the King's. */
export const NALATI_SPAWN = { x: 0, y: 0, z: 232, yaw: 0 } as const;
const kingRows = (): ReturnType<typeof goldenKingSections> => goldenKingSections(nalatiGoldenKingRows(), bossArenaRoom, nalatiAdmissionNames());

/** The Titan's rows a `titan` build adds (none without it): his encounter and the strike rows his brain names. */
function titanRows(programs: NalatiTitanPrograms): { encounters: Record<string, unknown>[]; strikes: Record<string, unknown>[] } {
  const brain = programs.brain; if (!haPort('titan')) return { encounters: [], strikes: [] };
  if (brain === undefined) throw new Error('A titan build compiles the Titan\'s brain');
  const data = titanFightRows({ wind: programs.wind });
  return { encounters: [titanEncounter(data, brain.row)], strikes: titanStrikeRows(data) };
}
const kingPose = nalatiGoldenKingPose();
// HOST-AUDIT HA15: the camps' population row; the herds' bodies carry no strike, so the least wind-up is the format's
// floor Driftwood's camps take when none strikes (HD40)
const CAMP_POPULATION = { seed: 0, windup: { min: 0.05 } };
/** The herds as camps and the rows left over. */
function herdCamps(): Pick<ReturnType<typeof spawnGroupCamps>, 'camps' | 'spawns'> { const { camps, spawns } = spawnGroupCamps(nalatiHerdSpawns()); return { camps, spawns }; }
const NALATI_DAY_READOUT = { kind: 'readout', id: 'hud.day', slot: 'mini', value: { read: 'clock.phase' }, format: 'clock' } as const;

// The declared client plan owns the world and play phases; original runtime binds retain their data authority.
// SF48-g edges (G93 / G99 / G103 / G131): the four 8 m midpoint entryways (`emptyShardfile`'s, the engine's ENTRY_WIDTH) stand
// on Nalati's real boundary rows (./generators/edges.ts, the committed bake's): N23 already cut each midpoint through the berm as a
// gap at exactly road height (17.6 m of zero samples, 35 m and more deep), so each 8 × 15 m socket footprint is flat at
// y = 0, clear and dry with no change to the world (progress/shard-platform/sf48/grid-entries.json).
const row = (side: keyof typeof NALATI_EDGES): { heights: number[]; colours: [number, number, number][]; roadHeight: 0 } => ({
  heights: [...NALATI_EDGES[side].heights], colours: NALATI_EDGES[side].colours.map(([r, g, b]): [number, number, number] => [r, g, b]), roadHeight: 0,
});
const {scene,...audioRows}=nalatiAudioRows().audio;
export const AUDIO_SCENE: ReturnType<typeof nalatiAudioRows>['audio']['scene'] =scene;
const base = emptyShardfile({ slug: 'nalati-grasslands', name: 'Nalati Grasslands', author: 'Wildshard', saveRevision: 1, seed: 0x4a1a });
// G384: the creatures' navigation is the platform's WSNM row over the original bytes (generators/navigation.ts), and the
// ground's native lattice is query-only terrain (generators/terrain.ts at build time: no render tiles; the bound runtime keeps rendering
// and collision), both charged to the server's memory and the sim budget at their actual decoded cost.
// M2 (G518): the ground's source-owned L0 render tiles, bound by the runtime: the painted
// ground draws them in its own material behind the Debug row groundTiles; the files stay out of the sim budgets below
/** Explicit species costs supplied by an admitted source construction. */
export interface NalatiSpeciesProgramCosts {
  readonly program: { readonly script: { readonly module: string; readonly pages: number }; readonly bytes: string };
}

/** Explicit held executable charges from the same admitted source (no ABI-1 witness ships, WASM-HOST H13). */
export interface NalatiHeldProgramCosts {
  readonly program: NalatiSpeciesProgramCosts['program'];
  readonly stealthProgram: NalatiSpeciesProgramCosts['program'];
  readonly compiledBytes: number;
  readonly projectionPages: number;
}

const unknownRows = (value: unknown): value is readonly unknown[] => Array.isArray(value);
// Only unwrap the source envelope here. The existing full shard parser below
// admits every file, tile and props field with its unchanged defining schemas.
function renderRows(value: unknown): { files: readonly unknown[]; tiles: readonly unknown[]; props: object } {
  if (typeof value !== 'object' || value === null || !('version' in value) || value.version !== 1
    || !('files' in value) || !unknownRows(value.files) || !('tiles' in value) || !unknownRows(value.tiles)
    || !('props' in value) || typeof value.props !== 'object' || value.props === null || Array.isArray(value.props)) {
    throw new Error('Missing explicit render rows');
  }
  return { files: value.files, tiles: value.tiles, props: value.props };
}

/** Compose the complete header with caller-owned byte lengths; retain module deduplication and page charges.
 * Named source programs carry empty inline bytes; historical fixture transport is measured by its fixture owner. */
/** HA18 (lane elites): the wind elite's brain row, which the mounts compile made with his law folded in. */
function windBrainOf(programs: Pick<NalatiRidingPrograms, 'brain'>): NonNullable<NalatiRidingPrograms['brain']> {
  if (programs.brain === undefined) throw new Error('`elites` is on, but the mounts module folded no wind brain');
  return programs.brain;
}
/** HA18 (lane elites-2): Aqbars' brain row, folded into the mounts beside the wind's. */
/** HA18 (lane elites-3): Kokbori's brain row, folded into the mounts beside the other two. */
function howlerBrainOf(programs: Pick<NalatiRidingPrograms, 'howler'>): NonNullable<NalatiRidingPrograms['howler']> {
  if (programs.howler === undefined) throw new Error('`elites` is on, but the mounts module folded no howler brain');
  return programs.howler;
}
/** HA18 (lane elites-4): argymaq's brain row, folded into the mounts beside the other three. */
function herdBrainOf(programs: Pick<NalatiRidingPrograms, 'herd'>): NonNullable<NalatiRidingPrograms['herd']> {
  if (programs.herd === undefined) throw new Error('`elites` is on, but the mounts module folded no herd brain');
  return programs.herd;
}
function pouncerBrainOf(programs: Pick<NalatiRidingPrograms, 'pouncer'>): NonNullable<NalatiRidingPrograms['pouncer']> {
  if (programs.pouncer === undefined) throw new Error('`elites` is on, but the mounts module folded no pouncer brain');
  return programs.pouncer;
}

/** HOST-AUDIT HA18 (lane enc-home): the encounter rows with their stands (none off) and their fight files at home. */
function withStands<Row>(rows: Row[], stands: ReadonlyMap<string, unknown>): Row[] {
  // read by `id`: the candidate leg's exact types see some encounter rows as plain records
  return withFightFiles(rows.map(fight => {
    const id: unknown = typeof fight === 'object' && fight !== null ? Reflect.get(fight, 'id') : undefined, stand = typeof id === 'string' ? stands.get(id) : undefined;
    return stand === undefined ? fight : { ...fight as object, stand } as Row;
  }));
}
export function nalatiShardfileRows(species: NalatiSpeciesProgramCosts, held: NalatiHeldProgramCosts, render: unknown,
  queryTerrain: Omit<BakedQueryTerrain, 'assets'>, navigation: Awaited<ReturnType<typeof nalatiNavigationProgram>>, kokpar: Pick<NalatiKokpar, 'program' | 'course' | 'compiled'>, ridingPrograms: Pick<NalatiRidingPrograms, 'approach' | 'breaking' | 'riding' | 'compiled' | 'brain' | 'pouncer' | 'howler' | 'herd'>, titanProgram: NalatiTitanPrograms, weather: Pick<NalatiWeather, 'rows' | 'channels'>, admission: NalatiAdmission, charge: Pick<NalatiCharge, 'script' | 'bytes' | 'compiled'>, programByteLength: (program: NalatiSpeciesProgramCosts['program']) => number, creatureLooks?: CreatureLookRows, guestProjection?: unknown, asset?: (bytes: Uint8Array) => string, grassCover?: NalatiGrassCover, postRows?: NalatiPostRows, chapters?: NalatiChapterTable): ReturnType<typeof parseShardfile> {
  const weatherDecision = weather.rows, weatherChannels = weather.channels.weather, herdChannels = weather.channels.herd;
  const pasture = titanProgram.wind;
  const files = [...navigation.files, ...queryTerrain.files, ...grassCover === undefined ? [] : [grassCover.file]].sort((a, b) => a.hash.localeCompare(b.hash));
  const resident = files.reduce((sum, file) => sum + file.decoded, 0);
  const renderTiles = parseShardfile({ ...base, ...renderRows(render) });
  if (!Number.isSafeInteger(species.program.script.pages) || species.program.script.pages < 1) throw new Error('Invalid species program costs');
  if (!Number.isSafeInteger(held.compiledBytes) || held.compiledBytes < 0
    || [held.projectionPages, held.program.script.pages, held.stealthProgram.script.pages].some(pages => !Number.isSafeInteger(pages) || pages < 1)) throw new Error('Invalid held program costs');
  const programs = [held.program,held.stealthProgram,species.program,weatherDecision,kokpar.program,kokpar.course, admission, pasture, titanProgram.attack,titanProgram.fire,titanProgram.wind,titanProgram.rules, ridingPrograms.approach, ridingPrograms.breaking, ridingPrograms.riding, charge];
  const programBytes = programs.filter((program,index,all)=>all.findIndex(entry=>entry.script.module===program.script.module)===index).reduce((sum, program) => { const bytes=programByteLength(program); if(!Number.isSafeInteger(bytes)||bytes<0)throw new Error('Invalid program byte cost'); return sum+bytes; }, weatherDecision.compiled.bytes+kokpar.compiled.bytes+(kokpar.compiled.courseBytes??0)+charge.compiled.bytes);
  // No ABI-1 witness ships (WASM-HOST H13); account for the one selected v2
  // module, shared by attack/rules in the original construction scope.
  const projection = titanModuleV2(titanProgram);
  const ridingProjection=ridingPrograms.approach.v2;
  const pastureProjection=pasture.v2;
  const admissionProjection=admission.v2;
  const programMemory = programs.reduce((sum, program) => sum + program.script.pages * 65536 * 2, programBytes)
    + titanProgram.compiled.attack.bytes + projection.artifact.pages * 65536 * 2
    + held.compiledBytes + held.projectionPages * 65536 * 2
    + ridingPrograms.compiled.bytes+ridingProjection.artifact.pages*65536*2
    + titanProgram.compiled.pasture.bytes+pastureProjection.artifact.pages*65536*2
    + admission.compiled.bytes+admissionProjection.artifact.pages*65536*2;
  // the creature, elite and Titan view modules (behaviour/creatureViews.as, eliteViews.as, titanView.as, titanFireView.as, titanWhirlsView.as): their live and last-good pages on the client
  const viewMemory = NALATI_VIEW_PAGES * 65536 * 2;
  const lookFiles = creatureLooks?.files ?? [];
  const lookResident = lookFiles.reduce((sum, file) => sum + file.decoded + file.gpu, 0);
  const lookWire = lookFiles.reduce((sum, file) => sum + file.compressed, 0);
  return parseLowered({ ...base,
    navigation: navigation.navigation, terrain: queryTerrain.terrain, files: [...files, ...renderTiles.files, ...lookFiles].sort((a, b) => a.hash.localeCompare(b.hash)), critical: [...navigation.critical, ...queryTerrain.critical, ...grassCover === undefined ? [] : [grassCover.file.hash]],
    library: [...base.library, ...creatureLooks?.library ?? []],
    // ONE-FORMAT OF30: the balbal's declared row carries the night riders' guest projection (format fbbd778c)
    // HOST-AUDIT HA27: Nalati's day is its own world/days row (the forest-weather sky clock's), so the engine needs no
    // clock fallback
    // HOST-AUDIT HA18 (switch `king`): the Golden King's encounter row, his brain, floor and driven hazards, and the
    // strike rows they name (goldenKingBrain.ts)
    // HA18 (switch `titan`, needs `king`): the Storm Titan's `storm-titan` encounter row, his brain over titan's module, and
    // the strike rows the brain names (titanBrain.ts)
    // HA18 (switch `timed`, lane nal-fights-2): the night patrol's encounter, its bodiless brain folded into weather's module
    // HA18 (switch `elites`, lane elites): the wind elite's encounter, his brain folded into the mounts module (windBrain.ts)
    // HOST-AUDIT HA18 (lane enc-home, `encounters` on): each fight's encounter row carries its host's stand, and every
    // fight file it names is at its folder home
    ...haPort('king') || haPort('timed') || haPort('elites') ? { encounters: withStands([...base.encounters, ...haPort('king') ? [...kingRows().encounters, ...titanRows(titanProgram).encounters] : [],
      ...haPort('timed') ? [timedEncounter(timedProductBrain(weatherNames()))] : [], ...haPort('elites') ? [windEncounter(windBrainOf(ridingPrograms)), aqbarsEncounter(pouncerBrainOf(ridingPrograms)), kokboriEncounter(howlerBrainOf(ridingPrograms)), argymaqEncounter(herdBrainOf(ridingPrograms))] : []], nalatiFightStands(pasture, admission)) } : {},
    rows: { ...base.rows, days: [...base.rows.days, nalatiDaysRow()], ...haPort('king') || haPort('elites') ? { strikes: [...base.rows.strikes, ...haPort('king') ? [...goldenKingStrikes(nalatiGoldenKingRows()), ...titanRows(titanProgram).strikes] : [], ...haPort('elites') ? [windStrike(), ...aqbarsStrikes(), ...kokboriStrikes()] : []] } : {},
      // HOST-AUDIT HA9 (switch `weather`): the steppe sky's climate row, its program Nalati's (climateProgram.ts)
      ...haPort('weather') ? { weather: [...base.rows.weather, nalatiClimateRow()] } : {}, species: [...base.rows.species, ...withGuestProjection(creatureLooks?.species ?? [], guestProjection)], looks: [...base.rows.looks, ...creatureLooks?.looks ?? []] },
    // HOST-AUDIT HA15 (switch `camps`): each herd of the boot rows is one camp with a point per body
    // HOST-AUDIT HA15 (switch `creatures`, lane ha15-5): the camps declare the page herd (`herd`), so no plan row stands it
    creatures: { ...creatureLooks !== undefined && haPort('camps') ? { ...base.creatures, ...herdCamps(), population: CAMP_POPULATION }
      : { ...base.creatures, spawns: creatureLooks === undefined ? [] : nalatiDeclaredBootSpawns() }, ...haPort('creatures') ? { herd: nalatiPageHerd() } : {} },
    tiles: renderTiles.tiles, props: renderTiles.props,
    // HOST-AUDIT HA10 (switch `water`): the Kunes is a declared stream body, paired with its `world.water` draw row by id
    ...haPort('water') ? { water: [nalatiRiverBody(), ...base.water] } : {},
    // HOST-AUDIT HA28 (switch `hud`): the day badge as the `ui/ui` row format's ha28-hud-rows writes for `hud.dayBadge`
    // (a clock readout in the mini slot, the map's sun or moon); the manifest flag stays until the D step
    ...haPort('hud') || haPort('panels') ? { widgets: [...base.widgets ?? [], ...haPort('hud') ? [NALATI_DAY_READOUT] : [], ...haPort('panels') ? [nalatiFindsPanel()] : []] } : {},
    // DL17 (G1000, G872): the level is complete at control: the entered cell attaches every fine tile before control and
    // none retires in play
    ring: 'cell',
    // ONE-FORMAT OF31h3: the awake cost, engine's measured SC8 table (v0.1.19): 2.741 ms per tick with one player
    serverBudget: { ...base.serverBudget, awakeMicros: 2741, memory: base.serverBudget.memory + resident + programMemory },
    budgets: { ...base.budgets, tier: 'large', library: { ...base.budgets.library, resident: base.budgets.library.resident + viewMemory + lookResident, compressed: base.budgets.library.compressed + lookWire }, sim: { resident: files.reduce((sum, file) => sum + file.decoded + file.gpu, 0) + programMemory, compressed: files.reduce((sum, file) => sum + file.compressed, 0) + programBytes + held.compiledBytes + ridingPrograms.compiled.bytes+titanProgram.compiled.pasture.bytes+admission.compiled.bytes } },
    look: { ...base.look, ...haPort('looks') ? { style: postRows === undefined ? nalatiLookStyle() : nalatiStyleWithChain(postRows.chain) } : {}, ...postRows === undefined ? {} : { post: postRows.post, painted: postRows.painted }, materials: { ...base.look.materials, ...Object.fromEntries(Object.entries({ ...lookGraphs, ...presentationGraphs, 'nalati-sky-dome': skyDome }).map(([id, graph]) => [id, { family: 'graph' as const, graph }])), ...haPort('looks') ? { terrain: nalatiGroundColour() } : {} },
      // HOST-AUDIT HA20: the baked grass the senses' field cover reads (grassCover.ts)
      ...grassCover === undefined ? {} : { fields: [grassCover.field] } },
    accent: 'ember', runtime: { kind: 'client-plan', cost: NALATI_RUNTIME_COST, binds: ['quests', 'ledger', 'state', 'items', 'spawns', 'modes', 'clientChannels', 'terrain', 'props'], spawns: NALATI_RUNTIME_SPAWNS },
    clientChannels: compactChannels([...Object.values(SPECIES_POSES).flatMap(pose => parseClientChannels(pose.programs)),...kingPose.programs,...herdChannels.clientChannels,...weatherChannels.clientChannels,...Object.values(peoplePrograms).flat()]),
    modes: ecology.modes, quests: {...questContent.quests,achievements:NALATI_FEATS,...haPort('panels')?nalatiFindsBook(questContent.quests.flags):{},
      // HOST-AUDIT HA19 (lane nal-quests, switch `quests`): the chapter view's rows, where its three files stood
      ...chapters}, ledger: parseLedgerRules(NALATI_LEDGER), state: NALATI_STATE, items: nalatiItems(kokpar), audio: {...audioRows,sceneFile:AUDIO_SCENE_FILE}, spawn: NALATI_SPAWN,
    edge: { north: row('north'), east: row('east'), south: row('south'), west: row('west') } }, asset);
}

/** ONE-FORMAT OF30: the declaration with its material graphs lowered to graph files first (the build's own D74 step, which
 *  runs after this parse), so the declared creature skins fit the 100,000 JSON nodes; with no `asset` it parses as it is. */
function parseLowered(declaration: Parameters<typeof parseShardfile>[0], asset: ((bytes: Uint8Array) => string) | undefined): ReturnType<typeof parseShardfile> {
  const post = withoutPostRows(declaration), { held, rest } = withoutColourGraphs(post.rest);
  if (asset === undefined) return withPostRows(withColourGraphs(parseShardfile(rest), held), post.held);
  const lowered = lowerMaterialGraphs(rest);
  for (const [hash, bytes] of lowered.assets) if (asset(bytes) !== hash) throw new Error('Material graph file identity differs');
  return withPostRows(withColourGraphs(parseShardfile(lowered.declaration), held), post.held);
}

/** Lane ha7-4 (`looks`): look/post.json's rows (format 0.118: a lowered `look.post` pass, `look.painted`, and the style
 *  chain whose graph pass names that pass) are held out of format 0.114's parse, which has no field for `lowering` or
 *  `painted` and would refuse a chain naming a held pass, and put back as written; the build's own admission checks
 *  them. Off, there are none and nothing changes. */
type PostHeld = { readonly post: unknown; readonly painted: unknown; readonly chain: unknown } | undefined;
function withoutPostRows(declaration: Parameters<typeof parseShardfile>[0]): { held: PostHeld; rest: Parameters<typeof parseShardfile>[0] } {
  const look: unknown = Reflect.get(declaration as object, 'look');
  if (typeof look !== 'object' || look === null || !('painted' in look)) return { held: undefined, rest: declaration };
  const { post, painted, style, ...kept } = look as { post?: unknown; painted?: unknown; style?: { chain?: unknown } };
  const { chain, ...light } = style ?? {};
  return { held: { post, painted, chain }, rest: { ...declaration as object, look: { ...kept, ...style === undefined ? {} : { style: light } } } };
}
function withPostRows(shard: ReturnType<typeof parseShardfile>, held: PostHeld): ReturnType<typeof parseShardfile> {
  if (held === undefined) return shard;
  const look = { ...shard.look, post: held.post, painted: held.painted, ...shard.look.style === undefined ? {} : { style: { ...shard.look.style, chain: held.chain } } };
  return { ...shard, look: look as typeof shard.look };
}

/** Lane ha7-3 (`looks`): a lowered colour graph (`look.materials` `terrain`, format 0.118) stays inline: the pinned sdk's
 *  graph lowering would file it without its `lowering`, and format 0.114's parse has no field for it. It is held out of
 *  both and put back as written; the build's own admission checks it. Off, there is none and nothing changes. */
function withoutColourGraphs(declaration: Parameters<typeof parseShardfile>[0]): { held: Record<string, unknown>; rest: Parameters<typeof parseShardfile>[0] } {
  const look: unknown = Reflect.get(declaration as object, 'look'), materials: unknown = typeof look === 'object' && look !== null ? Reflect.get(look, 'materials') : undefined;
  if (typeof materials !== 'object' || materials === null) return { held: {}, rest: declaration };
  const entries = Object.entries(materials), lowered = (entry: unknown): boolean => typeof entry === 'object' && entry !== null && 'lowering' in entry;
  const held = Object.fromEntries(entries.filter(([, entry]) => lowered(entry)));
  if (Object.keys(held).length === 0) return { held, rest: declaration };
  return { held, rest: { ...declaration as object, look: { ...look as object, materials: Object.fromEntries(entries.filter(([, entry]) => !lowered(entry))) } } };
}
function withColourGraphs(shard: ReturnType<typeof parseShardfile>, held: Record<string, unknown>): ReturnType<typeof parseShardfile> {
  return Object.keys(held).length === 0 ? shard : { ...shard, look: { ...shard.look, materials: { ...shard.look.materials, ...held } as typeof shard.look.materials } };
}

/** OF30: a fresh balbal row with the guest projection; every other row as it is. */
function withGuestProjection<T extends { readonly kind: string }>(species: readonly T[], projection: unknown): T[] {
  const out: T[] = [];
  for (const entry of species) out.push(entry.kind === 'balbal' && projection !== undefined ? { ...entry, projection } : entry);
  return out;
}

// oxlint-disable-next-line import/no-default-export -- Offline callers supply the same explicit admitted species costs.
export default nalatiShardfileRows;
