import { BRAIN_VERBS, type Brain } from '@wildshard/format/encounterBrain';
import { NALATI_ECOLOGY } from './ecology.mjs';
import { titanBrainNames } from './titanBrain';
import type { TimedNames } from './timedBrain';

/**
 * HOST-AUDIT HA18 (behind `haPort('elites')`, lane elites-4): argymaq, the herd elite, as an in-step encounter brain over
 * the stallion his herd keeps (format 0.116 `elite`), folded into the mounts module beside the other three
 * (elitesFold.ts). His law is `behaviour/argymaqBrain.as`, a byte copy of the engine's fixture, which plays the old
 * projection (the roster's ten-hertz tick of admission's `argymaqTick`) tick for tick (engine plan/elites-4,
 * `herdLawReference.ts`); `argymaqRows.as` is generated here as the engine's helper writes it, over the joined names.
 *
 * The old rows stay: the native groups keep his body and herd, EliteCore his lair and record, the roster the bond and the
 * adoption (riding.elites' projection row, whose states the host hands the law); the brain replaces only the projection.
 * Ten verb slots, as the others, so the four share their verb channels; his memory is his own (`g.`).
 */
export const ARGYMAQ_ID = 'argymaq';
export const ARGYMAQ_VERBS = 10;
const HERD_MEMORY = ['el', 'lane', 'run', 'last', 'fx', 'fy', 'fz', 'tx', 'ty', 'tz'] as const;
const HERD_VIEWS = ['signature', 'lead', 'adopt'] as const;
const ARGS = 'abcde';
const FRAME = ['arg', 'flag', 'dt', 'playerX', 'playerY', 'playerZ', 'bodyX', 'bodyY', 'bodyZ'] as const;
const ENTRIES = ['update'] as const;

/** The brain row: an elite over a borrowed body, no marks, three views, no strikes, his memory, one add slot he never fills, the ground asked (the
 *  module's one I/O layout); the module's other names shared. */
/** The row without its shared names (exact optional types refuse `shares: undefined`). */
const unshared = ({ shares: _shares, ...rest }: Brain): Brain => rest;

export function argymaqBrainRow(program: string, shares?: TimedNames & { readonly outputCapacity: number }): Brain {
  return { program, think: 0.1, verbs: ARGYMAQ_VERBS, memory: HERD_MEMORY.map(name => ({ field: `g.${name}`, initial: 0 })),
    marks: [], views: [...HERD_VIEWS], lines: [], strikes: [], elite: true, ground: true, slots: 1,
    ...shares === undefined ? {} : { shares: { fields: Object.values(shares.fields), channels: Object.values(shares.channels), signals: Object.values(shares.signals), outputCapacity: shares.outputCapacity } } };
}

/** argymaq's encounter row: his brain runs his law (the herd keeps his body, EliteCore his lair and record). */
export function argymaqEncounter(brain: Brain): Record<string, unknown> {
  const def = NALATI_ECOLOGY.elites[ARGYMAQ_ID];
  if (def === undefined) throw new Error('Nalati has no herd elite');
  return { id: ARGYMAQ_ID, kind: 'elite', entity: ARGYMAQ_ID, name: def.name, title: def.epithet, retry: 'Find his herd again', panel: null,
    arena: { at: [def.lair.x, 0, def.lair.z], radius: def.leashR }, intro: 0, introShort: 0,
    phases: [{ at: 1, name: 'steppe', caption: 'The stallion stands his ground', speed: 0, stopDistance: 0, turnRate: 0 }], brain };
}

/** His own names over the module's: his memory aliased `g<alias>`, the rest as the engine's helper names them. */
export function argymaqOwnNames(brain: Brain): TimedNames {
  const own = titanBrainNames(unshared(brain)), memory = new Set(brain.memory.map(slot => slot.field));
  const rename = (book: Readonly<Record<string, string>>): Record<string, string> =>
    Object.fromEntries(Object.entries(book).map(([alias, name]) => [memory.has(name) ? `g${alias}` : alias, name]));
  return { fields: rename(own.fields), channels: rename(own.channels), signals: own.signals };
}

const num = (n: number): string => Object.is(n, -0) ? '-0.0' : Number.isInteger(n) ? `${String(n)}.0` : String(n);

/** `argymaqRows.as` over a module's alias books (as the engine's herdLawModule.ts writes it). */
export function argymaqRowsSource(brain: Brain, names: TimedNames, binding: string): string {
  const alias = (book: Readonly<Record<string, string>>, kind: string): ((name: string) => string) => {
    const of = new Map(Object.entries(book).map(([a, n]) => [n, a] as const));
    return name => { const a = of.get(name); if (a === undefined) throw new Error(`Herd frame has no ${kind} ${name}`); return `${kind}.${a}`; };
  };
  const fid = alias(names.fields, 'F'), cid = alias(names.channels, 'C'), sid = alias(names.signals, 'E');
  const at = new Map(brain.memory.map((slot, i) => [slot.field, i] as const));
  const slot = (name: string): number => { const i = at.get(`g.${name}`); if (i === undefined) throw new Error(`Herd memory has no ${name}`); return i; };
  const verbChannel = (i: number, arg?: number): string => cid(arg === undefined ? `verb.${String(i)}` : `verb.${String(i)}.${String(arg)}`);
  const lines = ['// HA18 (lane elites-4, generated from the row): the herd brain\'s memory, verb slots and frame.',
    `import {Field as F,Channel as C,Signal as E} from '${binding}';`,
    `export const MEMORY:i32=${String(brain.memory.length)},VERBS:i32=${String(brain.verbs)};`,
    `export const MEM_F:usize=memory.data<i32>([${brain.memory.map(s => fid(s.field)).join(',')}]);`,
    `export const MEM_C:usize=memory.data<i32>([${brain.memory.map(s => cid(s.field)).join(',')}]);`,
    `export const MEM_I:usize=memory.data<f64>([${brain.memory.map(s => num(s.initial)).join(',')}]);`,
    `export const VERB_C:usize=memory.data<i32>([${Array.from({ length: brain.verbs }, (_unused, i) => [verbChannel(i), ...Array.from({ length: ARGS.length }, (_arg, k) => verbChannel(i, k + 1))].join(',')).join(',')}]);`,
    `export const ${Object.entries(BRAIN_VERBS).map(([name, id]) => `V_${name}:i32=${String(id)}`).join(',')};`,
    `export const ${HERD_MEMORY.map(name => `M_${name}:i32=${String(slot(name))}`).join(',')};`,
    `export const ${FRAME.map(name => `F_${name.replace('.', '')}:i32=${fid(name)}`).join(',')};`,
    `export const ${ENTRIES.map(name => `E_${name}:i32=${sid(name)}`).join(',')};`];
  return `${lines.join('\n')}\n`;
}

/** His `world/waypoints` respawn post: a charge that fells you sends you where it always did, the spawn. */
export function argymaqPost(spawn: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number }):
  { id: string; kind: 'respawn'; at: [number, number, number]; yaw: number; encounter: string } {
  return { id: `${ARGYMAQ_ID}.respawn`, kind: 'respawn', at: [spawn.x, spawn.y, spawn.z], yaw: spawn.yaw, encounter: ARGYMAQ_ID };
}
