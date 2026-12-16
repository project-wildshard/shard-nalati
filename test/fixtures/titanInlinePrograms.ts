// Inline envelopes only for the pre-existing stateless numeric unit oracles.
// Production uses the file descriptor and original scoped module loan; the raw
// intake, exact hash and owner refusals are covered by nalati-titan-binary.
// WASM-HOST H13: each program inlines its own v2 module; no ABI-1 witness ships.
import {NALATI_TITAN,NALATI_TITAN_ATTACK_WASM,NALATI_TITAN_PROGRAMS as stored} from './nalati-titan';

export { NALATI_TITAN_PROGRAMS as titanRawPrograms } from './nalati-titan';
export const titanModuleBytes=Uint8Array.from(NALATI_TITAN_ATTACK_WASM);
const attack=Buffer.from(titanModuleBytes).toString('base64'),wind=Buffer.from(NALATI_TITAN.pasture.wasm).toString('base64');
export const titanPrograms={...stored,
  attack:{...stored.attack,v2:{...stored.attack.v2,bytes:attack}},
  rules:{...stored.rules,v2:{...stored.rules.v2,bytes:attack}},
  wind:{...stored.wind,v2:{...stored.wind.v2,bytes:wind}},fire:{...stored.fire,v2:{...stored.fire.v2,bytes:wind}},
};
export const pastureProgram=titanPrograms.wind;
