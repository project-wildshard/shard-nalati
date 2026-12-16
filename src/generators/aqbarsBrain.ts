import { BRAIN_VERBS, brainFrame, type Brain } from '@wildshard/format/encounterBrain';
import aqbars from '../data/aqbarsProfile.json' with { type: 'json' };
import strikeRows from '../data/strikeProfiles.json' with { type: 'json' };
import ridingRules from '../data/ridingRules.json' with { type: 'json' };
import physicsRows from '../data/physicsRows.json' with { type: 'json' };
import { NALATI_ECOLOGY } from './ecology.mjs';
import { titanBrainNames } from './titanBrain';
import type { TimedNames } from './timedBrain';

/**
 * HOST-AUDIT HA18 (behind `haPort('elites')`, lane elites-2): Aqbars, the pouncer elite, as an in-step encounter brain
 * over the body his roster stands (format 0.116 `elite`), folded into the mounts module beside the wind elite's
 * (windBrain.ts; a level runs eight modules and Nalati's are all taken). His law is `behaviour/aqbarsBrain.as`, a byte
 * copy of the engine's fixture, which plays the old StalkerBrain pouncer law tick for tick (engine plan/elites-2,
 * `pouncerLawReference.ts`); `aqbarsRows.as` is generated here as the engine's helper writes it, over the joined names.
 *
 * The old rows stay: the engine's EliteCore still keeps his lair, record and leash (riding.elites, the plan's
 * `elite.construct` and `elite.entry`); the brain replaces only his law. He has ten verb slots, as the wind brain has,
 * so the two share their verb channels; his memory is his own (`p.`).
 */
export const AQBARS_ID = 'aqbars';
export const AQBARS_VERBS = 10;
const POUNCER_MEMORY = ['st', 'stT', 'cd', 'hit', 'fx', 'fy', 'fz', 'tx', 'ty', 'tz', 'goal', 'p2'] as const;
const POUNCER_VIEWS = ['ring', 'hide', 'opened', 'growl', 'signature'] as const;
/** The leopard's head (leopardBody.ts dims): an open head takes more. */
const LEOPARD_HEAD = 0.1;
/** The leopard's aggro scale (no size policy). */
const LEOPARD_AGGRO = 1;
const ARGS = 'abcde';
const FRAME = ['arg', 'flag', 'dt', 'stage', 'present', 'playerX', 'playerY', 'playerZ', 'bodyX', 'bodyY', 'bodyZ', 'headX', 'headY', 'headZ',
  'hitX', 'hitY', 'hitZ', 'scale', 'floorBody', 'floorPlayer', 'attackPhase'] as const;
const ENTRIES = ['begin', 'reset', 'phase', 'think', 'act', 'hit', 'update'] as const;

type Spec = typeof aqbars.spec;
interface Ledge { readonly x: number; readonly y: number; readonly z: number; readonly r: number }
/** Aqbars' numbers, as the engine reads them off the product (`productPouncerRows`). */
export interface PouncerRows {
  readonly spec: Spec; readonly lair: { readonly x: number; readonly z: number }; readonly ledges: readonly Ledge[];
  readonly awareRadius: number; readonly aggro: number; readonly headRadius: number;
  readonly knock: { readonly speed: number; readonly min: number; readonly max: number; readonly seconds: number };
  readonly strikes: readonly [string, string];
}

/** Nalati's pouncer rows: his profile, lair and wake radius, the crag ledges the bake carries, the leopard's head, the
 *  elites' knockdown and his two strikes (the swipe's, then the pounce's). */
/** The row without its shared names (exact optional types refuse `shares: undefined`). */
const unshared = ({ shares: _shares, ...rest }: Brain): Brain => rest;

export function nalatiPouncerRows(): PouncerRows {
  const def = NALATI_ECOLOGY.elites[AQBARS_ID];
  if (def === undefined) throw new Error('Nalati has no pouncer elite');
  return { spec: aqbars.spec, lair: { x: def.lair.x, z: def.lair.z }, ledges: physicsRows.ledges.slice(0, 6), awareRadius: def.awareR, aggro: LEOPARD_AGGRO,
    headRadius: LEOPARD_HEAD, knock: ridingRules.population.frame.knockdown, strikes: [strikeRows.swipe.id, strikeRows.pounce.id] };
}

/** The brain row: a body the roster stands, its three marks and five views, two strikes, one add slot it never fills,
 *  the ground's height asked under its ledges; the module's other names shared when it folds there. */
export function aqbarsBrainRow(rows: PouncerRows, program: string, shares?: TimedNames & { readonly outputCapacity: number }): Brain {
  const f = rows.spec.fields;
  return { program, think: 0.1, verbs: AQBARS_VERBS, memory: POUNCER_MEMORY.map(name => ({ field: `p.${name}`, initial: name === 'cd' ? rows.spec.initialCooldown : 0 })),
    marks: [f.low, f.leap, f.snarl], views: [...POUNCER_VIEWS], lines: [], strikes: [...rows.strikes], elite: true, ground: true, slots: 1,
    ...shares === undefined ? {} : { shares: { fields: Object.values(shares.fields), channels: Object.values(shares.channels), signals: Object.values(shares.signals), outputCapacity: shares.outputCapacity } } };
}

/** Aqbars' encounter row: his brain runs his law (the engine's EliteCore still runs his lair, record and leash). */
export function aqbarsEncounter(brain: Brain): Record<string, unknown> {
  const def = NALATI_ECOLOGY.elites[AQBARS_ID];
  if (def === undefined) throw new Error('Nalati has no pouncer elite');
  return { id: AQBARS_ID, kind: 'elite', entity: AQBARS_ID, name: def.name, title: def.epithet, retry: 'Climb to the crags again', panel: null,
    arena: { at: [def.lair.x, 0, def.lair.z], radius: def.leashR }, intro: 0, introShort: 0,
    phases: [{ at: 1, name: 'crags', caption: 'The irbis stalks', speed: 0, stopDistance: 0, turnRate: 0 }], brain };
}

/** His swipe's and pounce's `combat/strikes` rows, which the brain's strikes name (format: a brain's strikes are declared
 *  rows). The engine's roster still strikes with its own rows (`server/elite-strikes.json`), the same numbers. */
export function aqbarsStrikes(): Record<string, unknown>[] {
  return [strikeRows.swipe, strikeRows.pounce].map(row => {
    if (!row.id.startsWith(`strike.${AQBARS_ID}.`)) throw new Error(`The pouncer brain's strike is ${row.id}`);
    const reach = row.shape.radius;
    return { id: row.id, shape: { kind: row.shape.kind, radius: reach }, windup: row.windup, active: row.active, recover: row.recover, cooldown: row.cooldown,
      range: reach, damage: row.damage, tags: [...row.tags], weight: row.weight.value, speed: 0, units: row.units };
  });
}

/** His `world/waypoints` respawn post (format 0.113): a pounce that fells you sends you where it always did, the spawn. */
export function aqbarsPost(spawn: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number }):
  { id: string; kind: 'respawn'; at: [number, number, number]; yaw: number; encounter: string } {
  return { id: `${AQBARS_ID}.respawn`, kind: 'respawn', at: [spawn.x, spawn.y, spawn.z], yaw: spawn.yaw, encounter: AQBARS_ID };
}

/** Aqbars' own names over the module's: his memory aliased `pm<i>` (the wind brain's is `m<i>`), the rest as the
 *  engine's helper names them (shared names, the verbs' and the frame's, keep the module's alias). */
export function aqbarsOwnNames(brain: Brain): TimedNames {
  const own = titanBrainNames(unshared(brain)), memory = new Set(brain.memory.map(slot => slot.field));
  const rename = (book: Readonly<Record<string, string>>): Record<string, string> =>
    Object.fromEntries(Object.entries(book).map(([alias, name]) => [memory.has(name) ? `p${alias}` : alias, name]));
  return { fields: rename(own.fields), channels: rename(own.channels), signals: own.signals };
}

const num = (n: number): string => Object.is(n, -0) ? '-0.0' : Number.isInteger(n) ? `${String(n)}.0` : String(n);

/** `aqbarsRows.as` over a module's alias books (as the engine's pouncerLawModule.ts writes it). */
export function aqbarsRowsSource(rows: PouncerRows, brain: Brain, names: TimedNames, binding: string): string {
  const alias = (book: Readonly<Record<string, string>>, kind: string): ((name: string) => string) => {
    const of = new Map(Object.entries(book).map(([a, n]) => [n, a] as const));
    return name => { const a = of.get(name); if (a === undefined) throw new Error(`Pouncer frame has no ${kind} ${name}`); return `${kind}.${a}`; };
  };
  const fid = alias(names.fields, 'F'), cid = alias(names.channels, 'C'), sid = alias(names.signals, 'E');
  const at = new Map(brain.memory.map((slot, i) => [slot.field, i] as const));
  const slot = (name: string): number => { const i = at.get(`p.${name}`); if (i === undefined) throw new Error(`Pouncer memory has no ${name}`); return i; };
  const verbChannel = (i: number, arg?: number): string => cid(arg === undefined ? `verb.${String(i)}` : `verb.${String(i)}.${String(arg)}`);
  const { spec } = rows, ledges = rows.ledges.slice(0, 6);
  const scalars = Object.entries(spec).filter((entry): entry is [string, number] => typeof entry[1] === 'number');
  const groups = Object.entries(spec).filter(([name, value]) => name !== 'fields' && typeof value === 'object') as [string, Record<string, number>][];
  const lines = ['// HA18 (lane elites-2, generated from the rows): the pouncer brain\'s memory, verb slots, frame and numbers.',
    `import {Field as F,Channel as C,Signal as E} from '${binding}';`,
    `export const MEMORY:i32=${String(brain.memory.length)},VERBS:i32=${String(brain.verbs)};`,
    `export const MEM_F:usize=memory.data<i32>([${brain.memory.map(s => fid(s.field)).join(',')}]);`,
    `export const MEM_C:usize=memory.data<i32>([${brain.memory.map(s => cid(s.field)).join(',')}]);`,
    `export const MEM_I:usize=memory.data<f64>([${brain.memory.map(s => num(s.initial)).join(',')}]);`,
    `export const VERB_C:usize=memory.data<i32>([${Array.from({ length: brain.verbs }, (_unused, i) => [verbChannel(i), ...Array.from({ length: ARGS.length }, (_arg, k) => verbChannel(i, k + 1))].join(',')).join(',')}]);`,
    `export const ${Object.entries(BRAIN_VERBS).map(([name, id]) => `V_${name}:i32=${String(id)}`).join(',')};`,
    `export const ${POUNCER_MEMORY.map(name => `M_${name}:i32=${String(slot(name))}`).join(',')};`,
    `export const ${FRAME.map(name => `F_${name}:i32=${fid(name)}`).join(',')};`,
    `export const ${ENTRIES.map(name => `E_${name}:i32=${sid(name)}`).join(',')};`,
    `export const ${scalars.map(([name, value]) => `S_${name}:f64=${num(value)}`).join(',')};`,
    ...groups.map(([group, values]) => `export const ${Object.entries(values).map(([name, value]) => `S_${group}_${name}:f64=${num(value)}`).join(',')};`),
    `export const LEDGE_N:i32=${String(ledges.length)};`,
    `export const LEDGES:usize=memory.data<f64>([${(ledges.length === 0 ? ['0'] : ledges.flatMap(l => [l.x, l.y, l.z, l.r]).map(num)).join(',')}]);`,
    `export const LAIR_X:f64=${num(rows.lair.x)},LAIR_Z:f64=${num(rows.lair.z)},AWARE_R:f64=${num(rows.awareRadius)},AGGRO:f64=${num(rows.aggro)};`,
    `export const HEAD_R:f64=${num(rows.headRadius)},KNOCK_V:f64=${num(rows.knock.speed * Math.max(rows.knock.min, Math.min(rows.knock.max, 1)))},KNOCK_S:f64=${num(rows.knock.seconds)};`];
  return `${lines.join('\n')}\n`;
}

/** His entries the module answers: a call whose frame carries his memory is his, every other brain call the wind's. */
export function aqbarsEntries(brain: Brain): string[] { return brainFrame(unshared(brain)).signals; }
