import { nalatiNativeProgram } from './nalati-native-program';
import * as v from 'valibot';
import { nalatiAdmissionRows, type NalatiAdmissionProgram } from '../../src/generators/admissionProgram';

/** WASM-HOST H13: Nalati's admission program and its v2 module as the shard build makes them (admissionProgram.ts),
 *  compiled once in a plain Node child (`nalati-admission-compile.mjs`); no ABI-1 witness ships. */
const compiled = v.parse(v.object({ program: v.unknown(), wasm: v.string() }), JSON.parse(await nalatiNativeProgram('admission')));
const wasm = new Uint8Array(Buffer.from(compiled.wasm, 'base64'));
export const NALATI_ADMISSION = nalatiAdmissionRows(compiled.program, wasm);
export const NALATI_ADMISSION_PROGRAM: NalatiAdmissionProgram = { program: NALATI_ADMISSION, wasm };
