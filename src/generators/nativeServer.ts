import { GREAT_KURGAN, GREAT_KURGAN_DOOR } from './poiLayout';
import { serverBlob, type NativeAssemblyPlan, type ServerBlob } from '@wildshard/sdk/blobs';
import type { PlatformDataSectionName } from '@wildshard/format/platformDataSections';
import { NATIVE_ASSEMBLY_DATA_SCHEMA } from '@wildshard/format/nativeAssembly';
import { parsePopulationKnockdownSource } from '@wildshard/sdk/nativePopulationRows';
import boot from '../data/headlessBoot.json' with { type: 'json' };
import crowdNativeProjection from '../data/crowdNativeProjection.json' with { type: 'json' };
import nativeRide from '../data/nativeRiding.json' with { type: 'json' };
import worldUpdates from '../data/worldUpdates.json' with { type: 'json' };
import type { NalatiAdmission } from './admissionProgram';
import { NALATI_ECOLOGY as ecology } from './ecology.mjs';
import { buildEliteEntryPageRows } from './eliteEntryRows';
import { nalatiHeadlessAssembly } from './nativeGroups';
import { nalatiDeclaredBootSpawns, nalatiPhysics } from './physics';
import { nalatiRidingPopulation, type NalatiRidingPrograms } from './ridingRows.mjs';
import type { NalatiTitanProgram } from './stormTitanRows.mjs';
import { NALATI_ENVIRONMENT } from './grassEnvironment';
import { fightFile, haPort } from './haPorts';
import { nalatiPatrolPage } from './patrolPage';
import { creatureBookName, populationNames } from './speciesSim';
import { EAGLE_ROCK } from './layout';

function declared<T>(value: T | undefined, message: string): T { if (value === undefined) throw new Error(message); return value; }

const bootRows = (pasture: NalatiTitanProgram, admissionInput: NalatiAdmission, ridingPrograms: NalatiRidingPrograms) => {
  const { compiled: _admissionCompiled, ...admission } = admissionInput;
  const { compiled: _ridingCompiled, ...riding } = ridingPrograms;
  return { ...boot, worldUpdates,
    hunt: { ...ecology.gameplay, ...ecology.species, sheepdog: { aggressive: false, walkSpeed: 1.4 }, [ecology.argymaq]: ecology.gameplay.horse },
    admission, pasture, riding };
};
/** Every authored native identity, stream, recipe and policy the riding world boots from, around the build's programs. */
export type NalatiNativeBootRows = ReturnType<typeof bootRows>;
export function nalatiNativeBootRows(pasture: NalatiTitanProgram, admission: NalatiAdmission, riding: NalatiRidingPrograms): NalatiNativeBootRows { return bootRows(pasture, admission, riding); }

const assemblyRows = (pasture: NalatiTitanProgram, admission: NalatiAdmission, nativeShelters: [number, number, number][]) => {
  const assembly = nalatiHeadlessAssembly(pasture, admission), constants = assembly.constants;
  const riding = nalatiRidingPopulation(ecology);
  return { ...assembly, constants: { ...constants,
    pageElites: { ...buildEliteEntryPageRows(), profiles: ecology.keeperElites.map(value => ({ id: value.def.id, value })) },
    eliteDefs: Object.fromEntries(Object.entries(ecology.elites).filter(([id]) => ['aqbars', 'kokbori', 'argymaq'].includes(id)).map(([id, def]) => [id, {
      id: def.id, lair: def.lair, awareR: def.awareR, engageR: def.engageR, leashR: def.leashR, rule: def.rule, respawnMin: def.respawnMin, drop: { skin: def.drop.skin },
    }])),
    nativePopulation: { ...riding, driver: { ...riding.driver, projection: crowdNativeProjection } },
    nativeRide: { ...nativeRide, roads: boot.roads }, nativeShelters,
  } };
};
/** The population, riding, elite and shelter rows the native hosts read, around the build's programs and placed shelters. */
export type NalatiNativeAssemblyRows = ReturnType<typeof assemblyRows>;
export function nalatiNativeAssemblyRows(pasture: NalatiTitanProgram, admission: NalatiAdmission, nativeShelters: [number, number, number][]): NalatiNativeAssemblyRows { return assemblyRows(pasture, admission, nativeShelters); }

/** The elite roster the native kernels bind: three members, two kernels and the borrowed stallion's projection. */
export function nalatiEliteRows(constants: {
  eliteDefs: Readonly<Record<string, unknown>>;
  pageElites: { profiles: readonly { value: { def: { id: string; lair: { x: number; z: number }; awareR: number }; spec: unknown } }[] };
  nativeKnockdown: unknown;
}, nativeEliteStrikes: Readonly<Record<'swipe' | 'pounce' | 'bite', { readonly id: string }>>): unknown {
  const profile = (at: number) => declared(constants.pageElites.profiles[at], 'Missing elite profiles').value, aqbars = profile(0), kokbori = profile(1);
  return { step: 'nalati.elites', version: 1, wire: { detached: 'argDetached' },
    rows: [{ def: constants.eliteDefs['aqbars'], snapshot: 'aqbars', member: { kind: 'leopard', variant: 'aqbars', source: 'boot', yaw: 0, memory: { low: 0.3 } } },
      { def: constants.eliteDefs['kokbori'], snapshot: 'kokbori', member: { kind: 'kokbori', variant: 'kokbori', source: 'spawn', yaw: 3.141592653589793 }, pack: { offset: [-6, 4], variants: ['grey', 'tawny', 'grey', 'dark', 'scout'], kind: 'wolf', idPrefix: 'creature:' } },
      { def: constants.eliteDefs['argymaq'], snapshot: 'argymaq', member: { kind: 'argymaq', variant: 'stallion', source: 'herd', yaw: 0 }, continuation: { borrowed: { group: 1, role: 'guard' }, detachable: true } }],
    roles: ['native', 'native', 'borrowed'],
    kernels: [{ id: aqbars.def.id, profile: { pattern: 'pouncer', spec: aqbars.spec }, lair: { x: aqbars.def.lair.x, z: aqbars.def.lair.z }, awareRadius: aqbars.def.awareR, contacts: [{ amount: 14, strike: nativeEliteStrikes.swipe.id }], fallbackStrike: nativeEliteStrikes.pounce.id, knockdown: constants.nativeKnockdown },
      { id: kokbori.def.id, profile: { pattern: 'howler', spec: kokbori.spec }, lair: { x: kokbori.def.lair.x, z: kokbori.def.lair.z }, awareRadius: kokbori.def.awareR, contacts: [], fallbackStrike: nativeEliteStrikes.bite.id, knockdown: constants.nativeKnockdown }],
    projections: { argymaq: { signal: 'argymaqTick', states: { display: 1, charge: 2, beaten: 3 }, bondedState: 'bonded', brokenState: 'beaten', adoption: { variant: 'tulpar', scale: 1.3 } } } };
}

/** How each elite's condition word reads the clock and the storm through the admission programme. */
export const NALATI_ELITE_CONDITIONS = { rules: { always: { rule: 0, phase: false, storm: false }, storm: { rule: 1, phase: true, storm: true }, night: { rule: 2, phase: true, storm: false }, dusk: { rule: 3, phase: true, storm: false } },
  phases: { dawn: 0, day: 0, golden: 0, dusk: 1, night: 2 }, storm: { calm: 0, storm: 1 } };

/** Nalati's native assembly (P1-E3.1b, J90): its hosts in install order, as data over the files in its shard file. */
function nalatiNativeAssemblyPlan(nativeBake: NonNullable<NativeAssemblyPlan['bake']>['reader'] & { readonly size: number; readonly resolution: number }): NativeAssemblyPlan {
  return { kind: 'native-assembly', level: { speed: 5, authorCap: true, ground: { size: nativeBake.size, height: 0 } }, terrain: { kind: 'shard-tile', resolution: 256, size: 500 }, navigation: 'shard',
    bake: { rows: { file: 'server/physics.json' }, reader: nativeBake, ground: 'data/physics-ground.bin', colliders: ['data/physics-colliders-0.bin', 'data/physics-colliders-1.bin'], read: 'bake', keep: ['spawns'],
      owners: { file: populationNames().habitat }, seal: { file: fightFile('combat/room-entry.json'), path: ['room'] } },
    collision: { resolution: nativeBake.resolution }, entries: { walk: { lanes: 23, walk: 40, start: 249, maxTicks: 800 } },
    boot: { file: 'server/boot.json' },
    // FORMAT-PRUNE FP16d: no host row. The engine stands collision (the bake is read whole), the day (the forest weather's
    // sky clock, world/forest-weather.json sky.clock) and the riding, boss and patrol families from their server/* sections
    // (nalatiHostSections)
    features: [] };
}

/** HOST-AUDIT HA18 (lane enc-home): each fight host's stand kind and the encounter row it stands. */
const FIGHT_STANDS: Readonly<Record<string, readonly [kind: string, encounter: string]>> = { 'boss.arena': ['arena', 'golden-king'],
  'boss.open-arena': ['open-arena', 'storm-titan'], 'encounter.patrol': ['patrol', 'nalati.night-patrol'] };
/** A host row as the server sections held it. Format 0.122 deleted most of these hosts from the plan's own rows; their
 *  fields now ride the stands, boot rows and server/world, and these rows only feed those (and the off builds). */
type HostRow = { readonly host: string } & Readonly<Record<string, unknown>>;
/** FORMAT-PRUNE FP16d: Nalati's riding, boss and patrol hosts, each family's rows in install order, as its section holds them. */
/** The native group rows' file: the `riding.groups` row's read, or (`mounts` on) the plan's `groups`. */
const GROUP_ROWS_FILE = 'server/groups.json';
export function nalatiFamilyHosts(rows: { readonly herds: string; readonly groups: string; readonly external: readonly unknown[] }): readonly HostRow[] {
  // HOST-AUDIT HA17 (lane ha17): `mounts` on, the engine tramples by the page's trail rows, and the host's row goes
  // HOST-AUDIT HA17 (lane ha17-5): `mounts` on, the environment is a brain in the admission module (grassEnvironment.ts),
  // named by the plan's `environment`, and its host row goes
  // HOST-AUDIT HA17 (lane ha17-6): `mounts` on, the plan's `groups` names the group rows (their laws are pasture's group
  // step guests), and the host row goes
  // HOST-AUDIT HA17 (lane ha17-8): `mounts` on, the plan's `hunt` names the population config and the pasture module, whose
  // AS twin answers the bodies' trample (huntTrample.ts), and the host row goes
  // HOST-AUDIT HA17 (lane ha15-6): `mounts` on, the boot rows' `roster` is the roster's row (the engine stands it there)
  // HOST-AUDIT HA17 (lane ha17-9): `mounts` on, the plan's `elites` names the roster's four fields (format 0.119); the
  // engine stands the roster where its row stood and the readiness where `riding.elites-ready` stood, and both rows go
  // HOST-AUDIT HA18 (lane enc-home): `encounters` on, the fight hosts' rows are their encounters' stands (nalatiFightStands)
  const hosts = familyHosts(rows), moved = new Set(['riding.roster', 'riding.trample', 'riding.environment', 'riding.groups', 'riding.hunt', 'riding.elites', 'riding.elites-ready']);
  const kept = haPort('mounts') ? hosts.filter(row => !moved.has(row.host)) : hosts;
  return haPort('encounters') ? kept.filter(row => !(row.host in FIGHT_STANDS)) : kept;
}
/** HOST-AUDIT HA17 (lane ha17-6): with `mounts` on, server/world's `groups`, the read the `riding.groups` row held. */
export function nalatiGroupsRunner(): { readonly groups?: { readonly file: string } } {
  return haPort('mounts') ? { groups: { file: GROUP_ROWS_FILE } } : {};
}
/** The population config's file: the `riding.hunt` row's read, or (`mounts` on) the plan's `hunt`. */
const POPULATION_FILE = 'server/population.json';
/** HOST-AUDIT HA17 (lane ha17-8): with `mounts` on, server/world's `hunt`: the read the `riding.hunt` row held and the
 *  pasture program row (the boot's), whose module answers the trample. */
export function nalatiHuntPlan(pasture: unknown): { readonly hunt?: { readonly config: { readonly file: string }; readonly trample: { readonly value: unknown } } } {
  return haPort('mounts') ? { hunt: { config: { file: POPULATION_FILE }, trample: { value: pasture } } } : {};
}
/** The elite roster's reads and settings: the `riding.elites` row's, or (`mounts` on) the plan's `elites`. */
const ELITE_FIELDS = { rows: { file: 'server/elites.json' }, strikes: { file: 'server/elite-strikes.json' }, projected: 2, conditions: NALATI_ELITE_CONDITIONS } as const;
/** HOST-AUDIT HA17 (lane ha17-9): with `mounts` on, server/world's `elites`: the four fields the `riding.elites` row held. */
export function nalatiElitesPlan(): { readonly elites?: typeof ELITE_FIELDS } {
  return haPort('mounts') ? { elites: ELITE_FIELDS } : {};
}
function familyHosts(rows: { readonly herds: string; readonly groups: string; readonly external: readonly unknown[] }): readonly HostRow[] {
  return [{ host: 'riding.roster' },
      { host: 'riding.trample', id: 'nalati.trample', radius: 0.55, strength: 1, speedLimit: 30 }, { host: 'riding.environment', wind: { ...NALATI_ENVIRONMENT.wind }, flatten: NALATI_ENVIRONMENT.flatten },
      { host: 'riding.groups', rows: { file: GROUP_ROWS_FILE } },
      { host: 'riding.elites', ...ELITE_FIELDS },
      { host: 'riding.hunt', config: { file: POPULATION_FILE } },
      // HOST-AUDIT HA17: no riding.mounted row (format 0.113 deleted the host); the engine rides the horse's declared mount
      { host: 'boss.arena', id: 'nalati.king', file: fightFile('combat/room-entry.json'), body: { kind: 'golden-king', variant: 'king' }, reward: 'goldenBow',
        entrance: [GREAT_KURGAN.x - Math.sin(GREAT_KURGAN_DOOR) * (GREAT_KURGAN.r + 3), 0, GREAT_KURGAN.z - Math.cos(GREAT_KURGAN_DOOR) * (GREAT_KURGAN.r + 3), GREAT_KURGAN_DOOR] },
      { host: 'riding.elites-ready' },
      // OF38d4b: no held.arms row; the engine stands the arsenal from held/slots.json (nalati.arsenal: step nalati.weapons,
      // inputs nalati.weapon.*), the sprint speed and the storm's wind rows, as this row once wrote them
      { host: 'encounter.patrol', step: 'nalati.patrol', rows: fightFile('combat/timed-encounters.json'), ...haPort('creatures') ? {} : { actors: 'actors/sheep.json' }, looks: creatureBookName(), herds: rows.herds, external: { value: rows.external } },
      { host: 'boss.open-arena', id: 'nalati.titan', fight: fightFile('combat/titan-fight.json'), geometry: fightFile('combat/titan-geometry.json'), view: 'titan-view', groups: rows.groups,
        input: { use: 'nalati.titan.use', skip: 'nalati.titan.skip' }, target: 'encounter:storm-titan:heart', grants: [{ item: 'naizagai', count: 1 }, { item: 'sky-marked-saddle', count: 1 }] }];
}

/** An off build's host section: format 0.122 no longer names server/riding, server/boss or server/patrol, which only a
 *  build with `mounts` or `encounters` off writes. */
const offSection = (name: string): PlatformDataSectionName => name as PlatformDataSectionName;

/** FORMAT-PRUNE FP16d, FP21: the `server/world`, `server/riding`, `server/boss` and `server/patrol` sections, from the same rows and settings the plan once held. */
export function nalatiHostSections(pasture: NalatiTitanProgram, admission: NalatiAdmission, nativeShelters: [number, number, number][]): readonly (readonly [PlatformDataSectionName, unknown])[] {
  const { constants } = nalatiNativeAssemblyRows(pasture, admission, nativeShelters);
  const hosts = nalatiFamilyHosts({ herds: constants.nativeTaming.herds, groups: constants.nativePopulation.groups, external: constants.pageElites.borrowed });
  const family = (owns: (host: string) => boolean) => ({ version: 1, hosts: hosts.filter(row => owns(row.host)) });
  const { kind: _kind, features: _features, ...world } = nalatiNativeAssemblyPlan(constants.nativeBake);
  // HOST-AUDIT HA17 (lane ha17-5, `mounts` on): the environment brain is the admission module's program row (the boot's)
  const { compiled: _compiled, ...admitted } = admission;
  const environment = haPort('mounts') ? { environment: { value: admitted } } : {};
  return [['server/world', { version: 1, ...world, ...environment, ...nalatiGroupsRunner(), ...nalatiHuntPlan(pasture), ...nalatiElitesPlan() }],
    // HOST-AUDIT HA17 (lane ha15-6): `mounts` on, the roster stands from the boot rows' `roster` and no riding row is left,
    // so the family section goes with it
    ...haPort('mounts') ? [] : [[offSection('server/riding'), family(host => host.startsWith('riding.'))] as const], ...haPort('encounters') ? [] : [[offSection('server/boss'), family(host => host.startsWith('boss.'))] as const, [offSection('server/patrol'), family(host => host === 'encounter.patrol')] as const]];
}

/** The two room fights' page entries: the open arena's (with its finishes) and the King's room's. */
export const NALATI_ARENA_ENTRIES = [{ kind: 'arena-room.entry', owner: 'nalati.titan', claims: 'nalati.arsenal', reward: 'naizagai', publish: 'fight', equipment: 'held-finishes' },
  { kind: 'arena-room.entry', owner: 'nalati.king', claims: 'nalati.arsenal', reward: 'goldenBow', publish: 'arena' }] as const;
/** HOST-AUDIT HA18 (lane enc-home, `encounters` on, format 0.120): each fight host's row as its encounter row's `stand`
 *  (`kind` for `host`), a room fight's page entry as its `page`, by the encounter's id. The rows are the ones the
 *  sections held (nalatiFamilyHosts), so the engine stands the same hosts in the same place. Its shelters are not read. */
export function nalatiFightStands(pasture: NalatiTitanProgram, admission: NalatiAdmission): ReadonlyMap<string, Readonly<Record<string, unknown>>> {
  if (!haPort('encounters')) return new Map();
  const { constants } = nalatiNativeAssemblyRows(pasture, admission, []);
  return new Map(familyHosts({ herds: constants.nativeTaming.herds, groups: constants.nativePopulation.groups, external: constants.pageElites.borrowed }).flatMap(row => {
    const at = FIGHT_STANDS[row.host]; if (at === undefined) return [];
    const { host: _host, ...fields } = row, owner = 'id' in row ? row.id : undefined;
    const entry = NALATI_ARENA_ENTRIES.find(page => page.owner === owner), { kind: _kind, owner: _owner, ...page } = entry ?? {};
    // HOST-AUDIT HA18 (lane nalati-r4, `pages` on): the night patrol's stand carries the night's and the elites' page
    const rows: unknown = Reflect.get(row, 'rows'), night = row.host === 'encounter.patrol' && typeof rows === 'string' ? nalatiPatrolPage(rows) : undefined;
    return [[at[1], { kind: at[0], ...fields, ...entry === undefined ? {} : { page }, ...night === undefined ? {} : { page: night } }] as const];
  }));
}

/** Nalati's server-class files (J91), built from the same programs the shard file ships: a client never fetches one. */
export function nalatiServerFiles(pasture: NalatiTitanProgram, admission: NalatiAdmission, riding: NalatiRidingPrograms, nativeShelters: [number, number, number][]): ServerBlob[] {
  const { mountable, roster, ...bootFile } = nalatiNativeBootRows(pasture, admission, riding);
  const declaredIds = new Set(nalatiDeclaredBootSpawns().map(spawn => spawn.id));
  const physics = nalatiPhysics();
  physics.spawns = physics.spawns.filter(spawn => !declaredIds.has(spawn.id));
  const bodyState = { layout: 'baked', adoption: roster.bodies.map(({ id, adopted }) => ({
    id, ...adopted, ...(declaredIds.has(id) ? { declared: true } : {}),
  })),
    centres: roster.herds.map(({ cx, cz }) => [cx, cz]), stream: roster.stream, wildStream: roster.wildStream };
  const { constants } = nalatiNativeAssemblyRows(pasture, admission, nativeShelters);
  const strike = (at: number) => declared(constants.pageElites.strikes[at], 'Missing elite strikes').strike;
  const strikes = [strike(0), strike(1), strike(2)], [swipe, pounce, bite] = strikes;
  const eliteRoster = nalatiEliteRows({ ...constants, nativeKnockdown: parsePopulationKnockdownSource(bootFile.riding) },
    { swipe: declared(swipe, 'swipe'), pounce: declared(pounce, 'pounce'), bite: declared(bite, 'bite') });
  // HA18 (lane elites-3, `elites` on): the wind host's rows (its profile, its strikes, its rock) ride in game/elites, the
  // roster's own rows, as the plan's `elite.construct` and `elite.entry` carried them; off, nothing here changes
  const wind = constants.pageElites.profiles.find(row => (row.value as { readonly pattern?: string }).pattern === 'wind')?.value;
  const elites = haPort('elites') ? { ...eliteRoster as Record<string, unknown>, wind: { profile: declared(wind, 'Missing wind elite'), strikes: constants.pageElites.strikes,
    rock: { x: EAGLE_ROCK.x, z: EAGLE_ROCK.z, top: EAGLE_ROCK.top } } } : eliteRoster;
  // FORMAT-PRUNE FP21: no plan file; the world's settings are the server/world section (nalatiHostSections)
  // HOST-AUDIT HA17 (switch `ride`): the saddled camp horses are the roster's own (boot.json `mountable`), with no ride file
  const ride = haPort('ride');
  const rows = new Map<string, unknown>([['server/physics.json', physics], ['server/boot.json', { ...bootFile, roster: bodyState, ...ride ? { mountable } : {} }],
    ['server/groups.json', constants.groupRows], ['server/elites.json', elites],
    ['server/elite-strikes.json', strikes], ['server/population.json', constants.nativePopulation],
    ...ride ? [] : [['server/ride.json', { ...constants.nativeRide, mountable }] as const], ['server/taming.json', constants.nativeTaming]]);
  return [...rows].map(([name, value]) => serverBlob(name, { schema: NATIVE_ASSEMBLY_DATA_SCHEMA, value }));
}
