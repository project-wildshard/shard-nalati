// HOST-AUDIT HA17 port proof (lane w2-nalati): play two built products side by side through the plains stallion's taming
// (the approach, every bucking round, the bond), a ride on the bonded horse with bow shots from the saddle and the spooks a
// storm and a bite raise, then a crouched walk on foot, comparing the player, the rider's seat, the taming and every body
// every tick, and every blow and death. Mid-breaking, the second product is saved and restored, and the restored world
// must go on equal to the first. The first product's own saves (mid-breaking, and mid-ride) restore in the second, which
// must go on equal to the first: a live room's riders across the switch. WS_FIGHT: the ride opens on a blow from the
// saddle (a wolf held at sabre reach). WS_ENGINE: an engine checkout to run (its own sources). Usage, from the shard repo:
//   WS_ENGINE=<engine> node --experimental-transform-types src/scripts/ha-ride-compare.mjs <old dir> <new dir> [ride ticks]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const engineRoot = process.env.WS_ENGINE;
if (engineRoot === undefined) throw new Error('ha-ride-compare runs the engine WS_ENGINE names');
const engineSha = `${execFileSync('git', ['-C', engineRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()}${execFileSync('git', ['-C', engineRoot, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() === '' ? '' : ' (dirty)'}`;
await import(join(engineRoot, 'src/scripts/sim-node-loader.mjs'));
const at = file => import(join(engineRoot, file));
const [folder, desc, phys, runtime, tamingMod, seatMod, snap, heldMod] = await Promise.all(['src/server/host/headlessFolder.ts', 'src/shared/game/shardfile/outputDescriptor.ts',
  'src/shared/engine/physics/rapier.ts', 'src/server/host/headlessRuntime.ts', 'src/server/game/riding/nativeTaming.ts', 'src/server/game/riding/mountSeat.ts',
  'src/shared/engine/sim/snapshot.ts', 'src/server/game/weapons/nativeHeld.ts'].map(at));
const copied = join(engineRoot, 'public/assets/physics/rapier.wasm');
const rapierBytes = readFileSync(existsSync(copied) ? copied : join(engineRoot, 'node_modules/@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm'));
const [oldDir, newDir, rideArg = '1200'] = process.argv.slice(2);
async function preparation(dir) {
  const directory = resolve(dir), product = await folder.loadHeadlessFolder(directory), shard = product.shardfile;
  const assets = new Map(desc.outputDescriptor(shard).index.files.map(file => [file.commons === true ? `commons:${file.hash}` : file.hash, Uint8Array.from(readFileSync(join(directory, file.path)))]));
  return { shard, assets, rapier: await phys.loadRapier(rapierBytes), product };
}
const open = (prep, saved) => runtime.createNativeHeadlessResident(prep, saved, { room: true });

/** The engine's own taming pilot (test/proof/plains/tamingPilot.ts): walk at the stallion crouched, offer, take the
 *  prompt, and lean against the balance gauge while it bucks. */
// WS_LEAN=<balance gain>,<speed gain>[,<cue gain>]: the breaking lean's gains (the engine pilot's 2 and 1.1 break the
// plains stallion); a cue gain also leans into the kick the page telegraphs (`view.cue`), as a player reads the tilt
const LEAN = (process.env.WS_LEAN ?? '2,1.1').split(',').map(Number);
function pilot() {
  let breaking = false, balance = 0, speed = 0, sampled = 0;
  return (host, stallionId) => {
    const taming = tamingMod.nativeTamingOf(host), original = host.entities.get(stallionId), lead = [...host.players.values()][0];
    let x = 0, z = 0, sneak = true;
    if (taming.phase !== 'breaking') {
      const dx = original.position.x - lead.position.x, dz = original.position.z - lead.position.z, length = Math.hypot(dx, dz);
      if (length > 2.2) { x = dx / length; z = dz / length; }
      sneak = length < 8;
    }
    const now = taming.view.balance;
    let lean = Math.max(-1, Math.min(1, now * 12 + (now - balance) * 60 * 3));
    if (taming.phase !== 'breaking') { breaking = false; balance = now; speed = 0; }
    else {
      if (!breaking) { breaking = true; balance = now; speed = 0; sampled = host.state.tick; }
      if (now !== balance) { speed = (now - balance) / ((host.state.tick - sampled) / 60); balance = now; sampled = host.state.tick; }
      lean = Math.max(-1, Math.min(1, balance * LEAN[0] + speed * LEAN[1] + taming.view.cue * (LEAN[2] ?? 0)));
    }
    return [{ kind: 'player', moveX: x, moveZ: z, yaw: 0, commandVersion: 1, crouch: sneak, steer: { keyX: x, keyY: -z, stickX: 0, stickY: 0 } },
      { kind: 'script', actorId: 'nalati.taming.offer', value: 1 }, { kind: 'script', actorId: 'nalati.taming.lean', value: lean },
      ...(taming.interactable.radius > 0 ? [{ kind: 'script', actorId: 'nalati.taming.mount', value: 1 }] : [])];
  };
}
/** The ride: the stick forward and a little steer, GALLOP tapped then held, an attack press every 90 ticks, a crouch
 *  asked. WS_FIGHT: first the horse stands while the nearest wolf is held at the sabre's reach on the rider's right (1.6 m
 *  ahead, 0.9 m aside), the look pitched at it; the rider swaps to the sabre and swings every 30 ticks for 600 ticks. */
const fight = process.env.WS_FIGHT !== undefined, HOLD = 600, AHEAD = 1.6, ASIDE = 0.9, WS_ELITE = process.env.WS_STALLION === 'argymaq';
const rideTape = tick => [{ kind: 'player', commandVersion: 1, moveX: 0, moveZ: 0, yaw: tick / 400, sprint: tick % 400 > 120 || tick % 24 < 6, crouch: tick % 300 > 250,
  steer: { keyX: 0, keyY: 0, stickX: Math.sin(tick / 150) * 0.4, stickY: tick % 600 < 300 ? 1 : 0.3 } },
  ...(tick % 90 === 45 ? [{ kind: 'script', actorId: 'nalati.weapon.attack', value: 1 }] : [])];
const fightTape = tick => [{ kind: 'player', commandVersion: 1, moveX: 0, moveZ: 0, yaw: tick / 400, sprint: tick % 400 > 120 || tick % 24 < 6, crouch: tick % 300 > 250,
  steer: { keyX: 0, keyY: 0, stickX: tick < 240 ? 0 : Math.sin(tick / 150) * 0.4, stickY: tick < 240 ? 0.15 : tick % 600 < 300 ? 1 : 0.3 } },
  ...(tick % 30 === 15 ? [{ kind: 'script', actorId: 'nalati.weapon.attack', value: 1 }] : []),
  // the arsenal cycles a slot every 300 ticks, so the sabre's passes and the other slots each get a turn in the saddle
  ...(tick % 300 === 5 || tick === 125 ? [{ kind: 'script', actorId: 'nalati.weapon.swap', value: 1 }] : [])];
const holdTape = (tick, pitch) => [{ kind: 'player', commandVersion: 1, moveX: 0, moveZ: 0, yaw: tick / 400, sprint: false, crouch: false, steer: { keyX: 0, keyY: 0, stickX: 0, stickY: 0 } },
  { kind: 'script', actorId: 'nalati.look.pitch', value: pitch },
  ...(tick % 30 === 15 ? [{ kind: 'script', actorId: 'nalati.weapon.attack', value: 1 }] : []), ...(tick === 5 ? [{ kind: 'script', actorId: 'nalati.weapon.swap', value: 1 }] : [])];
const ride = tick => fight ? tick < HOLD ? null : fightTape(tick) : rideTape(tick);
/** WS_FIGHT's hold: the wolf placed at reach on this tick's look, and the look's pitch at it. */
function hold(h, wolf, tick) {
  const me = [...h.players.values()][0], yaw = tick / 400, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  if (wolf.alive) wolf.place(me.position.x + fx * AHEAD - fz * ASIDE, me.position.z + fz * AHEAD + fx * ASIDE, yaw);
  return Math.atan2(wolf.position.y + 0.4 - (me.position.y + 1.68), Math.hypot(AHEAD, ASIDE));
}
/** On foot after: forward, crouched half the time. */
const foot = tick => [{ kind: 'player', commandVersion: 1, moveX: 0, moveZ: -1, yaw: tick / 200, crouch: tick % 120 < 60, steer: { keyX: 0, keyY: 1, stickX: 0, stickY: 0 } }];
const f = n => Number(n).toFixed(6);
function row(host) {
  const lead = [...host.players.values()][0], seat = seatMod.mountSeatOf(host, lead.id), taming = tamingMod.nativeTamingOf(host);
  const bodies = [...host.entities.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([id, b]) => `${id}:${f(b.position.x)},${f(b.position.y)},${f(b.position.z)}:${f(b.hp ?? b.health?.attributes?.health ?? -1)}:${b.alive ? 1 : 0}`).join(' ');
  const view = taming.view;
  return `${host.state.tick} me ${f(lead.position.x)},${f(lead.position.y)},${f(lead.position.z)}:${f(lead.health.attributes.health)} ${lead.modes.current()}`
    + ` held ${String(lead.held)} seat ${seat?.horse?.entityId ?? '-'} w${String((host.water?.surfaceAt(seat?.body.feet.x ?? 0, seat?.body.feet.z ?? 0) ?? null) !== null)} p${f(seat?.body.panicT ?? -1)} sp${f(seat?.body.speed ?? -1)} h${f(seat?.body.heading ?? -1)} ${f(seat?.body.steed ?? -1)} ${String(seat?.body.winded)} c${Number(seat?.rider.crouching)} s${Number(seat?.rider.sprinting)}`
    + ` taming ${taming.phase} ${String(view.round)} ${f(view.balance)} ${String(view.trust)} ${taming.companion?.entityId ?? '-'} | ${bodies}`;
}
/** Plays the whole proof on one product; `saveAt` (a breaking tick, or `ride:<tick>`) also saves there, restores (into
 *  `into`, this product by default), and plays the restored world in step to the end. */
async function play(prep, saveAt, into = prep) {
  const resident = await open(prep), { host } = resident, rows = [], events = [];
  const listen = (h, into) => {
    h.events.on('damage.dealt', ({ req, killed }) => { into.push(`${h.state.tick} blow ${req.source === 'env' ? 'env' : String(req.source.id)}>${String(req.target?.id ?? '?')} ${f(req.amount)}${killed ? ' killed' : ''}`); }, h.scope);
    h.events.on('actor.died', ({ actor }) => { into.push(`${h.state.tick} died ${String(actor.id)}`); }, h.scope);
  };
  listen(host, events);
  // WS_STALLION=argymaq: break the argymaq's herd stallion instead of the plains herd's
  const stallion = [...host.entities.values()].find(a => a.kind === (process.env.WS_STALLION ?? 'horse') && a.variant === 'stallion');
  const lead = [...host.players.values()][0], sx = stallion.position.x + 2, sz = stallion.position.z;
  lead.position.set(sx, host.groundHeightAt(sx, sz) + 0.05, sz); lead.motor.resetAt(lead.position);
  const drive = pilot(), id = stallion.entityId;
  let restored, restoredRows = [], breakingTicks = 0, savedTick = -1, bondTick = -1;
  const step = commands => { resident.step(commands); rows.push(row(host)); if (restored !== undefined) { restored.step(commands); restoredRows.push(row(restored.host)); } };
  const save = async () => { savedTick = host.state.tick; restored = await open(into, snap.serializeSimSnapshot(snap.snapshotSimHostBytes(host))); restoredRows = []; listen(restored.host, []); };
  // WS_STALLION=argymaq: the elite's herd takes no offer until its stallion is beaten (under a quarter of its hp, the
  // herd's own rule), so the pilot first fights it: held at the sabre's reach as WS_FIGHT holds the wolf, a swing every
  // 30 ticks, until it drops under the quarter; then the taming pilot walks at it, takes the prompt and leans
  let beatTicks = WS_ELITE ? 0 : -1, waited = 0;
  for (let tick = 0; tick < Number(process.env.WS_TAME_TICKS ?? 40000) && tamingMod.nativeTamingOf(host).phase !== 'bonded'; tick++) {
    if (tamingMod.nativeTamingOf(host).phase === 'breaking') breakingTicks++;
    if (beatTicks >= 0 && stallion.alive && stallion.hp >= stallion.maxHp * 0.25) {
      const pitch = hold(host, stallion, beatTicks);
      if (restored !== undefined) hold(restored.host, restored.host.entities.get(id), beatTicks);
      step(holdTape(beatTicks++, pitch)); continue;
    }
    // WS_WAIT: the pilot stands that many ticks once the stallion is beaten (the kicks' draws follow the tick it mounts)
    if (beatTicks > 0 && waited++ < Number(process.env.WS_WAIT ?? 0)) { step(holdTape(beatTicks, 0).map(c => c.kind === 'player' ? c : { ...c, value: 0 }).filter(c => c.kind === 'player')); continue; }
    if (beatTicks > 0) { console.log(`beaten after ${String(beatTicks)} fight ticks at tick ${String(host.state.tick)}, hp ${f(stallion.hp)}/${f(stallion.maxHp)}`); beatTicks = -1; }
    step(drive(host, id));
    if (process.env.WS_TRACE !== undefined && restored === undefined) { const t = tamingMod.nativeTamingOf(host); if (t.phase === 'breaking' && host.state.tick % 10 === 0 || t.phase !== (play.last ?? t.phase)) console.log(`${String(host.state.tick)} ${t.phase} r${String(t.view.round)} b${f(t.view.balance)} d${String(t.view.danger)} tr${String(t.view.trust)} hp${f(stallion.hp)}`); play.last = t.phase; }
    if (saveAt !== undefined && restored === undefined && breakingTicks === saveAt) await save();
  }
  bondTick = host.state.tick;
  if (process.env.WS_PROBE_HELD !== undefined) {
    const me = [...host.players.values()][0], kinds = new Map(); for (const a of host.entities.values()) kinds.set(a.kind, (kinds.get(a.kind) ?? 0) + 1);
    console.log(`held probe: arms ${String(heldMod.heldArmsOf(host) !== undefined)} held ${String(me.held)} kinds ${JSON.stringify([...kinds])}`);
  }
  // the fight from the saddle: the nearest wolf to the bonded rider, held at the sabre's reach
  const nearestWolf = h => { const me = [...h.players.values()][0]; return [...h.entities.values()].filter(a => a.alive && a.kind === 'wolf')
    .sort((p, q) => Math.hypot(p.position.x - me.position.x, p.position.z - me.position.z) - Math.hypot(q.position.x - me.position.x, q.position.z - me.position.z))[0]; };
  const wolfId = fight ? nearestWolf(host)?.entityId : undefined;
  const signals = new Map([[200, { name: 'lightning', d: 20 }], [520, { name: 'scare', d: 8 }], [800, { name: 'rider-bitten', d: 1 }]]);
  for (let tick = 0; tick < Number(rideArg); tick++) {
    const signal = signals.get(tick);
    if (signal !== undefined) for (const h of [host, restored?.host]) if (h !== undefined) {
      const me = [...h.players.values()][0]; h.events.emit('creature.signal', { name: signal.name, x: me.position.x + signal.d, z: me.position.z - signal.d });
    }
    if (typeof saveAt === 'string' && restored === undefined && saveAt === `ride:${tick}`) await save();
    const tape = ride(tick);
    if (tape !== null) { step(tape); continue; }
    // the hold: each world places its own wolf (the same body by id) and pitches at it
    const pitch = hold(host, host.entities.get(wolfId), tick);
    if (restored !== undefined) hold(restored.host, restored.host.entities.get(wolfId), tick);
    step(holdTape(tick, pitch));
  }
  for (let tick = 0; tick < 300; tick++) step(foot(tick));
  const last = row(host).split(' | ')[0];
  resident.dispose(); restored?.dispose();
  return { rows, events, restoredRows, breakingTicks, savedTick, bondTick, last };
}
const firstDiffer = (a, b) => a.findIndex((r, i) => r !== b[i]);
console.log(`engine ${engineSha}`);
const [oldPrep, newPrep] = [await preparation(oldDir), await preparation(newDir)];
const a = await play(oldPrep), b = await play(newPrep, 250);
/** The first product's save, restored in the second, against the first's own rows. */
const across = async (saveAt, label) => {
  const c = await play(oldPrep, saveAt, newPrep), tail = c.rows.slice(c.rows.length - c.restoredRows.length), at = firstDiffer(tail, c.restoredRows);
  console.log(`old save at ${label} (tick ${c.savedTick}) restored in new: ${c.restoredRows.length} rows after; ${at === -1 ? 'identical' : `first differ at ${at}:\n ${tail[at]?.slice(0, 400)}\n ${c.restoredRows[at]?.slice(0, 400)}`}`);
};
console.log(`old: ${a.rows.length} ticks, breaking ${a.breakingTicks}, bonded at ${a.bondTick}, ${a.events.length} events; last ${a.last}`);
console.log(`new: ${b.rows.length} ticks, breaking ${b.breakingTicks}, bonded at ${b.bondTick}, ${b.events.length} events; last ${b.last}`);
const at1 = firstDiffer(a.rows, b.rows);
console.log(at1 === -1 && a.rows.length === b.rows.length ? 'every tick: identical' : `first differ at row ${at1}:\n old ${a.rows[at1]?.slice(0, 600)}\n new ${b.rows[at1]?.slice(0, 600)}`);
{
  // every row that differs, split into the player's own part and the bodies
  const differ = a.rows.map((r, i) => [i, r, b.rows[i]]).filter(([, x, y]) => x !== y);
  const me = differ.filter(([, x, y]) => x.split(' | ')[0] !== y?.split(' | ')[0]).length, bodies = differ.filter(([, x, y]) => x.split(' | ')[1] !== y?.split(' | ')[1]).length;
  const most = Math.max(0, ...differ.map(([, x, y]) => { const p = x.split(' ')[2].split(':')[0].split(',').map(Number), q = (y ?? '').split(' ')[2]?.split(':')[0].split(',').map(Number) ?? p; return Math.hypot(p[0] - q[0], p[2] - q[2]); }));
  if (differ.length > 0 && process.env.WS_SHOW !== undefined) for (let i = Math.max(0, differ[0][0] - 3); i < differ[0][0]; i++) console.log(`  before ${a.rows[i].split(' | ')[0]}`);
  for (const [i, x, y] of differ.slice(0, Number(process.env.WS_SHOW ?? 0))) {
    const xs = x.split(' '), ys = (y ?? '').split(' ');
    console.log(`  tick ${i + 1}: ${xs.map((t, k) => t === ys[k] ? null : `${t} -> ${ys[k]}`).filter(t => t !== null).slice(0, 6).join('; ')}`);
  }
  console.log(`rows differing: ${differ.length} (player part ${me}, bodies ${bodies}); ticks ${differ.length === 0 ? '-' : `${differ[0][0] + 1}..${differ.at(-1)[0] + 1}`}; most player drift ${most.toFixed(4)} m`);
}
const ev = firstDiffer(a.events, b.events);
console.log(ev === -1 && a.events.length === b.events.length ? `events: identical (${a.events.length}: ${a.events.join('; ')})` : `events: first differ at #${ev}: old ${a.events[ev]} new ${b.events[ev]}`);
const tail = b.rows.slice(b.rows.length - b.restoredRows.length), rs = firstDiffer(tail, b.restoredRows);
console.log(`restore at breaking tick 250 (tick ${b.savedTick}): ${b.restoredRows.length} rows after; ${rs === -1 ? 'identical' : `first differ at ${rs}:\n ${tail[rs]?.slice(0, 400)}\n ${b.restoredRows[rs]?.slice(0, 400)}`}`);
const own = a.events.filter(e => / blow actor\.player>/u.test(e));
console.log(`blows from the player: ${own.length}, damage ${own.reduce((sum, e) => sum + Number(e.split(' ')[3]), 0)}`);
if (process.env.WS_ACROSS !== undefined) { await across(250, 'breaking tick 250'); await across(`ride:${fight ? 300 : 700}`, `ride tick ${fight ? 300 : 700}`); }
