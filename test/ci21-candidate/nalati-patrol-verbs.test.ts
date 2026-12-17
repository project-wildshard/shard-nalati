// oxlint-disable-next-line import/no-nodejs-modules -- Keep the original bounded native subprocess and loader.
import {spawnSync} from 'node:child_process';
// oxlint-disable-next-line import/no-nodejs-modules -- Resolve only the checked-in proof.
import {resolve} from 'node:path';
// oxlint-disable-next-line import/no-nodejs-modules -- The strict loader requires an explicit file URL.
import {expect,test} from 'vitest';

// Natural night is tick 24,558: 30 s held it on sdk 0.10.16's runner (15.8 s), but
// 0.10.17's ci21 runner was still waiting at tick 24,000 at 30 s. The flock and
// mounted runs' 175 s budget is the house limit; this one takes 120 s.
test('Nalati night riders appear naturally and retain an unearned captain gate after native restore',()=>{
  const child=spawnSync(process.execPath,['--import',import.meta.resolve('@wildshard/sdk/headless/scripts/sim-node-loader.mjs'),
    resolve('test/fixtures/headless/nalati-patrol-run.ts')],{encoding:'utf8',timeout:120_000});
  expect(child.status,child.stdout+child.stderr+String(child.error??'')+(child.signal??'')).toBe(0);
  expect(child.stdout).toContain('"story":"nalati-night-patrol"');
},125_000);
