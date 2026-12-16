import { BRAIN_VERBS, type Brain } from '@wildshard/format/encounterBrain';
import kokbori from '../data/kokboriProfile.json' with { type: 'json' };
import strikeRows from '../data/strikeProfiles.json' with { type: 'json' };
import { NALATI_ECOLOGY } from './ecology.mjs';
import { titanBrainNames } from './titanBrain';
import type { TimedNames } from './timedBrain';

/**
 * HOST-AUDIT HA18 (behind `haPort('elites')`, lane elites-3): Kokbori, the howler elite, as an in-step encounter brain
 * over the body her roster stands (format 0.116 `elite`, `howler`), folded into the mounts module beside the wind's and
 * Aqbars' (elitesFold.ts). Her law is `behaviour/kokboriBrain.as`, a byte copy of the engine's fixture, which plays the
 * old StalkerBrain howler law tick for tick (engine plan/elites-3, `howlerLawReference.ts`); `kokboriRows.as` is
 * generated here as the engine's helper writes it, over the joined names.
 *
 * The old rows stay: EliteCore keeps her lair, record and leash, and the roster her pack (riding.elites); the brain
 * replaces only her law. Ten verb slots, as the other two, so the three share their verb channels; her memory is her own
 * (`k.`).
 */
export const KOKBORI_ID = 'kokbori';
export const KOKBORI_VERBS = 10;
const HOWLER_MEMORY = ['st', 'howlT', 'stT', 'howlHit', 'cd', 'bit', 'p2'] as const;
const HOWLER_VIEWS = ['ring', 'hide', 'regrouped', 'interrupted', 'closed', 'howl', 'signature', 'regroup', 'scare', 'encircle', 'stagger'] as const;
const ARGS = 'abcde';
const FRAME = ['arg', 'flag', 'dt', 'present', 'playerX', 'playerZ', 'bodyX', 'bodyY', 'bodyZ', 'hitX', 'hitZ', 'attackPhase', 'mark.0',
  'lookX', 'lookZ', 'crouched', 'grass', 'struck'] as const;
const ENTRIES = ['begin', 'reset', 'phase', 'think', 'act', 'hit', 'update'] as const;

type Spec = typeof kokbori.spec;
/** Kokbori's numbers, as the engine reads them off the product (`productHowlerRows`). */
export interface HowlerRows { readonly spec: Spec; readonly lair: { readonly x: number; readonly z: number }; readonly strike: string }

/** Nalati's howler rows: her profile, her lair and her bite's strike. */
/** The row without its shared names (exact optional types refuse `shares: undefined`). */
const unshared = ({ shares: _shares, ...rest }: Brain): Brain => rest;

export function nalatiHowlerRows(): HowlerRows {
  const def = NALATI_ECOLOGY.elites[KOKBORI_ID];
  if (def === undefined) throw new Error('Nalati has no howler elite');
  return { spec: kokbori.spec, lair: { x: def.lair.x, z: def.lair.z }, strike: strikeRows.bite.id };
}

/** The brain row: a body the roster stands, her three marks and eleven views, one strike, one add slot she never fills,
 *  the ground asked (the module's one I/O layout) and the howler's frame; the module's other names shared. */
export function kokboriBrainRow(rows: HowlerRows, program: string, shares?: TimedNames & { readonly outputCapacity: number }): Brain {
  const f = rows.spec.fields;
  return { program, think: 0.1, verbs: KOKBORI_VERBS,
    memory: HOWLER_MEMORY.map(name => ({ field: `k.${name}`, initial: name === 'howlT' ? rows.spec.initialHowl : name === 'howlHit' ? -1 : 0 })),
    marks: [f.howl, f.low, f.snarl], views: [...HOWLER_VIEWS], lines: [], strikes: [rows.strike], elite: true, ground: true, slots: 1, howler: true,
    ...shares === undefined ? {} : { shares: { fields: Object.values(shares.fields), channels: Object.values(shares.channels), signals: Object.values(shares.signals), outputCapacity: shares.outputCapacity } } };
}

/** Kokbori's encounter row: her brain runs her law (EliteCore still runs her lair, record and leash). */
export function kokboriEncounter(brain: Brain): Record<string, unknown> {
  const def = NALATI_ECOLOGY.elites[KOKBORI_ID];
  if (def === undefined) throw new Error('Nalati has no howler elite');
  return { id: KOKBORI_ID, kind: 'elite', entity: KOKBORI_ID, name: def.name, title: def.epithet, retry: 'Find her pack again', panel: null,
    arena: { at: [def.lair.x, 0, def.lair.z], radius: def.leashR }, intro: 0, introShort: 0,
    phases: [{ at: 1, name: 'steppe', caption: 'The she-wolf howls', speed: 0, stopDistance: 0, turnRate: 0 }], brain };
}

/** Her bite's `combat/strikes` row, which the brain's strike names (the roster still strikes with its own row, the same
 *  numbers). */
export function kokboriStrikes(): Record<string, unknown>[] {
  const row = strikeRows.bite;
  if (!row.id.startsWith(`strike.${KOKBORI_ID}.`)) throw new Error(`The howler brain's strike is ${row.id}`);
  const reach = row.shape.radius;
  return [{ id: row.id, shape: { kind: row.shape.kind, radius: reach }, windup: row.windup, active: row.active, recover: row.recover, cooldown: row.cooldown,
    range: reach, damage: row.damage, tags: [...row.tags], weight: row.weight.value, speed: 0, units: row.units }];
}

/** Her `world/waypoints` respawn post: a bite that fells you sends you where it always did, the spawn. */
export function kokboriPost(spawn: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number }):
  { id: string; kind: 'respawn'; at: [number, number, number]; yaw: number; encounter: string } {
  return { id: `${KOKBORI_ID}.respawn`, kind: 'respawn', at: [spawn.x, spawn.y, spawn.z], yaw: spawn.yaw, encounter: KOKBORI_ID };
}

/** Her own names over the module's: her memory aliased `k<alias>`, the rest as the engine's helper names them. */
export function kokboriOwnNames(brain: Brain): TimedNames {
  const own = titanBrainNames(unshared(brain)), memory = new Set(brain.memory.map(slot => slot.field));
  const rename = (book: Readonly<Record<string, string>>): Record<string, string> =>
    Object.fromEntries(Object.entries(book).map(([alias, name]) => [memory.has(name) ? `k${alias}` : alias, name]));
  return { fields: rename(own.fields), channels: rename(own.channels), signals: own.signals };
}

const num = (n: number): string => Object.is(n, -0) ? '-0.0' : Number.isInteger(n) ? `${String(n)}.0` : String(n);

/** `kokboriRows.as` over a module's alias books (as the engine's howlerLawModule.ts writes it). */
export function kokboriRowsSource(rows: HowlerRows, brain: Brain, names: TimedNames, binding: string): string {
  const alias = (book: Readonly<Record<string, string>>, kind: string): ((name: string) => string) => {
    const of = new Map(Object.entries(book).map(([a, n]) => [n, a] as const));
    return name => { const a = of.get(name); if (a === undefined) throw new Error(`Howler frame has no ${kind} ${name}`); return `${kind}.${a}`; };
  };
  const fid = alias(names.fields, 'F'), cid = alias(names.channels, 'C'), sid = alias(names.signals, 'E');
  const at = new Map(brain.memory.map((slot, i) => [slot.field, i] as const));
  const slot = (name: string): number => { const i = at.get(`k.${name}`); if (i === undefined) throw new Error(`Howler memory has no ${name}`); return i; };
  const verbChannel = (i: number, arg?: number): string => cid(arg === undefined ? `verb.${String(i)}` : `verb.${String(i)}.${String(arg)}`);
  const { spec } = rows;
  const scalars = Object.entries(spec).filter((entry): entry is [string, number] => typeof entry[1] === 'number');
  const groups = Object.entries(spec).filter(([name, value]) => name !== 'fields' && typeof value === 'object') as [string, Record<string, number>][];
  const lines = ['// HA18 (lane elites-3, generated from the rows): the howler brain\'s memory, verb slots, frame and numbers.',
    `import {Field as F,Channel as C,Signal as E} from '${binding}';`,
    `export const MEMORY:i32=${String(brain.memory.length)},VERBS:i32=${String(brain.verbs)};`,
    `export const MEM_F:usize=memory.data<i32>([${brain.memory.map(s => fid(s.field)).join(',')}]);`,
    `export const MEM_C:usize=memory.data<i32>([${brain.memory.map(s => cid(s.field)).join(',')}]);`,
    `export const MEM_I:usize=memory.data<f64>([${brain.memory.map(s => num(s.initial)).join(',')}]);`,
    `export const VERB_C:usize=memory.data<i32>([${Array.from({ length: brain.verbs }, (_unused, i) => [verbChannel(i), ...Array.from({ length: ARGS.length }, (_arg, k) => verbChannel(i, k + 1))].join(',')).join(',')}]);`,
    `export const ${Object.entries(BRAIN_VERBS).map(([name, id]) => `V_${name}:i32=${String(id)}`).join(',')};`,
    `export const ${HOWLER_MEMORY.map(name => `M_${name}:i32=${String(slot(name))}`).join(',')};`,
    `export const ${FRAME.map(name => `F_${name.replace('.', '')}:i32=${fid(name)}`).join(',')};`,
    `export const ${ENTRIES.map(name => `E_${name}:i32=${sid(name)}`).join(',')};`,
    `export const ${scalars.map(([name, value]) => `S_${name}:f64=${num(value)}`).join(',')};`,
    ...groups.map(([group, values]) => `export const ${Object.entries(values).map(([name, value]) => `S_${group}_${name}:f64=${num(value)}`).join(',')};`),
    `export const LAIR_X:f64=${num(rows.lair.x)},LAIR_Z:f64=${num(rows.lair.z)};`];
  return `${lines.join('\n')}\n`;
}
