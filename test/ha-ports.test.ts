// HOST-AUDIT Z step (lane w2-nalati): ports land behind generators/haPorts.ts switches, off until the pin that reads them.
import { afterEach, expect, test } from 'vitest';
import { haPort } from '../src/generators/haPorts';
import { nalatiRiverBody } from '../src/generators/riverBody';
import { RIVER_LEVEL, riverHalfAt, riverZAt } from '../src/generators/layout';

const saved = process.env['WS_HA_PORTS'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; });

test('a port is off until the pin, and WS_HA_PORTS switches it on for a proof build', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('water')).toBe(false);
  process.env['WS_HA_PORTS'] = 'camps, water';
  expect(haPort('water')).toBe(true);
});

test('HA10: the river body follows the corridor, fits the cell and covers its widest wet reach', () => {
  const river = nalatiRiverBody();
  expect(river.id).toBe('river');
  for (const point of river.points) {
    expect(point.level).toBe(RIVER_LEVEL);
    expect(Math.abs(point.z - riverZAt(point.x))).toBeLessThan(0.01);
    expect(Math.abs(point.x) + river.width / 2).toBeLessThanOrEqual(250);
    expect(river.width / 2).toBeGreaterThanOrEqual(riverHalfAt(point.x) + 4);
  }
});
