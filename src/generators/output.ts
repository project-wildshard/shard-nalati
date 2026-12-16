import { NALATI_PAINTERLY } from './painterlyStyle';
import { NALATI_CLIMATE_FILE, nalatiClimateFile } from './climateProgram';
import { NATIVE_ASSEMBLY_DATA_SCHEMA } from '@wildshard/format/nativeAssembly';
import { nalatiWeatherProgram, type NalatiWeather } from './weatherProgram';
import { nalatiSpawnPackLateNames } from './spawnPackDemand';
import { nalatiRenderTileProgram } from './renderTileProgram';
import {grassChannelBytes} from './grassRows';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import type { ProjectOutput } from '@wildshard/sdk/projectOutput';
import { nalatiOutputInputs } from './outputInputs';
import { nalatiSpeciesProgram } from './speciesProgram';
import { nalatiHeldSource, type NalatiHeldRows } from './heldMetadata';
import type { NalatiSpeciesSourceInputs } from './speciesPreparation';
import { nalatiModelPartsProgram } from './modelPartsProgram';
import { nalatiPaintedAtlasFile, nalatiPaintedGeometryFile, nalatiPaintedBindings, nalatiPaintedModelNames, nalatiLatePaintedNames, nalatiLateCatalogueNames, nalatiLateSupportNames, nalatiLateDressingNames, nalatiLateHeldNames, nalatiLateFigureNames, nalatiLateGrassNames, nalatiDeferredCatalogueScene } from './modelBindings';
import { nalatiQuestProp } from './questProp';
import { nalatiBalbalSpecimen } from './balbalSpecimen';
import modelMetrics from '../data/modelMetrics.json' with { type: 'json' };
import { nalatiBakeBlob } from './placeBlobProgram';
import { nalatiPlacesProgram } from './placesProgram';
import { nalatiNativeShelters } from './shelters';
import { nalatiRuntimeRows } from './runtimeRows';
import { nalatiDecorativeProgram } from './decorativeProgram';
import { nalatiDressingProgram } from './dressingProgram';
import {AUDIO_SCENE as audioSceneInput, NALATI_SPAWN} from './shardfile';
import { startPost } from '@wildshard/sdk/places';
import { goldenKingPost } from './goldenKingBrain';
import { titanFightRows, titanPost } from './titanBrain';
import { timedPost } from './timedBrain';
import { windPost } from './windBrain';
import { aqbarsPost } from './aqbarsBrain';
import { kokboriPost } from './kokboriBrain';
import { argymaqPost } from './argymaqBrain';
import { nalatiPhysicsSources } from './physics';
import { nalatiPopulationMetadataBlob } from './populationMetadata';
import { nalatiScriptSections } from './scriptInventory';
import worldUpdates from '../data/worldUpdates.json' with {type:'json'};
import { HeldSlotsSchema } from '@wildshard/format/heldArms';

import { CreatureGuestSchema } from '@wildshard/format/speciesBookRows';
import { PackedCreatureLooksSchema } from '@wildshard/format/speciesLooks';
import { wireProgram } from './returnProgramRows';
import practiceCard from '../data/practiceCard.json' with { type: 'json' };
import { nalatiRidingSession } from './clientRiding';
import { nalatiMountedFigure } from './mountedFigure';
import { nalatiPoiPaintProgram } from './poiPaintProgram';
import { nalatiGeographyProgram } from './geographyProgram';
import { CAIRN, EAGLE_ROCK } from './layout';
import crowdProjection from '../data/crowdProjection.json' with {type:'json'};
import crowdView from '../data/crowdView.json' with { type: 'json' };
import { heldName, nalatiHeldSlots, nalatiHeldSlotsDocument } from './heldArms';
import { buildEliteEntryPageRows } from './eliteEntryRows';
import { nalatiStrikeRows, nalatiGoldenKingRows } from './kurganRows';
import { strike } from '@wildshard/sdk/species';
import { nalatiFindsCatalogue } from './finds';
import { coverSpecimenBlobs, nalatiCoverProgram } from './coverSpecimens';
import type { NalatiCover } from './coverBake.mjs';
import { TREE_SET } from './treeSet';
import { DRESSING_CONTACT_SOURCES, DRESSING_ATLAS_SOURCES, dressingCragDecoded, dressingSceneBlobs, nalatiDressingSpecimens } from './dressingScene';
import * as v from 'valibot';
import { makeCarriedQuestRows } from './carriedQuest';
import { nalatiCarriedFromPlaces, nalatiChapterTable, nalatiChapterViewRow, type NalatiChapterTable } from './chapterTable';
import { registeredJsonSchema } from '@wildshard/sdk/formatJsonSchema';



import strings from '../data/strings.json' with {type:'json'};
import skinFinishes from '../data/skinFinishes.json' with { type: 'json' };
import { nalatiDressingPlacementBlobs } from './dressingSchemas';
import { nalatiDressingPages, nalatiPagedDressingRows } from './dressingPages';
import { nalatiDressingPlacementProgram } from './dressingPlacementProgram';
import { nalatiNightRows, nalatiTimedEncounters } from './nightRows';
import { nalatiSimReads, type NalatiSimReadRow } from './simReads';
import { nalatiRidingProgram, ridingModuleOptions, NALATI_RIDING_MODULE } from './ridingProgram';
import type { NalatiRidingPrograms } from './ridingRows.mjs';
import arenaRoom from '../data/bossArenaRoom.json' with { type: 'json' };
import arenaView from '../data/kurganView.json' with { type: 'json' };
import arenaFire from '../data/arenaFire.json' with { type: 'json' };
import { horseCourseRows } from './courseScene';

import { NALATI_CHARGE_MODULE, type NalatiCharge } from './chargeRows';
import { nalatiChargeProgram, type NalatiChargeProgram } from './chargeProgram';
import { NALATI_ECOLOGY as ecology } from './ecology.mjs';
import { nalatiAdmissionProgram, nalatiAdmissionBlobs, type NalatiAdmission } from './admissionProgram';
import { NALATI_PASTURE_MODULE, NALATI_TITAN_MODULE, titanModuleV2, type NalatiTitanPrograms } from './stormTitanRows.mjs';
import { nalatiTitanProgram, type NalatiTitan } from './stormTitanProgram';
import { NALATI_PLACE_SETS } from './placeSets';
import terrainScene from '../data/terrainScene.json' with { type: 'json' };
import oliveColour from '../data/oliveColour.json' with { type: 'json' };
import { EXPLORER_CATALOGUE } from './explorerCatalogue';
import { nalatiRifleRows } from './rifleRows';
import { nalatiRigFile } from './rigSources';
// HOST-AUDIT HA14 (switch `held`): the engine installs the finishes and the ranged feel from their rows
import { AUDIO_SCENE_FILE, cloudSpecimenFile, coverBook, dressingBook, gearBook, haPort, populationFieldFile, scatterPage, scenesPlanRows, shapeBookFile, waterFile, weatherFxFile, withShapeBook } from './haPorts';
import { nalatiRoadTags } from './rideRows';
import { emitPlatformSections } from '@wildshard/sdk/platformSections';
import type { PlatformDataSectionName } from '@wildshard/format/platformDataSections';
import chapterStory from '../data/chapterStory.json' with { type: 'json' };
import { parseChapterStoryPresentation } from '@wildshard/format/questStory';
import { nalatiTamingPoseFiles } from './tamingPoseRows';
import { nalatiSpearPool, SPEAR_POOL_NAME, type SpearPoolRows } from './spearPool';
import { nalatiHeadlessAssembly } from './nativeGroups';
import * as titanFight from './stormTitanFight';
import { titanGeometryRows } from './stormTitanGeometry';
import { nalatiSabrePool, SABRE_POOL_NAME } from './sabrePool';
import { nalatiPersistenceRows } from './persistence';
import { bakeSheepBody } from './sheepBody';
import { NALATI_WILDLIFE_ROW, creatureBookName, crowdFile, crowdNames, populationNames, withLookBones } from './speciesSim';
import questContent from '../data/questContent.json' with {type:'json'};
import { nalatiKokparProgram } from './kokparProgram';
import type { NalatiKokpar } from './kokparRows';
import chapterView from '../data/chapterView.json' with { type: 'json' };
import { peopleRows as peopleFrames } from './peopleRows.mjs';
import { nalatiPeopleBlobs } from './peopleBake';
import { nalatiTerrainSceneProgram } from './terrainSceneProgram';
import { nalatiMap } from './mapProgram';
import { nalatiCragRockProgram } from './cragRockProgram';
import { nalatiPhoneCragBank, NALATI_PHONE_CRAG_FILE } from './cragRockRows';
import { nalatiSprucePool, SPRUCE_POOL_NAME } from './sprucePool';
import { ChapterViewSchema } from '@wildshard/format/questPageComposition';
import namePanel from '../data/namePanel.json' with {type:'json'};
import { parsePanelDefinition } from '@wildshard/format/panelTemplate';
import weatherPhases from '../data/weather.json' with {type:'json'};
import { WATER_SURFACE } from './waterStrips';
import { parseWeatherProgram } from '@wildshard/format/weatherProgram';
import { ForestWeatherSchema } from '@wildshard/format/forestWeather';
import { nalatiWeatherPage } from './weatherPage';
import { nameBlob, emitNamedBlobs, serverBlob, type NamedBlob, type ServerBlob } from '@wildshard/sdk/blobs';
import { nalatiHostSections, nalatiServerFiles } from './nativeServer';
import { decisionContract } from '@wildshard/format/decisionFrameV2';
import { SCRIPT_V2_REVISIONS } from '@wildshard/format/scriptAdmissionV2';
import { nalatiViewModules, nalatiViewSection } from './viewPrograms';
import { nalatiCreatureViews } from './creatureViews';
import { nalatiEliteViews } from './eliteViews';
import { nalatiTitanView } from './titanView';
import { nalatiTitanFireView } from './titanFireView';
import { nalatiTitanWhirlsView } from './titanWhirlsView';
import { encodeCanonicalJson, hashImmutableBytes } from '@wildshard/sdk/immutable';
import worldAssembly from '../data/worldAssembly.json' with { type: 'json' };
import { FixedDrawRowsSchema } from '@wildshard/format/fixedDraws';
import { nalatiNamedPlaceDraw } from './placeWire';
import { nalatiPostLook, nalatiPostRows } from './postRows';
import campMaterials from '../data/campMaterials.json' with { type: 'json' };
import { nalatiBootProgram } from './bootProgram';
import campCatalogue from '../data/campCatalogue.json' with { type: 'json' };
import { nalatiGrassBake, type NalatiGrass } from './grassBake.mjs';
import { nalatiSenses } from './grassCover';
import geographyRows from '../data/geographySources.json' with {type:'json'};

/** A registered JSON file's schema, by a name a switch picks (the candidate leg reads the lookup as maybe absent). */
const namedSchema = (name: string): NonNullable<ReturnType<typeof registeredJsonSchema>> => {
  const schema = registeredJsonSchema(name);
  if (schema === undefined) throw new Error(`Unregistered named JSON: ${name}`);
  return schema;
};

const strikes = nalatiStrikeRows(), kingData = nalatiGoldenKingRows();

const sheepBody = bakeSheepBody();
/** Author weather once; page and native owners consume the same admitted numeric program. */
const titanGeometry = titanGeometryRows();
const cloudSpecimen = { name: 'storm-titan', pose: { rise: 1, bend: 0, kneel: 0, raise: .2, castL: 0, stride: 0, heartOpen: 0 }, ports: { place: { ...titanFight.TITAN_ARENA.titan, ground: { heightAt: [CAIRN.x, CAIRN.z] } } }, ...Object.fromEntries(['phone', 'desktop'].map(tier => [tier, { ...titanGeometry.body, geometry: { ...titanGeometry.body.geometry, eyes: titanGeometry.eyes }, poses: titanGeometry.poses, puffs: { ...titanGeometry.body.puffs, rows: (tier === 'phone' ? titanGeometry.phone : titanGeometry.desktop).puffs } }])) };
const postLook = nalatiPostLook;
// the shape book (carvings, trophies, arena parts, ghost riders, painted places): its fixed draws, read by the world
const rifle = nalatiRifleRows();
/** The chapter rows naming the compiled round program (GR6: kokparProgram.ts). */
const chapterContentOf = (kokpar: NalatiKokpar): { figures: typeof peopleFrames; npcs: typeof questContent.npcs; places: typeof questContent.places; program: NalatiKokpar['program']; view: typeof chapterView } => {
  const content = { figures: peopleFrames, npcs: questContent.npcs, places: questContent.places, program: kokpar.program, view: chapterView };
  v.parse(ChapterViewSchema, content); return content;
};
/** HOST-AUDIT HA19 (lane nal-quests, switch `quests`): the quest table's chapter rows, holding what the three files hold
 *  off: the view, its chapters' presentation, and the goat from the places bake (cached: the output step's own). */
export async function nalatiChapterRows(ctx: ProjectGenerationContext, kokpar: NalatiKokpar): Promise<NalatiChapterTable> {
  const carried = nalatiCarriedFromPlaces(await nalatiPlacesProgram(ctx, 'i3'), campCatalogue, campMaterials, kokpar);
  return nalatiChapterTable({ content: chapterContentOf(kokpar), story: parseChapterStoryPresentation(chapterStory), carried });
}
// H13: the weather program runs its v2 module alone; no ABI-1 witness ships (sdk 0.9.19)
const weatherModule = (weather: NalatiWeather): NamedBlob => { const projection = weather.rows.v2.artifact; return nameBlob('behaviour/nalati.weather.wasm', 'wasm', weather.binary, { critical: true,
  script: { abi: 2, lane: 'project', pages: projection.pages, ioBytes: projection.ioBytes, compilerRevision: SCRIPT_V2_REVISIONS.compiler, admissionRevision: SCRIPT_V2_REVISIONS.admission } }); };
/** ONE-FORMAT OF30: the flock's own rig, its desktop file (the phone tier reads its `.phone` twin), no rigged-hull family. */
const SHEEP_RIG = nalatiRigFile('sheep', 'desktop');
/** ONE-FORMAT OF30: the generated looks with no `hulls` flag (the frozen species file keeps it): every creature draws from
 *  its declared skin, never a rigged-hull family. */
function withoutHullFlags(looks: unknown): unknown {
  const rows: unknown = typeof looks === 'object' && looks !== null ? Reflect.get(looks, 'rows') : undefined;
  if (!Array.isArray(rows)) throw new Error('Missing species look rows');
  return { ...looks as object, rows: rows.map((row: unknown) => {
    if (typeof row !== 'object' || row === null) return row;
    const { hulls: _hulls, ...rest } = row as Record<string, unknown>;
    return rest;
  }) };
}
interface SpeciesEmissionRows { crackBytes: readonly number[]; looks: unknown; presentation: unknown }
const emitSpeciesOutput = (speciesRows: SpeciesEmissionRows, { held: heldWeapons }: NalatiHeldRows, mounted: ReturnType<typeof nalatiMountedFigure>, cover: NalatiCover, grass: NalatiGrass, spear: SpearPoolRows, kokpar: NalatiKokpar, ridingPrograms: NalatiRidingPrograms, titanProgram: NalatiTitanPrograms, weatherSource: NalatiWeather, admissionInput: NalatiAdmission, nativeShelters: [number, number, number][], bowPage: unknown) => {
  const { compiled: _weatherCompiled, ...weatherDecision } = weatherSource.rows, weatherPresentation = weatherSource.channels.weather;
  const pasture = titanProgram.wind, headlessAssembly = nalatiHeadlessAssembly(pasture, admissionInput);
  const {polearm:_polearm,blade:_blade,programs:_programs,program:_program,compiled:_compiled,...weaponPower}=heldWeapons;
  const sabre=nalatiSabrePool();
  return emitNamedBlobs([...grassChannelBytes().map(row=>nameBlob(row.name,'bin',row.bytes,{decoded:row.decoded})),nameBlob(AUDIO_SCENE_FILE,'json',new TextEncoder().encode(encodeCanonicalJson(audioSceneInput)),{critical:true,jsonSchema:registeredJsonSchema('audio/scene.json')}),nalatiPopulationMetadataBlob(),...haPort('looks')?[]:[nameBlob('look/post.json','json',new TextEncoder().encode(encodeCanonicalJson(postLook(grass.rows))), { jsonSchema: registeredJsonSchema('look/post.json') })],nameBlob(populationFieldFile(),'json',new TextEncoder().encode(encodeCanonicalJson(headlessAssembly.constants.nativeField)),{jsonSchema:registeredJsonSchema('world/meadow.json')}),...haPort('mounts')?[]:[nameBlob('riding/session.json','json',new TextEncoder().encode(encodeCanonicalJson(nalatiRidingSession(ridingPrograms))),{jsonSchema:registeredJsonSchema('riding/session.json')})],nameBlob(populationNames().table,'json',new TextEncoder().encode(encodeCanonicalJson(headlessAssembly.constants.pageWildlife)),{jsonSchema:namedSchema(populationNames().table)}),...haPort('mounts')?[]:[nameBlob('riding/mounted-figure.json','json',new TextEncoder().encode(encodeCanonicalJson(mounted)),{jsonSchema:registeredJsonSchema('riding/mounted-figure.json')})],nameBlob(cloudSpecimenFile(),'json',new TextEncoder().encode(encodeCanonicalJson(cloudSpecimen)),{jsonSchema:registeredJsonSchema('models/cloud-specimen.json')}),nameBlob('combat/timed-encounters.json','json',new TextEncoder().encode(encodeCanonicalJson(nalatiTimedEncounters({script:weatherDecision.script,bytes:weatherDecision.bytes,v2:weatherDecision.v2},{strike: strike(strikes.arrow),tags:['creature.ghost-rider','feel.blow','cover.checked'],origin:'player'}))),{jsonSchema:registeredJsonSchema('combat/timed-encounters.json')}),...haPort('panels')?[]:[nameBlob('quests/finds.json','json',new TextEncoder().encode(encodeCanonicalJson(nalatiFindsCatalogue())),{jsonSchema:namedSchema('quests/finds.json')})],...coverSpecimenBlobs(cover),nameBlob(weatherFxFile(),'json',new TextEncoder().encode(encodeCanonicalJson({...weatherPresentation.presentation,sky:weatherPresentation.sky})), { jsonSchema: registeredJsonSchema('world/weather-fx.json') }),nameBlob(heldName('weapons/bow-page.json'),'json',new TextEncoder().encode(`${JSON.stringify(bowPage)}\n`),{jsonSchema:registeredJsonSchema('weapons/bow-page.json')}),nameBlob(heldName('weapons/rifle-page.json'),'json',new TextEncoder().encode(encodeCanonicalJson(rifle)),{jsonSchema:registeredJsonSchema('weapons/rifle-page.json')}),...haPort('quests')?[]:[nameBlob('quests/chapters.json', 'json', new TextEncoder().encode(encodeCanonicalJson(parseChapterStoryPresentation(chapterStory))), { jsonSchema: registeredJsonSchema('quests/chapters.json') })],nameBlob(heldName('weapons/spear.json'),'json',new TextEncoder().encode(encodeCanonicalJson({...spear,program:heldWeapons.programs.polearm,presentation:heldWeapons.polearm})),{jsonSchema:registeredJsonSchema('weapons/spear.json')}),nameBlob('combat/room-entry.json','json',new TextEncoder().encode(encodeCanonicalJson({room:{...arenaRoom,view:arenaView},encounter:{...kingData,definition:kingData.encounter,program:wireProgram(haPort('titan')?titanProgram.wind:titanProgram.attack)}})),{jsonSchema:registeredJsonSchema('combat/room-entry.json')}),nameBlob('combat/titan-fight.json', 'json', new TextEncoder().encode(encodeCanonicalJson({ arenaScript: titanFight.TITAN_HOST, king: kingData, programs: haPort('titan')?{wind:wireProgram(titanProgram.wind)}:{attack:wireProgram(titanProgram.attack),wind:wireProgram(titanProgram.wind)}, arenaRoom: { ...arenaRoom, view: arenaView }, arenaFire })),{jsonSchema:registeredJsonSchema('combat/titan-fight.json')}),nameBlob('combat/titan-geometry.json', 'json', new TextEncoder().encode(encodeCanonicalJson(titanGeometry)),{jsonSchema:registeredJsonSchema('combat/titan-geometry.json')}),nameBlob(heldName('weapons/sabre.json'),'json',new TextEncoder().encode(encodeCanonicalJson({...sabre.rows,program:heldWeapons.programs.blade,power:{...weaponPower,program:heldWeapons.programs.power},parts:heldWeapons.blade})),{jsonSchema:registeredJsonSchema('weapons/sabre.json')}),nameBlob(SABRE_POOL_NAME,'glb',sabre.glb),nameBlob('quests/persistence.json','json',new TextEncoder().encode(encodeCanonicalJson(nalatiPersistenceRows())),{jsonSchema:registeredJsonSchema('quests/persistence.json')}),nameBlob('actors/balbal-cracks.bin', 'bin', Uint8Array.from(speciesRows.crackBytes)),nameBlob(crowdNames().binary, 'bin', sheepBody.bytes),nameBlob(creatureBookName(),'json',new TextEncoder().encode(encodeCanonicalJson(v.parse(PackedCreatureLooksSchema,withLookBones(withoutHullFlags(speciesRows.looks) as { rows: unknown[] },speciesRows.presentation)))),{jsonSchema:namedSchema(creatureBookName())}),nameBlob(crowdNames().json, 'json', new TextEncoder().encode(encodeCanonicalJson(crowdFile({ page: { world: { guard: {projection:crowdProjection}, slug: 'nalati-grasslands', hull: SHEEP_RIG, bounds: [-250, 250, -250, 250], rows: ecology.flocks.world, view: crowdView, material: { rim: .8, bands: .85 } }, specimen: { slug: 'nalati-grasslands', hull: SHEEP_RIG, bounds: [-250, 250, -250, 250], rows: ecology.flocks.specimen, view: crowdView, material: { rim: .8, bands: .85 } } }, species: speciesRows.presentation, draws:[{slot:crowdNames().binary,file:crowdNames().binary,channels:[],baked:{...sheepBody.row,expand:false}}], pivots: sheepBody.pivots, parts: sheepBody.parts, radius: sheepBody.radius }))),{jsonSchema:namedSchema(crowdNames().json)}),...haPort('quests')?[]:[nameBlob('quests/content.json','json',new TextEncoder().encode(encodeCanonicalJson(chapterContentOf(kokpar))),{jsonSchema:registeredJsonSchema('quests/content.json')})],nameBlob('quests/panels.json', 'json', new TextEncoder().encode(encodeCanonicalJson({ name: parsePanelDefinition(namePanel) })), {jsonSchema:registeredJsonSchema('quests/panels.json')}),nameBlob('world/forest-weather.json','json',new TextEncoder().encode(encodeCanonicalJson(v.parse(ForestWeatherSchema,nalatiWeatherPage(nativeShelters)))),{jsonSchema:registeredJsonSchema('world/forest-weather.json')}),nameBlob('world/weather.json','json',new TextEncoder().encode(encodeCanonicalJson({weather:parseWeatherProgram(weatherPhases),reactions:weatherDecision})), { jsonSchema: registeredJsonSchema('world/weather.json') }),nameBlob(waterFile(),'json',new TextEncoder().encode(encodeCanonicalJson({ surface: WATER_SURFACE, terrain: terrainScene, placeSets: NALATI_PLACE_SETS, practice: horseCourseRows(kokpar.course) })),{jsonSchema:registeredJsonSchema('world/water.json')})]);
};
/** GR6: the riding build program's v2 module blob (critical; no ABI-1 witness ships, WASM-HOST H13). */
/** HOST-AUDIT HA3/HA27: the wildlife population's own plan row, the one the engine stood from the declared wildlife files
 *  when no row named it (published as `wildlife`, steering on the nav grid, before the creatures), so that fallback can go. */
export function nalatiRidingBlobs(riding: { programs: NalatiRidingPrograms; wasm: Uint8Array }): NamedBlob[] {
  return [nameBlob(NALATI_RIDING_MODULE, 'wasm', riding.wasm, ridingModuleOptions(riding.programs, SCRIPT_V2_REVISIONS))];
}
const tamingOf = (): ReturnType<typeof emitNamedBlobs> => emitNamedBlobs(nalatiTamingPoseFiles().map(rows => nameBlob('sim/taming-poses.json', 'json', new TextEncoder().encode(encodeCanonicalJson(rows)),{jsonSchema:registeredJsonSchema('sim/taming-poses.json')})));
// ABI1 witnesses are raw data dependencies, not additional executable modules (GR6: the build program's blobs).
export function nalatiTitanBlobs(titan: NalatiTitan): NamedBlob[] {
  return [
    nameBlob(NALATI_TITAN_MODULE, 'wasm', titan.titan.wasm, {critical:true,script:{abi:2 as const,lane:'project' as const,pages:titanModuleV2(titan.programs).artifact.pages,ioBytes:titanModuleV2(titan.programs).artifact.ioBytes,compilerRevision:SCRIPT_V2_REVISIONS.compiler,admissionRevision:SCRIPT_V2_REVISIONS.admission}}),
    nameBlob(NALATI_PASTURE_MODULE, 'wasm', titan.pasture.wasm, {critical:true,script:{abi:2 as const,lane:'project' as const,pages:titan.programs.wind.v2.artifact.pages,ioBytes:titan.programs.wind.v2.artifact.ioBytes,compilerRevision:SCRIPT_V2_REVISIONS.compiler,admissionRevision:SCRIPT_V2_REVISIONS.admission}})];
}
/** GR6: the charge build program's module blob (chargeProgram.ts), in the critical cohort. */
export function nalatiChargeBlob(charge: NalatiChargeProgram): NamedBlob {
  // WASM-HOST H13: the charge runs as an ABI v2 sim module; its contract is the decision frame's own
  return nameBlob(NALATI_CHARGE_MODULE, 'wasm', charge.wasm, { critical: true, script: decisionContract(charge.rows.script) });
}
/** The arsenal's slots document (heldArms.ts): with HOST-AUDIT HA14's `arms` on, `combat/items` `arms` say it and no
 *  document ships. */
export function nalatiHeldSlotsBlob(kokpar: NalatiKokpar): NamedBlob[] {
  if (haPort('arms')) return [];
  return [nameBlob('held/slots.json', 'json', new TextEncoder().encode(encodeCanonicalJson(nalatiHeldSlotsDocument(kokpar))), { critical: true, jsonSchema: registeredJsonSchema('held/slots.json') })];
}
function heldModule(held: NalatiHeldRows['held']): PhysicalOutput {
  const selected = held.program.v2.artifact;
  return {name:'behaviour/nalati.held-weapons.wasm',kind:'wasm',source:held.compiled.source,
    options:{critical:true,script:{abi:2,lane:'project',pages:selected.pages,ioBytes:selected.ioBytes,compilerRevision:SCRIPT_V2_REVISIONS.compiler,admissionRevision:SCRIPT_V2_REVISIONS.admission}}};
}
const geographySources=v.parse(v.array(v.object({name:v.string(),kind:v.literal('bin'),source:v.string(),options:v.object({decoded:v.pipe(v.number(),v.integer(),v.minValue(0))})})),geographyRows);
const shapeSourcesSchema = v.array(v.object({name:v.string(),kind:v.literal('bin'),source:v.string()}));
// N1b: the far ground's 16 L1 squares, two to a source-owned GLB: named files the painted ground reads
// beyond the 5 x 5 (game/looks/painterlyLook), not tile rows, so they spend none of the envelope's JSON node budget
const NALATI_L1_PAIRS=[0,1,2,3].flatMap(z=>[0,1].map(x=>({name:`world/terrain/ground-l1-${String(x)}-${String(z)}.glb`,kind:'glb' as const,source:`assets/world-terrain/ground-l1-${String(x)}-${String(z)}.generated.glb`})));
const audioFieldSources=Object.entries(audioSceneInput.fields.channels).map(([id,row])=>({name:row.data.file,kind:'bin' as const,source:`data/audio-${id}.bin`,options:{critical:true,decoded:row.count*4}}));
/** Keep the original intake order when fresh metadata supplies the existing shape locators. */
type PhysicalOutput = NonNullable<ProjectOutput['blobs']>[number];
const outputBlobs = <Floor extends NamedBlob>(shapeSources: readonly (PhysicalOutput | Floor)[], floors: readonly Floor[], carried: readonly (PhysicalOutput | Floor)[], carvings: readonly (PhysicalOutput | Floor)[], held: readonly (PhysicalOutput | Floor)[], render: readonly (PhysicalOutput | Floor)[], geography: readonly (PhysicalOutput | Floor)[], views: readonly (PhysicalOutput | Floor)[] = [], kokparModule: readonly (PhysicalOutput | Floor)[] = [], ridingModules: readonly (PhysicalOutput | Floor)[] = [], titanModules: readonly (PhysicalOutput | Floor)[] = [], admissionModules: readonly (PhysicalOutput | Floor)[] = [], chargeModules: readonly (PhysicalOutput | Floor)[] = []): readonly (PhysicalOutput | Floor)[] => [...chargeModules,...kokparModule,...audioFieldSources,...views,...nalatiPhysicsSources(),...geography,...DRESSING_CONTACT_SOURCES,...carried,...floors,...carvings,...DRESSING_ATLAS_SOURCES,...shapeSources,...titanModules,...held,...ridingModules,...admissionModules,{name:"practice/card.webp",kind:"image",source:"explore/playground-horse.webp"},...render];
/** Full original output template, with the defining species source supplied explicitly. */
export interface NalatiOutputRows {
  blobs: readonly PhysicalOutput[];
  platform: ReturnType<typeof emitPlatformSections>;
  namedFiles: ReturnType<typeof emitNamedBlobs>['files'][number][];
  assets: Map<string, Uint8Array>;
  late?: NonNullable<ProjectOutput['late']>;
  server?: readonly ServerBlob[];
}
/** HOST-AUDIT S52 (switch `debug`, lane gaps): the deprecated `debug.expose` rows go, as Driftwood's `debug` did. */
function planFeatures<Row extends { readonly kind: string }>(rows: readonly Row[]): Row[] {
  return scenesPlanRows(haPort('debug') ? rows.filter(row => row.kind !== 'debug.expose') : rows);
}
function outputRowsFrom(speciesRows: SpeciesEmissionRows, emitted: ReturnType<typeof emitSpeciesOutput>, heldRows: NalatiHeldRows, views: readonly NamedBlob[], kokpar: NalatiKokpar, ridingPrograms: NalatiRidingPrograms, titanProgram: NalatiTitanPrograms, weather: NalatiWeather, admissionInput: NalatiAdmission, charge: NalatiCharge, nativeShelters: [number, number, number][], simReads: readonly NalatiSimReadRow[] = []): NalatiOutputRows {
  const { cues: nightCues } = nalatiNightRows({ script: weather.rows.script, bytes: weather.rows.bytes, v2: weather.rows.v2 });
  const weatherBlob = weatherModule(weather);
  const taming = tamingOf(), headlessAssembly = nalatiHeadlessAssembly(titanProgram.wind, admissionInput);
  const { held: heldWeapons, stealth } = heldRows;
  return {blobs:outputBlobs<never>([], [], [], [], [heldModule(heldRows.held)], NALATI_L1_PAIRS, geographySources),platform:emitPlatformSections(new Map<PlatformDataSectionName, unknown>([['world/trees',TREE_SET],...haPort('king')?[['world/waypoints',{posts:[startPost(NALATI_SPAWN),goldenKingPost(nalatiGoldenKingRows()),...haPort('titan')?[titanPost(titanFightRows({wind:titanProgram.wind}))]:[],...haPort('timed')?[timedPost(NALATI_SPAWN)]:[],...haPort('elites')?[windPost(NALATI_SPAWN),aqbarsPost(NALATI_SPAWN),kokboriPost(NALATI_SPAWN),argymaqPost(NALATI_SPAWN)]:[]]}] as const]:[],...haPort('ride')?[['world/tags',nalatiRoadTags()] as const]:[],...(simReads.length===0?[]:[['sim/reads',simReads] as const]),['world/scenes',{version:1,libraries:[],materials:[],steps:[],dressing:{phone:dressingBook('phone'),desktop:dressingBook('desktop')}}],['ui/strings',strings],['client/plan',{version:1,features:planFeatures([{...practiceCard,file:waterFile()},{kind:'view.program',id:'creature-views',rows:nalatiCreatureViews(),module:'views/nalati.creature-views.wasm'},{kind:'view.program',id:'elite-views',rows:nalatiEliteViews(ecology.externalElites.map(row=>row.def.id)),module:'views/nalati.elite-views.wasm'},{kind:'view.program',id:'titan-view',rows:nalatiTitanView(),module:'views/nalati.titan-view.wasm'},{kind:'view.program',id:'titan-fire-view',rows:nalatiTitanFireView(),module:'views/nalati.titan-fire-view.wasm'},{kind:'view.program',id:'titan-whirls-view',rows:nalatiTitanWhirlsView(),module:'views/nalati.titan-whirls-view.wasm'},{kind:'audio.cues',id:'night',stage:'world',clock:'owner',rows:nightCues},{kind:'world.scenes'},{kind:'state.adventure',file:'quests/persistence.json',id:'progress',progress:true},{kind:'world.meadow',file:'world/meadow.json'},{kind:'world.assembly',native:{groups:'nalati.world'},rows:withShapeBook(worldAssembly)},{kind:'world.updates',rows:worldUpdates},{kind:'weather.forest',file:'world/forest-weather.json',owner:'nalati.weather',hud:true},{kind:'held.claims.prepare',id:'nalati.arsenal',source:{slots:'held/slots.json',library:gearBook()}},{kind:'held.claims.install',claims:'nalati.arsenal',preparation:'world'},{kind:'debug.expose',name:'harness.shard.nalati-grasslands',objects:['ride','wildlife']},{kind:'debug.expose',name:'nalati.boss',source:{kind:'arena-room',owner:'nalati.king'}},{kind:'debug.expose',name:'nalati.ghosts',source:{kind:'timed-riders',owner:'nalati.night'}},{kind:'debug.expose',name:'nalati.dressing',source:{kind:'dressing'}},...haPort('mounts')?[]:[{kind:'taming.entry',riding:'nalati.riding',publish:'riding',object:'ride'} as const],{kind:'arena-room.entry',owner:'nalati.titan',claims:'nalati.arsenal',reward:'naizagai',publish:'fight',equipment:'held-finishes'},{kind:'arena-room.entry',owner:'nalati.king',claims:'nalati.arsenal',reward:'goldenBow',publish:'arena'},{kind:'elite.entry',owner:'nalati.elites',adventure:'progress',body:'animals',rock:EAGLE_ROCK,taming:'riding'},...haPort('quests')?[]:[nalatiChapterViewRow()],{kind:'world.paths',rows:{id:'paths',name:'Paths'}},{kind:'world.dressing'},{kind:'strings.register'},{kind:'world.sets',rows:NALATI_PLACE_SETS},...haPort('looks')?[]:[{kind:'look.painterly',...NALATI_PAINTERLY} as const],{kind:'audio.scene'},{kind:'world.water',rows:[{id:'river',surface:WATER_SURFACE,geometry:'world/water.glb'}]},...haPort('mounts')?[]:[{kind:'riding.session',file:'riding/session.json',owner:'nalati.riding'} as const],{...(({file:_file,...entry})=>entry)(headlessAssembly.constants.eliteEntry),admission:populationNames().table,rows:buildEliteEntryPageRows()},headlessAssembly.constants.timedEntry,{kind:'stealth.entry',owner:'nalati.stealth',claims:'nalati.arsenal',riding:'nalati.riding',night:'nalati.night',bow:'bow',melee:'polearm',impactExclusion:4.5,debugRiding:'nalati.ride',frame:{id:'shard.nalati.stealth',after:['engine.population.wildlife'],before:['engine.creatures.update']}},...haPort('held')?[]:[{kind:'held.cosmetics'} as const,{kind:'held.ranged-feel'} as const],...haPort('panels')?[]:[{kind:'bag.finds',id:'nalati.finds',quest:'tulpar',file:'quests/finds.json'} as const],{kind:'content.catalogue',quests:true,finishes:false,weapons:[],ammunition:[],effects:[],compendiums:[],encounters:[]},...haPort('creatures')?[]:[NALATI_WILDLIFE_ROW]])}],['held/finishes',{order:[],rows:{},cards:[],extras:{},cosmetics:skinFinishes}],...nalatiScriptSections(heldWeapons.program.v2, kokpar, ridingPrograms, titanProgram, weather.rows, admissionInput, charge),['player/stealth',stealth],['actors/senses',nalatiSenses(stealth)],['view/modules',nalatiViewSection(views, SCRIPT_V2_REVISIONS)],['explore/catalogue', EXPLORER_CATALOGUE],...haPort('looks')?[]:[['look/colour-functions',{terrain:oliveColour}] as const],...nalatiHostSections(titanProgram.wind, admissionInput, nativeShelters)])),namedFiles:[...emitted.files,...taming.files,weatherBlob.file],assets:new Map([...emitted.assets,...taming.assets,[weatherBlob.file.hash,weatherBlob.bytes]])};
}

export function nalatiOutputRows(speciesRows: SpeciesEmissionRows, held: NalatiHeldRows, paint: unknown, cover: NalatiCover, grass: NalatiGrass, spear: SpearPoolRows, views: readonly NamedBlob[], kokpar: NalatiKokpar, ridingPrograms: NalatiRidingPrograms, titanProgram: NalatiTitanPrograms, weather: NalatiWeather, admissionInput: NalatiAdmission, charge: NalatiCharge, nativeShelters: [number, number, number][], bowPage: unknown): NalatiOutputRows {
  return outputRowsFrom(speciesRows, emitSpeciesOutput(speciesRows, held, nalatiMountedFigure(paint), cover, grass, spear, kokpar, ridingPrograms, titanProgram, weather, admissionInput, nativeShelters, bowPage), held, views, kokpar, ridingPrograms, titanProgram, weather, admissionInput, charge, nativeShelters);
}

// The CLI always invokes prepareOutput; no stale generated template is evaluated.
export const output: NalatiOutputRows = { blobs: [], platform: emitPlatformSections(new Map()), namedFiles: [], assets: new Map() };

const shelterScalar = v.pipe(v.number(), v.finite());
const shelterPlacesSchema = v.object({ rows: v.array(v.object({ colliders: v.array(v.object({
  x: shelterScalar, z: shelterScalar, hw: shelterScalar, hd: shelterScalar, yTop: shelterScalar, yBottom: shelterScalar,
})) })) });

const speciesInputSchema = v.object({
  body: v.object({ bytes: v.number(), bodies: v.array(v.object({ key: v.string(), bones: v.array(v.looseObject({ name: v.string() })),
    dims: v.unknown(), fur: v.array(v.array(v.number())), hard: v.array(v.array(v.number())), eye: v.array(v.array(v.number())) })) }),
  admission: v.looseObject({ script: v.record(v.string(), v.unknown()), bytes: v.string(), compiled: v.optional(v.unknown()), v2: v.optional(v.unknown()) }),
  strike: v.unknown(), kingPose: v.object({ programs: v.unknown(), group: v.string() }),
});
const speciesOutputSchema = v.object({ packedBodies: v.object({ file: v.string(), bytes: v.pipe(v.number(), v.safeInteger(), v.minValue(1)) }), crackBytes: v.array(v.number()), looks: v.unknown(), presentation: v.unknown(),
  program: v.object({ script: v.object({ module: v.string(), pages: v.number() }), bytes: v.string(),
    v2: v.object({ artifact: v.object({ pages: v.pipe(v.number(), v.safeInteger(), v.minValue(1)) }) }) }),
  compiled: v.object({ bytes: v.pipe(v.number(), v.safeInteger(), v.minValue(0)) }) });
function admitSpeciesInput(input: unknown): NalatiSpeciesSourceInputs {
  // Validate in place: the native packer preserves the upstream metadata assignment order.
  if (!v.is(speciesInputSchema, input)) throw new Error('Invalid species source metadata');
  return input;
}

/** Share the defining species cache between the header and output through one shard file context. */
export async function prepareSpecies(ctx: ProjectGenerationContext): Promise<{
  readonly rows: v.InferOutput<typeof speciesOutputSchema>;
  readonly files: ReadonlyMap<string, Uint8Array>;
  readonly held: NalatiHeldRows;
}> {
  const files = await nalatiSpeciesProgram(ctx, admitSpeciesInput, input => v.parse(CreatureGuestSchema, input), () => 'actors/bodies.bin', true, haPort('king'));
  const metadata = files.get('species.json');
  if (metadata === undefined) throw new Error('Missing owned species metadata');
  const metadataRows: unknown = JSON.parse(new TextDecoder().decode(metadata));
  const held = nalatiHeldSource(metadataRows), module = files.get('held-weapons.wasm');
  if (module === undefined || held.held.compiled.bytes !== module.byteLength
    || held.held.compiled.hash !== hashImmutableBytes(module) || held.held.program.v2.artifact.hash !== hashImmutableBytes(module)
    || held.held.program.script.module !== `blobs/wasm/${hashImmutableBytes(module)}.wasm`) throw new Error('Held source metadata differs from owned executable bytes');
  const rows = v.parse(speciesOutputSchema, metadataRows);
  const bank = files.get('bodies.bin');
  if (bank === undefined || rows.packedBodies.file !== 'actors/bodies.bin') throw new Error('Species body locator differs from named output');
  return { rows, files, held };
}

/** The grass at build time over the native lattice and the dressing placements it keeps out of (GR6). */
/** Lane ha7-4 (`looks`): look/post.json's rows for `look/look` (postRows.ts), from the same grass rows the file holds. */
export async function nalatiPostLookRows(ctx: ProjectGenerationContext): Promise<ReturnType<typeof nalatiPostRows>> {
  return nalatiPostRows(postLook((await nalatiGrassProgram(ctx)).rows));
}
async function nalatiGrassProgram(ctx: ProjectGenerationContext): Promise<NalatiGrass> {
  const lattice = '/assets/nalati-grasslands/baked/terrain.bin';
  const files = await ctx.cached({ id: 'grass-lattice', inputs: [lattice] }, inputs => {
    const bytes = inputs.get(lattice); if (bytes === undefined || bytes.length === 0) throw new Error('Missing Nalati native lattice');
    return new Map([['lattice.bin', bytes]]);
  });
  const bytes = files.get('lattice.bin'); if (bytes === undefined) throw new Error('Missing Nalati native lattice');
  return nalatiGrassBake(bytes, await nalatiDressingPlacementProgram(ctx));
}
/** The recurve's held-bow page, baked beside its pool GLB; a declared input of the build (SA6), shipped as it is. */
async function nalatiBowPage(ctx: ProjectGenerationContext): Promise<unknown> {
  const page = '/assets/nalati-grasslands/baked/recurve-pool.json';
  const files = await ctx.cached({ id: 'recurve-bow-page', inputs: [page] }, inputs => {
    const bytes = inputs.get(page); if (bytes === undefined || bytes.length === 0) throw new Error('Missing Nalati recurve bow page');
    return new Map([['bow-page.json', bytes]]);
  });
  const bytes = files.get('bow-page.json'); if (bytes === undefined) throw new Error('Missing Nalati recurve bow page');
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

/** Own the existing scene binaries through the injected build reader, with unchanged admission costs. */
export async function prepareOutput(ctx: ProjectGenerationContext): Promise<NalatiOutputRows> {
  const { rows: speciesRows, files: species, held: heldRows } = await prepareSpecies(ctx);
  const speciesFile = (name: string): Uint8Array => {
    const bytes = species.get(name); if (bytes === undefined) throw new Error(`Missing owned species output: ${name}`);
    return bytes;
  };
  const speciesBank = nameBlob('actors/bodies.bin', 'bin', speciesFile('bodies.bin'), { decoded: speciesRows.packedBodies.bytes });
  // Validate independent producer inventories before rebuilding grass and
  // assembling the scene. Invalid inputs never need those unrelated outputs.
  const placementRows=await nalatiDressingPlacementProgram(ctx);
  const originalPlacementBlobs=nalatiDressingPlacementBlobs(placementRows);
  // All sixteen original support lists still validate in the native packer.
  // Only the two live pose pages and numeric tables have runtime readers;
  // static geometry and contacts already carry the other lists' results.
  const placements=emitNamedBlobs(nalatiDressingPages(placementRows,originalPlacementBlobs.filter(blob=>blob.file.kind==='bin'))
    .filter(({file})=>file.name!==scatterPage(2)&&file.name!==scatterPage(3)&&file.name!==scatterPage(4)));
  const placeFiles = await nalatiPlacesProgram(ctx, 'i3');
  const decorativeFiles = await nalatiDecorativeProgram(ctx);
  const renderFiles = await nalatiRenderTileProgram(ctx);
  const renderPairs = NALATI_L1_PAIRS.map(row => {
    const bytes = renderFiles.get(row.source);
    if (bytes === undefined) throw new Error(`Missing owned render pair ${row.name}`);
    return nameBlob(row.name, row.kind, bytes);
  });
  // the 16 L1 tile rows are runtime-bound (the painted ground draws the pair files), so they are desktop files: a phone,
  // which never draws them, does not download them
  const renderMetadata = renderFiles.get('data/renderTiles.json');
  if (renderMetadata === undefined) throw new Error('Missing owned render tile metadata');
  const renderRows = v.parse(v.object({ tiles: v.array(v.object({ lod: v.number(), x: v.number(), z: v.number(), files: v.array(v.string()) })) }),
    JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(renderMetadata)));
  const coarseTiles = renderRows.tiles.filter(tile => tile.lod === 1).flatMap(tile => tile.files.map((hash, i) => {
    const bytes = renderFiles.get(`assets/${hash}`);
    if (bytes === undefined) throw new Error(`Missing owned L1 render tile ${hash}`);
    return nameBlob(`world/tiles/l1-${String(tile.x)}-${String(tile.z)}-${String(i)}.glb`, 'glb', bytes, { tier: 'desktop' });
  }));
  const geographyFiles = await nalatiGeographyProgram(ctx);
  const ownedGeography = geographySources.map(row => {
    const bytes = geographyFiles.get(row.source);
    if (bytes === undefined) throw new Error(`Missing owned geography channel ${row.source}`);
    return nameBlob(row.name, row.kind, bytes, row.options);
  });
  const paintFiles = await nalatiPoiPaintProgram(ctx), paintDocument = paintFiles.get('data/poiPaint.json');
  if (paintDocument === undefined) throw new Error('Missing owned POI paint metadata');
  const paintRows: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(paintDocument));
  const placeDocument = placeFiles.get('places.json');
  if (placeDocument === undefined) throw new Error('Missing owned native places metadata');
  const placesMetadata: unknown = JSON.parse(new TextDecoder().decode(placeDocument));
  const nativeShelters = nalatiNativeShelters(v.parse(shelterPlacesSchema, placesMetadata));
  const weather = await nalatiWeatherProgram(ctx);
  const admissionBank = await nalatiAdmissionProgram(ctx, haPort('king'));
  const cover = await nalatiCoverProgram(ctx), grass = await nalatiGrassProgram(ctx), spear = nalatiSpearPool(), kokpar = await nalatiKokparProgram(ctx), riding = await nalatiRidingProgram(ctx), charge = await nalatiChargeProgram(ctx), titan = await nalatiTitanProgram(ctx), freshEmission = emitSpeciesOutput(speciesRows, heldRows, nalatiMountedFigure(paintRows), cover, grass, spear.rows, kokpar.rows, riding.programs, titan.programs, weather, admissionBank.program, nativeShelters, await nalatiBowPage(ctx));
  // GR6: the riding v2 module ships as the build program's blobs (ridingProgram.ts)
  const ridingModules = nalatiRidingBlobs(riding), taming = tamingOf();
  // GR6: the grass lattices and scenes are built here; their blocks ship as named files in the shard file
  const grassBlobs = grass.rows.sources.map(row => { const bytes = grass.files.get(row.name); if (bytes === undefined) throw new Error(`Missing grass block ${row.name}`); return nameBlob(row.name, 'bin', bytes, row.options); });
  // GR6: the five view modules compile from their authored sources (viewPrograms.ts) before the template names them
  const views = await nalatiViewModules(ctx, SCRIPT_V2_REVISIONS);
  const template = outputRowsFrom(speciesRows, freshEmission, heldRows, views, kokpar.rows, riding.programs, titan.programs, weather, admissionBank.program, charge.rows, nativeShelters, await nalatiSimReads(ctx)), platform = template.platform;
  const executable = heldModule(heldRows.held);
  const held = [nameBlob(executable.name, 'wasm', speciesFile('held-weapons.wasm'), executable.options)];
  // iPhone downloads I3: the shipped places bake carries byte normals and colours (nalati-places-i3.ts is its oracle)
  const placeBytes = placeFiles.get('places.bin');
  if (placeBytes === undefined) throw new Error('Missing owned native places binary');
  const runtime = nalatiRuntimeRows({ places: placesMetadata, paint: paintRows });
  const propGeometry = placeFiles.get('placeParts.json'), propBytes = placeFiles.get('actor:goat.bin');
  if (propGeometry === undefined || propBytes === undefined) throw new Error('Missing owned native quest prop');
  const geometry = v.parse(v.record(v.string(), v.unknown()), JSON.parse(new TextDecoder().decode(propGeometry)));
  const specimenDocument = placeFiles.get('placeSpecimens.json');
  if (specimenDocument === undefined) throw new Error('Missing owned native specimen metadata');
  const packedSpecimens: unknown = JSON.parse(new TextDecoder().decode(specimenDocument));
  const specimenRows = nalatiDressingSpecimens(campCatalogue, campMaterials, packedSpecimens);
  const specimenBytes = placeFiles.get('specimens.bin');
  if (specimenBytes === undefined) throw new Error('Missing owned native specimen bank');
  const specimenFile = 'models/specimens/camp.bin';
  const specimenBank = nameBlob(specimenFile, 'bin', specimenBytes, { decoded: specimenRows.packed.bytes });
  specimenRows.packed.bin = { file: specimenFile, bytes: specimenBytes.byteLength };
  const poiMaterial = specimenRows.materials['poi'], balbalAsset = specimenRows.assets['balbal'];
  if (poiMaterial === undefined || balbalAsset === undefined) throw new Error('Missing admitted native specimen bindings');
  const carried = makeCarriedQuestRows(nalatiQuestProp(geometry['actor:goat'], poiMaterial), kokpar.rows);
  const carriedBlob = nameBlob('quests/carried.json', 'json', new TextEncoder().encode(encodeCanonicalJson(carried)), { jsonSchema: registeredJsonSchema('quests/carried.json') });
  const propBlob = nameBlob('models/specimens/quest-prop.bin', 'bin', propBytes);
  const bare = placeFiles.get('actor:balbal:0:2977.bin'), capped = placeFiles.get('actor:balbal:1:2977.bin');
  if (bare === undefined || capped === undefined) throw new Error('Missing owned native balbal carvings');
  const balbal = nalatiBalbalSpecimen(geometry['actor:balbal:0:2977'], geometry['actor:balbal:1:2977'], balbalAsset,
    poiMaterial, v.parse(v.number(), modelMetrics.sizes.balbal[1]));
  const carvings = [bare, capped].map((bytes, index) => nameBlob(`models/specimens/balbal-${String(index)}.bin`, 'bin', bytes));
  const byteCount = v.pipe(v.number(), v.integer(), v.minValue(0));
  const costs = v.parse(v.object({ places: v.object({ bytes: byteCount }), dressing: v.object({ bytes: byteCount }) }), runtime.runtime);
  const places = nameBlob('world/places.bin', 'bin', placeBytes, { decoded: costs.places.bytes });
  const shapeBook = v.parse(v.object({ draws: FixedDrawRowsSchema, sources: shapeSourcesSchema }), runtime.shapeBook);
  const shapeDraws = shapeBook.draws.map(row => 'lane' in row ? nalatiNamedPlaceDraw(row) : row);
  const ownedMetadata = emitNamedBlobs([nameBlob(shapeBookFile(), 'json', new TextEncoder().encode(encodeCanonicalJson(shapeDraws)),
    { jsonSchema: registeredJsonSchema('models/shape-book.json') })]);
  const cragRows = await nalatiCragRockProgram(ctx), crags = await nalatiBakeBlob(ctx, 'crags', dressingCragDecoded(cragRows)), people = await nalatiPeopleBlobs(ctx);
  const phoneCragBytes=nalatiPhoneCragBank(crags.bytes,cragRows),phoneCrags=nameBlob(NALATI_PHONE_CRAG_FILE,'bin',phoneCragBytes.bytes,{decoded:phoneCragBytes.decoded});
  // GR6: the slab and the water mesh ship; the painted ground draws from its tiles, so its whole mesh feeds only the map
  const terrainDraws = (await nalatiTerrainSceneProgram(ctx)).filter(blob => blob.file.name !== 'world/terrain/ground.glb');
  terrainDraws.push(nameBlob(SPRUCE_POOL_NAME, 'glb', nalatiSprucePool()), nameBlob(SPEAR_POOL_NAME, 'glb', spear.glb));
  const dressingFiles = await nalatiDressingProgram(ctx), dressingBytes = dressingFiles.get('dressing.bin');
  if (dressingBytes === undefined) throw new Error('Missing owned native dressing binary');
  const dressingBlob = nameBlob('world/dressing.bin', 'bin', dressingBytes, { decoded: costs.dressing.bytes });
  const decorativeBytes = decorativeFiles.get('decorative.json');
  if (decorativeBytes === undefined) throw new Error('Missing owned decorative profiles');
  const profiles: unknown = JSON.parse(new TextDecoder().decode(decorativeBytes));
  const sceneBlobs = dressingSceneBlobs(profiles,runtime.runtime,balbal,specimenRows,paintRows,cover.rows,cragRows,{phone:NALATI_PHONE_CRAG_FILE,desktop:'world/crags.bin'});
  const coverNames = new Set([coverBook('phone'), coverBook('desktop')]);
  const books = [...freshEmission.files.filter(file => file.name !== undefined && coverNames.has(file.name)).map(file => {
    const bytes = freshEmission.assets.get(file.hash);
    if (bytes === undefined) throw new Error('Missing original Nalati cover book');
    return { file, bytes };
  }), ...sceneBlobs.filter(blob => blob.file.kind === 'json')];
  const documents = books.map(blob => ({ blob, rows: JSON.parse(new TextDecoder().decode(blob.bytes)) as unknown }));
  const parts = await nalatiModelPartsProgram(ctx, nalatiPaintedModelNames(documents.map(row => row.rows)));
  const modelFiles = new Map<string, NamedBlob>();
  for (const [file, bytes] of parts) {
    if (file.endsWith('.png')) {
      // SF6: the PNG's IHDR extent (big-endian at 16 and 20); its resident cost is the cooked RGBA mip chain's
      const header = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      let width = header.getUint32(16), height = header.getUint32(20), gpu = 0;
      for (;;) {
        gpu += width * height * 4;
        if (width === 1 && height === 1) break;
        width = Math.max(1, Math.floor(width / 2)); height = Math.max(1, Math.floor(height / 2));
      }
      const name = nalatiPaintedAtlasFile(bytes);
      modelFiles.set(name, nameBlob(name, 'image', bytes, { gpu }));
    } else {
      const name = nalatiPaintedGeometryFile(file, bytes); modelFiles.set(name, nameBlob(name, 'glb', bytes));
    }
  }
  const modelBlobs = [...modelFiles.values()];
  const boundBooks = new Map<string, unknown>();
  const ownedBooks = new Map(documents.map(({ blob, rows }) => {
    const name = blob.file.name;
    if (name === undefined) throw new Error('Missing named Nalati model book');
    let bound = nalatiPaintedBindings(rows, parts);
    if(name===dressingBook('phone'))bound=nalatiDeferredCatalogueScene(bound);
    if(name===dressingBook('phone')||name===dressingBook('desktop'))bound=nalatiPagedDressingRows(bound);
    boundBooks.set(name, bound);
    const owned = nameBlob(name, 'json', new TextEncoder().encode(encodeCanonicalJson(bound)), {
      critical: blob.file.critical, dependencies: blob.file.dependencies,
      ...(blob.file.jsonSchema === undefined ? {} : { jsonSchema: blob.file.jsonSchema }),
    });
    return [name, owned] as const;
  }));
  const lateNames=new Set(nalatiLatePaintedNames([...boundBooks.values()]));
  // The painted-ground reader awaits these exact meshes before publishing its
  // first view. Admission must not warm their whole pack as a second transport
  // beside those demand reads; retain every file, cost and required-read fence.
  for(const row of NALATI_L1_PAIRS)lateNames.add(row.name);
  lateNames.add('world/terrain/slab.glb');
  // Keep scalar and grass inputs in early admission: demanding them during
  // sky construction doubled measured control time despite overlapped reads.
  // The selected dressing reader awaits its bank before world publication;
  // general warm must not pull the phone copy into a desktop entry.
  lateNames.add(NALATI_PHONE_CRAG_FILE);
  const phoneBook=ownedBooks.get(dressingBook('phone'));
  if(phoneBook===undefined)throw new Error('Missing phone dressing book');
  const catalogueNames=nalatiLateCatalogueNames(JSON.parse(new TextDecoder().decode(phoneBook.bytes)) as unknown);
  const sourceFiles = freshEmission.files.map(file => file.name === undefined ? file : ownedBooks.get(file.name)?.file ?? file);
  const scenes = emitNamedBlobs(sceneBlobs.map(blob => blob.file.name === undefined ? blob : ownedBooks.get(blob.file.name) ?? blob));
  const namedFiles = [...sourceFiles.filter(file => file.name !== 'quests/carried.json'), ...haPort('quests') ? [] : [carriedBlob.file], ...ownedMetadata.files, ...placements.files, ...scenes.files].sort((a, b) => (a.name ?? '') < (b.name ?? '') ? -1 : (a.name ?? '') > (b.name ?? '') ? 1 : 0);
  const sources = await nalatiOutputInputs(ctx, outputBlobs([weatherModule(weather), ...shapeBook.sources.map(row => {
    const bytes = paintFiles.get(row.source);
    if (bytes === undefined) throw new Error(`Missing owned paint shape ${row.source}`);
    return nameBlob(row.name, row.kind, bytes);
  })], runtime.floors.map(floor => nameBlob(floor.name, 'bin', floor.bytes)), [propBlob,phoneCrags], carvings, held, [...renderPairs, ...coarseTiles], ownedGeography, views, [...nalatiHeldSlotsBlob(kokpar.rows), kokpar.blob, kokpar.courseBlob], ridingModules, nalatiTitanBlobs(titan), nalatiAdmissionBlobs(admissionBank), [nalatiChargeBlob(charge)]));
  const publishedFiles=[...sources.map(source=>source.file),...modelBlobs.map(blob=>blob.file),...namedFiles,...taming.files,places.file,crags.file,dressingBlob.file,specimenBank.file,speciesBank.file,...people.map(blob=>blob.file),...terrainDraws.map(blob=>blob.file),...grassBlobs.map(blob=>blob.file)];
  const fileByName=new Map(publishedFiles.flatMap(file=>file.name===undefined?[]:[[file.name,file] as const]));
  // HA14: the slots the arms declare are the document's own rows (heldArms.ts), so the late names read them either way
  const slotSource=sources.find(source=>source.file.name==='held/slots.json');
  if(slotSource===undefined&&!haPort('arms'))throw new Error('Missing held timing declaration');
  const slots=slotSource===undefined?nalatiHeldSlots(kokpar.rows):v.parse(HeldSlotsSchema,JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(slotSource.bytes)) as unknown);
  for(const name of nalatiLateHeldNames(slots,new Map([[heldName('weapons/spear.json'),spear.rows.pool.url]])))lateNames.add(name);
  // Only the native proof readers borrow this separate floor/hull bank. Live
  // collision keeps its world declarations; proof demand still reads it whole.
  for(const source of nalatiPhysicsSources())lateNames.add(source.name);
  for(const name of nalatiLateFigureNames(EXPLORER_CATALOGUE,peopleFrames.atlas))lateNames.add(name);
  for(const name of nalatiLateGrassNames(grass.rows))lateNames.add(name);
  for(const name of catalogueNames)if(fileByName.has(name))lateNames.add(name);
  for(const name of nalatiLateDressingNames(boundBooks,new Set(fileByName.keys()),shapeDraws))lateNames.add(name);
  const assets = new Map([...template.assets, ...freshEmission.assets, ...[...ownedBooks.values()].map(blob => [blob.file.hash, blob.bytes] as const), ...sources.map(source => [source.file.hash, source.bytes] as const), ...modelBlobs.map(source => [source.file.hash, source.bytes] as const), ...ownedMetadata.assets, ...placements.assets, ...scenes.assets, [carriedBlob.file.hash, carriedBlob.bytes], [places.file.hash, places.bytes], [crags.file.hash, crags.bytes], [dressingBlob.file.hash, dressingBlob.bytes], [specimenBank.file.hash, specimenBank.bytes], [speciesBank.file.hash, speciesBank.bytes], ...people.map(blob => [blob.file.hash, blob.bytes] as const), ...terrainDraws.map(blob => [blob.file.hash, blob.bytes] as const), ...grassBlobs.map(blob => [blob.file.hash, blob.bytes] as const)]);
  const consumerRows=publishedFiles.filter(file=>file.kind==='json').map(file=>{
    const bytes=assets.get(file.hash);if(bytes===undefined)throw new Error('Missing published support consumer');
    const value:unknown=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));return value;
  });
  const supportNames=new Set(DRESSING_ATLAS_SOURCES.map(row=>row.name));
  const supportFiles=[...placements.files,...sources.filter(row=>row.file.name!==undefined&&supportNames.has(row.file.name)).map(row=>row.file)];
  // Platform sections are emitted bytes, so inspect their complete decoded
  // rows as well as every named JSON consumer before deferring any source.
  for(const name of nalatiLateSupportNames(supportFiles,consumerRows,platform.files.values()))lateNames.add(name);
  // The recorded spawn/30-second consumer set partitions existing pack phases;
  // critical/dependency priority and every original member byte remain owned.
  for(const name of nalatiSpawnPackLateNames(publishedFiles))lateNames.add(name);
  const late=[...new Set([...lateNames].map(name=>{
    const file=fileByName.get(name);if(file===undefined)throw new Error('Missing late model source');return file.hash;
  }))].map(hash=>({hash}));
  return { ...template, platform, late, blobs: [], namedFiles: publishedFiles, assets, server: [...nalatiServerFiles(titan.programs.wind, admissionBank.program, riding.programs, nativeShelters),
    // HOST-AUDIT HA9 (switch `weather`): the sky's climate program file (climateProgram.ts)
    ...haPort('weather') ? [serverBlob(NALATI_CLIMATE_FILE, { schema: NATIVE_ASSEMBLY_DATA_SCHEMA, value: nalatiClimateFile(weather.rows, nativeShelters) })] : []] };
}

/** GR6: Nalati's boot declaration as discovery (bootProgram.ts; the retired nalati-boot-metadata job's rows). */
export function prepareDiscovery(ctx: ProjectGenerationContext): ReturnType<typeof nalatiBootProgram> {
  return nalatiBootProgram(ctx);
}

/** GR6: the map lattice (the source-owned map: the SDK publishes it as `ui/images/map` and the public alias). */
export async function prepareMap(ctx: ProjectGenerationContext): Promise<{ pixels: Uint8Array; name: string }> {
  return { pixels: await nalatiMap(ctx), name: 'ui/images/map' };
}
