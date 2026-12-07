import * as v from 'valibot';
import type { Scope } from '@wildshard/sdk/headless/app/scope';
import { parseDecisionScripts } from '@wildshard/format/decisionScripts';
import { ReturnProgramSchema } from '@wildshard/format/namedJsonContracts';
import { ReturnModulesSchema } from '@wildshard/format/scriptContract';
import { ReturnProgram } from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import { SCRIPT_V2_REVISIONS } from '@wildshard/format/scriptAdmissionV2';
import { NALATI_COURSE_WASM, NALATI_KOKPAR, NALATI_KOKPAR_WASM } from './nalati-kokpar';

const input = v.parse(v.object({ program: ReturnProgramSchema }), JSON.parse(JSON.stringify(NALATI_KOKPAR)));
const script = parseDecisionScripts([input.program.script])[0];
if (script === undefined) throw new Error('Missing actual Kokpar script');
// H13: the round and the course run their v2 modules, which their scripts name; no ABI-1 witness ships
const projection = NALATI_KOKPAR.program.v2.artifact, course = NALATI_KOKPAR.course.v2.artifact;
if (script.module !== `blobs/wasm/${projection.hash}.wasm`) throw new Error('The Kokpar script names another module than its v2 one');
const modules = new Map([[projection.hash, Uint8Array.from(NALATI_KOKPAR_WASM)], [course.hash, Uint8Array.from(NALATI_COURSE_WASM)]]);
const row = (id: string, artifact: typeof projection): unknown => ({ id, module: `blobs/wasm/${artifact.hash}.wasm`, side: 'sim', abi: 2, lane: 'project',
  pages: artifact.pages, ioBytes: artifact.ioBytes, compilerRevision: SCRIPT_V2_REVISIONS.compiler, admissionRevision: SCRIPT_V2_REVISIONS.admission });
const rows = v.parse(ReturnModulesSchema, [row('nalati.kokpar.projection', projection), row('practice.course.projection', course)]);

/** Chapter fixtures borrow the same checked Kokpar executable and scoped
 * intake, without constructing unrelated held, riding and Titan programs. */
export function lendNalatiKokpar(owner: Scope): void { ReturnProgram.lendModules(owner, modules, rows); }
