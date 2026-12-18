// HOST-AUDIT Z step (lane w2-nalati): ports land behind generators/haPorts.ts switches, on from the pin that reads them.
import { afterEach, expect, test, vi } from 'vitest';
import worldAssemblyRows from '../src/data/worldAssembly.json' with { type: 'json' };
import { dressingBook, haPort, scatterPage, waterFile, weatherFxFile } from '../src/generators/haPorts';
import { nalatiDressingPageReference } from '../src/generators/dressingPages';
import { nalatiElitesPlan, nalatiFamilyHosts, nalatiGroupsRunner, nalatiHuntPlan, NALATI_ELITE_CONDITIONS } from '../src/generators/nativeServer';
import { huntTrampleSource, HUNT_TRAMPLE_SLOTS } from '../src/generators/huntTrample';
import { grassEnvironmentSource, NALATI_ENVIRONMENT } from '../src/generators/grassEnvironment';
import { nalatiTamingPoseFiles } from '../src/generators/tamingPoseRows';
import { CREATURE_BOOK, NALATI_WILDLIFE_ROW, creatureBookName, crowdFile, crowdNames, nalatiPageHerd, populationNames, withLookBones, withSpeciesSims } from '../src/generators/speciesSim';
import { nalatiMountSession } from '../src/generators/clientRiding';
import reins from '../src/data/reins.json' with { type: 'json' };
import namePanel from '../src/data/namePanel.json' with { type: 'json' };
import assembly from '../src/data/headlessAssembly.json' with { type: 'json' };
import nativeRide from '../src/data/nativeRiding.json' with { type: 'json' };
import grassView from '../src/data/grassView.json' with { type: 'json' };
import { AQBARS_SOURCES, ARGYMAQ_SOURCES, KOKBORI_SOURCES, BRAIN_SOURCES, TIMED_SOURCES, TITAN_SOURCES, WIND_SOURCES, withoutKing } from '../src/generators/decisionSourceInventory';
import { readFileSync } from 'node:fs';
import { NALATI_RIDING_SOURCES } from '../src/generators/ridingRows.mjs';
import { WIND_PROGRAM, windEncounter, windStrike } from '../src/generators/windBrain';
import { aqbarsEncounter, aqbarsStrikes, nalatiPouncerRows } from '../src/generators/aqbarsBrain';
import { elitesFold } from '../src/generators/elitesFold';
import { kokboriEncounter, kokboriStrikes } from '../src/generators/kokboriBrain';
import { argymaqEncounter } from '../src/generators/argymaqBrain';
import { nalatiRiverBody } from '../src/generators/riverBody';
import * as v from 'valibot';
import { brainFrame } from '@wildshard/format/encounterBrain';
import { EncountersSchema } from '@wildshard/format/encounters';
import { weatherNames } from '../src/generators/weatherDecisionSource';
import { timedEncounter, timedJoinedNames, timedProductBrain } from '../src/generators/timedBrain';
import { nalatiClimateFile, nalatiClimateRow } from '../src/generators/climateProgram';
import weatherData from '../src/data/weather.json' with { type: 'json' };
import { RIVER_LEVEL, riverHalfAt, riverZAt } from '../src/generators/layout';
import { nalatiRideFields, nalatiRoadTags } from '../src/generators/rideRows';
import ridingRules from '../src/data/ridingRules.json' with { type: 'json' };
import nativeRiding from '../src/data/nativeRiding.json' with { type: 'json' };
import headlessBoot from '../src/data/headlessBoot.json' with { type: 'json' };
import { spawnGroupCamps } from '@wildshard/sdk/hostRows';
import { nalatiDeclaredBootSpawns, nalatiHerdSpawns } from '../src/generators/physics';
import { nalatiFindsBook, nalatiFindsCatalogue, nalatiFindsPanel } from '../src/generators/finds';
import { nalatiDayClockRow, nalatiDaysRow } from '../src/generators/dayClock';
import { nalatiWeatherPage } from '../src/generators/weatherPage';
import { heldName, nalatiHeldSlots, nalatiItemArms, nalatiItems } from '../src/generators/heldArms';
import { parseItems } from '@wildshard/format/items';
import items from '../src/data/items.json' with { type: 'json' };
import mountedLoadout from '../src/data/mountedLoadout.json' with { type: 'json' };
import { goldenKingBrain, goldenKingNames, goldenKingSections, goldenKingStrikes, joinedNames } from '../src/generators/goldenKingBrain';
import { nalatiGoldenKingRows } from '../src/generators/kurganRows';
import { NALATI_ADMISSION_NAMES, nalatiAdmissionNames } from '../src/generators/admissionProgram';
import bossArenaRoom from '../src/data/bossArenaRoom.json' with { type: 'json' };
import { nalatiPlayEntry, nalatiStealthSections } from '../src/generators/playEntry';
import { nalatiSavedRecordsBlobs, nalatiSavedRecordsRow } from '../src/generators/savedRecords';
import { nalatiPersistenceRows } from '../src/generators/persistence';
import { nalatiEliteEntryRows, nalatiNightPlanRows, nalatiPatrolPage } from '../src/generators/patrolPage';

const saved = process.env['WS_HA_PORTS'], savedOff = process.env['WS_HA_OFF'];
afterEach(() => {
  if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved;
  if (savedOff === undefined) delete process.env['WS_HA_OFF']; else process.env['WS_HA_OFF'] = savedOff;
});
/** lane nalati-ready: `creatures` and `mounts` are in ON; the tests below pin their shipped (off) side through WS_HA_OFF,
 *  and switch on only the one they name, as they did when WS_HA_PORTS switched them. */
// lane f114-nalati2: `encounters` is in ON and drops the `encounter.patrol` host row these tests read creatures' and
// mounts' effect on, so both sides keep it off (its own on side is enc-home's stands, proven by the build compare).
const shipped = (): void => { delete process.env['WS_HA_PORTS']; process.env['WS_HA_OFF'] = 'creatures,mounts,encounters'; };
const switched = (port: 'creatures' | 'mounts'): void => { delete process.env['WS_HA_PORTS']; process.env['WS_HA_OFF'] = port === 'mounts' ? 'creatures,encounters' : 'mounts,encounters'; };

test('panels and king are on; arms is on too (lane f114-nalati3), and WS_HA_OFF turns it off', () => {
  delete process.env['WS_HA_PORTS'];
  delete process.env['WS_HA_OFF'];
  for (const port of ['water', 'held', 'hud', 'weather', 'ride', 'sky', 'camps', 'panels', 'king', 'arms'] as const) expect(haPort(port)).toBe(true);
  process.env['WS_HA_OFF'] = 'arms';
  expect(haPort('arms')).toBe(false);
});

test('HA18: titan is on beside king (sdk 0.10.15, lane f114)', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('titan')).toBe(true);
  expect(haPort('king')).toBe(true);
});

test('HA18: timed is on (sdk 0.10.15, lane f114)', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('timed')).toBe(true);
});

test('HA18: the night patrol\'s law is a brain source, kept out of every other program', () => {
  expect(TIMED_SOURCES).toEqual(['behaviour/timedBrain.as']);
  expect(BRAIN_SOURCES).toEqual(expect.arrayContaining(TIMED_SOURCES));
  const authored = new Map([...BRAIN_SOURCES, 'behaviour/weather.as'].map(name => [name, '']));
  expect([...withoutKing(authored).keys()]).toEqual(['behaviour/weather.as']);
});

test('HA18 (lane nal-fights-2): timed on folds the patrol brain into the weather module, within its frame and room', () => {
  process.env['WS_HA_PORTS'] = 'timed';
  const brain = timedProductBrain(weatherNames()), frame = brainFrame(brain);
  // ten verbs a call; the columns the host never reads packed: 82 memory slots, the host's columns kept
  expect(brain.verbs).toBe(10);
  expect(brain.memory.length).toBe(82);
  expect(brain.memory.map(slot => slot.field)).toEqual(expect.arrayContaining(['kills', 'r0.dead', 'r0.dying', 'r5.dead', 'r5.dying']));
  expect(frame.fields.length).toBeLessThanOrEqual(256);
  expect(frame.channels.length).toBeLessThanOrEqual(256);
  expect(frame).toMatchObject({ outputCapacity: 102, batch: { requests: 8, rows: 4096 }, queries: ['groundHeight'] });
  // the encounter row admits (format 0.115: a bodiless brain, its `shares` batch and the room of memory, a verb and `again`)
  expect(v.safeParse(EncountersSchema, [timedEncounter(brain)]).issues).toBeUndefined();
  // weather's names come first and keep their aliases; the brain's join them once each
  const names = timedJoinedNames(weatherNames(), brain);
  expect(Object.values(names.fields).length).toBe(frame.fields.length);
  expect(new Set(Object.values(names.channels))).toEqual(new Set(frame.channels));
});

test('HA18 (lane elites): elites is on (sdk 0.10.15, lane f114)', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('elites')).toBe(true);
});

test('HA18 (lane elites): the wind elite\'s law is a brain source, kept out of every other program', () => {
  expect(WIND_SOURCES).toEqual(['behaviour/windBrain.as']);
  expect(AQBARS_SOURCES).toEqual(['behaviour/aqbarsBrain.as']);
  expect(KOKBORI_SOURCES).toEqual(['behaviour/kokboriBrain.as']);
  expect(ARGYMAQ_SOURCES).toEqual(['behaviour/argymaqBrain.as']);
  const authored = new Map([...BRAIN_SOURCES, 'behaviour/mounts.as'].map(name => [name, '']));
  expect([...withoutKing(authored).keys()]).toEqual(['behaviour/mounts.as']);
});

test('HA18 (lanes elites to elites-4): elites on folds the wind, pouncer, howler and herd brains into the mounts module, within its frame and room', () => {
  // the mounts' names as ridingRows.mjs reads them off its sources
  const text = NALATI_RIDING_SOURCES.map(name => readFileSync(`src/${name}`, 'utf8')).join('\n');
  const names = (prefix: string): string[] => [...new Set([...text.matchAll(new RegExp(`${prefix}\\.([A-Za-z0-9_]+)`, 'g'))].map(m => m[1] ?? ''))];
  const host = { fields: names('Field'), channels: names('Channel'), signals: names('Signal') };
  const laws = { wind: readFileSync('src/behaviour/windBrain.as', 'utf8'), aqbars: readFileSync('src/behaviour/aqbarsBrain.as', 'utf8'),
    kokbori: readFileSync('src/behaviour/kokboriBrain.as', 'utf8'), argymaq: readFileSync('src/behaviour/argymaqBrain.as', 'utf8') };
  const fold = elitesFold(host, laws, './generated/nalatiMounts'), frame = brainFrame(fold.wind);
  expect(fold.wind).toMatchObject({ program: WIND_PROGRAM, verbs: 10, wind: true, slots: 1, strikes: ['strike.qyran.stoop'] });
  expect(fold.aqbars).toMatchObject({ program: WIND_PROGRAM, verbs: 10, elite: true, ground: true, slots: 1, strikes: ['strike.aqbars.swipe', 'strike.aqbars.pounce'] });
  expect(fold.wind.memory.length).toBe(11);
  expect(fold.aqbars.memory.length).toBe(12);
  expect(fold.kokbori).toMatchObject({ program: WIND_PROGRAM, verbs: 10, elite: true, ground: true, howler: true, slots: 1, strikes: ['strike.kokbori.bite'] });
  expect(fold.kokbori.memory.length).toBe(7);
  expect(fold.argymaq).toMatchObject({ program: WIND_PROGRAM, verbs: 10, elite: true, ground: true, slots: 1, strikes: [], views: ['signature', 'lead', 'adopt'] });
  expect(fold.argymaq.memory.length).toBe(10);
  // one module, one frame: the brains' frames are the module's names
  const his = brainFrame(fold.aqbars), hers = brainFrame(fold.kokbori), herd = brainFrame(fold.argymaq);
  for (const key of ['fields', 'channels', 'signals'] as const) { expect(new Set(his[key])).toEqual(new Set(frame[key])); expect(new Set(hers[key])).toEqual(new Set(frame[key])); expect(new Set(herd[key])).toEqual(new Set(frame[key])); }
  expect(herd.queries).toEqual(['groundHeight']);
  expect(hers.queries).toEqual(['groundHeight']);
  expect(his.queries).toEqual(['groundHeight']);
  expect(frame.queries).toEqual(['groundHeight']);
  expect(frame.fields.length).toBeLessThanOrEqual(256);
  expect(frame.channels.length).toBeLessThanOrEqual(256);
  expect(frame.outputCapacity).toBe(96);
  // the mounts answer none of the brains' entries; their names keep their aliases, the brains' join once each
  for (const name of host.signals) expect(fold.names.signals[name]).toBe(name);
  expect(Object.values(fold.names.fields).length).toBe(frame.fields.length);
  expect(new Set(Object.values(fold.names.channels))).toEqual(new Set(frame.channels));
  expect([...fold.sources.keys()]).toEqual(['behaviour/windBrain.as', 'behaviour/windRows.as', 'behaviour/aqbarsBrain.as', 'behaviour/aqbarsRows.as',
    'behaviour/kokboriBrain.as', 'behaviour/kokboriRows.as', 'behaviour/argymaqBrain.as', 'behaviour/argymaqRows.as', 'behaviour/mountsElites.as']);
  expect(fold.sources.get('behaviour/windBrain.as')).not.toContain('./generated/windBrain');
  expect(fold.sources.get('behaviour/aqbarsBrain.as')).not.toContain('./generated/aqbarsBrain');
  expect(fold.sources.get('behaviour/kokboriBrain.as')).not.toContain('./generated/kokboriBrain');
  expect(fold.sources.get('behaviour/argymaqBrain.as')).not.toContain('./generated/argymaqBrain');
  expect(fold.reads).toContain('groundHeight');
  // the encounter rows admit (format plan/elites-2: an elite brain names no declared actor); their strikes are declared
  expect(v.safeParse(EncountersSchema, [windEncounter(fold.wind), aqbarsEncounter(fold.aqbars), kokboriEncounter(fold.kokbori), argymaqEncounter(fold.argymaq)]).issues).toBeUndefined();
  expect(windStrike()).toMatchObject({ id: 'strike.qyran.stoop', damage: 30, range: 2.4 });
  expect(aqbarsStrikes().map(row => [row['id'], row['damage']])).toEqual([['strike.aqbars.swipe', 14], ['strike.aqbars.pounce', 35]]);
  expect(kokboriStrikes().map(row => [row['id'], row['damage']])).toEqual([['strike.kokbori.bite', 22]]);
  // his ledges are the bake's six
  expect(nalatiPouncerRows().ledges.length).toBe(6);
});

test('HA18: the Titan\'s law is a brain source, kept out of every other program', () => {
  expect(TITAN_SOURCES).toEqual(['behaviour/titanBrain.as']);
  const authored = new Map([...BRAIN_SOURCES, 'behaviour/titan.as'].map(name => [name, '']));
  expect([...withoutKing(authored).keys()]).toEqual(['behaviour/titan.as']);
});

test('HA10: the river body follows the corridor, fits the cell and covers its widest wet reach', () => {
  const river = nalatiRiverBody();
  expect(river.id).toBe('river');
  for (const point of river.points) {
    expect(point.level).toBe(RIVER_LEVEL);
    expect(Math.abs(point.z - riverZAt(point.x))).toBeLessThan(0.01);
    expect(Math.abs(point.x) + river.width / 2).toBeLessThanOrEqual(250);
    expect(river.width / 2).toBeGreaterThanOrEqual(riverHalfAt(point.x) + 4);
  }
});

test('HA9: the sky\'s climate row keeps the old program\'s states, lengths, salt and registers, its file the trees', () => {
  const row = nalatiClimateRow() as { seed: number; states: { id: string; next: string; length: number[]; first?: number[] }[]; climate: { program: { hz: number; registers: unknown; steps: { on: string; signal: string }[] } } };
  expect(row.seed).toBe(weatherData.salt);
  expect(row.states.map(state => [state.id, state.next, state.length, state.first])).toEqual(Object.entries(weatherData.next).map(([id, next]) =>
    [id, next, weatherData.length[id as keyof typeof weatherData.length], id === 'clear' ? weatherData.firstLength.clear : undefined]));
  expect(row.climate.program.registers).toEqual(weatherData.registers);
  // the old order: enter and force actions, each step's numbers then its actions, and at 10 Hz the lightning then the storm
  expect(row.climate.program.steps.map(step => `${step.on}:${step.signal}`)).toEqual(['enter:enter', 'force:force', 'step:values', 'step:actions',
    'beat:lightning', 'beat:tick', 'beat:arm', 'beat:pick', 'beat:hit', 'beat:low', 'beat:wind']);
  const file = nalatiClimateFile({ script: {}, bytes: '', v2: {} }, [[1, 2, 3]]) as { points: number[][]; shelters: { circles: number[][]; margin: number } };
  expect(file.points.length).toBeGreaterThan(100);
  expect(file.shelters).toEqual({ circles: [[1, 2, 3]], margin: 1.5 });
});

test('HA17: the ride switch carries the old host\'s stride, roads and riding rules, and leaves the throw off', () => {
  const fields = nalatiRideFields(), p = ridingRules.params;
  expect(fields.stride).toEqual(nativeRiding.pose.gait);
  expect(fields.dismount).toEqual({ side: p.sideDismount, thrown: p.sideThrown });
  expect(fields.spook).toEqual({ signals: ['scare', 'lightning'], near: p.boltNear, far: p.boltRange, long: p.boltLong, short: p.boltShort,
    bite: { signal: 'rider-bitten', seconds: p.bitePanic } });
  expect('thrown' in fields).toBe(false);
  // the old host posed and rode these kinds; the switch gives each its own mount row (declaredCreatureLook.ts)
  expect(nativeRiding.kinds).toEqual(['horse', 'argymaq']);
  // the road links, chained in order, draw the old host's road lines again
  const tags = nalatiRoadTags(), at = new Map(tags.points.map(row => [row.id, row.at]));
  const lines: number[][][] = [];
  let end: string | null = null;
  for (const link of tags.links) {
    const from = at.get(link.from), to = at.get(link.to);
    if (from === undefined || to === undefined) throw new Error('A road link names an unknown point');
    if (end !== link.from) lines.push([[from[0], from[2]]]);
    lines.at(-1)?.push([to[0], to[2]]); end = link.to;
  }
  expect(lines).toEqual(headlessBoot.roads);
});

test('HA15: the camps switch gathers each herd of the boot rows into one camp, every body a point with its own id', () => {
  const rows = nalatiDeclaredBootSpawns(), { camps, spawns } = spawnGroupCamps(nalatiHerdSpawns());
  expect(camps.map(camp => [camp.id, camp.points?.length])).toEqual([['herd.0', 5], ['herd.1', 15], ['herd.3', 9]]);
  // nothing lost or moved: the points and the rows left are the boot rows, place, yaw, variant, scale and seed kept
  const out = new Map([...spawns.map(row => [row.id, [row.at, row.yaw, row.variant, row.scale, row.seed]] as const),
    ...camps.flatMap(camp => (camp.points ?? []).map(point => [point.id ?? '', [point.at, point.yaw, point.variant, point.scale, point.seed]] as const))]);
  expect(out).toEqual(new Map(rows.map(row => [row.id, [row.at, row.yaw, row.variant, row.scale, row.seed]] as const)));
});

test('HA19/HA28: the panels switch keeps every find as a collection, declared, and the book panel names each one', () => {
  const sections = nalatiFindsCatalogue().sections, book = nalatiFindsBook(['felled:aqbars']);
  expect(book.collections.map(row => [row.title, row.finds.length, row.rewards.length])).toEqual(sections.map(section => [section.title, section.items.length, 0]));
  const finds = book.collections.flatMap(row => row.finds);
  expect(finds).toEqual(sections.flatMap(section => section.items.map(item => ('flag' in item ? item.flag : item.owned))));
  expect(new Set(book.flags)).toEqual(new Set(['felled:aqbars', ...finds]));
  expect(book.flags.filter(flag => flag === 'felled:aqbars')).toHaveLength(1);
  const panel = JSON.stringify(nalatiFindsPanel());
  for (const section of sections) for (const item of section.items) expect(panel).toContain(JSON.stringify(item.label));
  expect(nalatiFindsPanel()).toMatchObject({ kind: 'panel', id: 'nalati.finds', source: 'quests' });
});

test('HA6: the sky switch drops the page clock, and the days row keeps its pause on a pin', () => {
  expect(nalatiWeatherPage([]).sky.clock).toBeUndefined();
  expect(nalatiDaysRow().pauseOnPin).toBe(nalatiDayClockRow().pauseOnPin);
});

test('HA14: the arms switch writes the slots document as items.arms over held documents, and off ships the slots', () => {
  // the frozen program in the data is a whole return script, enough for the rows (the build swaps in its own)
  const program = (mountedLoadout.upgrades[0]?.power?.rows as { program: unknown } | undefined)?.program;
  const kokpar = { program } as Parameters<typeof nalatiItems>[0];
  // lane f114-nalati3: arms is in ON, so its shipped-before side is WS_HA_OFF's
  delete process.env['WS_HA_PORTS'];
  process.env['WS_HA_OFF'] = 'arms';
  expect(haPort('arms')).toBe(false);
  expect(nalatiItems(kokpar)).toEqual(items);
  expect(heldName('weapons/sabre.json')).toBe('weapons/sabre.json');
  const off = nalatiHeldSlots(kokpar);
  delete process.env['WS_HA_OFF'];
  const on = nalatiHeldSlots(kokpar), declared = parseItems(nalatiItems(kokpar)), arms = declared.arms;
  // each slot keeps its id, item and kind; only its document's name moves, under its own class
  expect(on.slots.map(row => [row.id, row.item, row.kind])).toEqual(off.slots.map(row => [row.id, row.item, row.kind]));
  const document = (row: (typeof on.slots)[number]): string => row.kind === 'blade' && row.source.kind === 'passes' ? row.source.file : 'file' in row ? row.file : '';
  for (const [index, row] of on.slots.entries()) {
    const before = off.slots[index];
    expect(before === undefined ? '' : heldName(document(before))).toBe(document(row));
    expect(document(row)).toMatch(new RegExp(`^items/held/${row.kind}/[a-z]+\\.json$`, 'u'));
    expect(declared.rows.find(item => item.id === row.item)?.held).toBe(document(row));
  }
  // the arms say everything else the slots document said
  expect(arms).toEqual(nalatiItemArms(off));
  expect(arms && { registration: arms.registration, bindAt: arms.bindAt, pause: arms.pause, primary: arms.primary, rifle: arms.rifle, extras: arms.extras, order: arms.order, unlock: arms.unlock, initial: arms.initial, mount: arms.mount, refills: arms.refills })
    .toEqual({ registration: off.registration, bindAt: off.bindAt, pause: off.pause, primary: off.equipment.primary, rifle: off.equipment.rifle, extras: off.equipment.extras, order: off.equipment.order, unlock: off.selection.unlock, initial: off.selection.initial, mount: off.mount, refills: off.refills });
  expect(arms?.upgrades).toEqual(off.upgrades);
});

test('HA18: the Golden King\'s brain folds onto admission\'s frame, on', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('king')).toBe(true);
  const king = nalatiGoldenKingRows(), rows = goldenKingSections(king, bossArenaRoom, NALATI_ADMISSION_NAMES);
  const [encounter] = rows.encounters;
  expect(encounter?.['id']).toBe(king.encounter.id);
  expect(encounter?.['entity']).toBe(king.page.body);
  // every hazard names a strike row, each the page's own strike under the hazard's name
  expect(goldenKingStrikes(king).map(row => row['id'])).toEqual(['beam', 'sand', 'sunburst']);
  if (king.profile.pattern !== 'arena') throw new Error('The King is an arena fight');
  const { brain, hazards } = goldenKingBrain(king.profile.fight, NALATI_ADMISSION_NAMES);
  expect(hazards.map(h => h.id)).toEqual(['ring.0', 'ring.1', 'pour', 'sweep']);
  expect(brain.program).toBe('nalati.admission.projection');
  expect(brain.shares).toEqual({ ...NALATI_ADMISSION_NAMES, outputCapacity: 128 });
  // the joined frame: admission's names as they were, the King's beside them, his memory `mode` and `phase` read
  // under admission's aliases, every name once and inside the frame's 256
  const names = joinedNames(NALATI_ADMISSION_NAMES, goldenKingNames(brain));
  for (const name of NALATI_ADMISSION_NAMES.fields) expect(names.fields[name]).toBe(name);
  expect(names.fields['m0']).toBeUndefined();
  for (const side of [names.fields, names.channels, names.signals]) {
    const values = Object.values(side);
    expect(new Set(values).size).toBe(values.length);
    expect(values.length).toBeLessThanOrEqual(256);
  }
  expect(() => joinedNames({ ...NALATI_ADMISSION_NAMES, channels: [...NALATI_ADMISSION_NAMES.channels, 'glow'] }, goldenKingNames(brain))).toThrow(/overlap/u);
});

test('HA15 and HA17 (lane nalati-ready): creatures and mounts are on; WS_HA_OFF turns them off', () => {
  delete process.env['WS_HA_PORTS'];
  delete process.env['WS_HA_OFF'];
  expect(haPort('mounts')).toBe(true);
  expect(haPort('creatures')).toBe(true);
  process.env['WS_HA_OFF'] = 'mounts';
  expect(haPort('mounts')).toBe(false);
  expect(haPort('creatures')).toBe(true);
  process.env['WS_HA_PORTS'] = 'mounts';
  expect(haPort('mounts')).toBe(false);
});

test('HA17 (lane ha17): mounts on drops the riding.trample row, whose numbers are the page\'s own trail rows', () => {
  const rows = { herds: 'herds', groups: 'groups', external: [] };
  shipped();
  const off = nalatiFamilyHosts(rows), trample = off.find(row => row.host === 'riding.trample');
  expect(trample).toEqual({ host: 'riding.trample', id: 'nalati.trample', radius: grassView.playerRadius, strength: grassView.trail.strength, speedLimit: grassView.trail.speedLimit });
  switched('mounts');
  const on = nalatiFamilyHosts(rows);
  expect(on.map(row => row.host)).toEqual(off.map(row => row.host).filter(host => host !== 'riding.roster' && host !== 'riding.trample' && host !== 'riding.environment' && host !== 'riding.groups' && host !== 'riding.hunt'
    && host !== 'riding.elites' && host !== 'riding.elites-ready'));
});

test('HA17 (lane ha17-6): mounts on drops the riding.groups row; server/world names the same rows as the plan\'s groups', () => {
  const rows = { herds: 'herds', groups: 'groups', external: [] };
  shipped();
  const read = nalatiFamilyHosts(rows).find(row => row.host === 'riding.groups');
  expect(read).toEqual({ host: 'riding.groups', rows: { file: 'server/groups.json' } });
  expect(nalatiGroupsRunner()).toEqual({});
  switched('mounts');
  expect(nalatiFamilyHosts(rows).some(row => row.host === 'riding.groups')).toBe(false);
  expect(nalatiGroupsRunner()).toEqual({ groups: { file: 'server/groups.json' } });
  shipped();
});

test('HA17 (lane ha17-5): mounts on drops the riding.environment row; its numbers are the admission brain\'s law', () => {
  const rows = { herds: 'herds', groups: 'groups', external: [] };
  shipped();
  expect(nalatiFamilyHosts(rows).find(row => row.host === 'riding.environment')).toEqual({ host: 'riding.environment', wind: { x: -0.8, z: 0.6, strength: 0.5 }, flatten: 0.85 });
  switched('mounts');
  expect(nalatiFamilyHosts(rows).some(row => row.host === 'riding.environment')).toBe(false);
  // the AS law answers the row's own numbers, the host's expression in the host's order
  const law = grassEnvironmentSource();
  expect(law).toContain('Do.channel(Channel.grassWindX,-0.8);Do.channel(Channel.grassWindZ,0.6);Do.channel(Channel.grassWindStrength,0.5);');
  expect(law).toContain('Read.field(0,Field.grassBase)*(1-0.85*Read.field(0,Field.grassAmount))');
  expect(grassEnvironmentSource({ ...NALATI_ENVIRONMENT, flatten: 1 })).toContain('(1-1.0*Read');
  // folded into admission (not pasture: its group steps read the grass mid-call); the King's brain shares the names
  expect(nalatiAdmissionNames()).toEqual(NALATI_ADMISSION_NAMES_WITH_GRASS());
  shipped();
  expect(nalatiAdmissionNames()).toBe(NALATI_ADMISSION_NAMES);
});
const NALATI_ADMISSION_NAMES_WITH_GRASS = () => ({ fields: [...NALATI_ADMISSION_NAMES.fields, 'grassAmount', 'grassBase'].sort(),
  channels: [...NALATI_ADMISSION_NAMES.channels, 'grassHeight', 'grassWindStrength', 'grassWindX', 'grassWindZ'].sort(), signals: [...NALATI_ADMISSION_NAMES.signals, 'grassHeight', 'grassWind'].sort() });

test('HA17 (lane ha17-2): mounts on writes no taming poses file; off writes the horse variants and argymaq\'s stallion', () => {
  shipped();
  const [off] = nalatiTamingPoseFiles();
  expect(off?.poses.map(row => `${row.kind}/${row.variant}`)).toContain('argymaq/stallion');
  switched('mounts');
  expect(nalatiTamingPoseFiles()).toEqual([]);
});

test('HA17 (lane ha17-3): the mount session holds the session file\'s sources, its owner and taming entry, and the page\'s thrown hit', () => {
  // the build proof compares the built rows with the off build's riding/session.json; this pins the names and sources
  const programs = { approach: 'approach', breaking: 'breaking', riding: 'riding', initial: { trust: 0 }, client: 'preset', compiled: 'x' } as unknown as Parameters<typeof nalatiMountSession>[0];
  const figure = { mount: 'body' } as unknown as Parameters<typeof nalatiMountSession>[1];
  expect(nalatiMountSession(programs, figure)).toEqual({ owner: 'nalati.riding', preset: 'preset',
    programs: { approach: 'approach', breaking: 'breaking', riding: 'riding', initial: { trust: 0 }, reins }, rest: headlessBoot.rest,
    taming: { binding: assembly.constants.nativeTaming.binding, rail: assembly.constants.nativeTaming.rail, publish: 'riding', object: 'ride' },
    naming: { panel: namePanel, action: 'save', maximum: 16, notice: 'Your horse is ', bondedFeat: 'tame' }, figure,
    thrown: { damage: nativeRide.thrownDamage, label: nativeRide.thrownLabel } });
});

test('HA17 (lane ha17-8): mounts on drops the riding.hunt row; server/world names its config and the pasture brain', () => {
  const rows = { herds: 'herds', groups: 'groups', external: [] }, pasture = { id: 'nalati.pasture-wind' };
  shipped();
  expect(nalatiFamilyHosts(rows).find(row => row.host === 'riding.hunt')).toEqual({ host: 'riding.hunt', config: { file: 'server/population.json' } });
  expect(nalatiHuntPlan(pasture)).toEqual({});
  switched('mounts');
  expect(nalatiFamilyHosts(rows).some(row => row.host === 'riding.hunt')).toBe(false);
  expect(nalatiHuntPlan(pasture)).toEqual({ hunt: { config: { file: 'server/population.json' }, trample: { value: pasture } } });
  shipped();
});

test('HA17 (lane ha17-8): the trample law answers 8 slots, 4 channels each, and reads the engine\'s field names', () => {
  const source = huntTrampleSource(), channels = new Set([...source.matchAll(/Channel\.([A-Za-z0-9_]+)/g)].map(match => match[1]));
  expect(HUNT_TRAMPLE_SLOTS).toBe(8);
  expect(channels.size).toBe(32);
  for (let slot = 0; slot < 8; slot++) for (const word of ['Radius', 'Strength', 'X', 'Z']) expect(channels.has(`huntTrample${String(slot)}${word}`)).toBe(true);
  expect(new Set([...source.matchAll(/Field\.([A-Za-z0-9_]+)/g)].map(match => match[1]))).toEqual(new Set(['huntRadius', 'huntAlive', 'huntSpeed', 'huntScale', 'huntX', 'huntZ', 'huntYaw',
    'huntPlayerX', 'huntPlayerZ', 'huntMinSpeed', 'huntRange', 'huntFullSpeed']));
  expect(source).toContain('Signal.huntTrample');
});

test('HA15 creatures: each species row carries its look book record as `sim`; off, the rows as they were', () => {
  const book = { lookBook: { rows: [{ metadata: { kind: 'wolf', walkSpeed: 6 } }, { metadata: { kind: 'ghost-rider', walkSpeed: 8.5 } }] } };
  const rows = () => ({ species: [{ kind: 'ghost-rider' }, { kind: 'wolf' }] as { kind: string; sim?: unknown }[] });
  shipped();
  expect(haPort('creatures')).toBe(false);
  expect(withSpeciesSims(rows(), book)).toEqual(rows());
  switched('creatures');
  expect(withSpeciesSims(rows(), book).species).toEqual([{ kind: 'ghost-rider', sim: { kind: 'ghost-rider', walkSpeed: 8.5 }, book: CREATURE_BOOK }, { kind: 'wolf', sim: { kind: 'wolf', walkSpeed: 6 }, book: CREATURE_BOOK }]);
  expect(() => withSpeciesSims({ species: [{ kind: 'unicorn' }] }, book)).toThrow('Species unicorn has no look book record');
});

test('HA15 creatures: the look book is look/creature-books/grasslands, holding each look row\'s skeleton bones; off, as shipped', () => {
  const bones = (y: number) => [{ name: 'body', parent: null, pos: [0, y, 0] }];
  const presentation = { packedBodies: { skeletons: [{ bones: bones(1) }, { bones: bones(2) }], rows: [{ kind: 'horse', variant: 'horse:bay', skeleton: 0 },
    { kind: 'canid', variant: 'canid:grey', skeleton: 1 }] }, lookBook: { rows: [
    { family: 'horse', metadata: { kind: 'horse', variants: [{ id: 'bay' }] }, variants: { bay: { body: 'horse:bay' } } },
    { family: 'horse', metadata: { kind: 'argymaq', variants: [{ id: 'stallion' }] }, variants: { stallion: { body: 'horse:bay' } } },
    { family: 'canid', metadata: { kind: 'wolf', variants: [{ id: 'grey' }] }, variants: { grey: { body: 'canid:grey' } } }] } };
  const looks = () => ({ poses: {}, rows: [{ kind: 'horse', skeleton: 'horse.v1' }, { kind: 'argymaq', skeleton: 'horse.v1' }, { kind: 'wolf', skeleton: 'wolf.v1' }] });
  shipped();
  expect(creatureBookName()).toBe('actors/species-looks.json');
  expect(withLookBones(looks(), presentation)).toEqual(looks());
  expect(nalatiFamilyHosts({ herds: 'h', groups: 'g', external: [] }).find(row => row.host === 'encounter.patrol')).toMatchObject({ looks: 'actors/species-looks.json' });
  switched('creatures');
  expect(creatureBookName()).toBe('look/creature-books/grasslands.json');
  expect(withLookBones(looks(), presentation)).toEqual({ ...looks(), skeletons: { 'horse.v1': bones(1), 'wolf.v1': bones(2) } });
  expect(nalatiFamilyHosts({ herds: 'h', groups: 'g', external: [] }).find(row => row.host === 'encounter.patrol')).toMatchObject({ looks: CREATURE_BOOK });
  expect(() => withLookBones({ rows: [{ kind: 'unicorn', skeleton: 'u.v1' }] }, presentation)).toThrow('Look unicorn has no packed skeleton');
  const clash = { rows: [{ kind: 'horse', skeleton: 'one.v1' }, { kind: 'wolf', skeleton: 'one.v1' }] };
  expect(() => withLookBones(clash, presentation)).toThrow('Skeleton one.v1 differs between looks');
});

test('HA15 creatures (ha15-5): the camps\' page herd over the crowd body, rows with `directed`, the book with `program`; off, as shipped', () => {
  const presentation = { packedBodies: { skeletons: [{ bones: [{ name: 'body', parent: null, pos: [0, 1, 0] }] }], rows: [{ kind: 'horse', variant: 'horse:bay', skeleton: 0 }] },
    lookBook: { program: { module: 'species' }, rows: [{ family: 'horse', metadata: { kind: 'ghost-rider', variants: [{ id: 'bay' }] }, variants: { bay: { body: 'horse:bay' } },
      directed: { signal: 'patrolMotion' } }] } };
  const looks = () => ({ poses: {}, rows: [{ kind: 'ghost-rider', skeleton: 'horse.v1' }] });
  const rows = () => ({ species: [{ kind: 'ghost-rider' }] as { kind: string; directed?: unknown }[] });
  const file = { species: presentation, page: {}, draws: [], pivots: [], parts: [], radius: 1 };
  shipped();
  expect(crowdNames()).toEqual({ json: 'actors/sheep.json', binary: 'actors/sheep.bin' });
  expect(crowdFile(file)).toBe(file);
  expect(withSpeciesSims(rows(), presentation)).toEqual(rows());
  switched('creatures');
  expect(crowdNames()).toEqual({ json: 'look/crowd-bodies/sheep.json', binary: 'look/crowd-bodies/sheep.bin' });
  expect(crowdFile(file)).toEqual({ page: {}, draws: [], pivots: [], parts: [], radius: 1 });
  expect(withSpeciesSims(rows(), presentation).species[0]?.directed).toEqual({ signal: 'patrolMotion' });
  expect(withLookBones(looks(), presentation)).toMatchObject({ program: { module: 'species' } });
  const { kind: _kind, ...row } = NALATI_WILDLIFE_ROW;
  expect(nalatiPageHerd()).toEqual({ ...row, file: populationNames().table, crowd: crowdNames() });
  shipped();
});

test('HA17 (lane ha17-9): mounts on drops the riding.elites and riding.elites-ready rows; server/world names the same four fields as elites', () => {
  const rows = { herds: 'herds', groups: 'groups', external: [] };
  shipped();
  const off = nalatiFamilyHosts(rows), row = off.find(entry => entry.host === 'riding.elites');
  expect(row).toEqual({ host: 'riding.elites', rows: { file: 'server/elites.json' }, strikes: { file: 'server/elite-strikes.json' }, projected: 2, conditions: NALATI_ELITE_CONDITIONS });
  expect(off.some(entry => entry.host === 'riding.elites-ready')).toBe(true);
  expect(nalatiElitesPlan()).toEqual({});
  switched('mounts');
  const on = nalatiFamilyHosts(rows);
  expect(on.some(entry => entry.host === 'riding.elites' || entry.host === 'riding.elites-ready')).toBe(false);
  const { host: _host, ...fields } = row as { readonly host: string };
  expect(nalatiElitesPlan()).toEqual({ elites: fields });
  shipped();
});

test('HA15 creatures (ha15-6): the population table and habitat at their homes, the patrol names no species book; mounts drops the roster row', () => {
  const rows = { herds: 'herds', groups: 'groups', external: [] };
  const patrol = () => nalatiFamilyHosts(rows).find(entry => entry.host === 'encounter.patrol') as Record<string, unknown> | undefined;
  shipped();
  expect(populationNames()).toEqual({ table: 'actors/wildlife.json', habitat: 'sim/population-metadata.json' });
  expect(patrol()).toMatchObject({ actors: 'actors/sheep.json' });
  expect(nalatiFamilyHosts(rows).some(entry => entry.host === 'riding.roster')).toBe(true);
  switched('creatures');
  expect(populationNames()).toEqual({ table: 'actors/populations/grasslands.json', habitat: 'world/habitats/grasslands.json' });
  expect(nalatiPageHerd().file).toBe('actors/populations/grasslands.json');
  expect(patrol()).not.toHaveProperty('actors');
  expect(Object.keys(patrol() ?? {})).toEqual(['host', 'step', 'rows', 'looks', 'herds', 'external']);
  switched('mounts');
  expect(nalatiFamilyHosts(rows).some(entry => entry.host.startsWith('riding.'))).toBe(false);
  shipped();
});

test('HA4, HA9-11, S52 (lane f114-nalati): names and debug are on at sdk 0.10.16; WS_HA_OFF turns them off', () => {
  delete process.env['WS_HA_PORTS'];
  delete process.env['WS_HA_OFF'];
  expect(haPort('names')).toBe(true);
  expect(haPort('debug')).toBe(true);
  process.env['WS_HA_OFF'] = 'names,debug';
  expect(haPort('names')).toBe(false);
  expect(haPort('debug')).toBe(false);
});

test('HA9, HA10, HA13 (lane gaps-2): names moves the weather, water and dressing files to their folders', () => {
  delete process.env['WS_HA_PORTS']; process.env['WS_HA_OFF'] = 'names';
  expect([weatherFxFile(), waterFile(), dressingBook('phone'), dressingBook('desktop'), scatterPage(0), scatterPage(1)]).toEqual([
    'world/weather-fx.json', 'world/water.json', 'world/dressing-phone.json', 'world/dressing-desktop.json',
    'world/dressing-pages/0.json', 'world/dressing-pages/1.json']);
  expect(nalatiDressingPageReference('world/dressing-rose.json')).toEqual({ file: 'world/dressing-pages/1.json', member: 'rose' });
  expect(JSON.stringify(nalatiWeatherPage([])).split('"world/weather-fx.json"')).toHaveLength(3);
  delete process.env['WS_HA_OFF'];
  expect([weatherFxFile(), waterFile(), dressingBook('phone'), dressingBook('desktop'), scatterPage(0), scatterPage(1)]).toEqual([
    'world/weather-effects/grasslands.json', 'world/waters/grasslands.json', 'world/dressings/grasslands-phone.json',
    'world/dressings/grasslands-desktop.json', 'world/scatter-pages/grasslands-0.json', 'world/scatter-pages/grasslands-1.json']);
  expect(nalatiDressingPageReference('world/dressing-rose.json')).toEqual({ file: 'world/scatter-pages/grasslands-1.json', member: 'rose' });
  const page = JSON.stringify(nalatiWeatherPage([]));
  expect(page.split('"world/weather-effects/grasslands.json"')).toHaveLength(3);
  expect(page).not.toContain('weather-fx.json');
});

test('HA11 (lane ha11-books): names moves the cover, gear, cloud and shape books to their folders', async () => {
  const rows = async (): Promise<string> => {
    vi.resetModules();
    const [{ EXPLORER_CATALOGUE }, ports] = await Promise.all([import('../src/generators/explorerCatalogue'), import('../src/generators/haPorts')]);
    const assembly = ports.withShapeBook(worldAssemblyRows);
    return JSON.stringify({ explorer: EXPLORER_CATALOGUE, prelude: assembly.construction.prelude,
      names: [ports.coverBook('phone'), ports.coverBook('desktop'), ports.gearBook(), ports.cloudSpecimenFile(), ports.shapeBookFile()] });
  };
  delete process.env['WS_HA_PORTS']; process.env['WS_HA_OFF'] = 'names';
  const off = await rows();
  for (const name of ['models/cover-phone.json', 'models/cover-desktop.json', 'models/gear-book.json', 'models/cloud-specimen.json', 'models/shape-book.json'])
    expect(off).toContain(`"${name}"`);
  expect(off).not.toMatch(/specimen-books|cloud-specimens|fixed-draws/u);
  delete process.env['WS_HA_OFF'];
  const on = await rows();
  expect(JSON.parse(on).names).toEqual(['models/specimen-books/grasslands-phone.json', 'models/specimen-books/grasslands-desktop.json',
    'models/specimen-books/gear.json', 'models/cloud-specimens/storm-titan.json', 'models/fixed-draws/grasslands.json']);
  expect(JSON.parse(on).prelude).toEqual({ draws: 'models/fixed-draws/grasslands.json' });
  expect(on).not.toMatch(/models\/(cover-phone|cover-desktop|gear-book|cloud-specimen|shape-book)\.json/u);
  expect(on.split('"models/specimen-books/grasslands-phone.json"').length).toBe(off.split('"models/cover-phone.json"').length);
});

test('HA20 (lane ha20): stealth is on (lane f114-nalati): the plan writes play.entry with the same owners and no player/stealth rows; off, stealth.entry', () => {
  process.env['WS_HA_OFF'] = 'stealth';
  expect(haPort('stealth')).toBe(false);
  const off = nalatiPlayEntry();
  expect(off).toMatchObject({ kind: 'stealth.entry', claims: 'nalati.arsenal', riding: 'nalati.riding', night: 'nalati.night', impactExclusion: 4.5, debugRiding: 'nalati.ride' });
  expect(nalatiStealthSections('rows')).toEqual([['player/stealth', 'rows']]);
  delete process.env['WS_HA_OFF'];
  expect(haPort('stealth')).toBe(true);
  expect(nalatiPlayEntry()).toEqual({ kind: 'play.entry', claims: 'nalati.arsenal', ride: 'nalati.riding', animals: ['nalati.night'], landing: { exclusion: 4.5 }, debug: 'nalati.ride' });
  expect(nalatiStealthSections('rows')).toEqual([]);
});

test('HA21 (lane ha21): saves is on (lane f114-nalati): the plan carries the saved-record policy in state.records and no file; off, the file', () => {
  process.env['WS_HA_OFF'] = 'saves';
  expect(haPort('saves')).toBe(false);
  expect(nalatiSavedRecordsRow()).toEqual({ kind: 'state.adventure', file: 'quests/persistence.json', id: 'progress', progress: true });
  expect(nalatiSavedRecordsBlobs(() => 'blob')).toEqual(['blob']);
  delete process.env['WS_HA_OFF'];
  expect(haPort('saves')).toBe(true);
  // the same policy, so the same state/state fields: nalati.bosses, .elites, .horse-names, .cosmetics, .bond, .feat-counts
  expect(nalatiSavedRecordsRow()).toEqual({ kind: 'state.records', id: 'progress', progress: true, records: nalatiPersistenceRows() });
  expect(nalatiSavedRecordsBlobs(() => 'blob')).toEqual([]);
});

test('HA18 (lane nalati-r4): pages is on (sdk 0.12.0): the night\'s and the elites\' plan rows stand on the night patrol\'s page; off, the plan rows', () => {
  process.env['WS_HA_OFF'] = 'pages';
  expect(haPort('pages')).toBe(false);
  const [entry] = nalatiEliteEntryRows(), [construct, night] = nalatiNightPlanRows();
  expect([entry?.kind, construct?.kind, night?.kind]).toEqual(['elite.entry', 'elite.construct', 'timed.encounters']);
  expect(nalatiPatrolPage('combat/schedules/night.json')).toBeUndefined();
  delete process.env['WS_HA_OFF'];
  expect(haPort('pages')).toBe(true);
  expect([...nalatiEliteEntryRows(), ...nalatiNightPlanRows()]).toEqual([]);
  // the plan rows' fields, less the ones no engine reads; the elites' night and weather are the page's own
  const { kind: _timed, species: _species, file, ...page } = night as Record<string, unknown>;
  const { kind: _construct, fight: _fight, weather, night: owner, ...elites } = construct as Record<string, unknown>;
  const { kind: _entry, owner: _owner, ...bind } = entry as Record<string, unknown>;
  expect([weather, owner, file]).toEqual([page['weather'], page['owner'], 'combat/schedules/night.json']);
  expect(nalatiPatrolPage('combat/schedules/night.json')).toEqual({ ...page, elites: { ...elites, ...bind } });
  expect(() => nalatiPatrolPage('combat/timed-encounters.json')).toThrow('another file');
});
