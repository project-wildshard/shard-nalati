import { nameBlob } from '@wildshard/sdk/blobs';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { hashImmutableBytes } from '@wildshard/sdk/immutable';
import { parseDecisionScripts, parseReturnProjectionV2, type DecisionScriptRow, type ReturnProjectionV2Rows } from '@wildshard/sdk/decisionScripts';
import { KING_SOURCES, NALATI_DECISION_SOURCES } from './decisionSourceInventory';
import { goldenKingBrain, goldenKingNames, joinedNames } from './goldenKingBrain';
import { nalatiGoldenKingRows } from './kurganRows';
import bossArenaRoom from '../data/bossArenaRoom.json' with { type: 'json' };
import { GRASS_NAMES, grassEntrySource, grassEnvironmentSource } from './grassEnvironment';
import { haPort } from './haPorts';

export interface NalatiAdmission {
  script: DecisionScriptRow; bytes: ''; v2: ReturnProjectionV2Rows;
  compiled: { source: string; bytes: number; hash: string };
}
export interface NalatiAdmissionProgram { program: NalatiAdmission; wasm: Uint8Array }
const text = new TextEncoder(), decode = new TextDecoder('utf-8', { fatal: true });
const fields=['tx','tz','ready','threshold','turn','yaw','look','scale','x','z','radius','normal','height','water','wet','clash','coats','mares','foals','stallion','index','start',
  'elite','packs','groups','variants','bodies','bonds','px','py','pz','cx','cz','dt','bark','rest','wolf','distance','wx','wy','wz','straggler','sx','sy','sz','playerX','playerY','playerZ','elites','retired','dormant','unique','herd','expected','id','initial','nextId','variant','speed','awareness','owned','health','held','dog','state','previousState','laneT','runT','phase2','engaged','bonded','same','rule','phase','storm','kills','line','mode','crouched','elapsed','light','count','strength','dot'];
const channels=['x','z','accept','attempts','yaw','start','count','variant','radius','place','mother','scale','bark','rest','snarl','low','speed','turn','path','state','lookX','lookY','lookZ','look','emit','awareness','time','laneT','runT','capture','signature','lead','adopt','fraction'];
const signals=['steer','riderDamage','spot','accept','begin','yaw','packPlan','dogPlan','herdStart','herdMember','foal','pack','bond','dog','restoreBounds','restorePack','restoreBody','restoreBond','speed','whistle','scare','firstRaid','damage','dispatch','argymaqTick','eliteRule','eliteAux','eliteDamage','visibility','downwind','hearing'];
const aliases=(values: readonly string[]): Record<string, string> =>Object.fromEntries(values.map(name=>[name,name]));
const registry=(values: readonly string[]): ReadonlyMap<string, number> =>new Map([...values].sort((a,b)=>a<b?-1:a>b?1:0).map((name,index)=>[name,index+1]));
const source={id:'nalati.admission',abi:'2.0',side:'sim',module:`blobs/wasm/${'0'.repeat(64)}.wasm`,source:'behaviour/admission.as',
  binding:{shard:true},pages:1,onFail:'hold',on:['signal'],tick:null,stateVersion:1,state:[],params:{},
  reads:['field','random','radial'],commands:['channel'],fields:aliases(fields),channels:aliases(channels),signals:aliases(signals)};
const registries={fields:registry(fields),channels:registry(channels),signals:registry(signals)};
/** Admission's own names, which the King's brain shares when `king` is on. */
export const NALATI_ADMISSION_NAMES={fields:[...fields].sort(),channels:[...channels].sort(),signals:[...signals].sort()};
/** HOST-AUDIT HA17 (lane ha17-5): admission's names as the build folds them: with the environment brain's when `mounts` is
 *  on (the King's brain shares them, so his frame is the module's). */
export function nalatiAdmissionNames(): typeof NALATI_ADMISSION_NAMES {
  if (!haPort('mounts')) return NALATI_ADMISSION_NAMES;
  const join = (own: readonly string[], more: readonly string[]): string[] => [...own, ...more].sort();
  return { fields: join(NALATI_ADMISSION_NAMES.fields, GRASS_NAMES.fields), channels: join(NALATI_ADMISSION_NAMES.channels, GRASS_NAMES.channels), signals: join(NALATI_ADMISSION_NAMES.signals, GRASS_NAMES.signals) };
}
/**
 * HOST-AUDIT HA18 (`king` on): the Golden King's law folds into this module (the eight-module cap is the per-level
 * instance budget). `behaviour/admissionKing.as` sends his calls (they carry `present`) to `goldenKing.as` and the rest
 * to `admission.as`; the frame joins admission's names and his brain's, with an output room of 128 and the arena's
 * origin as params. Off, the source row is the one admission always compiled.
 */
function kingSource(){
  const profile=nalatiGoldenKingRows().profile;
  if(profile.pattern!=='arena')throw new Error('The Golden King is an arena fight');
  const own=nalatiAdmissionNames(),{brain}=goldenKingBrain(profile.fight,own),names=joinedNames(own,goldenKingNames(brain)),{origin}=bossArenaRoom;
  const row={...source,source:'behaviour/admissionKing.as',params:{originX:origin.x,originY:origin.y,originZ:origin.z},...names};
  const sorted=(values: Record<string, string>): ReadonlyMap<string, number> =>registry(Object.values(values));
  return {row,registries:{fields:sorted(names.fields),channels:sorted(names.channels),signals:sorted(names.signals)}};
}

/** HA17 (lane ha17-5): the row and generated files with the environment brain folded in: its names joined to the row's,
 *  its law and the entry that answers it first (grassEnvironment.ts). `hash` keys the cache to the generated text. */
function grassFold(row: typeof source) {
  const law = grassEnvironmentSource(), entry = grassEntrySource(row.source);
  const join = (names: Record<string, string>, more: readonly string[]): Record<string, string> => ({ ...names, ...aliases(more) });
  const grassed = { ...row, source: 'behaviour/admissionGrass.as', fields: join(row.fields, GRASS_NAMES.fields), channels: join(row.channels, GRASS_NAMES.channels), signals: join(row.signals, GRASS_NAMES.signals) };
  const sorted = (values: Record<string, string>): ReadonlyMap<string, number> => registry(Object.values(values));
  let hash = 0x811c9dc5; for (const char of law + entry) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193) >>> 0;
  return { row: grassed, registries: { fields: sorted(grassed.fields), channels: sorted(grassed.channels), signals: sorted(grassed.signals) },
    files: [['behaviour/grassEnvironment.as', law], ['behaviour/admissionGrass.as', entry]] as const, lines: law.split('\n').length + entry.split('\n').length, hash };
}

const record = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Validate cached metadata against its v2 module's identity and the runtime row contracts (no ABI-1 witness, WASM-HOST H13). */
export function nalatiAdmissionRows(input: unknown, wasm: Uint8Array): NalatiAdmission {
  if (!record(input) || input['bytes'] !== '' || !record(input['compiled'])) throw new Error('Invalid owned admission metadata');
  const compiled = input['compiled'], script = parseDecisionScripts([input['script']])[0], v2 = parseReturnProjectionV2(input['v2']);
  if (script === undefined || script.sourceHash === undefined || script.id !== 'nalati.admission' || v2.bytes !== ''
    || script.module !== `blobs/wasm/${hashImmutableBytes(wasm)}.wasm`
    || typeof compiled['hash'] !== 'string' || compiled['hash'] !== hashImmutableBytes(wasm) || v2.artifact.hash !== compiled['hash']
    || typeof compiled['bytes'] !== 'number' || compiled['bytes'] !== wasm.byteLength
    || compiled['source'] !== 'behaviour/admission.generated.wasm')
    throw new Error('Nalati admission metadata differs from owned executables');
  // The compiler appended sourceHash after binding generation; preserve that original wire order.
  const { sourceHash, ...binding } = script;
  return { script: { ...binding, sourceHash }, bytes: '', v2, compiled: { source: compiled['source'], bytes: compiled['bytes'], hash: compiled['hash'] } };
}

/** Compile the selected projection from explicit relative authored inputs. `folded`: the King's law folded in (the
 *  product passes `haPort('king')`); the CI21 oracles, which name no switch, get admission alone. */
export async function nalatiAdmissionProgram(ctx: Pick<ProjectGenerationContext, 'cached' | 'compileReturnProjection'>, folded = false): Promise<NalatiAdmissionProgram> {
  const compileDual = ctx.compileReturnProjection;
  if (compileDual === undefined) throw new Error('Admission requires an injected projection compiler');
  const king = folded ? kingSource() : undefined;
  // HOST-AUDIT HA17 (lane ha17-5, `mounts` on, with the build's `king`): the environment brain folds in too (grassEnvironment.ts)
  const grass = folded && haPort('mounts') ? grassFold(king?.row ?? source) : undefined;
  const id = `${king === undefined ? 'admission-program-v2-only' : 'admission-program-v2-king'}${grass === undefined ? '' : `-grass-${String(grass.hash)}`}`;
  const files = await ctx.cached({ id, native: true,
    inputs: king === undefined ? NALATI_DECISION_SOURCES : [...NALATI_DECISION_SOURCES, ...KING_SOURCES] }, async inputs => {
    const authored = new Map([...inputs].map(([name, bytes]): [string, string] => [name, decode.decode(bytes)]));
    const kingLines = KING_SOURCES.reduce((sum, name) => sum + (authored.get(name)?.split('\n').length ?? 0), 0);
    const dual = grass !== undefined ? await compileDual(grass.row, grass.registries, new Map([...authored, ...grass.files]), { asLineCeiling: 3184 + kingLines + grass.lines, outputCapacity: 128 })
      : king === undefined ? await compileDual(source, registries, authored, { asLineCeiling: 3184 })
      : await compileDual(king.row, king.registries, authored, { asLineCeiling: 3184 + kingLines, outputCapacity: 128 });
    const compiled = { source: 'behaviour/admission.generated.wasm', bytes: dual.binary.length, hash: dual.candidate.artifact.hash };
    const program = { ...dual.program, compiled };
    return new Map([['admission.json', text.encode(JSON.stringify(program))], ['admission.wasm', dual.binary]]);
  });
  const document = files.get('admission.json'), wasm = files.get('admission.wasm');
  if (files.size !== 2 || document === undefined || wasm === undefined) throw new Error('Invalid owned admission inventory');
  return { program: nalatiAdmissionRows(JSON.parse(decode.decode(document)), wasm), wasm };
}


/** The critical selected v2 module, as named owned bytes; it depends on nothing (WASM-HOST H13). */
export function nalatiAdmissionBlobs(bank: NalatiAdmissionProgram): ReturnType<typeof nameBlob>[] {
  const artifact = bank.program.v2.artifact;
  return [
    nameBlob('behaviour/nalati.admission.wasm', 'wasm', bank.wasm, {
      critical: true,
      script: { abi: 2, lane: 'project', pages: artifact.pages, ioBytes: artifact.ioBytes,
        compilerRevision: artifact.compilerRevision, admissionRevision: artifact.admissionRevision },
    })];
}
