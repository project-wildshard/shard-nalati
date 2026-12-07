import { afterEach } from 'vitest';
import * as v from 'valibot';
import { Scope } from '@wildshard/sdk/headless/app/scope';
import { parseDecisionScripts } from '@wildshard/format/decisionScripts';
import { ReturnProgramSchema } from '@wildshard/format/namedJsonContracts';
import { ReturnModulesSchema } from '@wildshard/format/scriptContract';
import { ReturnProgram } from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import { NALATI_ADMISSION, NALATI_ADMISSION_PROGRAM } from './nalati-admission';

const input = v.parse(v.object({ ...ReturnProgramSchema.entries }), NALATI_ADMISSION);
const script = parseDecisionScripts([input.script])[0];
if (script === undefined || input.v2 === undefined) throw new Error('Missing actual admission script');
export const admission = { ...input, script, v2: input.v2 };
const artifact = admission.v2.artifact;
// H13: the script names the v2 module itself; no ABI-1 witness ships
if (script.module !== `blobs/wasm/${artifact.hash}.wasm`) throw new Error('The admission script names another module than its v2 one');
const modules = new Map([[artifact.hash, Uint8Array.from(NALATI_ADMISSION_PROGRAM.wasm)]]);
const rows = v.parse(ReturnModulesSchema, [{ id: 'nalati.admission.projection', module: `blobs/wasm/${artifact.hash}.wasm`,
  side: 'sim', abi: 2, lane: 'project', pages: artifact.pages, ioBytes: artifact.ioBytes,
  compilerRevision: artifact.compilerRevision, admissionRevision: artifact.admissionRevision }]);
const owners: Scope[] = [];
afterEach(() => { for (const owner of owners.splice(0)) owner.dispose(); });

/** Same admitted program, scoped raw loan and per-case retirement as the full
 * bank, without constructing unrelated held, riding, Kokpar or Titan programs. */
export function admissionPage(owner?: Scope): ReturnProgram {
  const scope = owner ?? new Scope('admission.fixture');
  if (owner === undefined) owners.push(scope);
  lendNalatiAdmission(scope);
  return ReturnProgram.page(admission, scope);
}

/** Existing explicit-scope callers retain the same raw module ownership. */
export function lendNalatiAdmission(owner: Scope): void { ReturnProgram.lendModules(owner, modules, rows); }
