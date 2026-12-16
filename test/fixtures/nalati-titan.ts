import { nalatiNativeProgram } from './nalati-native-program';
import * as v from 'valibot';
import type { NalatiTitanProgram, NalatiTitanPrograms } from '../../src/generators/stormTitanRows.mjs';
import { nalatiTitanWire, type NalatiTitan } from '../../src/generators/stormTitanProgram';

/** GR6: Nalati's Storm Titan and pasture rows and v2 module bytes as the shard build makes them (stormTitanRows.mjs),
 *  compiled once in a plain Node child (`nalati-titan-compile.mjs`); the retired job's generated files no longer exist. */
const Module = v.object({ wasm: v.string() });
const compiled = v.parse(v.object({ programs: v.unknown(), titan: Module, pasture: Module, fight: v.optional(Module) }),
  JSON.parse(await nalatiNativeProgram('titan')));
const bytes = (text: string): Uint8Array => new Uint8Array(Buffer.from(text, 'base64'));
// the builder's own key order survives (an object schema would move its declared keys first)
export const NALATI_TITAN_PROGRAMS: NalatiTitanPrograms = nalatiTitanWire(JSON.stringify(compiled.programs));
/** The build's whole titan program value (rows plus both modules). */
export const NALATI_TITAN: NalatiTitan = { programs: NALATI_TITAN_PROGRAMS,
  titan: { wasm: bytes(compiled.titan.wasm) }, pasture: { wasm: bytes(compiled.pasture.wasm) } };
/** HA18: the attack program's own module, keyed by its row's hash: titan's with `titan` off, the one the build compiles
 *  beside the brain's with it on (`nalatiTitanCompiled`'s `fight`). */
export const NALATI_TITAN_ATTACK_WASM: Uint8Array = bytes((compiled.fight ?? compiled.titan).wasm);
/** The shared pasture programme (the retired job's pasture.generated.json: the titan rows' `wind`). */
export const NALATI_PASTURE: NalatiTitanProgram = NALATI_TITAN_PROGRAMS.wind;
