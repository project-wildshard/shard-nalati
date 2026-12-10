// HOST-AUDIT Z step (lane w2-nalati): ports land behind generators/haPorts.ts switches, off until the pin that reads them.
import { afterEach, expect, test } from 'vitest';
import { haPort } from '../src/generators/haPorts';
import { nalatiRiverBody } from '../src/generators/riverBody';
import { nalatiClimateFile, nalatiClimateRow } from '../src/generators/climateProgram';
import weatherData from '../src/data/weather.json' with { type: 'json' };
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

test('HA9: the sky\'s climate row keeps the old program\'s states, lengths, salt and registers, its file the trees', () => {
  const row = nalatiClimateRow() as { seed: number; states: { id: string; next: string; length: number[]; first?: number[] }[]; climate: { program: { hz: number; registers: unknown; steps: { on: string; signal: string }[] } } };
  expect(row.seed).toBe(weatherData.salt);
  expect(row.states.map(state => [state.id, state.next, state.length, state.first])).toEqual(Object.entries(weatherData.next).map(([id, next]) =>
    [id, next, weatherData.length[id as keyof typeof weatherData.length], id === 'clear' ? weatherData.firstLength.clear : undefined]));
  expect(row.climate.program.registers).toEqual(weatherData.registers);
  // the old order: enter and force actions, each step's numbers then its actions, and at 10 Hz the lightning then the storm
  expect(row.climate.program.steps.map(step => `${step.on}:${step.signal}`)).toEqual(['enter:enter', 'force:force', 'step:values', 'step:actions',
    'beat:lightning', 'beat:tick', 'beat:arm', 'beat:pick', 'beat:hit', 'beat:low', 'beat:wind']);
  const file = nalatiClimateFile({ script: {}, bytes: '', v2: {} }, [[1, 2, 3]]) as { points: number[][]; shelters: { circles: number[][]; margin: number } };
  expect(file.points.length).toBeGreaterThan(100);
  expect(file.shelters).toEqual({ circles: [[1, 2, 3]], margin: 1.5 });
});
