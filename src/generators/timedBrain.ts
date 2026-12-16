import { BRAIN_VERBS, brainFrame, type Brain } from '@wildshard/format/encounterBrain';
import type { EncounterPatrolRows, EncounterScheduleRows } from '@wildshard/format/encounterRows';
import { titanBrainNames } from './titanBrain';
import { nalatiPatrolRows } from './nightRows';
import { BOWL } from './layout';

/**
 * HOST-AUDIT HA18 (behind `haPort('timed')`, lane nal-fights-2): the night patrol as an in-step encounter brain with no
 * body (format 0.115), folded into the weather module (a level runs nine sim instances and Nalati's are all taken). Its
 * law is `behaviour/timedBrain.as` over weather's own patrol projections (a copy of `behaviour/weather.as` whose binding
 * is `timedSub.as`, an in-module frame the law fills per sub-call); `behaviour/weatherTimed.as` sends the brain's calls
 * to the law and the rest to weather. The engine proves the law against the old PatrolLaw (its fixture copy of
 * timedBrain.as and the reference `timedLawReference.ts`, engine plan/nal-fights-2).
 *
 * The brain is shrunk to fit weather's frame: ten verbs a call (`again` carries the rest), and the columns the host never
 * reads ride one word a rider (on, quiet, fx, group, slot, variant, steer, seq) and one a line (on, mode, dir, seq).
 * `kills`, `r<k>.dead` and `r<k>.dying`, which the host and its borrowers read, stay columns of their own.
 */
export const TIMED_RIDERS = 6;
export const TIMED_LINES = 3;
export const TIMED_VERBS = 10;
export const TIMED_ROWS = 'combat/timed-encounters.json';
export const TIMED_ENCOUNTER = 'nalati.night-patrol';
/** The weather module's `actors/return-scripts` row, which the brain names (scriptInventory.ts). */
export const TIMED_PROGRAM = 'nalati.weather.projection';
const RIDER_MEMORY = ['w', 'dead', 'dying', 'fade', 'fadeTarget', 'fireT', 'tx', 'tz', 'v', 'turn'] as const;
const LINE_MEMORY = ['w', 's', 't', 'theta'] as const;
const CYCLE = ['respawn', 'phase', 'kills', 'elapsed'] as const;
const MOTION = ['x', 'z', 'vx', 'vz', 'first'] as const;
const NIGHT_PHASES = ['dawn', 'day', 'golden', 'dusk', 'night'];
const ARGS = 'abcde';
/** The folded weather module's batch (format 0.115 `shares.batch`): half of weather's 16 requests a call. Four pages hold
 *  the I/O and the module's statics (the batch scratch alone is 144 bytes a field: 239 fields) only so; at 16 the module
 *  needs a fifth page. The host splits a longer list into calls of eight (ReturnProjectionV2.batch), each request on its
 *  own: the same answers, more calls. */
export const TIMED_BATCH = { requests: 8, rows: 4096 } as const;
/** The output room the fold keeps: the brain's memory (82), a verb and `again` fit it (the engine proved the law at it). */
export const TIMED_OUTPUTS = 102;

type Names = Record<string, string>;
export interface TimedNames { readonly fields: Names; readonly channels: Names; readonly signals: Names }
export interface ModuleNames { readonly fields: readonly string[]; readonly channels: readonly string[]; readonly signals: readonly string[] }

/** The cycle's memory: `kills` by its plain name (the host reads the night's kills there), the rest under `c.`. */
const cycleKey = (name: (typeof CYCLE)[number]): string => name === 'kills' ? 'kills' : `c.${name}`;

/** The brain row: no body, the two variants, the arrows, the day clock, its packed memory, weather's names shared. */
export function timedBrainRow(patrol: EncounterPatrolRows, motion: EncounterScheduleRows, program: string, shares?: ModuleNames): Brain {
  const actors = patrol.actors;
  if (actors === undefined) throw new Error('A timed brain needs its rider rows');
  const memory = [
    ...CYCLE.map(name => ({ field: cycleKey(name), initial: name === 'respawn' || name === 'phase' ? -1 : 0 })),
    ...MOTION.map(name => ({ field: `m.${name}`, initial: motion.initial[name] ?? 0 })),
    { field: 'hold', initial: 0 },
    ...Array.from({ length: TIMED_LINES }, (_, g) => LINE_MEMORY.map(name => ({ field: `g${String(g)}.${name}`, initial: 0 }))).flat(),
    ...Array.from({ length: TIMED_RIDERS }, (_, k) => RIDER_MEMORY.map(name => ({ field: `r${String(k)}.${name}`, initial: 0 }))).flat(),
  ];
  return { program, think: 0.1, verbs: TIMED_VERBS, memory, marks: [actors.player.x, actors.player.z, ...Object.keys(actors.steering)],
    views: ['shot', 'tear'], lines: [], strikes: [], presence: true, day: true, body: { kind: 'none' }, variants: [actors.variant, actors.leader],
    arrows: { rows: TIMED_ROWS }, track: TIMED_RIDERS, slots: TIMED_RIDERS,
    ...shares === undefined ? {} : { ground: true, shares: { fields: [...shares.fields], channels: [...shares.channels], signals: [...shares.signals],
      outputCapacity: TIMED_OUTPUTS, batch: { ...TIMED_BATCH } } } };
}

/** The product's patrol brain: Nalati's patrol rows, folded into the weather module (its names shared). */
export function timedProductBrain(weather: ModuleNames): Brain {
  const rows = nalatiPatrolRows();
  return timedBrainRow(rows.patrol, rows.motion, TIMED_PROGRAM, weather);
}

/** The night patrol's encounter row: its brain runs it (no actor: every rider is an add). */
export function timedEncounter(brain: Brain): Record<string, unknown> {
  // its arena is the bowl the riders circle (the rows' ridge), no intro: a patrol is no set fight
  return { id: TIMED_ENCOUNTER, kind: 'elite', entity: TIMED_ENCOUNTER, name: 'The night patrol', title: 'Ghost riders', retry: 'Ride out again',
    panel: null, arena: { at: [BOWL.x, 0, BOWL.z], radius: Math.max(BOWL.ax, BOWL.az) }, intro: 0, introShort: 0,
    phases: [{ at: 1, name: 'night', caption: 'Riders in the dark', speed: 0, stopDistance: 0, turnRate: 0 }], brain };
}

/** The night patrol's `world/waypoints` respawn post (format 0.113: an encounter retries at the post naming it). A rider's
 *  arrow that fells you sends you where it always did, the shard's spawn: the patrol is no set fight with a gate. */
export function timedPost(spawn: { readonly x: number; readonly y: number; readonly z: number; readonly yaw: number }):
  { id: string; kind: 'respawn'; at: [number, number, number]; yaw: number; encounter: string } {
  return { id: `${TIMED_ENCOUNTER}.respawn`, kind: 'respawn', at: [spawn.x, spawn.y, spawn.z], yaw: spawn.yaw, encounter: TIMED_ENCOUNTER };
}

/** Weather's names joined with the brain's (weather's own first, each name once): the fold's binding aliases. */
export function timedJoinedNames(weather: ModuleNames, brain: Brain): TimedNames {
  const own = titanBrainNames(brain);
  const join = (base: readonly string[], his: Names): Names => {
    const out: Names = Object.fromEntries(base.map(name => [name, name])), have = new Set(base);
    for (const [alias, name] of Object.entries(his)) {
      if (have.has(name)) continue;
      if (alias in out) throw new Error(`The patrol brain's alias ${alias} is weather's name`);
      out[alias] = name; have.add(name);
    }
    return out;
  };
  return { fields: join(weather.fields, own.fields), channels: join(weather.channels, own.channels), signals: join(weather.signals, own.signals) };
}

const used = (sources: ReadonlyMap<string, string>, kind: string): string[] =>
  [...new Set([...sources.values()].flatMap(text => [...text.matchAll(new RegExp(`\\b${kind}\\.(\\w+)`, 'g'))].map(m => m[1] ?? '')))].sort();

/** `timedSub.as`: the weather projections' Field, Channel and Signal names (as weather.as and the law use them) over one
 *  frame of 9 rows the law writes, its outputs with their written flags; random, radial and its list are the module's. */
export function timedSubSource(sources: ReadonlyMap<string, string>, binding: string): string {
  const fields = used(sources, 'Field'), channels = used(sources, 'Channel'), signals = used(sources, 'Signal');
  const en = (name: string, names: readonly string[]): string => `export enum ${name}{${names.map((n, i) => `${n}=${String(i + 1)}`).join(',')}}`;
  return [
    `import {Read as BrainRead,List as BrainList} from '${binding}';`,
    '// HA18 (generated: timedBrain.ts): the weather projections\' binding inside the brain: a frame the law writes, outputs it reads.',
    en('Field', fields), en('Channel', channels), en('Signal', signals),
    'export class Params{}',
    `export const FIELDS:i32=${String(fields.length + 1)},CHANNELS:i32=${String(channels.length + 1)};`,
    `const FR:usize=memory.data(${String(9 * (fields.length + 1) * 8)}),OUT:usize=memory.data(${String((channels.length + 1) * 8)}),WR:usize=memory.data(${String(channels.length + 1)});`,
    '@inline export function fr(actor:i32,id:i32,value:f64):void{store<f64>(FR+(<usize>(actor*FIELDS+id)<<3),value);}',
    'export function clearFrame(actors:i32):void{memory.fill(FR,0,<usize>(actors*FIELDS)<<3);memory.fill(WR,0,<usize>CHANNELS);}',
    '@inline export function out(id:i32):f64{return load<f64>(OUT+(<usize>id<<3));}',
    '@inline export function wrote(id:i32):bool{return load<u8>(WR+<usize>id)!=0;}',
    'export class Read{',
    '  static field(actor:i32,id:i32):f64{return load<f64>(FR+(<usize>(actor*FIELDS+id)<<3));}',
    '  static random():f64{return BrainRead.random();}',
    '  static radial(yaw:f64,radius:f64):i32{return BrainRead.radial(yaw,radius);}',
    '  static groundHeight(x:f64,z:f64):i32{unreachable();return 0;}}',
    'export class List{static at(index:i32):f64{return BrainList.at(index);}}',
    'export class Do{',
    '  static channel(id:i32,value:f64):void{store<f64>(OUT+(<usize>id<<3),value);store<u8>(WR+<usize>id,1);}}',
    '',
  ].join('\n');
}

/** What the law is told beyond the rows: the day phases a patrol rides in and the aim projection's signal. */
export interface TimedLawOptions { readonly phases: readonly string[]; readonly aim: string }
const num = (n: number): string => Object.is(n, -0) ? '-0.0' : Number.isInteger(n) ? `${String(n)}.0` : String(n);
const f64s = (xs: readonly number[]): string => `memory.data<f64>([${xs.map(num).join(',')}])`;

/** `timedRows.as`: the brain's memory (slot constants, its frame ids by `names`, the lines' and riders' strides), the
 *  rows' numbers (the patrol's parameters, its member and line defaults, the motion's parameters) and the signals. */
export function timedRowsSource(patrol: EncounterPatrolRows, motion: EncounterScheduleRows, brain: Brain, options: TimedLawOptions,
  sub: { fields: readonly string[]; channels: readonly string[]; signals: readonly string[] }, names: TimedNames, binding: string): string {
  const actors = patrol.actors;
  if (actors === undefined) throw new Error('A timed brain needs its rider rows');
  const at = new Map(brain.memory.map((slot, i) => [slot.field, i] as const));
  const slot = (field: string): number => { const i = at.get(field); if (i === undefined) throw new Error(`Timed memory has no ${field}`); return i; };
  const sig = (name: string): string => { if (!sub.signals.includes(name)) throw new Error(`Weather answers no signal ${name}`); return `Signal.${name}`; };
  const alias = (book: Names, kind: string): ((name: string) => string) => {
    const of = new Map(Object.entries(book).map(([a, n]) => [n, a] as const));
    return name => { const a = of.get(name); if (a === undefined) throw new Error(`Timed frame has no ${kind} ${name}`); return `${kind}.${a}`; };
  };
  const fid = alias(names.fields, 'F'), cid = alias(names.channels, 'C');
  const block = (prefix: string, count: number, members: readonly string[]): { base: number; stride: number } => {
    const base = slot(`${prefix}0.${members[0] ?? ''}`), stride = members.length;
    for (let k = 0; k < count; k++) members.forEach((name, o) => { if (slot(`${prefix}${String(k)}.${name}`) !== base + k * stride + o) throw new Error(`Timed memory ${prefix}${String(k)}.${name} is out of its block`); });
    return { base, stride };
  };
  const rider = block('r', TIMED_RIDERS, RIDER_MEMORY), line = block('g', TIMED_LINES, LINE_MEMORY);
  const verbChannel = (i: number, arg?: number): string => cid(arg === undefined ? `verb.${String(i)}` : `verb.${String(i)}.${String(arg)}`);
  const lines: string[] = ['// HA18 (generated: timedBrain.ts, from the rows): the brain\'s memory and the patrol\'s numbers.',
    `import {Field as F,Channel as C} from '${binding}';`, 'import {Field,Channel,Signal,fr} from \'./timedSub\';'];
  lines.push(`export const MEMORY:i32=${String(brain.memory.length)},VERBS:i32=${String(brain.verbs)},OUT_CAP:i32=${String(brainFrame(brain).outputCapacity)};`);
  lines.push(`export const MEM_F:usize=memory.data<i32>([${brain.memory.map(s => fid(s.field)).join(',')}]);`);
  lines.push(`export const MEM_C:usize=memory.data<i32>([${brain.memory.map(s => cid(s.field)).join(',')}]);`);
  lines.push(`export const MEM_I:usize=${f64s(brain.memory.map(s => s.initial))};`);
  lines.push(`export const VERB_C:usize=memory.data<i32>([${Array.from({ length: brain.verbs }, (_v, i) => [verbChannel(i), ...Array.from({ length: ARGS.length }, (_a, k) => verbChannel(i, k + 1))].join(',')).join(',')}]);`);
  lines.push(`export const ${Object.entries(BRAIN_VERBS).map(([name, id]) => `V_${name}:i32=${String(id)}`).join(',')};`);
  lines.push('export const MEM_BASE:usize=memory.data(MEMORY*8);');
  lines.push('@inline export function mem(i:i32):f64{return load<f64>(MEM_BASE+(<usize>i<<3));}');
  lines.push('@inline export function setMem(i:i32,value:f64):void{store<f64>(MEM_BASE+(<usize>i<<3),value);}');
  lines.push(`export const M_c_respawn:i32=${String(slot('c.respawn'))},M_c_phase:i32=${String(slot('c.phase'))},M_kills:i32=${String(slot('kills'))},M_c_elapsed:i32=${String(slot('c.elapsed'))},M_hold:i32=${String(slot('hold'))};`);
  lines.push(`export const ${MOTION.map(n => `M_m_${n}:i32=${String(slot(`m.${n}`))}`).join(',')};`);
  lines.push(`export const RIDERS:i32=${String(TIMED_RIDERS)},R_BASE:i32=${String(rider.base)},R_STRIDE:i32=${String(rider.stride)},${RIDER_MEMORY.map((n, o) => `R_${n}:i32=${String(o)}`).join(',')};`);
  lines.push(`export const LINES:i32=${String(TIMED_LINES)},G_BASE:i32=${String(line.base)},G_STRIDE:i32=${String(line.stride)},${LINE_MEMORY.map((n, o) => `G_${n}:i32=${String(o)}`).join(',')};`);
  lines.push(`export const COUNT:i32=${String(actors.count)};`);
  const mask = options.phases.reduce((m, phase) => { const i = NIGHT_PHASES.indexOf(phase); if (i === -1) throw new Error(`No day phase ${phase}`); return m | (1 << i); }, 0);
  lines.push(`export const NIGHT_MASK:i32=${String(mask)};`);
  // a rider stood: the rows' member, then any of its names a retry wrote
  lines.push(`export const MEMBER_I:usize=${f64s(RIDER_MEMORY.map(n => patrol.member[n] ?? 0))};`);
  lines.push(`export const RIDER_CH:usize=memory.data<i32>([${RIDER_MEMORY.map(n => sub.channels.includes(n) ? `Channel.${n}` : '0').join(',')}]);`);
  // a line stood: the rows' group (the names the host never reads ride its word), then any of its names the start wrote
  lines.push(`export const ${['dir', 'mode', 's', 't', 'theta'].map(n => `GROUP_${n}:f64=${num(patrol.group[n] ?? 0)}`).join(',')};`);
  const params = (values: Readonly<Record<string, number>>): string => Object.entries(values).filter(([k]) => sub.fields.includes(k)).map(([k, v]) => `fr(0,Field.${k},${num(v)});`).join('');
  lines.push(`export function in_params():void{${params(patrol.parameters)}}`);
  lines.push(`export function in_motion():void{${params(motion.parameters)}}`);
  const adds = (what: string): string => `memory.data<i32>([${Array.from({ length: TIMED_RIDERS }, (_v, k) => fid(`add.${String(k)}.${what}`)).join(',')}])`;
  lines.push(`export const ADD_ALIVE:usize=${adds('alive')},ADD_HIDDEN:usize=${adds('hidden')},ADD_X:usize=${adds('x')},ADD_Z:usize=${adds('z')};`);
  const steering = Object.values(actors.steering).map(channel => { const o = (RIDER_MEMORY as readonly string[]).indexOf(channel); if (o === -1) throw new Error(`Riders keep no ${channel}`); return o; });
  lines.push(`export const STEERS:i32=${String(steering.length)},STEER_R:usize=memory.data<i32>([${steering.join(',')}]);`);
  const s = patrol.signals;
  lines.push(`export const SIG_cycle:i32=${sig(s.cycle)},SIG_empty:i32=${sig(s.empty)},SIG_dissolve:i32=${sig(s.dissolve)},SIG_member:i32=${sig(s.member)},SIG_fire:i32=${sig(s.fire)};`);
  lines.push(`export const SIG_retry:i32=${sig(s.retry)},SIG_start:i32=${sig(s.start)},SIG_slot:i32=${sig(s.slot)},SIG_group:i32=${sig(s.group)},SIG_target:i32=${sig(s.target)};`);
  lines.push(`export const SIG_motion:i32=${sig(motion.signal)},SIG_aim:i32=${sig(options.aim)};`);
  return `${lines.join('\n')}\n`;
}

/** The module's entry with the law folded in: the brain's calls to the law, every other signal to weather. */
export function weatherTimedSource(binding: string): string {
  return [
    `import {Signal} from '${binding}';`,
    'import {onSignal as weather} from \'./weather\';',
    'import {onSignal as timed} from \'./timedBrain\';',
    '// HA18 (generated: timedBrain.ts, `timed` on): one module answers the weather and the night patrol\'s brain (a level\'s',
    '// nine sim instances are taken). The brain answers only presence, shot and ask; weather has none of those.',
    'export function onSignal(signal:i32,value:f64,source:i32):void{',
    '  if(signal==Signal.presence||signal==Signal.shot||signal==Signal.ask)timed(signal,value,source);',
    '  else weather(signal,value,source);}',
    '',
  ].join('\n');
}

/** The fold: the brain row, the joined names and the sources the module adds (the law reads weather's copy). */
export function timedFold(weather: ModuleNames, authored: ReadonlyMap<string, string>, binding: string): {
  brain: Brain; names: TimedNames; sources: Map<string, string>; entry: string } {
  const rows = nalatiPatrolRows(), brain = timedProductBrain(weather);
  const names = timedJoinedNames(weather, brain), law = authored.get('behaviour/timedBrain.as'), plain = authored.get('behaviour/weather.as');
  if (law === undefined || plain === undefined) throw new Error('The timed fold needs timedBrain.as and weather.as');
  const projections = new Map([['behaviour/timedWeather.as', plain.replaceAll(binding, './timedSub')],
    ['behaviour/timedBrain.as', law.replaceAll('\'./weather\'', '\'./timedWeather\'').replaceAll('./generated/timedBrain', binding)]]);
  const sub = { fields: used(projections, 'Field'), channels: used(projections, 'Channel'), signals: used(projections, 'Signal') };
  const sources = new Map([...projections, ['behaviour/timedSub.as', timedSubSource(projections, binding)],
    ['behaviour/timedRows.as', timedRowsSource(rows.patrol, rows.motion, brain, { phases: rows.phases, aim: rows.aim }, sub, names, binding)],
    ['behaviour/weatherTimed.as', weatherTimedSource(binding)]]);
  return { brain, names, sources, entry: 'behaviour/weatherTimed.as' };
}
