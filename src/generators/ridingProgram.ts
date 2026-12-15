import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { NALATI_RIDING_SOURCES, nalatiRidingRows, type NalatiRidingPrograms } from './ridingRows.mjs';
import { NALATI_ECOLOGY } from './ecology.mjs';
import { AQBARS_SOURCES, ARGYMAQ_SOURCES, KOKBORI_SOURCES, WIND_SOURCES } from './decisionSourceInventory';
import { haPort } from './haPorts';

/** The shard file name the riding module ships under. */
export const NALATI_RIDING_MODULE = 'behaviour/nalati.mounts.wasm';
/** The riding program's rows and its compiled v2 module (an ABI-2 project lane; no ABI-1 witness, WASM-HOST H13). */
export interface NalatiRiding { readonly programs: NalatiRidingPrograms; readonly wasm: Uint8Array }
/** The riding module's original critical ABI-2 project admission, from its compiled rows. */
export function ridingModuleOptions(programs: NalatiRidingPrograms, revisions: { readonly compiler: 1; readonly admission: 1 }): {
  critical: true; script: { abi: 2; lane: 'project'; pages: number; ioBytes: number; compilerRevision: 1; admissionRevision: 1 };
} {
  const projection = programs.approach.v2.artifact;
  return { critical: true,
    script: { abi: 2, lane: 'project', pages: projection.pages, ioBytes: projection.ioBytes, compilerRevision: revisions.compiler, admissionRevision: revisions.admission } };
}

const decode = new TextDecoder('utf-8', { fatal: true }), encode = new TextEncoder();
/** GR6 (G783): the mounts / taming / riding program compiled in the build from its declared authored sources and the
 *  shard's ecology rows (ecology.mjs, inside the bundled program the cache key covers), in place of the retired
 *  `nalati-riding` job. */
export async function nalatiRidingProgram(ctx: Pick<ProjectGenerationContext, 'cached' | 'compileReturnProjection'>): Promise<NalatiRiding> {
  const compile = ctx.compileReturnProjection;
  if (compile === undefined) throw new Error('Nalati riding needs return-projection compilation');
  // HA18 (lanes elites and elites-2, `elites` on): the elites' laws fold into the mounts module (elitesFold.ts)
  const elites = haPort('elites');
  const files = await ctx.cached({ id: elites ? 'riding-program-v2-elites-4' : 'riding-program-v2-only', inputs: elites ? [...NALATI_RIDING_SOURCES, ...WIND_SOURCES, ...AQBARS_SOURCES, ...KOKBORI_SOURCES, ...ARGYMAQ_SOURCES] : NALATI_RIDING_SOURCES }, async inputs => {
    const text = (name: string): string => { const bytes = inputs.get(name); if (bytes === undefined) throw new Error(`Missing Nalati riding input ${name}`); return decode.decode(bytes); };
    const built = await nalatiRidingRows(compile, text, NALATI_ECOLOGY, elites ? { wind: text(WIND_SOURCES[0] ?? ''), aqbars: text(AQBARS_SOURCES[0] ?? ''), kokbori: text(KOKBORI_SOURCES[0] ?? ''), argymaq: text(ARGYMAQ_SOURCES[0] ?? '') } : undefined);
    return new Map([['riding.json', encode.encode(JSON.stringify(built.programs))], ['riding.wasm', built.wasm]]);
  });
  const document = files.get('riding.json'), wasm = files.get('riding.wasm');
  if (files.size !== 2 || document === undefined || wasm === undefined) throw new Error('Nalati riding cache inventory differs');
  return { programs: nalatiRidingWire(decode.decode(document)), wasm };
}

/** Read riding rows back from their JSON (this module's cache envelope, or a test's compiled copy). */
export function nalatiRidingWire(text: string): NalatiRidingPrograms {
  const value: unknown = JSON.parse(text);
  if (typeof value !== 'object' || value === null || !('approach' in value) || !('compiled' in value)) throw new Error('Invalid cached Nalati riding rows');
  // the envelope is written from the builder's NalatiRidingPrograms and read back unchanged
  return value as NalatiRidingPrograms;
}
