import { expect, test } from 'vitest';
// oxlint-disable-next-line import/no-nodejs-modules -- Read the committed writer source, as the build does.
import { readFileSync } from 'node:fs';
import { nalatiTimedEncounters, type NalatiNightProgram } from '../src/generators/nightRows';
import { NALATI_WEATHER } from './fixtures/nalati-weather';

// WASM-HOST H13: the night slots and riders run the weather module one request at a time from the written
// combat/timed-encounters.json. Its writer once replaced the programme with {script, bytes}, dropping v2; since sdk
// 0.9.19 no ABI-1 witness ships, so the written programme must carry v2 or the night has no module to run.
const v2 = { marker: 'the weather candidate' } as unknown as NonNullable<NalatiNightProgram['v2']>;
const contact = { strike: 'arrow' };

test('the written timed encounters run the weather programme on its v2 module', () => {
  const written = nalatiTimedEncounters({ script: NALATI_WEATHER.rows.script, bytes: NALATI_WEATHER.rows.bytes, v2 }, contact);
  expect(written.program.v2).toBe(v2);
  expect(written.program.script).toBe(NALATI_WEATHER.rows.script);
  expect(written.presentation).toBe('night');
  expect(written.contact).toBe(contact);
  expect('cues' in written).toBe(false);
  expect(() => nalatiTimedEncounters({ script: NALATI_WEATHER.rows.script, bytes: NALATI_WEATHER.rows.bytes }, contact)).toThrow('v2 module');
});

// lane f114-nalati2: the name goes through `fightFile` (`encounters` on: combat/schedules/night.json)
test('the build writes combat/timed-encounters.json only through that writer', () => {
  const output = readFileSync('src/generators/output.ts', 'utf8');
  const writes = [...output.matchAll(/nameBlob\((?:fightFile\()?'combat\/timed-encounters\.json'\)?,'json',new TextEncoder\(\)\.encode\(encodeCanonicalJson\((\w+)\(/gu)].map(match => match[1]);
  expect(writes).toEqual(['nalatiTimedEncounters']);
  expect(output.match(/combat\/timed-encounters\.json/gu)?.length).toBe(2);
});
