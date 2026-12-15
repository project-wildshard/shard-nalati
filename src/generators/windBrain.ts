import { BRAIN_VERBS, brainFrame, type Brain } from '@wildshard/format/encounterBrain';
import qyran from '../data/qyranProfile.json' with { type: 'json' };
import strikeRows from '../data/strikeProfiles.json' with { type: 'json' };
import ridingRules from '../data/ridingRules.json' with { type: 'json' };
import { NALATI_ECOLOGY } from './ecology.mjs';
import { EAGLE_ROCK } from './layout';
import { titanBrainNames } from './titanBrain';
import type { ModuleNames, TimedNames } from './timedBrain';

/**
 * HOST-AUDIT HA18 (behind `haPort('elites')`, lane elites): the wind elite, Qyran, as an in-step encounter brain over his
 * creature body (format 0.115 `wind`), folded into the mounts module (a level runs eight modules and Nalati's are all
 * taken). His law is `behaviour/windBrain.as`; `behaviour/mountsWind.as` sends the brain's calls to it and every other
 * signal to the mounts. The engine proves the law against the old DiverBrain wind host (its fixture copy of windBrain.as
 * and the reference `windLawReference.ts`, engine plan/elites); `windRows.as` is generated here as the engine's helper
 * writes it, over the joined names.
 *
 * The old rows stay: the engine's EliteCore still keeps his lair, record and leash from them (riding.elites, the plan's
 * `elite.construct` and `elite.entry`); the brain replaces only his flight.
 */
export const WIND_ID = 'qyran';
/** The mounts module's `actors/return-scripts` row, which the brain names (scriptInventory.ts). */
export const WIND_PROGRAM = 'nalati.mounts.projection';
export const WIND_VERBS = 10;
const WIND_MEMORY = ['mode', 'stT', 'stoopT', 'ang', 'cx', 'cz', 'tx', 'ty', 'tz', 'over', 'p2'] as const;
const WIND_VIEWS = ['wind', 'hide', 'cry', 'grounded', 'signature'] as const;
/** The eagle's head (eagleBody.ts dims): a grounded hit there lands whole. */
const EAGLE_HEAD = 0.08;
const ARGS = 'abcde';
const FRAME = ['arg', 'flag', 'dt', 'stage', 'playerX', 'playerY', 'playerZ', 'bodyX', 'bodyY', 'bodyZ', 'headX', 'headY', 'headZ',
  'hitX', 'hitY', 'hitZ', 'scale', 'floorBody', 'floorPlayer', 'windX', 'windZ'] as const;
const ENTRIES = ['begin', 'reset', 'phase', 'think', 'hit', 'update'] as const;
const GROUPS = ['cruise', 'orbit', 'pose', 'tell', 'stoop', 'ground'] as const;

type Spec = typeof qyran.spec;
/** The wind elite's numbers, as the engine reads them off the product (`productWindRows`). */
export interface WindRows {
  readonly spec: Spec; readonly rock: { readonly x: number; readonly z: number; readonly top: number };
  readonly spawn: { readonly x: number; readonly z: number }; readonly strike: string;
  readonly knock: { readonly speed: number; readonly min: number; readonly max: number; readonly seconds: number };
  readonly headRadius: number;
}

/** Nalati's wind rows: his profile, the eagle rock, his stand off his lair, the elites' knockdown, the eagle's head. */
export function nalatiWindRows(): WindRows {
  const def = NALATI_ECOLOGY.elites[WIND_ID], row = NALATI_ECOLOGY.keeperElites.find(elite => elite.pattern === 'wind');
  if (def === undefined || row === undefined) throw new Error('Nalati has no wind elite');
  const [dx, dz] = row.offset;
  return { spec: qyran.spec, rock: { x: EAGLE_ROCK.x, z: EAGLE_ROCK.z, top: EAGLE_ROCK.top }, spawn: { x: def.lair.x + (dx ?? 0), z: def.lair.z + (dz ?? 0) },
    strike: `strike.${WIND_ID}.stoop`, knock: ridingRules.population.frame.knockdown, headRadius: EAGLE_HEAD };
}

/** The brain row: a creature body, the wind, its six marks and five views, one strike, one add slot it never fills; the
 *  mounts' names shared when it folds there. */
export function windBrainRow(rows: WindRows, program: string, shares?: ModuleNames & { readonly outputCapacity: number }): Brain {
  const f = rows.spec.fields;
  return { program, think: 0.1, verbs: WIND_VERBS, memory: WIND_MEMORY.map(name => ({ field: `w.${name}`, initial: name === 'stoopT' ? rows.spec.initialCooldown : 0 })),
    marks: [f.altitude, f.smoothed, f.flap, f.fold, f.ground, f.bank], views: [...WIND_VIEWS], lines: [], strikes: [rows.strike], wind: true, slots: 1,
    ...shares === undefined ? {} : { shares: { fields: [...shares.fields], channels: [...shares.channels], signals: [...shares.signals], outputCapacity: shares.outputCapacity } } };
}

/** The wind elite's encounter row: his brain flies him (the engine's EliteCore still runs his lair, record and leash). */
export function windEncounter(brain: Brain): Record<string, unknown> {
  const def = NALATI_ECOLOGY.elites[WIND_ID];
  if (def === undefined) throw new Error('Nalati has no wind elite');
  return { id: WIND_ID, kind: 'elite', entity: WIND_ID, name: def.name, title: def.epithet, retry: 'Climb the rock again', panel: null,
    arena: { at: [def.lair.x, 0, def.lair.z], radius: def.leashR }, intro: 0, introShort: 0,
    phases: [{ at: 1, name: 'storm', caption: 'The storm-wing stoops', speed: 0, stopDistance: 0, turnRate: 0 }], brain };
}

/** His stoop's `combat/strikes` row, which the brain's strike names (format: a brain's strikes are declared rows). The
 *  engine's wind host still strikes with the plan's own row (the elites' `elite.construct`), the same numbers. */
export function windStrike(): Record<string, unknown> {
  const row = strikeRows.stoop, reach = row.shape.radius;
  if (row.id !== `strike.${WIND_ID}.stoop`) throw new Error(`The wind brain's strike is ${row.id}`);
  return { id: row.id, shape: { kind: row.shape.kind, radius: reach }, windup: row.windup, active: row.active, recover: row.recover, cooldown: row.cooldown,
    range: reach, damage: row.damage, tags: [...row.tags], weight: row.weight.value, speed: 0, units: row.units };
}

/** His `world/waypoints` respawn post (format 0.113): a stoop that fells you sends you where it always did, the spawn. */
export function windPost(spawn: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number }):
  { id: string; kind: 'respawn'; at: [number, number, number]; yaw: number; encounter: string } {
  return { id: `${WIND_ID}.respawn`, kind: 'respawn', at: [spawn.x, spawn.y, spawn.z], yaw: spawn.yaw, encounter: WIND_ID };
}

/** The mounts' names joined with the brain's (the mounts' own first, each name once): the fold's binding aliases. */
export function windJoinedNames(host: ModuleNames, brain: Brain): TimedNames {
  const own = titanBrainNames(brain);
  const join = (base: readonly string[], his: Readonly<Record<string, string>>): Record<string, string> => {
    const out: Record<string, string> = Object.fromEntries(base.map(name => [name, name])), have = new Set(base);
    for (const [alias, name] of Object.entries(his)) {
      if (have.has(name)) continue;
      if (alias in out) throw new Error(`The wind brain's alias ${alias} is the mounts' name`);
      out[alias] = name; have.add(name);
    }
    return out;
  };
  return { fields: join(host.fields, own.fields), channels: join(host.channels, own.channels), signals: join(host.signals, own.signals) };
}

const num = (n: number): string => Object.is(n, -0) ? '-0.0' : Number.isInteger(n) ? `${String(n)}.0` : String(n);

/** `windRows.as` over a module's alias books (as the engine's windLawModule.ts writes it). */
export function windRowsSource(rows: WindRows, brain: Brain, names: TimedNames, binding: string): string {
  const alias = (book: Readonly<Record<string, string>>, kind: string): ((name: string) => string) => {
    const of = new Map(Object.entries(book).map(([a, n]) => [n, a] as const));
    return name => { const a = of.get(name); if (a === undefined) throw new Error(`Wind frame has no ${kind} ${name}`); return `${kind}.${a}`; };
  };
  const fid = alias(names.fields, 'F'), cid = alias(names.channels, 'C'), sid = alias(names.signals, 'E');
  const at = new Map(brain.memory.map((slot, i) => [slot.field, i] as const));
  const slot = (name: string): number => { const i = at.get(`w.${name}`); if (i === undefined) throw new Error(`Wind memory has no ${name}`); return i; };
  const verbChannel = (i: number, arg?: number): string => cid(arg === undefined ? `verb.${String(i)}` : `verb.${String(i)}.${String(arg)}`);
  const { spec } = rows;
  const lines = ['// HA18 (lane elites, generated from the rows): the wind brain\'s memory, verb slots, frame and numbers.',
    `import {Field as F,Channel as C,Signal as E} from '${binding}';`,
    `export const MEMORY:i32=${String(brain.memory.length)},VERBS:i32=${String(brain.verbs)};`,
    `export const MEM_F:usize=memory.data<i32>([${brain.memory.map(s => fid(s.field)).join(',')}]);`,
    `export const MEM_C:usize=memory.data<i32>([${brain.memory.map(s => cid(s.field)).join(',')}]);`,
    `export const MEM_I:usize=memory.data<f64>([${brain.memory.map(s => num(s.initial)).join(',')}]);`,
    `export const VERB_C:usize=memory.data<i32>([${Array.from({ length: brain.verbs }, (_v, i) => [verbChannel(i), ...[...ARGS].map((_a, k) => verbChannel(i, k + 1))].join(',')).join(',')}]);`,
    `export const ${Object.entries(BRAIN_VERBS).map(([name, id]) => `V_${name}:i32=${String(id)}`).join(',')};`,
    `export const ${WIND_MEMORY.map(name => `M_${name}:i32=${String(slot(name))}`).join(',')};`,
    `export const ${FRAME.map(name => `F_${name}:i32=${fid(name)}`).join(',')};`,
    `export const ${brain.marks.map((_m, i) => `F_mark${String(i)}:i32=${fid(`mark.${String(i)}`)}`).join(',')};`,
    `export const ${ENTRIES.map(name => `E_${name}:i32=${sid(name)}`).join(',')};`,
    `export const S_initialCooldown:f64=${num(spec.initialCooldown)},S_lookTurn:f64=${num(spec.lookTurn)};`,
    ...GROUPS.map(group => `export const ${Object.entries(spec[group]).map(([name, value]) => `S_${group}_${name}:f64=${num(value)}`).join(',')};`),
    `export const ROCK_X:f64=${num(rows.rock.x)},ROCK_Z:f64=${num(rows.rock.z)},ROCK_TOP:f64=${num(rows.rock.top)},SPAWN_X:f64=${num(rows.spawn.x)},SPAWN_Z:f64=${num(rows.spawn.z)};`,
    `export const HEAD_R:f64=${num(rows.headRadius)},KNOCK_V:f64=${num(rows.knock.speed * Math.max(rows.knock.min, Math.min(rows.knock.max, 1)))},KNOCK_S:f64=${num(rows.knock.seconds)};`];
  return `${lines.join('\n')}\n`;
}

/** The module's entry with the law folded in: the brain's calls to the law, every other signal to the mounts. */
export function mountsWindSource(binding: string, brain: Brain): string {
  const entries = brainFrame({ ...brain, shares: undefined }).signals;
  return [
    `import {Signal} from '${binding}';`,
    'import {onSignal as mounts} from \'./mountsProject\';',
    'import {onSignal as wind} from \'./windBrain\';',
    '// HA18 (generated: windBrain.ts, `elites` on): one module answers the mounts and the wind elite\'s brain (a level\'s',
    '// eight modules are taken). The brain\'s entries are names the mounts never answer.',
    'export function onSignal(signal:i32,value:f64,source:i32):void{',
    `  if(${entries.map(name => `signal==Signal.${name}`).join('||')})wind(signal,value,source);`,
    '  else mounts(signal,value,source);}',
    '',
  ].join('\n');
}

/** The output room the fold keeps: the mounts' own 96 (the brain's memory and ten verbs, 71, fit it). */
export const WIND_OUTPUTS = 96;

/** The fold: the brain row, the joined names and the sources the module adds. */
export function windFold(host: ModuleNames, law: string, binding: string): { brain: Brain; names: TimedNames; sources: Map<string, string>; entry: string } {
  const rows = nalatiWindRows(), brain = windBrainRow(rows, WIND_PROGRAM, { ...host, outputCapacity: WIND_OUTPUTS });
  for (const name of brainFrame({ ...brain, shares: undefined }).signals) if (host.signals.includes(name)) throw new Error(`The mounts answer the wind brain's ${name}`);
  const names = windJoinedNames(host, brain);
  const sources = new Map([['behaviour/windBrain.as', law.replaceAll('./generated/windBrain', binding)],
    ['behaviour/windRows.as', windRowsSource(rows, brain, names, binding)], ['behaviour/mountsWind.as', mountsWindSource(binding, brain)]]);
  return { brain, names, sources, entry: 'behaviour/mountsWind.as' };
}

/** The product's wind brain over the mounts' names (the shardfile's encounter row carries it). */
export function windProductBrain(host: ModuleNames): Brain {
  return windBrainRow(nalatiWindRows(), WIND_PROGRAM, { ...host, outputCapacity: WIND_OUTPUTS });
}
