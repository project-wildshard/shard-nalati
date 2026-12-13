import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { courseProgramInputs, courseProjectionOptions } from '@wildshard/sdk/commons/courseProgram';
import { KOKPAR, KOKPAR_GOAL_REACH } from './layout';
import { withoutKing } from './decisionSourceInventory';
import { OVAL, LINE_X, HORSE_START, RIDER_START, FIELD_AT, RIDER_PITCH, SHOULDER } from './horseCourse';
import quest from '../data/questContent.json' with { type: 'json' };

type ProjectionCompiler = NonNullable<ProjectGenerationContext['compileReturnProjection']>;
type Projection = Awaited<ReturnType<ProjectionCompiler>>['candidate'];
type CompiledRow = Awaited<ReturnType<ProjectionCompiler>>['program']['script'];
/** A program as it ships on ABI v2: its names-only script (naming the v2 module), no bytes, its v2 candidate. */
export interface NalatiV2Program { readonly script: CompiledRow; readonly bytes: ''; readonly v2: Projection & { readonly bytes: '' } }
/** GR6: the kokpar round program and the shared oval course law, as the retired `nalati-kokpar` job emitted them (its
 *  data/kokpar.generated.json), with the round module's bytes. */
export interface NalatiKokpar {
  /** The round on ABI v2 (WASM-HOST H13), whose candidate batches every due seat; no ABI-1 witness ships (sdk 0.9.19). */
  readonly program: NalatiV2Program;
  readonly compiled: { readonly source: string; readonly bytes: number; readonly courseBytes?: number };
  /** The shared oval course law on ABI v2, nine requests a call (sdk courseProjectionOptions). */
  readonly course: NalatiV2Program;
  readonly home: { readonly x: number; readonly z: number };
  readonly goals: readonly { readonly x: number; readonly z: number }[];
  readonly messages: Readonly<Record<string, string>>;
}
/** The shard file name the round module ships under. */
export const NALATI_KOKPAR_MODULE = 'behaviour/nalati.kokpar.wasm';
/** Every seat of a cell in one call, all of each seat's fields. */
const KOKPAR_BATCH = { requests: 32 } as const;
/** The oval course law's v2 module. */
export const NALATI_COURSE_MODULE = 'behaviour/nalati.course.wasm';

/** Build the round and course programs exactly as the retired bake did: `authored` is every behaviour/*.as source (the
 *  shard's line budget), `course` the shared course source; `project` is the build's return-projection compiler. */
export async function nalatiKokparRows(project: ProjectionCompiler, authored: ReadonlyMap<string, string>, course: string): Promise<{ rows: NalatiKokpar; wasm: Uint8Array; courseWasm: Uint8Array }> {
  const k = KOKPAR;
  const goals = [0, Math.PI].map(t => {
    const x = Math.cos(t) * k.rx * 0.82, z = Math.sin(t) * k.rz * 0.82;
    return { x: k.x + x * Math.cos(k.rot) + z * Math.sin(k.rot), z: k.z - x * Math.sin(k.rot) + z * Math.cos(k.rot) };
  });
  if (Math.max(quest.clueFlags.length, quest.featherFlags.length, quest.featherElites.length) > 32) throw new Error('Chapter table exceeds its bounded loop');
  const fields = ['bowPower', 'bowThreshold', 'bowBaseDamage', 'bowPierce', 'bowCrush', 'bowCrushScale', 'bonded', 'argymaq', 'inside', 'king', 'tied', 'titan', 'clueStep',
    ...quest.clueFlags.map((_, i) => `clue${i}`), ...quest.featherFlags.map((_, i) => `feather${i}`),
    ...quest.featherElites.flatMap((_, i) => [`elite${i}`, `felled${i}`]), 'carrying', 'left', 'slow', 'cheer', 'warned', 'dt', 'playerX', 'playerZ', 'goatX', 'goatZ', 'mounted', 'horse', 'fast', 'practice', 'horseX', 'horseZ'];
  const channels = ['bowSun', 'bowDamage', 'carrying', 'left', 'slow', 'cheer', 'warned', 'event', 'pose', 'goal', 'warning', 'qBonded', 'qArgymaq', 'qInside', 'qKing', 'qTied', 'qTitan',
    ...quest.clueFlags.map((_, i) => `qClue${i}`), ...quest.featherFlags.flatMap((_, i) => [`qFeather${i}`, `qNotice${i}`]),
    ...quest.featherElites.map((_, i) => `qElite${i}`)], signals = ['bow', 'step', 'win', 'quest', 'carving', 'feathers'];
  const aliases = (values: readonly string[]): Record<string, string> => Object.fromEntries(values.map(name => [name, name]));
  const registry = (values: readonly string[]): Map<string, number> => new Map([...values].sort((a, b) => a < b ? -1 : a > b ? 1 : 0).map((name, i) => [name, i + 1]));
  const row = { id: 'nalati.kokpar', abi: '2.0', side: 'sim', module: `blobs/wasm/${'0'.repeat(64)}.wasm`, source: 'behaviour/kokpar.as',
    binding: { shard: true }, pages: 1, onFail: 'hold', on: ['signal'], tick: null, stateVersion: 1, state: [],
    params: { clues: quest.clueFlags.length, elites: quest.featherElites.length, feathers: quest.featherFlags.length, homeX: k.x, homeZ: k.z, fieldRadius: Math.max(k.rx, k.rz) + 22,
      goal0X: goals[0]?.x ?? 0, goal0Z: goals[0]?.z ?? 0, goal1X: goals[1]?.x ?? 0, goal1Z: goals[1]?.z ?? 0, goalReach: KOKPAR_GOAL_REACH },
    reads: ['field'], commands: ['channel'], fields: aliases(fields), channels: aliases(channels), signals: aliases(signals) };
  const dual = await project(row, { fields: registry(fields), channels: registry(channels), signals: registry(signals) }, withoutKing(authored),
    { asLineCeiling: 3184, outputCapacity: channels.length, batch: { ...KOKPAR_BATCH, rows: KOKPAR_BATCH.requests * fields.length, pages: 2 } });
  const law = courseProgramInputs('oval', { courseRadius: OVAL.radius, courseWidth: OVAL.width, courseLine: LINE_X,
    resetX: RIDER_START.x, resetZ: RIDER_START.z, resetPitch: RIDER_PITCH, resetPrevX: (FIELD_AT.x + RIDER_START.x) - FIELD_AT.x,
    resetYaw: Math.atan2(-((FIELD_AT.x + HORSE_START.x) + SHOULDER - (FIELD_AT.x + RIDER_START.x)), -((FIELD_AT.z + HORSE_START.z) - (FIELD_AT.z + RIDER_START.z))) });
  const courseBuild = await project(law.row, law.registries, new Map([[law.source, course]]), courseProjectionOptions(law));
  const rows: NalatiKokpar = { program: dual.program, compiled: { source: NALATI_KOKPAR_MODULE, bytes: dual.binary.length, courseBytes: courseBuild.binary.length },
    course: courseBuild.program, home: { x: k.x, z: k.z }, goals,
    messages: { '1': 'You have the goat! Into a tai-qazan — keep galloping, the riders are on you',
      '2': 'You let go of the goat — it goes back to the middle', '3': 'Off the field — the goat goes back to the middle',
      '4': 'Time! The riders take the goat back', '5': 'A rider leans in and snatches the goat back — keep moving!',
      '6': '15 seconds — find a tai-qazan!', '7': 'TAI-QAZAN! The riders roar and fling their hats — the round is yours' } };
  return { rows, wasm: dual.binary, courseWasm: courseBuild.binary };
}

/** A v2 module's critical ABI-2 project admission, from its program's candidate; it depends on nothing (WASM-HOST H13). */
export function kokparModuleOptions(program: NalatiV2Program, revisions: { readonly compiler: 1; readonly admission: 1 }): {
  critical: true; script: { abi: 2; lane: 'project'; pages: number; ioBytes: number; compilerRevision: 1; admissionRevision: 1 };
} {
  const projection = program.v2.artifact;
  return { critical: true,
    script: { abi: 2, lane: 'project', pages: projection.pages, ioBytes: projection.ioBytes, compilerRevision: revisions.compiler, admissionRevision: revisions.admission } };
}
