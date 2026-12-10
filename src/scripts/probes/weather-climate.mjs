// HOST-AUDIT HA9 proof probe (WS_PROBE for ha-port-compare.mjs, with WS_ENGINE): every tick, the sky's state, its time,
// every channel, every register and the events raised since the last tick, at full precision. The old product prints
// the native storm (weather.native's WeatherReactions); a product with a climate program prints that program instead, so
// the two runs agree only if the program keeps the old chain's state, numbers, draws and strikes tick for tick.
import { join } from 'node:path';

const engine = process.env.WS_ENGINE;
if (engine === undefined) throw new Error('The weather probe reads the engine WS_ENGINE names');
const { WeatherReactions } = await import(join(engine, 'src/server/game/weather/reactions.ts'));
const { hostClimateProgram } = await import(join(engine, 'src/server/game/weather/climateProgram.ts'));

const CHANNELS = ['overcast', 'rain', 'wet', 'wind', 'fog', 'front', 'rainbow'];
const EVENTS = ['flash', 'telegraph', 'strike', 'hurt', 'burn', 'wind'];
// the storms built since the last host was seen: the old storm of each run (WeatherReactions holds no host)
const fresh = [];
const update = WeatherReactions.prototype.update;
WeatherReactions.prototype.update = function (dt) { if (!this.__probed) { this.__probed = true; fresh.push(this); } return update.call(this, dt); };

const seen = new WeakMap();
// each run's events by name, and the states it saw, printed when the compare ends
const tally = new Map();
process.on('exit', () => { for (const [kind, counts] of tally) console.error(`weather probe ${kind}: ${[...counts].map(([name, n]) => `${name} ${n}`).join(', ')}`); });
const count = (kind, name) => { const counts = tally.get(kind) ?? new Map(); tally.set(kind, counts); counts.set(name, (counts.get(name) ?? 0) + 1); };
const fields = record => Object.keys(record).filter(key => key !== 'age').sort().map(key => `${key}=${record[key]}`).join(',');
function stand(host) {
  const heard = [], program = hostClimateProgram(host);
  if (program !== undefined) {
    host.events.on('weather:program', ({ event, fields: raised }) => { heard.push(`${event}{${fields(raised)}}`); }, host.scope);
    return { heard, read: () => ({ chain: program.chain, registers: program.registers, channel: name => name in program.chain.n ? program.chain.n[name] : program.channels[name] }), kind: 'climate' };
  }
  const storm = fresh.splice(0).at(-1);
  if (storm === undefined) return undefined;
  for (const event of EVENTS) storm.on(event, record => { heard.push(`${event}{${fields(record)}}`); });
  return { heard, read: () => ({ chain: storm.weather, registers: storm.weather.registers, channel: name => storm.weather.n[name] }), kind: 'storm' };
}

export default function probe(host) {
  let at = seen.get(host);
  if (at === undefined) { at = stand(host); if (at === undefined) return 'no sky yet'; seen.set(host, at); fresh.length = 0; console.error(`weather probe: ${at.kind}`); }
  const { chain, registers, channel } = at.read();
  const line = `${chain.state} ${chain.phaseT} ${chain.phaseLen} | ${CHANNELS.map(name => channel(name)).join(' ')} | ${Object.keys(registers).sort().map(name => `${name}=${registers[name]}`).join(' ')} | ${at.heard.join(' ')}`;
  for (const heard of at.heard) count(at.kind, heard.slice(0, heard.indexOf('{')));
  if (at.state !== chain.state) { at.state = chain.state; count(at.kind, `state ${chain.state}`); }
  at.heard.length = 0;
  return line;
}
