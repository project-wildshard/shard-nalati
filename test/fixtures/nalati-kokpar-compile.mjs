// Call the defining round/course builder with the same complete source inventory.
import { readFileSync } from 'node:fs';
import { readDecisionSources } from '@wildshard/sdk/buildDecisionScripts';
import { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import { nalatiKokparRows } from '../../src/generators/kokparRows.ts';
const built = await nalatiKokparRows((input, registries, authored, options) =>
  compileReturnProjectionV2(input, registries, authored, { ...options }), readDecisionSources('src'),
  readFileSync(new URL(import.meta.resolve('@wildshard/sdk/commons/scripts/course.as')), 'utf8'));
process.stdout.write(`${JSON.stringify({rows:built.rows,wasm:Buffer.from(built.wasm).toString('base64'),courseWasm:Buffer.from(built.courseWasm).toString('base64')})}\n`);
