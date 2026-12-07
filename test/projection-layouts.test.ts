import { expect, test } from 'vitest';
// oxlint-disable-next-line import/no-nodejs-modules -- Compile the same committed behaviour inputs as the author program.
import { readFileSync, readdirSync } from 'node:fs';
import courseSource from '@wildshard/sdk/commons/scripts/course.as?raw';
import { compileDecisionScripts } from '@wildshard/sdk/buildDecisionScripts';
import { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import { returnProjectionV2Layout } from '@wildshard/format/returnProjectionV2';
import { weatherDecision } from '../src/generators/weatherDecisionSource';
import { nalatiKokparRows } from '../src/generators/kokparRows';
import { nalatiAdmissionProgram } from '../src/generators/admissionProgram';
import { nalatiTitanRows } from '../src/generators/stormTitanRows.mjs';
import { nalatiRidingRows } from '../src/generators/ridingRows.mjs';
import { NALATI_ECOLOGY } from '../src/generators/ecology.mjs';

// WASM-HOST H13: every Nalati v2 projection compiles through the real SDK compiler, and its declared frame (fields,
// outputs, groups, ground queries, batch) lays out inside its own pages. A batch that does not fit used to fail only in a
// full CI21 shard build (the weather batch's 8,192 rows needed 655 KB of a 256 KB module); here it fails in the suite.
const root = 'src/behaviour';
const authored = new Map(readdirSync(root).filter(name => name.endsWith('.as')).map(name => [`behaviour/${name}`, readFileSync(`${root}/${name}`, 'utf8')]));
const built: { id: string; candidate: Awaited<ReturnType<typeof compileReturnProjectionV2>>['candidate'] }[] = [];
const project: typeof compileReturnProjectionV2 = async (input, registries, sources, options) => {
  const dual = await compileReturnProjectionV2(input, registries, sources, options);
  built.push({ id: typeof input === 'object' && input !== null && 'id' in input ? String(input.id) : '?', candidate: dual.candidate });
  return dual;
};
const ctx = { compileReturnProjection: project, compileDecisionRows: compileDecisionScripts,
  cached: async (step: { inputs?: readonly string[] }, make: (inputs: ReadonlyMap<string, Uint8Array>) => Promise<ReadonlyMap<string, Uint8Array>>) =>
    make(new Map(step.inputs?.map(name => [name, Uint8Array.from(readFileSync(`src/${name}`))]))) };

test('every Nalati v2 projection lays out inside its own pages', async () => {
  await weatherDecision(ctx);
  await nalatiKokparRows(project, authored, courseSource);
  await nalatiAdmissionProgram(ctx);
  await nalatiTitanRows(project, authored);
  await nalatiRidingRows(project, name => authored.get(name) ?? '', NALATI_ECOLOGY);
  expect(built.map(row => row.id)).toEqual(expect.arrayContaining(['nalati.weather', 'nalati.kokpar', 'nalati.admission']));
  for (const { id, candidate } of built) {
    const { artifact } = candidate;
    const layout = returnProjectionV2Layout(candidate.fields.length, artifact.pages, candidate.outputCapacity, candidate.groups, candidate.queries, candidate.batch);
    expect({ id, ioBytes: layout.bytes }).toEqual({ id, ioBytes: artifact.ioBytes });
    expect(layout.bytes, id).toBeLessThanOrEqual(artifact.pages * 65_536);
    // a single project() call (the night slots and riders call the weather module one request at a time, with no batch)
    // fills a dense frame of nine actors of every field: the field bank holds it
    expect(layout.regions[5]?.capacity ?? 0, id).toBeGreaterThanOrEqual(candidate.fields.length * 9);
  }
  // the batched rows keep a full worst-case request (nine actors of every field) inside one call
  for (const { id, candidate } of built) if (candidate.batch !== undefined) expect(candidate.batch.rows, id).toBeGreaterThanOrEqual(candidate.fields.length * 9);
}, 600_000);
