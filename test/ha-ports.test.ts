// HOST-AUDIT Z step (lane w2-nalati): ports land behind generators/haPorts.ts switches, on from the pin that reads them.
import { afterEach, expect, test, vi } from 'vitest';
import worldAssemblyRows from '../src/data/worldAssembly.json' with { type: 'json' };
import { dressingBook, haPort, scatterPage, waterFile, weatherFxFile } from '../src/generators/haPorts';
import { nalatiDressingPageReference } from '../src/generators/dressingPages';
import { BRAIN_SOURCES, TITAN_SOURCES, withoutKing } from '../src/generators/decisionSourceInventory';
import { nalatiRiverBody } from '../src/generators/riverBody';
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
import { NALATI_ADMISSION_NAMES } from '../src/generators/admissionProgram';
import bossArenaRoom from '../src/data/bossArenaRoom.json' with { type: 'json' };

const saved = process.env['WS_HA_PORTS'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; });

test('panels and king are on; arms waits, which WS_HA_PORTS still switches', () => {
  delete process.env['WS_HA_PORTS'];
  for (const port of ['water', 'held', 'hud', 'weather', 'ride', 'sky', 'camps', 'panels', 'king'] as const) expect(haPort(port)).toBe(true);
  expect(haPort('arms')).toBe(false);
  process.env['WS_HA_PORTS'] = 'arms';
  expect(haPort('arms')).toBe(true);
});

test('HA18: titan is off (lane f114); WS_HA_PORTS switches it on beside king, which is on', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('titan')).toBe(false);
  expect(haPort('king')).toBe(true);
  process.env['WS_HA_PORTS'] = 'titan';
  expect(haPort('titan')).toBe(true);
  expect(haPort('king')).toBe(true);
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
  delete process.env['WS_HA_PORTS'];
  expect(haPort('arms')).toBe(false);
  expect(nalatiItems(kokpar)).toEqual(items);
  expect(heldName('weapons/sabre.json')).toBe('weapons/sabre.json');
  const off = nalatiHeldSlots(kokpar);
  process.env['WS_HA_PORTS'] = 'arms';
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

test('HA9, HA10, HA13 (lane gaps-2): names moves the weather, water and dressing files to their folders', () => {
  delete process.env['WS_HA_PORTS'];
  expect([weatherFxFile(), waterFile(), dressingBook('phone'), dressingBook('desktop'), scatterPage(0), scatterPage(1)]).toEqual([
    'world/weather-fx.json', 'world/water.json', 'world/dressing-phone.json', 'world/dressing-desktop.json',
    'world/dressing-pages/0.json', 'world/dressing-pages/1.json']);
  expect(nalatiDressingPageReference('world/dressing-rose.json')).toEqual({ file: 'world/dressing-pages/1.json', member: 'rose' });
  expect(JSON.stringify(nalatiWeatherPage([])).split('"world/weather-fx.json"')).toHaveLength(3);
  process.env['WS_HA_PORTS'] = 'names';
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
  delete process.env['WS_HA_PORTS'];
  const off = await rows();
  for (const name of ['models/cover-phone.json', 'models/cover-desktop.json', 'models/gear-book.json', 'models/cloud-specimen.json', 'models/shape-book.json'])
    expect(off).toContain(`"${name}"`);
  expect(off).not.toMatch(/specimen-books|cloud-specimens|fixed-draws/u);
  process.env['WS_HA_PORTS'] = 'names';
  const on = await rows();
  expect(JSON.parse(on).names).toEqual(['models/specimen-books/grasslands-phone.json', 'models/specimen-books/grasslands-desktop.json',
    'models/specimen-books/gear.json', 'models/cloud-specimens/storm-titan.json', 'models/fixed-draws/grasslands.json']);
  expect(JSON.parse(on).prelude).toEqual({ draws: 'models/fixed-draws/grasslands.json' });
  expect(on).not.toMatch(/models\/(cover-phone|cover-desktop|gear-book|cloud-specimen|shape-book)\.json/u);
  expect(on.split('"models/specimen-books/grasslands-phone.json"').length).toBe(off.split('"models/cover-phone.json"').length);
});
