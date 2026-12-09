// Ring 2, J186: actual cold cook is 52.09 s locally and the complete
// served live-herd/restore case is 62.10 s. Quick gates stay unchanged.
// Use the shipped cooker/encoder, then only extracted server-pack bytes.
// This complete publish/serve/play journey never joins hooks or Ring 3.
import '@wildshard/sdk/headless/scripts/sim-node-loader.mjs';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {cpSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {brotliCompressSync,brotliDecompressSync,constants} from 'node:zlib';
import {test} from 'node:test';
import { enginePackagePath } from '@wildshard/sdk/headless';

const {readServerPackBook,serverPackFile}=await import('@wildshard/sdk/headless/game/shardfile/serverPack');
const {loadHeadlessFolder}=await import('@wildshard/sdk/headless/host/headlessFolder');
const {openWorldAdapter}=await import('@wildshard/sdk/internal/engine/host/openWorld');
const { outputDescriptor } = await import('@wildshard/sdk/headless/game/shardfile/outputDescriptor');
const { serverReadsFile } = await import('@wildshard/format/serverReads');
const {loadRapier}=await import('@wildshard/sdk/headless/physics/rapier');
const require=createRequire(import.meta.url);

// J439: the images-only cook encodes every texture cold; CI 46050865905 measured 1845.83 s, so the limit is about 1.5x,
// plus 5 min for prepare (its recorder's limit is 300 s; Linux WebKit enters in 210 to 260 s, publish.yml FR-A13).
// HOST-AUDIT (2026-12-09): on engine 0.1.130 the same cook measured 2267 to 2967 s as hosted-runner load rose
// (CI 48354982915, 48372721210), and twice the 3000 s limit cut a passing run off after "live herd moved, five
// restored ticks". 3900 s; the step's 67 min and the job's 85 cover it (ci-limits.test.mjs).
test('the real cooked Nalati walks and resumes using only served server files',{timeout:3_900_000},async()=>{
 const parent=process.env.WS_PROOF_SCRATCH??tmpdir();mkdirSync(parent,{recursive:true});
 const root=mkdtempSync(join(parent,'nalati-cook-')),worlds=[];mkdirSync(resolve('tmp'),{recursive:true});
 // The product copy stays in the repo: pack reads the shard version from the nearest package.json (CI 47089192288).
 const copies=mkdtempSync(join(resolve('tmp'),'cook-play-'));
 const previous=process.env.WILDSHARD_SPAWN_PART_CACHE;
 process.env.WILDSHARD_SPAWN_PART_CACHE=join(root,'cold-parts');
 try{
  const {cookShard,servedAsIs}=await import('@wildshard/sdk/headless/game/shardCook');
  const bin=join(dirname(require.resolve('@wildshard/cli/package.json')),'bin/wildshard.mjs'),tar=join(root,'dunes.tar');
  // Cook what ships: upload prepares the build in phone WebKit (publish.yml, `wildshard prepare`) before the cook, and
  // only the prepared product fits the 100 MB zone cap (J547: refuse, never warn). The unprepared phone whole set
  // measured 104,926,571 B (CI 47075972711). Prepare a copy, so the other Ring 2 steps keep reading out/ as built.
  const shipped=join(copies,'nalati-grasslands');cpSync(resolve('out/nalati-grasslands'),shipped,{recursive:true});
  const prepared=spawnSync(process.execPath,[bin,'prepare',shipped],{encoding:'utf8',timeout:480_000});
  assert.ifError(prepared.error);assert.equal(prepared.status,0,`wildshard prepare: ${prepared.stderr}`);
  const done=spawnSync(process.execPath,[bin,'pack',shipped,'--out',tar],{encoding:'utf8',timeout:30_000});
  assert.ifError(done.error);assert.equal(done.status,0,done.stderr);
  const cooked=join(root,'cooked'),unpacked=join(root,'server-files');
  // Loose HTTP encoding is an explicit host policy, not a fake part encoder.
  const report=await cookShard(readFileSync(tar),cooked,{now:()=>performance.now(),wireBytes:(url,bytes)=>servedAsIs(url,bytes)?bytes.length:
   brotliCompressSync(bytes,{params:{[constants.BROTLI_PARAM_QUALITY]:4}}).length});
  assert.equal(report.slug,'nalati-grasslands');assert.ok(report.parts.count>0);
  // The guard: the sets this cook measured against the cap are the prepared product's, never an unprepared build's.
  assert.equal(report.preparation,'current','Ring 2 must cook the product as upload prepares it, never an unprepared build');
  const phone=report.manifests.filter(row=>row.tier==='phone').map(row=>`${row.set} ${row.wireBytes.toLocaleString('en')} B`).join(', ');
  const raw=JSON.parse(readFileSync(join(cooked,report.server.index),'utf8'));
  const pack=readServerPackBook({book:'server',build:'nalati-proof',shards:{[report.slug]:raw}}).shards[report.slug];
  for(const part of [pack,...pack.more??[]]){
   const body=brotliDecompressSync(readFileSync(join(cooked,part.url)));
   assert.equal(body.length,part.bytes);assert.equal(createHash('sha256').update(body).digest('hex'),part.hash);
   for(const [name] of part.files){const target=join(unpacked,name);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,serverPackFile(part,body,name));}
  }
  // No uncooked product, shard source or client part enters either runtime.
  const product=await loadHeadlessFolder(unpacked),shard=product.shardfile,descriptor=outputDescriptor(shard);
  const assets=new Map(descriptor.index.files.filter(file=>serverReadsFile(file,shard.terrain?.collider)&&
   (file.name===undefined||file.kind==='wasm'||file.kind==='tile')).map(file=>
   [file.commons===true?`commons:${file.hash}`:file.hash,readFileSync(join(unpacked,file.path))]));
  const engineRequire=createRequire(enginePackagePath);
  const rapier=await loadRapier(readFileSync(engineRequire.resolve('@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm')));
  const create=async snapshot=>{const world=await openWorldAdapter({shard,assets,product,rapier},snapshot);worlds.push(world);return world;};
  const world=await create(),played=await world.verbTape({version:1,observe:[],segments:[
   {id:'spawn',ticks:1,commands:[]},
   {id:'walk',ticks:120,commands:[{kind:'player',moveX:0,moveZ:-1,yaw:0}]},
   {id:'turn',ticks:120,commands:[{kind:'player',moveX:1,moveZ:0,yaw:Math.PI/2}]}]});
  const [spawn,walk]=played.observations;
  assert.ok(Math.hypot(walk.position[0]-spawn.position[0],walk.position[2]-spawn.position[2])>.25,'Real herd-world walking must move the player');
  const resumed=await create(world.commit().snapshot);
  for(let tick=0;tick<5;tick++){
   const commands=[{kind:'player',moveX:0,moveZ:-1,yaw:0}];world.step(commands);resumed.step(commands);
   assert.deepEqual(resumed.commit(),world.commit(),'The cooked world must continue identically');
  }
  console.log(`real Nalati cook: ${report.seconds.toFixed(2)} s, ${report.server.files} server files, ${report.parts.count} client parts, prepared phone sets ${phone}; live herd moved, five restored ticks`);
 }finally{
  for(const world of worlds)await world.dispose();
  if(previous===undefined)delete process.env.WILDSHARD_SPAWN_PART_CACHE;else process.env.WILDSHARD_SPAWN_PART_CACHE=previous;
  rmSync(root,{recursive:true,force:true});rmSync(copies,{recursive:true,force:true});
 }
});
