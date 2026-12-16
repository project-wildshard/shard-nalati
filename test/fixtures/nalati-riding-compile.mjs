// GR6: compile Nalati's mounts / taming / riding program in plain Node (a happy-dom test environment cannot feed the
// compiler) through the shard's own builder, and print { programs, wasm } (base64) as one JSON line.
import { readFileSync } from 'node:fs';
import { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import { nalatiRidingRows } from '../../src/generators/ridingRows.mjs';
import { NALATI_ECOLOGY as ecology } from '../../src/generators/ecology.mjs';
import { haPort } from '../../src/generators/haPorts.ts';
import { AQBARS_SOURCES, ARGYMAQ_SOURCES, KOKBORI_SOURCES, WIND_SOURCES } from '../../src/generators/decisionSourceInventory.ts';

const root = 'src/', read = source => readFileSync(`${root}${source}`, 'utf8');
// HA18 (lane f114): with `elites` on, the elites' laws fold into the mounts module as the build folds them
// (ridingProgram.ts), so a CI21 build compiles what the shard does
const elites = haPort('elites') ? { wind: read(WIND_SOURCES[0] ?? ''), aqbars: read(AQBARS_SOURCES[0] ?? ''), kokbori: read(KOKBORI_SOURCES[0] ?? ''),
  argymaq: read(ARGYMAQ_SOURCES[0] ?? '') } : undefined;
const { programs, wasm } = await nalatiRidingRows((input, registries, authored, options) =>
  compileReturnProjectionV2(input, registries, authored, { ...options }), read, ecology, elites);
process.stdout.write(`${JSON.stringify({ programs, wasm: Buffer.from(wasm).toString('base64') })}\n`);
