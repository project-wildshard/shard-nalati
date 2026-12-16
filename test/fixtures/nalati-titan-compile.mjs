// GR6: compile Nalati's Storm Titan and pasture programmes in plain Node (a happy-dom test environment cannot feed the
// compiler) through the shard's own builder, and print { programs, titan, pasture } (bytes base64) as one JSON line.
import { readDecisionSources } from '@wildshard/sdk/buildDecisionScripts';
import { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import { haPort } from '../../src/generators/haPorts.ts';
import { nalatiTitanCompiled } from '../../src/generators/stormTitanProgram.ts';

// HA18: with `titan` on, the brain too, through the build's own helper (a CI21 build compiles what the shard does)
const { programs, titan, pasture, fight } = await nalatiTitanCompiled((input, registries, authored, options) =>
  compileReturnProjectionV2(input, registries, authored, { ...options }), readDecisionSources('src'), haPort('titan'));
const base64 = bytes => Buffer.from(bytes).toString('base64');
// the attack program's own module beside titan's (the brain's, with `titan` on): the decision oracles read it
process.stdout.write(`${JSON.stringify({ programs, titan: { wasm: base64(titan.wasm) }, pasture: { wasm: base64(pasture.wasm) },
  ...(fight === undefined ? {} : { fight: { wasm: base64(fight.wasm) } }) })}\n`);
