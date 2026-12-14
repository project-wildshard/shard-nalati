import { BRAIN_VERBS, brainChannels, brainEntries, brainFields, brainFrame, type Brain } from '@wildshard/format/encounterBrain';
import type { ArenaScriptData } from '@wildshard/format/arenaScriptRows';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { encodeCanonicalJson } from '@wildshard/sdk/immutable';
import { TITAN_HOST } from './stormTitanFight';

/**
 * HOST-AUDIT HA18 (behind `haPort('titan')`, lane titan-10): the Storm Titan's fight as an in-step encounter brain. His
 * law is `behaviour/titanBrain.as` over titan's own projection sources (`behaviour/titan*.as`, verbatim): their generated
 * binding is swapped for `titanSub.as`, an in-module frame the law fills per sub-call. This writes the two generated
 * sources (`titanSub.as`, `titanRows.as`), the brain row, its module's compile request, the `storm-titan` encounter row
 * and the strike rows the brain lands contacts by. The row and the generated sources are the engine's reference
 * (`test/helpers/titanLawBrain.ts` and `test/helpers/titanBrainModule.ts` on the engine's titan plan), line for line.
 *
 * The module folds into titan's own row (`nalati.titan.projection`): the level holds at most 8 modules (format
 * `ProjectReturnModulesSchema`, `SCRIPT_LIMITS.instances`); with `king` on titan's old `boss*` names are dead, and with
 * `titan` on its projections are code inside the brain. Its rows are format 0.114's (strike, seal, arm, ground).
 */

/** The fight's rows as the engine reads them from `combat/titan-fight.json` (`readArenaScriptData`): canonical JSON, its
 *  keys sorted. The brain's memory and pose channels follow the rows' key order, so the row and the module's generated
 *  rows must see the order the engine sees. */
export function titanFightRows(programs: Readonly<Record<string, unknown>>): ArenaScriptData {
  return JSON.parse(encodeCanonicalJson({ ...TITAN_HOST, programs })) as ArenaScriptData;
}

/** The module row the brain names: titan's own, its old projections leaving it. */
export const TITAN_PROGRAM = 'nalati.titan.projection';
/** The posed body's specimen file. */
export const TITAN_GEOMETRY = 'combat/titan-geometry.json';
/** Titan's projection sources the brain carries, in their call chain's order. */
export const TITAN_PROJECTIONS = ['titanCommands', 'titanClockFrame', 'titanSchedules', 'titanCombined', 'titan', 'titanRules', 'titanTrail'] as const;

const ARGS = 'abcde';
const BINDING = './generated/nalatiTitanCombined';
const registry = (values: readonly string[]): Map<string, number> => new Map([...values].sort().map((name, index) => [name, index + 1] as const));
const ident = (name: string): string => name.replaceAll(/\.(\w)/g, (_m, c: string) => c.toUpperCase()).replaceAll(/[^A-Za-z0-9_]/g, '_');
const slotName = (field: string): string => `M_${field.replaceAll(/[^A-Za-z0-9]/g, '_')}`;

/** A projected state's memory: each state key as `<group>.<key>`, then its decision accumulator `acc.<group>` (its own
 *  namespace: the clocks' state has an `elapsed` of its own). */
function projected(group: string, initial: Readonly<Record<string, number>>): { field: string; initial: number }[] {
  return [...Object.keys(initial).sort().map(key => ({ field: `${group}.${key}`, initial: initial[key] ?? 0 })), { field: `acc.${group}`, initial: 0 }];
}

/** The slots an update carries across its rounds. */
export const STEP_SLOTS = ['step.think', 'step.dt', 'step.hp', 'step.riders', 'step.mask', 'step.chains'] as const;
/** The arena's tells, the brain's views. */
export const TITAN_TELLS = ['spear', 'fork', 'chain', 'lane'] as const;
/** The strike rows the law lands contacts by. */
export const TITAN_STRIKES = ['spear', 'wind', 'chain', 'fire', 'whirl', 'wall'] as const;
/** What a think step's boundary answer leaves for the update's last rounds (titan-5): its prompt's reach, its hold, and a
 *  word of its label (bits 0-1) and its disarm, wall, clear and held x and z bits. */
/** The pose cells the view slot writes (format/arenaView `cells`), kept apart from the pose until the update takes them. */
export const VIEW_CELLS = ['bend', 'raise', 'castL'] as const;
export const BOUND_SLOTS = ['bound.radius', 'bound.x', 'bound.z', 'bound.word'] as const;
/** The tie prompt's labels by the boundary's `label` (0 on horseback, 1 on foot, 2 the wind quiet). */
export const titanPromptLabels = (data: ArenaScriptData): string[] => [data.lines.tie, data.lines.tieOnFoot, data.lines.tieQuiet];
/** The view a page hears a tie press's line by (the fight's `arenaTieWord`). */
export const titanTieView = (data: ArenaScriptData): string => `${data.definition.id}.tie`;
/** A rider's break as the law feeds it, with `count` riders left (none: the last rider's line). */
export function riderBreakLine(data: ArenaScriptData, count: number): string {
  return count > 0 ? data.lines.riderBreaks + data.view.remaining.replace('{count}', String(count)) : data.lines.lastRider;
}
/** Every line the law speaks, each once. */
function titanLines(data: ArenaScriptData): string[] {
  const all = [...Object.values(data.lines), ...data.phaseLines, ...data.immuneLines, ...data.tieLines, ...data.supportSites.map((_site, i) => riderBreakLine(data, i))];
  return [...new Set(all)].filter(line => line.length > 0);
}

/** The Titan's brain row over his fight's rows (`readArenaScriptData`) and his geometry file (the posed body's specimen);
 *  `program` the module row it names. */
export function titanLawBrain(data: ArenaScriptData, geometry: string, program = TITAN_PROGRAM): Brain {
  const { support, whirls } = data;
  const member = { ...support.member, theta: 0 };
  const memory = [
    ...projected('life', data.script.fight.initial),
    ...projected('clocks', data.clocks.frame.initial),
    ...projected('support', support.initial),
    ...data.supportSites.flatMap((_site, i) => projected(`rider.${String(i)}`, member)),
    ...projected('gate', whirls.gate.law.initial),
    // the body's pose (the view slot writes bend, raise and castL back: brainSlot's cells), its looks, the spear
    ...Object.keys(data.pose).map(key => ({ field: `pose.${key}`, initial: data.pose[key as keyof typeof data.pose] })),
    ...['visible', 'alpha', 'flash', 'dome'].map(key => ({ field: `look.${key}`, initial: key === 'alpha' ? 1 : 0 })),
    ...['x', 'y', 'z'].map(key => ({ field: `spear.${key}`, initial: 0 })),
    // the riders the law still holds (a bit a site), the fire's two flags, the boundary's mask (the hazards' decision dt
    // is set and spent in one update, so it needs no slot)
    ...['riders.on', 'fire.on', 'fire.clear', 'boundary.mask'].map(field => ({ field, initial: 0 })),
    // what an update decided that its later rounds (`again`) still need: the life's decision seconds, the clocks' step
    // seconds and the target's health at that step, the riders the step saw, the couple's mask (with its broke and the
    // invulnerability), the chains' strikes and hurts (titan-3)
    ...STEP_SLOTS.map(field => ({ field, initial: 0 })),
    // the boundary answer a think step decided, applied after the update's other rounds as the fight's host did (titan-5)
    ...BOUND_SLOTS.map(field => ({ field, initial: 0 })),
    // the view slot's pose cells (its sim read eases them; the update takes them after the tell, as the fight did)
    ...VIEW_CELLS.map(key => ({ field: `view.${key}`, initial: data.pose[key] })),
  ];
  const actors = support.actors;
  if (actors === undefined) throw new Error('The Titan names no rider rows');
  return {
    program, think: 0.1,
    // the most verbs one call writes: memory and 6 x 13 channels fit the module's 256 (format 0.114 counts it; the
    // boundary's 4 slots took the 14th verb, titan-5)
    verbs: 13, memory,
    // the riders' steering reads their memory by the rows' names (addMark)
    marks: Object.keys(actors.memory).sort(),
    // the arena's tells, each called [index, call (ARENA_TELL_CALLS), its numbers]; every line the law speaks, a rider's
    // break with each count it can leave
    views: [...TITAN_TELLS, titanTieView(data)], lines: titanLines(data), strikes: [...TITAN_STRIKES],
    body: { kind: 'posed', specimen: geometry, pose: Object.keys(data.pose), hp: data.place.heartHp,
      closed: data.view.target.closed, open: data.view.target.open, lock: data.view.target.range },
    track: data.supportSites.length, mount: true, ground: true, weather: { strike: data.weather.strike, clearing: data.weather.clearing },
    field: { rows: 'arena/field', program: data.programs.wind.script.id }, movers: { rows: 'arena/whirls', program: data.programs.wind.script.id, count: whirls.laws.length },
    prompt: { labels: titanPromptLabels(data) },
  };
}


/** The brain's frame names by the aliases its module's bindings carry. */
export function titanBrainNames(brain: Brain): { fields: Record<string, string>; channels: Record<string, string>; signals: Record<string, string> } {
  const memory = new Map(brain.memory.map((slot, i) => [slot.field, `m${String(i)}`] as const));
  const fields: Record<string, string> = {}, channels: Record<string, string> = {};
  for (const name of brainFields(brain)) fields[memory.get(name) ?? (name.startsWith('mark.') ? `mark${name.slice(5)}` : ident(name))] = name;
  for (const name of brainChannels(brain)) {
    const verb = /^verb\.(\d+)(?:\.(\d))?$/.exec(name);
    channels[memory.get(name) ?? (verb === null ? ident(name) : `v${verb[1] ?? ''}${verb[2] === undefined ? '' : ARGS[Number(verb[2]) - 1] ?? ''}`)] = name;
  }
  return { fields, channels, signals: Object.fromEntries(brainEntries(brain).map(name => [name, name])) };
}


/** Titan's projection sources from the authored map, their binding swapped for the in-module frame. */
export function titanSources(authored: ReadonlyMap<string, string>): Map<string, string> {
  return new Map(TITAN_PROJECTIONS.map(name => {
    const text = authored.get(`behaviour/${name}.as`); if (text === undefined) throw new Error(`The Titan's brain needs behaviour/${name}.as`);
    return [`behaviour/${name}.as`, text.replaceAll(BINDING, './titanSub')];
  }));
}

/** `titanSub.as`: the projections' Field, Channel and Signal names (as their sources use them) over one frame of 9 rows
 *  the law writes, its outputs with their written flags; `Read.random` draws the brain's own stream. */
export function titanSubSource(sources: ReadonlyMap<string, string>, binding: string): string {
  const used = (kind: string): string[] => [...new Set([...sources.values()].flatMap(text => [...text.matchAll(new RegExp(`\\b${kind}\\.(\\w+)`, 'g'))].map(m => m[1] ?? '')))].sort();
  const fields = used('Field'), channels = used('Channel'), signals = used('Signal');
  const en = (name: string, names: readonly string[]): string => `export enum ${name}{${names.map((n, i) => `${n}=${String(i + 1)}`).join(',')}}`;
  return [
    `import {Read as BrainRead} from '${binding}';`,
    '// HA18 (generated: titanBrain.ts): the projections\' binding inside the brain: a frame the law writes, outputs it reads.',
    en('Field', fields), en('Channel', channels), en('Signal', signals),
    `export const FIELDS:i32=${String(fields.length + 1)},CHANNELS:i32=${String(channels.length + 1)};`,
    `const FR:usize=memory.data(${String(9 * (fields.length + 1) * 8)}),OUT:usize=memory.data(${String((channels.length + 1) * 8)}),WR:usize=memory.data(${String(channels.length + 1)});`,
    'let ignX:f64=0,ignZ:f64=0,ignN:i32=0,draws:i32=0;',
    'export function ignited():i32{return ignN;}', 'export function ignitedX():f64{return ignX;}', 'export function ignitedZ():f64{return ignZ;}', 'export function drawn():i32{return draws;}',
    '@inline export function fr(actor:i32,id:i32,value:f64):void{store<f64>(FR+(<usize>(actor*FIELDS+id)<<3),value);}',
    'export function clearFrame(actors:i32):void{memory.fill(FR,0,<usize>(actors*FIELDS)<<3);memory.fill(WR,0,<usize>CHANNELS);ignN=0;}',
    '@inline export function out(id:i32):f64{return load<f64>(OUT+(<usize>id<<3));}',
    '@inline export function wrote(id:i32):bool{return load<u8>(WR+<usize>id)!=0;}',
    'export class Read{',
    '  static field(actor:i32,id:i32):f64{return load<f64>(FR+(<usize>(actor*FIELDS+id)<<3));}',
    '  static random():f64{draws++;return BrainRead.random();}}',
    'export class Do{',
    '  static channel(id:i32,value:f64):void{store<f64>(OUT+(<usize>id<<3),value);store<u8>(WR+<usize>id,1);}',
    '  static ignite(handle:i32,x:f64,z:f64):void{ignX=x;ignZ=z;ignN++;}',
    '  static dismount(handle:i32,on:bool):void{unreachable();}}',
    '',
  ].join('\n');
}

/** `titanRows.as`: the brain's memory (slot constants, its frame ids) and each projected state as straight code: `in_<g>`
 *  writes its parameters then its state into the frame, `keep_<g>(event)` retains what the call wrote, `reset_<g>` its
 *  initial state; a rider's take the base slot of its group. Events are their signal (the projections' `Signal`). */
export function titanRowsSource(data: ArenaScriptData, brain: Brain, sub: { fields: readonly string[]; channels: readonly string[] }): string {
  const at = new Map(brain.memory.map((slot, i) => [slot.field, i] as const));
  const slot = (field: string): number => { const i = at.get(field); if (i === undefined) throw new Error(`Titan memory has no ${field}`); return i; };
  const fid = (name: string): string => { if (!sub.fields.includes(name)) throw new Error(`Titan sources read no field ${name}`); return `Field.${name}`; };
  const cid = (name: string): string | undefined => sub.channels.includes(name) ? `Channel.${name}` : undefined;
  const lines: string[] = ['// HA18 (generated from the rows: titanBrain.ts): the brain\'s memory and the projected states it holds.',
    'import {Field as F,Channel as C} from \'./generated/titanBrain\';', 'import {Field,Channel,Signal,fr,out,wrote} from \'./titanSub\';'];
  lines.push(`export const MEMORY:i32=${String(brain.memory.length)};`);
  lines.push(`export const ${brain.memory.map((s, i) => `${slotName(s.field)}:i32=${String(i)}`).join(',')};`);
  lines.push(`export const MEM_F:usize=memory.data<i32>([${brain.memory.map((_s, i) => `F.m${String(i)}`).join(',')}]);`);
  lines.push(`export const MEM_C:usize=memory.data<i32>([${brain.memory.map((_s, i) => `C.m${String(i)}`).join(',')}]);`);
  lines.push(`export const MEM_I:usize=memory.data<f64>([${brain.memory.map(s => String(s.initial)).join(',')}]);`);
  lines.push(`export const VERB_C:usize=memory.data<i32>([${Array.from({ length: brain.verbs }, (_v, i) => [`C.v${String(i)}`, ...[...ARGS].map(a => `C.v${String(i)}${a}`)].join(',')).join(',')}]);`);
  lines.push(`export const ${Object.entries(BRAIN_VERBS).map(([name, id]) => `V_${name}:i32=${String(id)}`).join(',')};`);
  interface Row { initial: Readonly<Record<string, number>>; parameters?: Readonly<Record<string, number>>; retain?: Readonly<Record<string, string>>;
    retainEvents?: Readonly<Record<string, Readonly<Record<string, string>>>>; signals?: Readonly<Record<string, string>> }
  const group = (g: string, row: Row, prefix: (key: string) => string, base: boolean): void => {
    const keys = Object.keys(row.initial).sort(), m = (key: string): string => base ? `b+${String(slot(prefix(key)) - slot(prefix(keys[0] ?? '')))}` : String(slot(prefix(key)));
    const arg = base ? 'b:i32' : '';
    const params = Object.entries(row.parameters ?? {}).map(([k, v]) => `fr(0,${fid(k)},${String(v)});`).join('');
    const state = keys.filter(k => sub.fields.includes(k)).map(k => `fr(0,${fid(k)},mem(${m(k)}));`).join('');
    lines.push(`export function in_${g}(${arg}):void{${params}${state}}`);
    const retain = row.retain ?? Object.fromEntries(keys.map(k => [k, k]));
    const keep = (map: Readonly<Record<string, string>>): string => Object.entries(map).map(([ch, key]) => { const c = cid(ch); return c === undefined ? '' : `if(wrote(${c}))setMem(${m(key)},out(${c}));`; }).join('');
    const events = Object.entries(row.retainEvents ?? {}).map(([event, map]) => `if(signal==Signal.${row.signals?.[event] ?? event}){${keep(map)}}`).join('else ');
    lines.push(`export function keep_${g}(${base ? 'b:i32,' : ''}signal:i32):void{${keep(retain)}${events}}`);
    lines.push(`export function reset_${g}(${arg}):void{${keys.map(k => `setMem(${m(k)},${String(row.initial[k])});`).join('')}setMem(${base ? `b+${String(keys.length)}` : String(slot(`acc.${g}`))},0);}`);
  };
  lines.push(`export const MEM_BASE:usize=memory.data(MEMORY*8),VERBS:i32=${String(brain.verbs)};`);
  lines.push('@inline export function mem(i:i32):f64{return load<f64>(MEM_BASE+(<usize>i<<3));}');
  lines.push('@inline export function setMem(i:i32,value:f64):void{store<f64>(MEM_BASE+(<usize>i<<3),value);}');
  group('life', data.script.fight, k => `life.${k}`, false);
  group('clocks', data.clocks.frame, k => `clocks.${k}`, false);
  group('support', data.support, k => `support.${k}`, false);
  group('gate', data.whirls.gate.law, k => `gate.${k}`, false);
  group('rider', { ...data.support, initial: { ...data.support.member, theta: 0 } }, k => `rider.0.${k}`, true);
  // the law's numbers and lines, from the rows (a line absent from the brain's list is -1)
  const line = (text: string): number => text.length === 0 ? -1 : brain.lines.indexOf(text);
  const d = data, num = (n: number): string => Number.isInteger(n) ? `${String(n)}.0` : String(n), f64s = (xs: readonly number[]): string => `memory.data<f64>([${xs.map(num).join(',')}])`;
  const i32s = (xs: readonly number[]): string => `memory.data<i32>([${xs.map(String).join(',')}])`;
  lines.push(`export const CX:f64=${num(d.arena.center.x)},CZ:f64=${num(d.arena.center.z)},RADIUS:f64=${num(d.place.arenaRadius)},BOLT_X:f64=${num(d.view.introBolt.x)},BOLT_Z:f64=${num(d.view.introBolt.z)};`);
  lines.push(`export const SPEAR_DAMAGE:f64=${num(d.tuning.spearDamage)},CHARGE_DAMAGE:f64=${num(d.tuning.chargeDamage)},CHAIN_DAMAGE:f64=${num(d.tuning.chainDamage)},WALL_DAMAGE:f64=${num(d.view.wallDamage)},EASE:f64=${num(d.whirls.ease)};`);
  lines.push(`export const SITES:i32=${String(d.supportSites.length)},SITE_X:usize=${f64s(d.supportSites.map(s => s.x))},SITE_Z:usize=${f64s(d.supportSites.map(s => s.z))},SITE_THETA:usize=${f64s(d.supportSites.map(s => s.theta))};`);
  lines.push(`export const SEEDS:i32=${String(d.seeds.length)},SEED_X:usize=${f64s(d.seeds.map(s => s.x))},SEED_Z:usize=${f64s(d.seeds.map(s => s.z))},PHASE_AT:usize=${f64s(d.phases.map(p => p.at))};`);
  lines.push(`export const POSE_I:usize=${f64s(Object.keys(d.pose).sort().map(k => d.pose[k as keyof typeof d.pose]))},POSE_M:i32=${String(slot(`pose.${Object.keys(d.pose).sort()[0] ?? ''}`))},POSES:i32=${String(Object.keys(d.pose).length)};`);
  lines.push(`export const L_SPEAR:i32=${String(line(d.lines.spear))},L_STUCK:i32=${String(line(d.lines.spearStuck))},L_CHARGE:i32=${String(line(d.lines.charge))},L_CHAIN:i32=${String(line(d.lines.chain))},L_WALL:i32=${String(line(d.lines.wall))};`);
  lines.push(`export const PHASE_LINE:usize=${i32s(d.phaseLines.map(line))},IMMUNE_LINE:usize=${i32s(d.immuneLines.map(line))},IMMUNES:i32=${String(d.immuneLines.length)},TIE_LINE:usize=${i32s(d.tieLines.map(line))},TIES:i32=${String(d.tieLines.length)};`);
  lines.push(`export const BREAK_LINE:usize=${i32s(d.supportSites.map((_s, i) => line(i > 0 ? d.lines.riderBreaks + d.view.remaining.replace('{count}', String(i)) : d.lines.lastRider)))};`);
  lines.push(`export const LAND_STRIKE:usize=memory.data<i32>([${d.clocks.landings.map(r => cid(r.strike) ?? '0').join(',')}]),LAND_HURT:usize=memory.data<i32>([${d.clocks.landings.map(r => cid(r.hurt) ?? '0').join(',')}]),LAND_X:usize=${i32s(d.clocks.landings.map(r => slot(`clocks.${r.x}`)))},LAND_Z:usize=${i32s(d.clocks.landings.map(r => slot(`clocks.${r.z}`)))},LANDINGS:i32=${String(d.clocks.landings.length)};`);
  lines.push(`export const CLEAR_M:usize=${i32s(Object.keys(d.clocks.clear).map(k => slot(`clocks.${k}`)))},CLEARS:i32=${String(Object.keys(d.clocks.clear).length)},CLEAR_V:usize=${f64s(Object.values(d.clocks.clear))};`);
  const gs = d.whirls.gate.slots;
  lines.push(`export const GATES:i32=${String(gs.length)},GATE_SHOWN:usize=${i32s(gs.map(s => slot(`gate.${s.shown}`)))},GATE_WEIGHT:usize=${i32s(gs.map(s => slot(`gate.${s.weight}`)))};`);
  const marks = Object.entries(d.support.actors?.memory ?? {});
  lines.push(`export const MARKS:i32=${String(marks.length)},MARK_I:usize=${i32s(marks.map(([s]) => brain.marks.indexOf(s)))},MARK_C:usize=memory.data<i32>([${marks.map(([, c]) => cid(c) ?? '0').join(',')}]);`);
  lines.push(`export const COMMIT_MODE:f64=${num(d.support.commit['mode'] ?? 0)},COMMIT_T:f64=${num(d.support.commit['t'] ?? 0)};`);
  lines.push(`export const RIDER_BASE:usize=memory.data<i32>([${data.supportSites.map((_s, i) => String(slot(`rider.${String(i)}.hit`))).join(',')}]),RIDER_STRIDE:i32=${String(slot('rider.1.hit') - slot('rider.0.hit'))};`);
  return `${lines.join('\n')  }\n`;
}


/** The brain's law and its two generated sources: only this module carries them, so only it is charged for them. */
const BRAIN_FILES = ['behaviour/titanBrain.as', 'behaviour/titanSub.as', 'behaviour/titanRows.as'] as const;
/** Every Nalati module's line budget (as admission, kokpar, weather and the old titan program are charged). */
const LINE_BUDGET = 3184;

/** The compile request of the Titan's module: its names-only row, registries, sources and options. The line ceiling is
 *  Nalati's budget plus the brain's own three files (the law, 329 lines, and its generated frame and rows), as the King's
 *  lines are added to admission's: titan's projections stay charged as before, the brain's code is new to this module. */
/** A brain module's compile request: its names-only row, its registries, every source and the compile's options. */
export interface TitanBrainRequest {
  readonly row: Readonly<Record<string, unknown>>;
  readonly registries: { readonly fields: Map<string, number>; readonly signals: Map<string, number>; readonly channels: Map<string, number> };
  readonly authored: Map<string, string>;
  readonly options: { readonly asLineCeiling: number; readonly outputCapacity: number };
}
export function titanBrainRequest(data: ArenaScriptData, brain: Brain, authored: ReadonlyMap<string, string>): TitanBrainRequest {
  const sources = titanSources(authored), law = authored.get('behaviour/titanBrain.as');
  if (law === undefined) throw new Error('The Titan\'s brain needs behaviour/titanBrain.as');
  const used = (kind: string): string[] => [...new Set([...sources.values()].flatMap(text => [...text.matchAll(new RegExp(`\\b${kind}\\.(\\w+)`, 'g'))].map(m => m[1] ?? '')))].sort();
  const all = new Map([...sources, ['behaviour/titanSub.as', titanSubSource(sources, './generated/titanBrain')],
    ['behaviour/titanRows.as', titanRowsSource(data, brain, { fields: used('Field'), channels: used('Channel') })], ['behaviour/titanBrain.as', law]]);
  const brainLines = BRAIN_FILES.reduce((sum, name) => sum + (all.get(name)?.split('\n').length ?? 0), 0), names = titanBrainNames(brain);
  // the compile row's id names the binding its sources import (`./generated/titanBrain`); the module row is brain.program
  const row = { id: 'titanBrain', abi: '2.0', side: 'sim', module: `blobs/wasm/${'0'.repeat(64)}.wasm`, source: 'behaviour/titanBrain.as',
    binding: { shard: true }, pages: 2, onFail: 'hold', on: ['signal'], tick: null, reads: ['field', 'random', 'groundHeight'], commands: ['channel'], ...names,
    stateVersion: 1, state: [], params: {} };
  const registries = { fields: registry(Object.values(names.fields)), signals: registry(Object.values(names.signals)), channels: registry(Object.values(names.channels)) };
  return { row, registries, authored: all, options: { asLineCeiling: LINE_BUDGET + brainLines, outputCapacity: brainFrame(brain).outputCapacity } };
}

type Compile = NonNullable<ProjectGenerationContext['compileReturnProjection']>;
/** The Titan's brain: its row (naming titan's module row) and its compiled module. */
export interface NalatiTitanBrain { readonly brain: Brain; readonly v2: Awaited<ReturnType<Compile>>['program']['v2']; readonly wasm: Uint8Array }
/** Compile the Titan's brain module from the authored `behaviour/*.as` map over his fight's rows. */
export async function nalatiTitanBrain(compile: Compile, authored: ReadonlyMap<string, string>, data: ArenaScriptData): Promise<NalatiTitanBrain> {
  const brain = titanLawBrain(data, TITAN_GEOMETRY), request = titanBrainRequest(data, brain, authored);
  const dual = await compile(request.row as Parameters<Compile>[0], request.registries, request.authored, request.options);
  return { brain, v2: dual.program.v2, wasm: dual.binary };
}

/** The farthest a strike row reaches (format `rows.strikes`: shape radius and range). */
const STRIKE_REACH = 20;
/** A page strike as the fight's contacts carry it (the sdk's `strike()` admission). */
interface PageStrike { readonly shape: { readonly kind: string; readonly radius?: number }; readonly damage: number; readonly windup: number; readonly active: number;
  readonly recover: number; readonly cooldown: number; readonly tags: readonly string[]; readonly weight: { readonly value?: number }; readonly motion?: { readonly speed?: number } | undefined }
/**
 * The strike rows the brain's `strike` verb names (`TITAN_STRIKES`), each under its name. The brain writes each contact's
 * damage and the room lands it by the fight's own contacts, so a row is the contact's shape, timing and tags; the two
 * whole-arena contacts (fire, wall) carry the arena as their reach and their damage (the fire's per second, the wall's).
 */
export function titanStrikeRows(data: ArenaScriptData): Record<string, unknown>[] {
  // a whole-arena row's reach is the format's most (a strike row reaches 20 at most); the open arena lands every strike by
  // the fight's own contacts and its `whole` list (`OpenArenaRoom.contact`), so the row only names it
  const contacts = data.contacts as unknown as Readonly<Record<string, PageStrike>>, reach = Math.min(data.place.arenaRadius, STRIKE_REACH);
  const whole: Readonly<Record<string, number>> = { fire: data.tuning.fireDps, wall: data.view.wallDamage };
  return [...TITAN_STRIKES].sort().map(name => {
    const page = contacts[name], damage = whole[name];
    if (page === undefined) {
      if (damage === undefined) throw new Error(`The Titan's strike ${name} is neither a contact nor whole-arena`);
      return { id: name, shape: { kind: 'point', radius: reach }, windup: 0, active: 0, recover: 0, cooldown: 0, range: reach, damage, tags: [], weight: 1, speed: 0, units: 'world' };
    }
    const radius = page.shape.radius ?? 0, weight = page.weight.value;
    if (weight === undefined) throw new Error(`The Titan's strike ${name} has no constant weight`);
    return { id: name, shape: { kind: page.shape.kind, radius }, windup: page.windup, active: page.active, recover: page.recover, cooldown: page.cooldown,
      range: radius, damage: page.damage, tags: [...page.tags], weight, speed: page.motion?.speed ?? 0, units: 'world' };
  });
}

/** titan.as's bounded heading polynomial (the law's `heading`), the same arithmetic. */
function heading(y: number, x: number): number {
  const ax = Math.abs(x), ay = Math.abs(y), m = Math.max(ax, ay); if (m === 0) return 0;
  const a = Math.min(ax, ay) / m, s = a * a;
  let r = ((((.0208351 * s - .085133) * s + .180141) * s - .3302995) * s + .999866) * a;
  if (ay > ax) r = Math.PI / 2 - r; if (x < 0) r = Math.PI - r; return y < 0 ? -r : r;
}
/** The life's `bossPoint` answer (titanRules.as) as rows: from the cairn toward the arena's centre by the reward's or the
 *  respawn's distance, facing the body. The engine asked a scratch life for it; the brain path pages no attack program. */
export function titanPoint(data: ArenaScriptData, respawn: boolean): { x: number; z: number; yaw: number } {
  const at = data.arena.anchor, c = data.arena.center, b = data.arena.body, p = data.script.fight.parameters as Readonly<Record<string, number>>;
  const distance = (respawn ? p['respawnDistance'] : p['rewardDistance']) ?? Number.NaN;
  if (!Number.isFinite(distance)) throw new Error('The Titan\'s life names no reward or respawn distance');
  const dx = c.x - at.x, dz = c.z - at.z, length = Math.sqrt(dx * dx + dz * dz), k = length === 0 ? 1 : length;
  const x = at.x + dx / k * distance, z = at.z + dz / k * distance;
  return { x, z, yaw: heading(-(b.x - x), -(b.z - z)) };
}

/** The `storm-titan` encounter row a `titan` build adds: a resident boss whose fight is the brain (no hazards, no floor).
 *  It names no hazards (the format's list, when present, has one at least). Its reward point is the life's `bossPoint`
 *  answer (`titanPoint`); the open arena stands it on its ground, as it stands the arena's `at`, so its y is 0. Its
 *  respawn is a `world/waypoints` post (`titanPost`): format 0.113 deleted an encounter's own `respawn` (HA29 D). */
export function titanEncounter(data: ArenaScriptData, brain: Brain): Record<string, unknown> {
  const e = data.definition, c = data.arena.center, reward = titanPoint(data, false);
  return { id: e.id, kind: 'boss', entity: e.id, name: e.name, title: e.title, retry: e.retryTitle, intro: e.intro, introShort: e.introShort, panel: null,
    start: 'resident', arena: { at: [c.x, 0, c.z], radius: data.place.arenaRadius },
    reward: { at: [reward.x, 0, reward.z] },
    phases: e.phases.map(p => ({ at: p.at, caption: p.caption === '' ? p.name : p.caption, name: p.name, speed: 0, stopDistance: 0, turnRate: 0 })),
    brain };
}

/** HA29: the Titan's fallen stand up at his respawn point (`titanPoint`), a `world/waypoints` respawn post for his
 *  encounter, as the King's is (`goldenKingPost`): its id, y 0 (the open arena's ground), the yaw folded into one turn. */
export function titanPost(data: ArenaScriptData): { id: string; kind: 'respawn'; at: [number, number, number]; yaw: number; encounter: string } {
  const point = titanPoint(data, true), turn = Math.PI * 2, folded = point.yaw - turn * Math.round(point.yaw / turn);
  return { id: `${data.definition.id}.respawn`, kind: 'respawn', at: [point.x, 0, point.z], yaw: Object.is(folded, -0) ? 0 : folded, encounter: data.definition.id };
}
