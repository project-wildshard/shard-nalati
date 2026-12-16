import { NALATI_ADMISSION, NALATI_ADMISSION_PROGRAM } from './nalati-admission';
import { originalHeldMetadata } from './nalati-held-original';
import { NALATI_TITAN, NALATI_TITAN_ATTACK_WASM, NALATI_TITAN_PROGRAMS as programs } from './nalati-titan';
import { NALATI_RIDING_PROGRAMS, NALATI_RIDING_WASM } from './nalati-riding';
import { NALATI_KOKPAR, NALATI_KOKPAR_WASM } from './nalati-kokpar';
import { originalSpeciesFile } from './nalati-original-species';
import {afterEach} from 'vitest';
import {parseDecisionScripts} from '@wildshard/format/decisionScripts';
import type {SimHost} from '@wildshard/sdk/internal/engine/sim';
import * as v from 'valibot';
import {ReturnModulesSchema} from '@wildshard/format/scriptContract';
import {Scope} from '@wildshard/sdk/headless/app/scope';
import {ReturnProgram} from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import {ReturnProgramSchema} from '@wildshard/format/namedJsonContracts';
import {ReturnProjectionV2Schema} from '@wildshard/format/returnProjectionV2';

const kokparInput=v.parse(v.object({program:ReturnProgramSchema}),structuredClone(NALATI_KOKPAR));
const kokparScript=parseDecisionScripts([kokparInput.program.script])[0];
if(kokparScript===undefined)throw new Error('Missing actual Kokpar script');
export const kokparProgram={...kokparInput.program,script:kokparScript};
if(kokparInput.program.v2===undefined)throw new Error('Missing actual Kokpar projection');
const kokparProjection=kokparInput.program.v2;
/** H13: the round's v2 module, which its script names; no ABI-1 witness ships (sdk 0.9.19). */
export const kokparModuleBytes=Uint8Array.from(NALATI_KOKPAR_WASM);
const admissionInput=v.parse(v.object({...ReturnProgramSchema.entries}),NALATI_ADMISSION);
const admissionScript=parseDecisionScripts([admissionInput.script])[0];
if(admissionScript===undefined||admissionInput.v2===undefined)throw new Error('Missing actual admission script');
export const admission={...admissionInput,script:admissionScript,v2:admissionInput.v2};
export const admissionModuleBytes=Uint8Array.from(NALATI_ADMISSION_PROGRAM.wasm);
const projection=programs.wind.v2;
const held=v.parse(v.object({program:v.strictObject({...ReturnProgramSchema.entries,v2:ReturnProjectionV2Schema})}),
  originalHeldMetadata().held);
const mounts=v.parse(v.object({approach:v.strictObject({...ReturnProgramSchema.entries,v2:ReturnProjectionV2Schema})}),
  structuredClone(NALATI_RIDING_PROGRAMS));
export const heldModuleBytes=originalSpeciesFile('held-weapons.wasm');
export const ridingModuleBytes=Uint8Array.from(NALATI_RIDING_WASM);
export const titanModuleBytes=Uint8Array.from(NALATI_TITAN_ATTACK_WASM);
const heldScript=parseDecisionScripts([held.program.script])[0];
if(heldScript===undefined)throw new Error('Missing actual held script');
const ridingScript=parseDecisionScripts([mounts.approach.script])[0];
if(ridingScript===undefined)throw new Error('Missing actual riding script');
// every script names its own v2 module (WASM-HOST H13): one map entry per module, no witnesses
const modules=new Map([[kokparProjection.artifact.hash,kokparModuleBytes],[admission.v2.artifact.hash,admissionModuleBytes],[mounts.approach.v2.artifact.hash,ridingModuleBytes],
  [held.program.v2.artifact.hash,heldModuleBytes],[programs.attack.v2.artifact.hash,titanModuleBytes],[projection.artifact.hash,Uint8Array.from(NALATI_TITAN.pasture.wasm)]]);
for(const script of [kokparScript,admissionScript,ridingScript,heldScript,programs.attack.script,programs.wind.script])
  if(!modules.has(script.module.slice('blobs/wasm/'.length,-'.wasm'.length)))throw new Error(`${script.id} names a module the map does not hold`);
const rows=v.parse(ReturnModulesSchema,[['nalati.titan.projection',programs.attack.v2],['nalati.pasture.projection',projection],['nalati.held-weapons.projection',held.program.v2],['nalati.mounts.projection',mounts.approach.v2],['nalati.admission.projection',admission.v2],['nalati.kokpar.projection',kokparProjection]].map(([id,program])=>{
  if(typeof id!=='string'||typeof program==='string'||program===undefined)throw new Error('Missing fixture return descriptor');
  return {id,module:`blobs/wasm/${program.artifact.hash}.wasm`,side:'sim',abi:2,lane:'project',pages:program.artifact.pages,ioBytes:program.artifact.ioBytes,
    compilerRevision:program.artifact.compilerRevision,admissionRevision:program.artifact.admissionRevision};
}));
/** Bow and quest fixtures borrow the admitted v2 module map. */
export function lendNalatiKokpar(owner:Scope):void { ReturnProgram.lendModules(owner,modules,rows); }
/** Lend the real generated binary through the same scoped production API. */
export function lendNalatiPasture(owner:Scope):void { ReturnProgram.lendModules(owner,modules,rows); }
/** The held, creature and stealth fixture owners borrow that same admitted map. */
export function lendNalatiHeld(owner:Scope):void { ReturnProgram.lendModules(owner,modules,rows); }
/** Riding fixtures use the same file, contract and scope intake as the live session. */
export function lendNalatiRiding(owner:Scope):void { ReturnProgram.lendModules(owner,modules,rows); }
/** Fixtures lend the original raw module to the actual lifetime owner. */
export function lendNalatiAdmission(owner:Scope):void { ReturnProgram.lendModules(owner,modules,rows); }
const admissionOwners:Scope[]=[];
afterEach(()=>{for(const owner of admissionOwners.splice(0))owner.dispose();});
export function admissionPage(owner?:Scope):ReturnProgram {
  const scope=owner??new Scope('admission.fixture');
  if(owner===undefined)admissionOwners.push(scope);
  lendNalatiAdmission(scope);return ReturnProgram.page(admission,scope);
}
export function admissionNative(host:SimHost):ReturnProgram {
  lendNalatiAdmission(host.scope);return ReturnProgram.native(host,admission);
}

/** Titan fixtures borrow the same real file and original entered scope. */
export function lendNalatiTitan(owner:Scope):void { ReturnProgram.lendModules(owner,modules,rows); }
