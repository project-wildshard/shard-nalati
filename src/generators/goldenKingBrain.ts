import type { ArenaBossProfileRows } from '@wildshard/format/bossProfiles';

/**
 * HOST-AUDIT HA18 step 5b (behind `haPort('king')`): the Golden King's fight as an in-step encounter brain. His law is
 * `behaviour/goldenKing.as`, folded into the admission projection (`nalati.admission.projection`): the eight-module cap
 * is the per-level instance budget, so his module is admission's (brain `shares`). This writes the brain row, its
 * driven hazards and floor, the `golden-king` encounter row that carries them and the hazards' strike rows, and the
 * joined frame admission compiles. The row is the engine's reference (`test/helpers/phasedLawBrain.ts`), line for line.
 */
type KingFight = ArenaBossProfileRows['fight'];
// Format 0.113's brain rows, spelled here so main builds on its pinned format with `king` off; the scratch proof checks
// them against 0.113's own (`BRAIN_FIELDS`, `BRAIN_ENTRIES`, the schema) before the switch can go on.
/** The call's fields every brain frame carries (format `BRAIN_FIELDS`, in its order). */
const BRAIN_FIELDS = ['arg', 'flag', 'dt', 'stage', 'present', 'bodyX', 'bodyY', 'bodyZ', 'bodyYaw', 'hp', 'maxHp', 'alive', 'hidden',
  'attackPhase', 'scale', 'headX', 'headY', 'headZ', 'playerX', 'playerY', 'playerZ', 'floorBody', 'floorPlayer', 'hitX', 'hitY', 'hitZ', 'addsAlive'] as const;
/** A brain's entries, its program's signals (format `BRAIN_ENTRIES`, in its order). */
const BRAIN_ENTRIES = ['reset', 'intro', 'begin', 'phase', 'victory', 'update', 'think', 'act', 'hit', 'guard', 'clamp'] as const;
/** An in-step encounter brain (format 0.113 `Brain`), sharing its module (`shares`). */
export interface Brain {
  program: string; think: number; verbs: number; memory: { field: string; initial: number }[]; marks: string[]; views: string[];
  lines: string[]; strikes: string[]; shares?: { fields: string[]; channels: string[]; signals: string[]; outputCapacity: number };
}
/** A raised piece of a deformable floor: a box, or a log lying sunk. */
type Raised = { shape: 'box'; at: [number, number]; half: [number, number]; height: number }
  | { shape: 'log'; from: [number, number]; to: [number, number]; radius: number; sink?: number };
/** A deformable floor (format 0.113 `Floor`). */
export interface Floor { at: [number, number, number]; half: number; cells: number; material: string; publish: number; raised?: Raised[] }
/** A driven hazard (format 0.113 `Hazard` with `drive: 'brain'`): a ring or a disc the brain places each step. */
export interface Hazard {
  id: string; shape: 'ring' | 'disc'; drive: 'brain'; strike: string; band?: number; jump?: number;
  push?: { speed: number; seconds: number }; once?: true; chance?: number; every?: number; damage?: number;
}
interface Effect { readonly mem?: Readonly<Record<string, number>>; readonly line?: string }

/** The admission program's id, the module the King's brain names. */
export const KING_PROGRAM = 'nalati.admission.projection';
/** The add slots the law keeps (`LAW_ADD_SLOTS`). */
const ADD_SLOTS = 6;
const SCALARS = ['mode', 'phase', 'invuln', 'lockHp', 'modeT', 'comboLeft', 'comboCd', 'burstCd', 'glow', 'glint', 'plaques',
  'chestOpen', 'headHp', 'lastHp', 'lastHeadHit', 'waves', 'waveT', 'streamT', 'beamOn', 'beamA', 'beamDir', 'beamKingCd',
  'beamK', 'victoryT', 'shieldShown', 'addSeq'] as const;
const ARGS = 'abcde';

/** The law's fields every effect, phase and reset writes on the body: its marks. */
function marksOf(row: KingFight): string[] {
  const names = new Set<string>(Object.values(row.fields));
  const add = (mem: Readonly<Record<string, number>> | undefined): void => { for (const key of Object.keys(mem ?? {})) names.add(key); };
  const effect = (e: Effect | undefined): void => { add(e?.mem); };
  add(row.reset.mem); add(row.begin.mem); names.add(row.crown.field); effect(row.crown.effect); effect(row.adds.cleared.effect);
  for (const mode of Object.values(row.modes)) { effect(mode.enter); for (const out of mode.timeouts ?? []) effect(out.effect); }
  for (const phase of row.phases) { add(phase.mem); add(phase.resume?.mem); if (phase.enter?.roar?.shed) names.add(phase.enter.roar.shed.field); }
  return [...names].sort();
}

/** The admission frame's names, which the King's brain shares. */
export interface AdmissionNames { readonly fields: readonly string[]; readonly channels: readonly string[]; readonly signals: readonly string[] }

/** The brain row (folded onto admission's module) and its driven hazards: a ring each, the pour, the sweep. */
export function goldenKingBrain(row: KingFight, admission: AdmissionNames): { brain: Brain; hazards: Hazard[] } {
  const modes = Object.keys(row.modes), marks = marksOf(row);
  const rings = Array.from({ length: row.rings.count }, (_, i) => i), spots = row.pour.spots.map((_, i) => i);
  const initial: Record<string, number> = {
    mode: modes.indexOf(row.modeNames.rest), phase: 0, invuln: 0, lockHp: 0, modeT: 0, comboLeft: 0, comboCd: 1.5, burstCd: 6,
    glow: 0, glint: 0, plaques: 0, chestOpen: 0, headHp: row.crown.hp, lastHp: 0, lastHeadHit: 0, waves: 0, waveT: 0,
    streamT: row.pour.reset, beamOn: 0, beamA: row.sweep.start, beamDir: 1, beamKingCd: 0, beamK: 0, victoryT: -1, shieldShown: 0, addSeq: 0,
  };
  const memory = [...SCALARS.map(field => ({ field, initial: initial[field] ?? 0 })),
    ...rings.flatMap(i => ['r', 'delay', 'active', 'cx', 'cz'].map(key => ({ field: `ring${String(i)}.${key}`, initial: 0 }))),
    ...spots.flatMap(i => ['st', 't'].map(key => ({ field: `pour${String(i)}.${key}`, initial: 0 }))),
    ...Array.from({ length: ADD_SLOTS }, (_, h) => ['seq', 'niche', 'dead'].map(key => ({ field: `slot${String(h)}.${key}`, initial: 0 }))).flat()];
  const R = row.rings, P = row.pour, W = row.sweep;
  const hazards: Hazard[] = [
    ...rings.map((i): Hazard => ({ id: `ring.${String(i)}`, shape: 'ring', drive: 'brain', strike: R.strike, band: R.band, jump: R.jump,
      push: { speed: R.push, seconds: R.pushTime }, once: true, damage: R.damage })),
    { id: 'pour', shape: 'disc', drive: 'brain', strike: P.strike, chance: P.hitRate, damage: P.damage },
    { id: 'sweep', shape: 'disc', drive: 'brain', strike: W.strike, every: W.every, damage: W.damage },
  ];
  const lines: string[] = [];
  const lineOf = (text: string): void => { if (!lines.includes(text)) lines.push(text); };
  // Every line the law can speak, in a fixed order, so the row is whole before the first call
  for (const text of [row.attacks.burst.lines[0], row.attacks.burst.lines[1], row.hits.armour.line, row.sweep.boss.line, row.crown.effect.line,
    row.adds.cleared.effect.line, ...Object.values(row.modes).flatMap(m => [m.enter?.line].concat((m.timeouts ?? []).map(t => t.effect?.line))),
    ...row.phases.map(p => p.enter?.line)]) if (text !== undefined) lineOf(text);
  const brain: Brain = { program: KING_PROGRAM, think: 0.1, verbs: 24, memory, marks, views: [...row.views], lines, strikes: [],
    shares: { fields: [...admission.fields], channels: [...admission.channels], signals: [...admission.signals], outputCapacity: 128 } };
  return { brain, hazards };
}

/** One side of a projection row's names: binding alias to frame name. */
export type Names = Record<string, string>;

/**
 * The King's names as `goldenKing.as` binds them: memory slot `i` is field and channel `m<i>`, verb `i` is channel `v<i>`
 * with its arguments `v<i>a` to `v<i>e`, mark `i` is field `mark<i>`, add handle `h` is `add<h>Alive` / `add<h>Hidden`.
 */
export function goldenKingNames(brain: Brain): { fields: Names; channels: Names; signals: Names } {
  const fields: Names = {}, channels: Names = {};
  brain.memory.forEach((slot, i) => { fields[`m${String(i)}`] = slot.field; channels[`m${String(i)}`] = slot.field; });
  for (const name of BRAIN_FIELDS) fields[name] = name;
  brain.marks.forEach((_mark, i) => { fields[`mark${String(i)}`] = `mark.${String(i)}`; });
  for (let h = 0; h < 16; h++) { fields[`add${String(h)}Alive`] = `add.${String(h)}.alive`; fields[`add${String(h)}Hidden`] = `add.${String(h)}.hidden`; }
  for (let i = 0; i < brain.verbs; i++) {
    channels[`v${String(i)}`] = `verb.${String(i)}`;
    for (let k = 1; k <= 5; k++) channels[`v${String(i)}${ARGS[k - 1] ?? ''}`] = `verb.${String(i)}.${String(k)}`;
  }
  const signals: Names = Object.fromEntries(BRAIN_ENTRIES.map(name => [name, name]));
  return { fields, channels, signals };
}

/**
 * Admission's names (each its own alias) joined with the King's. A name both read is one field under admission's alias;
 * `goldenKing.as` reads those two (memory `mode` and `phase`) as `Field.mode` and `Field.phase`, so any other overlap is
 * refused here rather than compiled into a frame the King's code does not name.
 */
export function joinedNames(admission: AdmissionNames, king: ReturnType<typeof goldenKingNames>): { fields: Names; channels: Names; signals: Names } {
  const join = (own: readonly string[], his: Names, allowed: readonly string[]): Names => {
    const out: Names = Object.fromEntries(own.map(name => [name, name])), have = new Set(own), shadowed: string[] = [];
    for (const [alias, name] of Object.entries(his)) {
      if (!have.has(name)) { out[alias] = name; continue; }
      if (alias !== name) shadowed.push(`${alias}=${name}`);
    }
    if (shadowed.join(',') !== allowed.join(',')) throw new Error(`The King's names overlap admission's unexpectedly: ${shadowed.join(',')}`);
    return out;
  };
  return { fields: join(admission.fields, king.fields, ['m0=mode', 'm1=phase']), channels: join(admission.channels, king.channels, []),
    signals: join(admission.signals, king.signals, []) };
}

/** The room's sand as the brain's floor: the cover's plinth and the pedestal raised, the beams as logs. */
export interface KingRoom {
  readonly origin: { readonly x: number; readonly y: number; readonly z: number };
  readonly halfWidth: number; readonly sandCells: number;
  readonly cover: { readonly x: number; readonly z: number; readonly wid: number; readonly len: number; readonly plinthH: number };
  readonly pedestal: { readonly x: number; readonly z: number };
  readonly beams: readonly { readonly a: { readonly x: number; readonly z: number }; readonly b: { readonly x: number; readonly z: number }; readonly r: number }[];
}
export function goldenKingFloor(room: KingRoom): Floor {
  const { cover, pedestal } = room;
  return { at: [room.origin.x, room.origin.y, room.origin.z], half: room.halfWidth, cells: room.sandCells, material: 'sand', publish: 15, raised: [
    { shape: 'box', at: [cover.x, cover.z], half: [cover.wid / 2 + 0.65, cover.len / 2 + 0.6], height: cover.plinthH },
    { shape: 'box', at: [pedestal.x, pedestal.z], half: [0.8, 0.7], height: 0.18 },
    ...room.beams.map(beam => ({ shape: 'log' as const, from: [beam.a.x, beam.a.z] as [number, number], to: [beam.b.x, beam.b.z] as [number, number], radius: beam.r, sink: 0.02 })),
  ] };
}

/** The King's rows a `king` build adds: the `golden-king` encounter, his brain, floor and driven hazards. */
export function goldenKingSections(king: {
  readonly profile: { readonly pattern: string; readonly fight?: unknown };
  readonly encounter: { readonly id: string; readonly name: string; readonly title: string; readonly retryTitle: string; readonly intro: number; readonly introShort: number;
    readonly phases: readonly { readonly at: number; readonly caption: string; readonly name: string }[] };
  readonly page: { readonly body: string; readonly respawn: readonly number[]; readonly yaw: number };
}, room: KingRoom, admission: AdmissionNames): { encounters: Record<string, unknown>[] } {
  if (king.profile.pattern !== 'arena') throw new Error('The Golden King is an arena fight');
  const { brain, hazards } = goldenKingBrain(king.profile.fight as KingFight, admission), e = king.encounter, { origin } = room;
  const encounter = { id: e.id, kind: 'boss', entity: king.page.body, name: e.name, title: e.title, retry: e.retryTitle, intro: e.intro, introShort: e.introShort,
    panel: null, start: 'spawned', arena: { at: [origin.x, origin.y, origin.z], radius: room.halfWidth },
    // a row's caption is never empty: the court's phase has none on his card, so it reads its name
    phases: e.phases.map(p => ({ at: p.at, caption: p.caption === '' ? p.name : p.caption, name: p.name, speed: 0, stopDistance: 0, turnRate: 0 })),
    hazards, brain, floor: goldenKingFloor(room) };
  return { encounters: [encounter] };
}

/**
 * HA29 (format 0.113 deleted an encounter's own `respawn`): the King's fallen stand up at his page's checkpoint, a
 * `world/waypoints` respawn post for his encounter, the post the format's `ha29-spawn-posts` lifts an old row's into
 * (its id, the yaw folded into one turn).
 */
export function goldenKingPost(king: { readonly encounter: { readonly id: string }; readonly page: { readonly respawn: readonly number[]; readonly yaw: number } }):
  { id: string; kind: 'respawn'; at: [number, number, number]; yaw: number; encounter: string } {
  const turn = Math.PI * 2, folded = king.page.yaw - turn * Math.round(king.page.yaw / turn);
  return { id: `${king.encounter.id}.respawn`, kind: 'respawn', at: [king.page.respawn[0] ?? 0, king.page.respawn[1] ?? 0, king.page.respawn[2] ?? 0],
    yaw: Object.is(folded, -0) ? 0 : folded, encounter: king.encounter.id };
}

/** A page strike as the room's page carries it (the sdk's `strike()` admission). */
interface PageStrike { readonly shape: { readonly kind: string; readonly radius?: number; readonly inner?: number; readonly outer?: number }; readonly damage: number;
  readonly windup: number; readonly active: number; readonly recover: number; readonly cooldown: number; readonly tags: readonly string[];
  readonly weight: { readonly kind?: string; readonly value?: number }; readonly motion?: { readonly speed?: number } | undefined }
/** A strike row carries one constant weight; the page's weight may also be a distance falloff, which no King strike uses. */
function kingWeight(name: string, weight: PageStrike['weight']): number {
  if (weight.value === undefined) throw new Error(`The King's hazard strike ${name} has no constant weight`);
  return weight.value;
}
/**
 * The strike rows the King's driven hazards name, each under its hazard strike's name. The room's page keeps the strikes
 * the fight lands (the engine reads them there); a row names its damage, timing and tags. A driven hazard places its own
 * contact (a ring's band, a disc's radius), so a ring strike's band is the row's ring from 0 and its reach the band.
 */
export function goldenKingStrikes(king: { readonly profile: { readonly pattern: string; readonly fight?: unknown }; readonly page: { readonly hazards: Readonly<Record<string, PageStrike>> } }): Record<string, unknown>[] {
  const fight = king.profile.fight as KingFight;
  return [...new Set([fight.rings.strike, fight.pour.strike, fight.sweep.strike])].sort().map(name => {
    const row = king.page.hazards[name]; if (row === undefined) throw new Error(`The King's hazard strike ${name} is not on his page`);
    const { shape } = row, reach = shape.kind === 'ring' ? (shape.outer ?? 0) - (shape.inner ?? 0) : shape.radius ?? 0;
    return { id: name, shape: shape.kind === 'ring' ? { kind: 'ring', inner: 0, outer: reach } : { kind: shape.kind, radius: reach },
      windup: row.windup, active: row.active, recover: row.recover, cooldown: row.cooldown, range: reach, damage: row.damage, tags: [...row.tags],
      weight: kingWeight(name, row.weight), speed: row.motion?.speed ?? 0, units: 'world' };
  });
}
