import { BRAIN_SOURCES, TITAN_SOURCES } from './decisionSourceInventory';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { NALATI_TITAN_MODULE, nalatiTitanRows, type NalatiTitanModule, type NalatiTitanPrograms } from './stormTitanRows.mjs';
import { haPort } from './haPorts';
import { huntTrampleSource } from './huntTrample';
import { nalatiTitanBrain, titanFightRows } from './titanBrain';

/** The Storm Titan and pasture programs' rows and both selected v2 modules' bytes. */
export interface NalatiTitan { readonly programs: NalatiTitanPrograms; readonly titan: NalatiTitanModule; readonly pasture: NalatiTitanModule;
  /** HA18: with `titan` on, the attack program's own module (its row's hash), which titan's no longer ships: the CI21
   *  unit oracles of the fight's decisions still read it. Absent with `titan` off (`titan` is that module). */
  readonly fight?: NalatiTitanModule }

type Compile = NonNullable<ProjectGenerationContext['compileReturnProjection']>;
const PREFIX = '/src/shards/nalati-grasslands/';
const decode = new TextDecoder('utf-8', { fatal: true }), encode = new TextEncoder();
const FILES = ['titan.json', 'titan.wasm', 'pasture.wasm'];
/** The generated law's cache key: FNV-1a over its text, so a changed law builds again. */
const textHash = (text: string): number => { let hash = 0x811c9dc5; for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ (text.codePointAt(i) ?? 0), 0x01000193) >>> 0; return hash; };
/** GR6 (G783): the Storm Titan fight and the shared pasture programme compiled in the build from every declared
 *  behaviour source, cached under the author program, in place of the retired `nalati-storm-titan` job. */
export async function nalatiTitanProgram(ctx: Pick<ProjectGenerationContext, 'cached' | 'inputFiles' | 'compileReturnProjection'>): Promise<NalatiTitan> {
  const compile = ctx.compileReturnProjection, list = ctx.inputFiles;
  if (compile === undefined || list === undefined) throw new Error('Nalati Storm Titan needs return-projection compilation and its input inventory');
  // HA18: the Golden King's law compiles only into admission (admissionProgram.ts), which charges its lines; the Titan's
  // (`titan` on) only into his brain, which takes titan's module (titanBrain.ts): the level holds at most 8 modules
  const brain = haPort('titan'), own = brain ? BRAIN_SOURCES.filter(name => !TITAN_SOURCES.includes(name)) : BRAIN_SOURCES;
  const inputs = list([`${PREFIX}behaviour/`]).filter(url => url.endsWith('.as') && !own.some(name => url.endsWith(name)));
  // HOST-AUDIT HA17 (lane ha17-8, `mounts` on): the pasture module also answers the hunt's trample (huntTrample.ts)
  const hunt = haPort('mounts') ? huntTrampleSource() : undefined, huntId = hunt === undefined ? '' : `-hunt-${String(textHash(hunt))}`;
  const files = await ctx.cached({ id: `${brain ? 'titan-program-v2-brain-door-3' : 'titan-program-v2-only'}${huntId}`, inputs }, async read => {
    const authored = new Map([...read].map(([url, bytes]): [string, string] => [url.slice(PREFIX.length), decode.decode(bytes)]));
    const built = await nalatiTitanCompiled(compile, authored, brain, hunt);
    return new Map([['titan.json', encode.encode(JSON.stringify(built.programs))], ['titan.wasm', built.titan.wasm], ['pasture.wasm', built.pasture.wasm]]);
  });
  const [document, titanWasm, pastureWasm] = FILES.map(name => files.get(name));
  if (files.size !== FILES.length || document === undefined || titanWasm === undefined || pastureWasm === undefined)
    throw new Error('Nalati Storm Titan cache inventory differs');
  return { programs: nalatiTitanWire(decode.decode(document)), titan: { wasm: titanWasm }, pasture: { wasm: pastureWasm } };
}

/** The titan rows and both modules from the behaviour sources (`authored`, keyed `behaviour/<name>.as`), with the
 *  brain when `brain` (`titan` on). The build (above, cached) and the CI21 compile child
 *  (`test/fixtures/nalati-titan-compile.mjs`) share it, so a test build compiles what the shard build does. */
export async function nalatiTitanCompiled(compile: Compile, every: ReadonlyMap<string, string>, brain: boolean,
  hunt: string | undefined = haPort('mounts') ? huntTrampleSource() : undefined): Promise<NalatiTitan> {
  const own = brain ? BRAIN_SOURCES.filter(name => !TITAN_SOURCES.includes(name)) : BRAIN_SOURCES;
  const authored = new Map([...every].filter(([name]) => !own.includes(name)));
  // with `titan` on the pasture module also answers the King's door (titan's module is the brain's)
  // HOST-AUDIT HA17 (lane ha17-8, `mounts` on): the pasture module also answers the hunt's trample (huntTrample.ts)
  const built = await nalatiTitanRows(compile, authored, { door: brain, ...(hunt === undefined ? {} : { hunt }) });
  if (!brain) return { programs: built.programs, titan: built.titan, pasture: built.pasture };
  // the fight's rows as the engine reads them (`readArenaScriptData`: the fight file's canonical JSON, keys sorted: the
  // brain's memory and pose order follow them, as the module's generated rows do)
  const data = titanFightRows({ attack: built.programs.attack, wind: built.programs.wind });
  const law = await nalatiTitanBrain(compile, authored, data);
  const programs = { ...built.programs, brain: { row: law.brain, v2: law.v2 },
    compiled: { ...built.programs.compiled, attack: { source: NALATI_TITAN_MODULE, bytes: law.wasm.length, hash: law.v2.artifact.hash } } };
  return { programs, titan: { wasm: law.wasm }, pasture: built.pasture, fight: built.titan };
}

/** Read the titan rows back from their JSON (this module's cache envelope, or a test's compiled copy). */
export function nalatiTitanWire(text: string): NalatiTitanPrograms {
  const value: unknown = JSON.parse(text);
  if (typeof value !== 'object' || value === null || !('attack' in value) || !('wind' in value) || !('compiled' in value)) throw new Error('Invalid cached Nalati Storm Titan rows');
  // the envelope is written from the builder's NalatiTitanPrograms and read back unchanged
  return value as NalatiTitanPrograms;
}
