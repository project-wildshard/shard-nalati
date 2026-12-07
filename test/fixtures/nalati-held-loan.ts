import * as v from 'valibot';
import type { Scope } from '@wildshard/sdk/headless/app/scope';
import { parseDecisionScripts } from '@wildshard/format/decisionScripts';
import { ReturnProgramSchema } from '@wildshard/format/namedJsonContracts';
import { ReturnProjectionV2Schema } from '@wildshard/format/returnProjectionV2';
import { ReturnModulesSchema } from '@wildshard/format/scriptContract';
import { ReturnProgram } from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import { originalHeldMetadata } from './nalati-held-original';
import { originalSpeciesFile } from './nalati-original-species';

const held = v.parse(v.object({ program: v.strictObject({ ...ReturnProgramSchema.entries, v2: ReturnProjectionV2Schema }) }), originalHeldMetadata().held).program;
const script = parseDecisionScripts([held.script])[0];
if (script === undefined) throw new Error('Missing actual held script');
const artifact = held.v2.artifact;
// H13: the script names the v2 module itself; no ABI-1 witness ships
if (script.module !== `blobs/wasm/${artifact.hash}.wasm`) throw new Error('The held script names another module than its v2 one');
const modules = new Map([[artifact.hash, originalSpeciesFile('held-weapons.wasm')]]);
const rows = v.parse(ReturnModulesSchema, [{ id: 'nalati.held-weapons.projection', module: `blobs/wasm/${artifact.hash}.wasm`,
  side: 'sim', abi: 2, lane: 'project', pages: artifact.pages, ioBytes: artifact.ioBytes,
  compilerRevision: artifact.compilerRevision, admissionRevision: artifact.admissionRevision }]);

/** Same held/stealth raw program and scoped intake as the full bank, without
 * constructing unrelated admission, riding, Kokpar or Titan programs. */
export function lendNalatiHeld(owner: Scope): void { ReturnProgram.lendModules(owner, modules, rows); }
