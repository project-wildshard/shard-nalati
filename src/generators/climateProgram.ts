import weatherData from '../data/weather.json' with { type: 'json' };
import physics from '../data/physicsRows.json' with { type: 'json' };

/**
 * HOST-AUDIT HA9 (switch `weather`): the steppe sky as a `world/weather` row whose climate runs Nalati's own program
 * (behaviour/climate.as, compiled onto the end of weather.as): the chain keeps the states, their lengths (the first clear one shorter) and the stream (the
 * world seed's, salted as the old program's was), and the program does the rest: the numbers each step, the storm's
 * register actions and, at 10 Hz, the bolt clock, the strike (arm, pick, hit), GET LOW and the wind it asks for, over
 * the tree tops and the yurts' shelter circles in its file. Its emits are `weather:program` events; until the engine
 * host's effects (the scare, the hurt, the wind, the HUD) read them, the old storm keeps running beside it.
 */
export const NALATI_CLIMATE_FILE = 'server/climate-program.json';

/** The program file (a server file): the weather module's program (behaviour/weather.as with climate.as on its end),
 *  every tree top a strike may take, and the yurts' shelter circles. */
export function nalatiClimateFile(weather: { readonly script: unknown; readonly bytes: string; readonly v2: unknown },
  shelters: readonly (readonly [number, number, number])[]): object {
  const points = physics.trees.map(([x, z], index): [number, number, number] => {
    const top = physics.tops[index];
    if (x === undefined || z === undefined || top === undefined) throw new Error('A climate point needs its tree top');
    return [x, z, top];
  });
  return { program: { script: weather.script, bytes: weather.bytes, v2: weather.v2 }, points, shelters: { circles: shelters, margin: 1.5 } };
}

const reg = (name: string): string => `register.${name}`, inp = (name: string): string => `input.${name}`, out = (name: string): [string, string] => [name, `output.${name}`];
const states = (names: readonly string[]): [string, string][] => names.map((name): [string, string] => [name, `state.${name}`]);
const PHASES = ['clear', 'building', 'gust', 'storm', 'clearing', 'after'] as const;
const player: [string, string][] = ['px', 'py', 'pz', 'crouched', 'mounted', 'sheltered'].map((name): [string, string] => [name, inp(name)]);

/** The program's steps in the old order: the enter and force actions; each step's numbers, then its actions; at the beat,
 *  the lightning actions (the signal holds while a strike is armed) and the storm's six steps as world/weather.json ran them. */
function steps(): object[] {
  return [
    { on: 'enter', signal: 'enter', random: true, observe: states(['storm']), write: [['nextBolt', reg('nextBolt')], ['nextGust', reg('nextGust')], ['armed', reg('armed')]], emit: [] },
    { on: 'force', signal: 'force', random: false, observe: [...states(['storm', 'clearing', 'after']), ['t', 't'], ['prevWet', 'channel.wet']],
      write: [['wet', 'channel.wet'], ['nextBolt', reg('nextBolt')]], emit: [] },
    { on: 'step', signal: 'values', random: false, observe: [...states(['building', 'gust', 'storm', 'clearing', 'after']), ['t', 't'], ['u', 'u'], ['dt', 'dt'], ['prevWet', 'channel.wet']],
      write: [['front', 'channel.front'], ['overcast', 'channel.overcast'], ['rain', 'channel.rain'], ['wet', 'channel.wet'], ['rainbow', 'channel.rainbow']], emit: [] },
    { on: 'step', signal: 'actions', random: true, observe: [...states(['building', 'gust', 'storm', 'clearing', 'after']), ['u', 'u'], ['dt', 'dt'],
      ['nextGust', reg('nextGust')], ['windTarget', reg('windTarget')], ['flash', reg('flash')]],
      write: ['nextGust', 'ready', 'windTarget', 'windSpeed', 'windGustiness', 'flash'].map(name => [name, reg(name)]), emit: [] },
    { on: 'beat', signal: 'lightning', random: true, observe: [...states(['clear', 'gust', 'storm', 'after']), ['dt', 'dt'], ['armed', reg('armed')], ['nextBolt', reg('nextBolt')]],
      write: [['ready', reg('ready')], ['nextBolt', reg('nextBolt')]], emit: [] },
    { on: 'beat', signal: 'tick', random: true, observe: [['dt', 'dt'], ['armed', reg('armed')], ['pendingT', reg('pendingT')], ['ready', reg('ready')], ['storm', 'state.storm'], ['gust', 'state.gust'], ['bearing', reg('stormFrom')], ['flash', reg('flash')]],
      write: [['pendingT', reg('pendingT')], ['land', reg('land')], ['arm', reg('arm')], ['flash', reg('flash')]], emit: [{ event: 'flash', when: 'distance', fields: [out('distance'), out('bearing')] }] },
    { on: 'beat', signal: 'arm', when: reg('arm'), random: true, observe: [['px', inp('px')], ['pz', inp('pz')], ['lowFor', reg('lowFor')]], write: [['x', reg('cx')], ['z', reg('cz')], ['radius', reg('cradius')]], emit: [] },
    { on: 'beat', signal: 'pick', when: reg('arm'), random: false, observe: [...player, ['cx', reg('cx')], ['cz', reg('cz')], ['radius', reg('cradius')]], probe: { x: reg('cx'), z: reg('cz'), radius: reg('cradius') },
      write: [['x', reg('sx')], ['y', reg('sy')], ['z', reg('sz')], ['kind', reg('skind')], ['armed', reg('armed')], ['pendingT', reg('pendingT')]],
      emit: [{ event: 'telegraph', when: 'x', fields: [out('x'), out('y'), out('z'), out('kind')] }] },
    { on: 'beat', signal: 'hit', when: reg('land'), random: false, observe: [...player, ['x', reg('sx')], ['y', reg('sy')], ['z', reg('sz')], ['kind', reg('skind')]],
      write: [['flash', reg('flash')], ['armed', reg('armed')], ['land', reg('land')]],
      emit: [{ event: 'strike', when: 'distance', fields: [['x', reg('sx')], ['y', reg('sy')], ['z', reg('sz')], ['kind', reg('skind')]] },
        { event: 'flash', when: 'distance', fields: [out('distance'), out('bearing')] }, { event: 'hurt', when: 'damage', fields: [out('damage')] },
        { event: 'burn', when: 'burn', fields: [['x', reg('sx')], ['y', reg('sy')], ['z', reg('sz')]] }] },
    { on: 'beat', signal: 'low', random: false, observe: [...player, ['dt', 'dt'], ['lowFor', reg('lowFor')], ['gust', 'state.gust'], ['storm', 'state.storm']], probe: { x: inp('px'), z: inp('pz'), radius: 30 },
      write: [['low', reg('low')], ['lowFor', reg('lowFor')]], emit: [] },
    { on: 'beat', signal: 'wind', random: false, observe: [['titanHeld', inp('held')], ...states(['storm', 'gust', 'building', 'after']), ['phaseT', 'phaseT'], ['phaseLen', 'phaseLen'], ['asked', reg('asked')],
      ...['calmSpeed', 'calmDir', 'calmGust'].map((name): [string, string] => [name, inp(name)]), ['windSpeed', reg('windSpeed')], ['windGustiness', reg('windGustiness')]],
      write: [['phaseT', 'phaseT'], ['asked', reg('asked')]], emit: [{ event: 'wind', when: 'speed', fields: [out('speed'), out('dir'), out('gustiness'), out('seconds')] }] },
  ];
}

/** The steppe sky's `world/weather` row: the old program's states and lengths on a plain chain, its program on the climate. */
export function nalatiClimateRow(): object {
  const zero = { overcast: 0, rain: 0, wet: 0, wind: 0, fog: 0 };
  return {
    id: 'steppe-sky', seed: weatherData.salt, soak: 0, dry: 0, initial: zero, modes: [],
    states: PHASES.map(id => {
      const state: Record<string, unknown> = { id, next: weatherData.next[id], length: weatherData.length[id], numbers: zero };
      if (id === 'clear') state['first'] = weatherData.firstLength.clear;
      return state;
    }),
    climate: {
      channels: [{ id: 'front', rest: 0, range: [0, 1.5] }, { id: 'rainbow', rest: 0, range: [0, 1] }],
      // the wind the old host's Wind starts with (engine worldWind: 5 m/s from 1.95 rad, gustiness 0.6); the Titan's hold is
      // the old `held` input, not yet fed
      program: { file: NALATI_CLIMATE_FILE, hz: 10, registers: weatherData.registers, inputs: { held: 0, calmSpeed: 5, calmDir: 1.95, calmGust: 0.6 }, steps: steps() },
    },
  };
}
