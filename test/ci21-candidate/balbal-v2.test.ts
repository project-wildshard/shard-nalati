import { originalSpeciesJson } from '../fixtures/nalati-original-species';
import { originalSpeciesBlob } from '../fixtures/nalati-original-species-blob';
import { heldModuleBytes, lendNalatiHeld } from '../fixtures/nalati-return-modules';
import { hashImmutableBytes } from '@wildshard/sdk/immutable';
import { boolean, literal, number, object, parse, strictObject, string } from 'valibot';
import { expect, test } from 'vitest';
import { Vector3 } from 'three';
import { Scope } from '@wildshard/sdk/headless/app/scope';
import { app } from '@wildshard/sdk/internal/engine/app/runtime';
import type { Animal } from '@wildshard/sdk/internal/engine/entities/AnimalView';
import type { ThinkCtx } from '@wildshard/sdk/internal/engine/entities/species/registry';
import { ReturnProgram } from '@wildshard/sdk/internal/engine/game/population/returnProgram';
import { BALBAL_SPECIES } from '../fixtures/projectedCreature';
import { legacyDouble } from '@wildshard/sdk/headless/test/FakeGame';
import { CreatureGuestSchema } from '@wildshard/format/speciesBookRows';
import { ReturnProgramSchema } from '@wildshard/format/namedJsonContracts';
import { originalHeldMetadata } from '../fixtures/nalati-held-original';
import { scriptAdmissionRows, decisionModuleContracts } from '@wildshard/format/scriptContract';
import { ReturnProjectionV2Schema, parseReturnProjectionV2 } from '@wildshard/format/returnProjectionV2';
import { nameBlob } from '@wildshard/sdk/blobs';
import { NALATI_SCRIPT_SECTIONS } from '../fixtures/nalati-script-inventory';

const { held, stealth } = originalHeldMetadata();

const generated=parse(object({presentation:object({guest:CreatureGuestSchema}),
  program:strictObject({...ReturnProgramSchema.entries,v2:ReturnProjectionV2Schema})}),
  originalSpeciesJson('species.json'));

function controls(row: typeof BALBAL_SPECIES): Required<Pick<typeof row, 'think' | 'damageMul'>> {
  if (row.think === undefined || row.damageMul === undefined) throw new Error('Missing native creature binding');
  return { think: row.think, damageMul: row.damageMul };
}
function fixture(memory: Record<string, number>) {
  const trace: (number | string | undefined)[][] = [];
  let speed = 0, age = -1, duration = 1, phase = -1;
  const body = legacyDouble<Animal>({
    entityId: 'fixture.stone', kind: 'stone-guardian', mem: { ...memory }, position: new Vector3(), yaw: 0,
    scale: 1.18, yOffset: .3, state: 'idle', get attackPhase() { return phase; }, lookTarget: new Vector3(), lookWeight: 0,
    startAttack: seconds => { trace.push(['start', seconds]); age = 0; duration = seconds; phase = 0; },
    cancelAttack: () => { trace.push(['cancel']); age = -1; phase = -1; },
    setMotion: (yaw, value, turn) => { trace.push(['motion', yaw, value, turn]); body.yaw = yaw; speed = value; },
  });
  const context = legacyDouble<ThinkCtx>({ dt: .02, t: .02, player: new Vector3(0, 0, 1), calm: false,
    steer: (_actor, yaw, value, turn) => { trace.push(['steer', yaw, value, turn]); body.yaw = yaw; speed = value; },
    reach: () => true, hurt: damage => { trace.push(['hurt', damage]); }, sound: cue => { trace.push(['sound', cue]); },
  });
  const advance = (): void => {
    body.position.x += Math.sin(body.yaw) * speed * context.dt;
    body.position.z += Math.cos(body.yaw) * speed * context.dt;
    if (age >= 0) { age += context.dt; phase = age / duration; }
  };
  const snapshot = (): unknown => ({ mem: { ...body.mem }, position: body.position.toArray(), yaw: body.yaw,
    state: body.state, attack: body.attackPhase, look: body.lookTarget.toArray(), weight: body.lookWeight, trace: structuredClone(trace) });
  return { body, context, trace, advance, snapshot, setAttack: (value: number): void => { phase = value; } };
}
function owner(): Scope {
  const scope = new Scope('fixture.balbal-v2'); lendNalatiHeld(scope); scope.expose(app, 'levelScope', scope); scope.expose(app, 'equipment', null); return scope;
}

test('the selected creature artifact is admitted in the complete emitted inventory as the held v2 module', async () => {
  const row = parse(ReturnProgramSchema,generated.presentation.guest.program), candidate = parseReturnProjectionV2(row.v2);
  expect(row.script).toEqual(generated.program.script); expect(row.bytes).toBe(generated.program.bytes);
  expect(held.program.bytes).toBe(generated.program.bytes); expect(held.program.script).toEqual(generated.program.script);
  const module = nameBlob('behaviour/nalati.held-weapons.wasm','wasm',heldModuleBytes,
    { critical: true, script: { abi: 2, lane: 'project', pages: candidate.artifact.pages, ioBytes: candidate.artifact.ioBytes,
      compilerRevision: candidate.artifact.compilerRevision, admissionRevision: candidate.artifact.admissionRevision } });
  expect(candidate.bytes).toBe('');expect(row.bytes).toBe('');
  expect(held.compiled.source).toBe('behaviour/held-weapons.generated.wasm'); expect(held.compiled.bytes).toBe(heldModuleBytes.length);
  expect(hashImmutableBytes(heldModuleBytes)).toBe(held.compiled.hash);
  expect(held.program.v2).toEqual(row.v2); expect(stealth.program.v2).toEqual(row.v2);
  const rows = scriptAdmissionRows(NALATI_SCRIPT_SECTIONS);
  expect(new Set(rows.filter(item => item.side === 'sim').map(item => item.module)).size).toBe(9); // H13: eight v2 projections (the course its own) plus the qara charge
  expect(rows.some(item => item.module === module.file.path && item.abi === 2)).toBe(true);
  expect(decisionModuleContracts(rows,rows.map(item => item.module === module.file.path ? module.file : { kind: 'wasm', path: item.module, hash: item.module.slice(11,-5) })).get(candidate.artifact.hash)).toMatchObject({ abi:2,lane:'project' });
  const { output }=await import('../fixtures/nalati-output-original');
  const declaration=parse(object({name:string(),kind:literal('wasm'),source:string(),options:object({critical:boolean(),
    script:object({abi:literal(2),lane:literal('project'),pages:number(),ioBytes:number(),compilerRevision:literal(1),admissionRevision:literal(1)})})}),
    output.blobs.find(blob=>blob.name==='behaviour/nalati.held-weapons.wasm'));
  const actual=originalSpeciesBlob(declaration);
  if(actual===undefined)throw new Error('Missing original held executable source pin');
  expect(actual.bytes).toEqual(heldModuleBytes);expect(actual.file).toEqual(module.file);
  expect(actual.script).toEqual(module.script);
  // WASM-HOST H13: the held module depends on nothing and no ABI-1 witness ships
  expect(output.blobs.some(blob=>blob.name==='behaviour/held-witness.bin')).toBe(false);expect(actual.file.dependencies ?? []).toEqual([]);
});

test('selected Balbal capture refuses missing fields and retired owners without native memory or effects', () => {
  const scope = owner(), actual = controls(BALBAL_SPECIES), a = fixture({});
  const program = ReturnProgram.page(generated.presentation.guest.program,scope);
  try {
    expect(() => program.project('think',{})).toThrow(); expect(a.body.mem).toEqual({}); expect(a.trace).toEqual([]);
    const retire = scope.disposeSteps(); retire.next();
    expect(() => actual.think(a.body,a.context)).toThrow(/disposed/);
    expect(a.body.mem).toEqual({}); expect(a.trace).toEqual([]);
    for (const step of retire) void step;
  } finally { scope.dispose(); }
});

test('retirement from native contact reach cannot publish hurt or either sound',()=>{
  const scope=owner(),actual=controls(BALBAL_SPECIES),a=fixture({init:1,st:3,hit:0});
  a.setAttack(.55);a.context.dt=.1;a.context.t=7;
  a.context.reach=()=>{scope.dispose();return true;};
  // Engine 0.1.130: a disposed owner holds no raw return module loan, so the refusal names the loan.
  try{expect(()=>actual.think(a.body,a.context)).toThrow('Missing admitted raw return module loan');expect(a.trace.filter(value=>value[0]==='hurt'||value[0]==='sound')).toEqual([]);}
  finally{scope.dispose();}
});
