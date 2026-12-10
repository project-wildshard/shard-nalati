// HOST-AUDIT HA6 port proof (lane w2-nalati, switch `sky`): the painted sky's day clock as each build gives it to the
// engine. Off, the weather page's sky names its own hour clock; on, it names none and the engine runs it on the
// shard's first `world/days` row (paintedSkyClock). Both DayCycles run side by side from sixteen starts (hours, the
// night's wrap and the named picks) and through the four pinned light presets, and must read the same hour, phase, day
// phase, sun elevation and pause: everything the sky's keys, dome and badge read. phaseProgress is left out: the days
// row splits the night at midnight, so a segment's progress runs per half, and nothing outside DayCycle reads it.
// WS_ENGINE: the engine checkout to run (its own sources). Usage, from the shard repo:
//   WS_ENGINE=<engine> node --experimental-transform-types src/scripts/ha-sky-clock-compare.mjs
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const engine = process.env.WS_ENGINE;
if (engine === undefined) throw new Error('ha-sky-clock-compare runs the engine WS_ENGINE names');
const dirty = execFileSync('git', ['-C', engine, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() !== '';
console.log(`engine ${execFileSync('git', ['-C', engine, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()}${dirty ? ' (dirty)' : ''}`);
await import(join(engine, 'src/scripts/sim-node-loader.mjs'));
const { DayCycle } = await import(join(engine, 'src/shared/engine/world/dayCycle.ts'));
const { paintedSkyClock } = await import(join(engine, 'src/shared/game/looks/paintedRows.ts'));
const { nalatiDaysRow } = await import(join(process.cwd(), 'src/generators/dayClock.ts'));
const { nalatiWeatherPage } = await import(join(process.cwd(), 'src/generators/weatherPage.ts'));
/** The clock the engine's painted sky builds under one switch setting. */
const built = ports => { process.env.WS_HA_PORTS = ports; const sky = nalatiWeatherPage([]).sky, day = nalatiDaysRow(); return () => new DayCycle(paintedSkyClock(sky, day)); };
const [before, after] = [built(''), built('sky')];
if (nalatiWeatherPage([]).sky.clock !== undefined) throw new Error('the sky switch left the page clock');
const read = c => [c.hour, c.phase, c.dayPhase, c.sunElevation, c.paused, c.value].map(x => typeof x === 'number' ? x.toFixed(9) : String(x)).join(' ');
let differ = 0, rows = 0;
for (const start of [null, 0, 3, 4.5, 5.6, 6, 12, 17.1, 18.15, 19.75, 22.5, 23.99, 'dawn', 'noon', 'dusk', 'night']) {
  const [a, b] = [before(), after()]; if (start !== null) { a.set(start); b.set(start); }
  for (let i = 0; i < 2000; i++) { rows++; if (read(a) !== read(b) && differ++ < 5) console.log(`start ${String(start)} step ${String(i)}\n  off ${read(a)}\n  on  ${read(b)}`); a.update(1 / 3); b.update(1 / 3); }
}
for (const preset of ['dawn', 'noon', 'dusk', 'night']) {
  const [a, b] = [before(), after()]; a.pin(preset); b.pin(preset); a.update(5); b.update(5); rows++;
  if (read(a) !== read(b)) { differ++; console.log(`pinned ${preset}\n  off ${read(a)}\n  on  ${read(b)}`); }
}
console.log(`${String(rows)} clock readings (16 starts x 2000 steps of 1/3 s, 4 pinned presets), ${String(differ)} differ`);
process.exit(differ === 0 ? 0 : 1);
