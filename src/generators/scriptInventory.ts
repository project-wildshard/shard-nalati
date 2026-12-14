import type { NalatiWeather } from './weatherProgram';
import type { PlatformSectionName as PlatformDataSectionName } from '@wildshard/sdk/platformSections';
import { scriptV2Revisions } from '@wildshard/sdk/decisionScripts';
import type { NalatiKokpar } from './kokparRows';
import type { NalatiAdmission } from './admissionProgram';
import type { NalatiRidingPrograms } from './ridingRows.mjs';
import { titanModuleV2, type NalatiTitanPrograms } from './stormTitanRows.mjs';
import type { NalatiCharge } from './chargeRows';

/** The already-admitted executable fields consumed by script-section composition. */
export interface NalatiScriptProjection {
  readonly artifact: { readonly hash: string; readonly pages: number; readonly ioBytes: number };
}
function projection(id: string, program: NalatiScriptProjection): Record<string, string | number> {
  const revisions = scriptV2Revisions();
  return { id, module: `blobs/wasm/${program.artifact.hash}.wasm`, side: 'sim', abi: 2, lane: 'project',
    pages: program.artifact.pages, ioBytes: program.artifact.ioBytes,
    compilerRevision: revisions.compiler, admissionRevision: revisions.admission };
}
/** Complete sim admission, shared by emitted sections and the module-cap proof.
 * Only selected v2 executable rows appear here; no ABI-1 module ships (WASM-HOST H13). */
export function nalatiScriptSections(held: NalatiScriptProjection, kokpar: Pick<NalatiKokpar, 'program' | 'course'>, ridingPrograms: Pick<NalatiRidingPrograms, 'approach'>, titanProgram: Pick<NalatiTitanPrograms, 'attack' | 'wind' | 'brain'>, weatherDecision: NalatiWeather['rows'], admission: Pick<NalatiAdmission, 'v2'>, charge: NalatiCharge): ReadonlyMap<PlatformDataSectionName, unknown> {
  const {compiled: _chargeFile,...chargeRows} = charge;
  const sections: ReadonlyMap<PlatformDataSectionName, unknown> = new Map([
  ['actors/spawn-scripts', [chargeRows]],
  ['actors/return-scripts', [projection('practice.course.projection',kokpar.course.v2), projection('nalati.admission.projection',admission.v2), projection('nalati.held-weapons.projection', held),
    projection('nalati.titan.projection', titanModuleV2(titanProgram)),projection('nalati.mounts.projection',ridingPrograms.approach.v2),projection('nalati.kokpar.projection',kokpar.program.v2),projection('nalati.weather.projection',weatherDecision.v2),projection('nalati.pasture.projection',titanProgram.wind.v2)]],
]);
  return structuredClone(sections);
}
