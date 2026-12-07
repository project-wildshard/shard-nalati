// WASM-HOST H13: call the defining admission builder with the real SDK compiler; the program names its v2 module and
// no ABI-1 witness ships. Prints { program, wasm } (base64) as one JSON line.
import { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import { readDecisionSources } from '@wildshard/sdk/buildDecisionScripts';
import { nalatiAdmissionProgram } from '../../src/generators/admissionProgram.ts';
const sources = readDecisionSources('src'), encode = new TextEncoder();
const cached = async ({ inputs }, make) => make(new Map(inputs.map(name => {
  const text = sources.get(name);
  if (text === undefined) throw new Error(`Missing admission source ${name}`);
  return [name, encode.encode(text)];
})));
const { program, wasm } = await nalatiAdmissionProgram({ cached, compileReturnProjection: (input, registries, authored, options) =>
  compileReturnProjectionV2(input, registries, authored, { ...options }) });
process.stdout.write(`${JSON.stringify({ program, wasm: Buffer.from(wasm).toString('base64') })}\n`);
