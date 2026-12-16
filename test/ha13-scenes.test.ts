// HOST-AUDIT HA13 (lane ha13): switch `scenes` (on since lane f114-nalati) moves the meadow onto the generic grass row and its field file
// into `world/population-fields/<id>` (format 0.118, engine plan/ha13), and drops the fieldless `world.dressing` row.
import { afterEach, expect, test } from 'vitest';
import { haPort, populationFieldFile, scenesPlanRows } from '../src/generators/haPorts';

const saved = process.env['WS_HA_PORTS'], savedOff = process.env['WS_HA_OFF'];
afterEach(() => {
  if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved;
  if (savedOff === undefined) delete process.env['WS_HA_OFF']; else process.env['WS_HA_OFF'] = savedOff;
});

const rows = [{ kind: 'world.scenes' }, { kind: 'world.meadow', file: 'world/meadow.json' }, { kind: 'world.dressing' }, { kind: 'world.paths' }] as const;

test('scenes is on (lane f114-nalati); WS_HA_OFF turns it off', () => {
  delete process.env['WS_HA_PORTS']; process.env['WS_HA_OFF'] = 'scenes';
  expect(haPort('scenes')).toBe(false);
  delete process.env['WS_HA_OFF'];
  expect(haPort('scenes')).toBe(true);
});

test('off, the meadow row and its file are the shipped ones', () => {
  delete process.env['WS_HA_PORTS']; process.env['WS_HA_OFF'] = 'scenes';
  expect(populationFieldFile()).toBe('world/meadow.json');
  expect(scenesPlanRows(rows)).toEqual(rows);
});

test('on, the grass row names the field in its folder, where the meadow row stood; the dressing row goes', () => {
  delete process.env['WS_HA_OFF'];
  expect(populationFieldFile()).toBe('world/population-fields/grasslands.json');
  expect(scenesPlanRows(rows)).toEqual([{ kind: 'world.scenes' }, { kind: 'world.grass-field', file: 'world/population-fields/grasslands.json' }, { kind: 'world.paths' }]);
});
