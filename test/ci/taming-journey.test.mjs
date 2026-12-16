// J186 Ring 2, CI only, never a hook. The Nalati taming leg on the built
// output: from spawn over the Kunes bridge and down the south bank's
// shelves to the horse plains, then the stallion stalked, offered to,
// mounted at its own prompt and ridden through its five bucking rounds until
// it bonds. Only the inputs the page sends drive it (running, crouch, the
// offer hold, lean and the mount press). No flag, pose, trust or taming state
// is written; the rider reads where the stallion stands and the HUD's alert
// and balance gauges, as a player's eyes do. About 6,500 ticks.
// The mounted leg goes on from the same saddle (meta BUILD-MAX NAL-2): the
// bonded tulpar is galloped west to the kokpar field on the reins alone, the
// goat snatched from the middle at speed and carried into a tai-qazan. The
// round is the shard's own chapter story, installed on the host as the
// standalone server's cell world installs it.
import '@wildshard/sdk/headless/scripts/sim-node-loader.mjs';
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

const { loadHeadlessFolder } = await import('@wildshard/sdk/headless/host/headlessFolder');
const { openWorld } = await import('@wildshard/sdk/internal/engine/host/openWorld');
const { outputDescriptor } = await import('@wildshard/sdk/headless/game/shardfile/outputDescriptor');
const { serverReadsFile } = await import('@wildshard/format/serverReads');
const { loadRapier } = await import('@wildshard/sdk/headless/physics/rapier');
const { nativeTamingOf } = await import('@wildshard/sdk/internal/engine/game/riding/nativeTaming');
const { mountedPlayerOf } = await import('@wildshard/sdk/internal/engine/game/riding/native');
const { questBooks } = await import('@wildshard/sdk/internal/engine/quest/players');
const { shardRows } = await import('@wildshard/sdk/internal/engine/sim/shardRows');
const { createSimSnapshotSerializer, snapshotSimHostBytes } = await import('@wildshard/sdk/headless/sim/snapshot');
const exactEngine = process.env.NALATI_ENGINE_CANDIDATE;
import { engineRequire } from '@wildshard/sdk/headless';

// The taming controls the page sends (server/taming.json inputs): hold offer, lean, press mount at the prompt.
const OFFER = 'nalati.taming.offer', LEAN = 'nalati.taming.lean', MOUNT = 'nalati.taming.mount';
// Over the Kunes on the timber bridge (walk-routes.json `bridge`), then the south bank's traversable shelves to the
// plains; the straight line down the bank is too steep to walk.
const BRIDGE = [[0, 216], [0, 200], [0, 190], [0, 183], [0, 170], [0, 158], [0, 150], [0, 146]];
const BANK = [[1, 146], [23, 146], [27, 142], [29, 142], [30, 141], [39, 141], [40, 140], [45, 140], [46, 139], [53, 139], [54, 138],
  [55, 138], [57, 136], [57, 134], [56, 133], [40, 133], [36, 129], [32, 129], [30, 127], [15, 127], [13, 125], [11, 125], [8, 122],
  [8, 119], [9, 118], [22, 118], [25, 115], [33, 115], [35, 113], [44, 113], [48, 109], [49, 109], [50, 108], [55, 108], [57, 106],
  [57, 105], [55, 103], [38, 103], [35, 100], [28, 100], [23, 95], [18, 95], [17, 94], [15, 94], [14, 93], [14, 90], [17, 87],
  [19, 87], [20, 86], [22, 86], [23, 85], [25, 85], [30, 80], [31, 80], [32, 79], [33, 79], [36, 76], [37, 76], [68, 45]];
const TAMING_TICKS = 12_000;
// Crouch inside this range of the stallion, and stand still while its alert reads above HOLD.
const CREEP = 25, HOLD = 40;
// The kokpar round's allowance. The rider gallops straight at the far tai-qazan's centre, as a player does: its stone
// rim stops the horse 3.61 m out, so the drop must reach past the rim (behaviour/kokpar.as; product-coverage KOK-1).
const KOKPAR_TICKS = 4_000;

// The room's world (HS1) ticks Nalati's king, patrols and every solid: the tame takes about 110 s on a CI runner.
export async function earnTameKokparTitan(t, finish) {
  const started = performance.now(), directory = resolve('out/nalati-grasslands'), product = await loadHeadlessFolder(directory), shard = product.shardfile;
  const descriptor = outputDescriptor(shard); assert.ok(descriptor, 'The built shard must pass admission');
  const assets = new Map(descriptor.index.files.filter(file => serverReadsFile(file, shard.terrain?.collider) && (file.name === undefined || file.kind === 'wasm' || file.kind === 'tile'))
    .map(file => [file.commons === true ? `commons:${file.hash}` : file.hash, readFileSync(join(directory, file.path))]));
  const rapier = await loadRapier(readFileSync(engineRequire.resolve('@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm')));
  const runtimeInput = { shard, assets, product, rapier }, world = await openWorld(runtimeInput, { room: true }), { resident } = world, { host } = resident;
  if (exactEngine) assert.match(exactEngine, /^[a-f0-9]{40}$/u);
  const stages = { tame: false, programs: false, kokpar: false, titan: false }, continuations = [];
  const serializer = exactEngine ? createSimSnapshotSerializer() : null;
  const report = { complete: false, engine: exactEngine, scope: 'earned-mounted-continuation', fullRewardsQualified: false, stages, continuations };
  let pending = null;
  const beginContinuation = async (label, saved) => {
    if (!exactEngine) return;
    assert.equal(pending, null, 'Every prior continuation must finish');
    const wire = saved ?? serializer.serialize(snapshotSimHostBytes(host));
    const back = await openWorld(runtimeInput, { room: true, snapshot: wire });
    try {
      assert.equal(serializer.serialize(snapshotSimHostBytes(back.host)) === wire, true, `${label}: immediate whole save is exact`);
      pending = { label, world: back, left: 5, tick: host.state.tick };
    } catch (error) { back.dispose(); throw error; }
  };
  const step = commands => {
    resident.step(commands);
    if (pending === null) return;
    pending.world.resident.step(commands);
    assert.deepEqual(pending.world.resident.effects, resident.effects, `${pending.label}: effects continue exactly`);
    assert.equal(serializer.serialize(snapshotSimHostBytes(pending.world.host)) === serializer.serialize(snapshotSimHostBytes(host)), true,
      `${pending.label}: every actual suffix continues exactly`);
    if (--pending.left !== 0) return;
    continuations.push({ label: pending.label, tick: pending.tick, suffix: 5, immediateWholeSave: true, suffixWholeSave: true, effectsExact: true });
    pending.world.dispose(); pending = null;
  };
  try {
    const taming = nativeTamingOf(host), mounted = mountedPlayerOf(host); assert.ok(taming); assert.ok(mounted);
    const player = [...host.players.values()][0]; assert.ok(player);
    await t.test('taming', () => {
    const stallion = [...host.entities.values()].find(actor => actor.kind === 'horse' && actor.variant === 'stallion'); assert.ok(stallion, 'The plains must hold a wild stallion');
    assert.ok(Math.hypot(player.position.x - shard.spawn.x, player.position.z - shard.spawn.z) < 0.5, 'The journey starts at the shard spawn');
    // Run (the page's sprint) to each point in turn; a point not reached in its allowance fails the route there.
    for (const [x, z] of [...BRIDGE, ...BANK]) {
      const allowance = Math.max(300, Math.ceil(Math.hypot(x - player.position.x, z - player.position.z) * 60));
      let reached = false;
      for (let tick = 0; tick < allowance && !reached; tick++) {
        const dx = x - player.position.x, dz = z - player.position.z, distance = Math.hypot(dx, dz);
        if (distance < 0.25) { reached = true; break; }
        step([{ kind: 'player', moveX: dx / distance, moveZ: dz / distance, yaw: Math.atan2(-dx, -dz), commandVersion: 1, sprint: true,
          steer: { keyX: 0, keyY: 1, stickX: 0, stickY: 0 } }]);
      }
      assert.ok(reached, `The walk to the plains is blocked at ${x}, ${z}: ${player.position.x}, ${player.position.z}`);
    }
    const walkTicks = host.state.tick, tamed = [];
    assert.equal(player.motor.snapshot().result.grounded, true);
    assert.equal(taming.phase, 'wild'); assert.equal(taming.interactable.radius, 0, 'Walking to the plains earns no prompt');
    // Stalk: run at the stallion, crouch as it comes near and freeze while it is alert, hold the offer, press mount once
    // its prompt shows. Ride: lean against the balance gauge and its drift, read at the gauge's own 10 Hz.
    let promptTick = -1, breakingTick = -1, rounds = 0, throws = 0, balance = 0, speed = 0, sampled = 0, riding = false;
    for (let tick = 0; tick < TAMING_TICKS && taming.phase !== 'bonded'; tick++) {
      let moveX = 0, moveZ = 0, crouch = true, lean = 0;
      const gauge = taming.view.balance;
      if (taming.phase !== 'breaking') {
        if (riding) { riding = false; throws++; }
        const dx = stallion.position.x - player.position.x, dz = stallion.position.z - player.position.z, distance = Math.hypot(dx, dz);
        crouch = distance < CREEP;
        if (distance > 2.2 && !(crouch && taming.view.alert > HOLD)) { moveX = dx / distance; moveZ = dz / distance; }
      } else {
        if (!riding) { riding = true; balance = gauge; speed = 0; sampled = host.state.tick; }
        if (gauge !== balance) { speed = (gauge - balance) / ((host.state.tick - sampled) / 60); balance = gauge; sampled = host.state.tick; }
        // Use the same gain as the headless taming pilot. The faster correction
        // overshoots on engine 0.1.44's five-round trace.
        lean = Math.max(-1, Math.min(1, balance * 2 + speed * 1.1));
        rounds = Math.max(rounds, taming.view.round ?? 0);
      }
      const prompt = taming.interactable.radius > 0;
      if (prompt && promptTick < 0) promptTick = host.state.tick;
      if (taming.phase === 'breaking' && breakingTick < 0) breakingTick = host.state.tick;
      step([{ kind: 'player', moveX, moveZ, yaw: 0, commandVersion: 1, crouch, steer: { keyX: moveX, keyY: -moveZ, stickX: 0, stickY: 0 } },
        { kind: 'script', actorId: OFFER, value: 1 }, { kind: 'script', actorId: LEAN, value: lean },
        ...(prompt ? [{ kind: 'script', actorId: MOUNT, value: 1 }] : [])]);
      tamed.push(...resident.effects);
    }
    // HS1: the room's world files the tame feat (data/feats.json) once, and taming invents no other fact.
    assert.deepEqual(tamed.map(effect => effect.kind === 'fact' ? effect.name : effect.kind), ['nalati.feat.tame'], 'Taming files its feat once');
    assert.ok(promptTick > walkTicks, 'The stalk must earn the stallion\'s prompt');
    assert.ok(breakingTick >= promptTick, 'The mount press at the prompt starts the breaking');
    assert.equal(taming.phase, 'bonded', `The stallion must bond within ${TAMING_TICKS} ticks: ${taming.snapshot()}`);
    assert.equal(rounds, 5, 'The rider sits all five bucking rounds');
    assert.equal(taming.companion?.variant, 'tulpar'); assert.equal(mounted.horse, taming.companion, 'The bonded horse carries its rider');
    assert.equal(stallion.alive, true); assert.equal(stallion.position.y, -1e4, 'The wild stallion leaves the plains');
    const flags = [...host.flags.all];
    // HS1: the room's world runs the story, so the bond itself files `tamed:horse` (chapterStory qBonded); the tulpar quest
    // still waits for its giver.
    assert.ok(flags.includes('tamed:horse'), 'The bond files tamed:horse'); assert.ok(!flags.includes('quest:tulpar'), `Taming alone never grants quest:tulpar: ${flags}`);
    stages.tame = true;
    console.log(`taming-journey ${JSON.stringify({ walkTicks, promptTick, breakingTick, bondedTick: host.state.tick, throws, elapsedMs: Math.round(performance.now() - started) })}`);
    });
    await t.test('every program row names a module the shard file ships', () => {
      // The held bow fires the kokpar row (the build swaps its own into data/mountedLoadout.json's reward; boot/bowVariant.json): a kokpar
      // change that leaves it behind ships a bow naming a module the shard file no longer has (KOK-1 review).
      const json = readdirSync(directory, { recursive: true }).filter(name => name.endsWith('.json')).map(name => readFileSync(join(directory, name), 'utf8'));
      // By hash: the Titan's combined row names its module under wasm/ while the bytes ship as a bin blob.
      const named = new Set(json.flatMap(text => [...text.matchAll(/blobs\/wasm\/([0-9a-f]{64})\.wasm/gu)].map(match => match[1])));
      const shipped = new Set(descriptor.index.files.map(file => file.hash));
      assert.ok(named.size > 0, 'The shard file names its program modules');
      for (const hash of named) assert.ok(shipped.has(hash), `module ${hash} is named but not shipped`);
      stages.programs = true;
    });
    await t.test('mounted: the tulpar wins a kokpar round', async () => {
      assert.equal(taming.phase, 'bonded', 'The mounted leg rides the bonded tulpar');
      // HS1: the room's world runs Nalati's story and kokpar on the server; nothing is installed by hand.
      const begun = performance.now();
      // HA19 (`quests` on): the carried goat is the quest table's carriedProps row, where quests/carried.json stood
      const book = questBooks(host).lead, carried = product.section('quests/quests').quests.carriedProps[0].carried;
      const [home, goals] = [carried.home, carried.goals];
      // The reins: stick forward to go, stick sideways to turn, sprint to gallop; the yaw is the camera behind the horse.
      const reins = (forward, turn, sprint) => ({ kind: 'player', moveX: 0, moveZ: 0, yaw: mounted.body.heading - Math.PI, commandVersion: 1, sprint,
        steer: { keyX: 0, keyY: 0, stickX: Math.max(-1, Math.min(1, turn)), stickY: forward } });
      const toward = (x, z, brakes) => {
        const p = player.position, target = Math.atan2(x - p.x, z - p.z), delta = Math.atan2(Math.sin(mounted.body.heading - target), Math.cos(mounted.body.heading - target));
        const brake = brakes && Math.abs(delta) > .9 && mounted.body.speed > 4;
        return { distance: Math.hypot(x - p.x, z - p.z), command: reins(brake ? -.3 : Math.abs(delta) > .9 ? 0 : 1, brake ? 0 : delta * 2.5, !brake) };
      };
      // The field is a line: one tai-qazan, the goat in the middle, the other tai-qazan. Line up beyond the near one, then
      // gallop the line through the goat into the far one without slowing: a slow rider has the goat snatched back.
      const [near, far] = goals.toSorted((a, b) => Math.hypot(a.x - player.position.x, a.z - player.position.z) - Math.hypot(b.x - player.position.x, b.z - player.position.z));
      // A run-up point further back on the same line first, so the rider meets the line-up already facing along it: from the
      // room's tame spot (HS1) a gallop straight at the line-up arrives side-on and swings wide of the goat.
      const runUp = { x: home.x + (near.x - home.x) * 2.4, z: home.z + (near.z - home.z) * 2.4 };
      const lineUp = { x: home.x + (near.x - home.x) * 1.6, z: home.z + (near.z - home.z) * 1.6 };
      // Aim through the far tai-qazan's centre; its rim stops the horse there, and the drop must still land.
      const along = Math.hypot(far.x - home.x, far.z - home.z), dx = (far.x - home.x) / along, dz = (far.z - home.z) / along;
      const past = { x: far.x + dx * 8, z: far.z + dz * 8 };
      // Where the goat stands for this rider, as the page reads it off the owned rows: 0 home, 1 carried, 2 + a goal.
      const goat = () => { const out = new Map(); shardRows(host).owned.get('story')?.(player.id, out); return out.get('story.prop') ?? 0; };
      const start = host.state.tick;
      let pickupTick = -1, wonTick = -1, topSpeed = 0, stage = 0, snatched = 0, closest = Infinity;
      for (let tick = 0; tick < KOKPAR_TICKS && wonTick < 0; tick++) {
        assert.equal(mounted.mounted, true, 'The rider stays in the saddle');
        assert.equal(mounted.horse, taming.companion, 'The bonded tulpar carries the rider throughout');
        const held = goat();
        if (stage < 2) { const at = stage === 0 ? runUp : lineUp, leg = toward(at.x, at.z, true); if (leg.distance < 4) stage++; step([leg.command]); }
        else step([toward(past.x, past.z, false).command]);
        assert.deepEqual(resident.effects, [], 'The ride invents no quest facts');
        topSpeed = Math.max(topSpeed, mounted.body.speed);
        const horse = taming.companion.position; closest = Math.min(closest, Math.hypot(horse.x - far.x, horse.z - far.z));
        const now = goat();
        if (now === 1 && held !== 1 && pickupTick < 0) { pickupTick = host.state.tick; await beginContinuation('kokpar goat carried'); }
        if (now === 0 && held === 1) { snatched++; stage = 0; }
        if (book.flags.has('won:kokpar')) wonTick = host.state.tick;
      }
      assert.ok(pickupTick > start, `The tulpar must reach the goat and snatch it: ${player.position.x}, ${player.position.z}`);
      assert.ok(wonTick > pickupTick, `The goat must land in a tai-qazan within ${KOKPAR_TICKS} ticks: ${player.position.x}, ${player.position.z}, horse ${closest.toFixed(2)} m from the far centre at closest`);
      assert.ok(topSpeed >= 11, 'The kokpar is won at a gallop');
      assert.ok(goat() >= 2, 'The goat rests in a tai-qazan'); assert.equal(snatched, 0, 'No rider snatches the goat back');
      stages.kokpar = true;
      console.log(`kokpar ${JSON.stringify({ startTick: start, pickupTick, wonTick, topSpeed: Math.round(topSpeed * 10) / 10, closest: Math.round(closest * 100) / 100, snatched, goat: goat(), elapsedMs: Math.round(performance.now() - begun) })}`);
    });
    await t.test('mounted: the earned tulpar wakes the Storm Titan', async () => {
      const { openArenaOf } = await import('@wildshard/sdk/internal/engine/game/boss/openArenaNative');
      const { actRoutes } = await import('@wildshard/sdk/internal/engine/sim/actRoutes');
      const { createSimSnapshotSerializer, snapshotSimHostBytes } = await import('@wildshard/sdk/headless/sim/snapshot');
      // HA18: with `titan` on the Titan is an encounter brain and the old fight's owner (`openArenaOf`) stands only on
      // an off build. Both answer the reads below: `nalati.titan` (the boss), the tie route, and the lines (the brain's
      // in its host half, `nalati.titan.host`).
      const arena = openArenaOf(host), brain = arena === undefined;
      const state = () => JSON.parse(host.adapters.get('nalati.titan').snapshot());
      const lines = () => brain ? JSON.parse(host.adapters.get('nalati.titan.host').snapshot()).toasts : state().toasts;
      const toward = (x, z) => {
        const dx = x - player.position.x, dz = z - player.position.z, distance = Math.hypot(dx, dz);
        const target = Math.atan2(dx, dz), delta = Math.atan2(Math.sin(mounted.body.heading - target), Math.cos(mounted.body.heading - target));
        const brake = Math.abs(delta) > .9 && mounted.body.speed > 4;
        return { distance, command: { kind: 'player', moveX: 0, moveZ: 0, yaw: mounted.body.heading - Math.PI,
          commandVersion: 1, sprint: !brake && distance > 12,
          steer: { keyX: 0, keyY: 0, stickX: brake ? 0 : Math.max(-1, Math.min(1, delta * 2.5)), stickY: brake ? -.3 : Math.abs(delta) > .9 ? 0 : 1 } } };
      };
      // From the real kokpar goal, the bowl's west side and the walkable
      // west approach to the cairn pad. Slow for turns and the final prompt.
      for (const [x, z] of [[-70, 30], [-50, 25], [-40, 0], [-40, -15], [-40, -25], [-35, -25], [-30, -25], [-28, -35], [-26.4, -42]]) {
        let reached = false;
        for (let tick = 0; tick < 2000; tick++) {
          const leg = toward(x, z);
          if (leg.distance < (z === -42 ? 2 : 5)) { reached = true; break; }
          step([leg.command]);
          assert.equal(mounted.mounted, true, 'The earned tulpar carries the rider to the cairn');
        }
        assert.ok(reached, `Mounted approach blocked at ${x}, ${z}: ${player.position.toArray()}`);
      }
      const stop = () => ({ kind: 'player', moveX: 0, moveZ: 0, yaw: mounted.body.heading - Math.PI,
        commandVersion: 1, steer: { keyX: 0, keyY: 0, stickX: 0, stickY: -.3 } });
      for (let tick = 0; tick < 120; tick++) step([stop()]);
      assert.equal(state().boss.state, 'dormant');
      // The single-player page's Storm setting, through its installed
      // climate input route. The first natural storm is 12–18 game minutes
      // away; the test sets no private weather, flags or encounter fields.
      const routes = actRoutes(host); assert.ok(routes.climate);
      routes.climate({ op: 'mode', name: 'storm', at: -1 });
      const press = { kind: 'script', actorId: 'nalati.titan.use', value: 1 };
      if (brain) {
        // the brain's law ties only in a storm, at the strip's prompt (the arena anchor, 3 m north of the cairn): the
        // rider walks the last metres to it pressing, as a player holds the prompt, until the storm comes and it ties
        let tied = false;
        for (let tick = 0; tick < 1200 && !tied; tick++) {
          const leg = toward(-30, -42);
          step([leg.distance < 2.5 ? stop() : { ...leg.command, sprint: false }, press]); tied = routes.tied();
        }
        assert.equal(tied, true, 'The mounted prompt earns the tied encounter in the storm');
      } else {
        for (let tick = 0; tick < 600 && !arena.storm(); tick++) step([stop()]);
        assert.equal(arena.storm(), true, 'The admitted Storm setting produces actual storm weather');
        step([stop(), press]);
        assert.equal(routes.tied(), true, 'The mounted prompt earns the tied encounter');
      }
      for (let tick = 0; tick < 120 && state().boss.state === 'armed'; tick++) step([stop()]);
      assert.equal(state().boss.state, 'intro', 'The real strip press starts the Titan intro');
      assert.ok(lines().includes('The strip snaps in the wind — JEL ATA wakes'));
      assert.equal(state().boss.saved.defeated, false);
      assert.equal(state().boss.saved.rewardTaken, false, 'Waking the Titan does not grant Naizagai or the saddle');
      // Record an actual uninterrupted checkpoint/suffix for the separate
      // engine diagnostic, on request. The normal test keeps every input
      // and assertion; recording never makes a failing restore pass.
      const writer = createSimSnapshotSerializer();
      try {
        const start = writer.serialize(snapshotSimHostBytes(host)), commands = [], effects = [];
        await beginContinuation('mounted Titan intro', start);
        for (let tick = 0; tick < 5; tick++) { const input = [stop()]; commands.push(input); step(input); effects.push([...resident.effects]); }
        assert.equal(state().boss.state, 'intro');
        if (process.env.TITAN_CHECKPOINT) {
          writeFileSync(process.env.TITAN_CHECKPOINT, JSON.stringify({ start, commands, effects, expected: writer.serialize(snapshotSimHostBytes(host)) }));
        }
      } finally { writer.dispose(); }
      stages.titan = true;
      console.log(`titan mounted: intro earned at tick ${host.state.tick}`);
    });
    if (finish !== undefined) {
      assert.ok(exactEngine, 'Full reward qualification requires the exact candidate runtime');
      report.titanRewards = await finish(world, runtimeInput);
      report.fullRewardsQualified = true;
    }
    if (exactEngine) {
      assert.equal(pending, null, 'The final continuation finishes');
      assert.equal(continuations.length, 2, 'Both genuinely earned mounted checkpoints resume');
      assert.ok(Object.values(stages).every(Boolean), 'Every original stage passes');
      report.complete = true;
    }
  } catch (error) { report.error = error instanceof Error ? error.message : String(error); throw error;
  } finally {
    try {
      if (exactEngine) {
        const receiptDirectory = process.env.NALATI_JOURNEY_DIR ?? 'tmp/nalati-journeys'; mkdirSync(receiptDirectory, { recursive: true });
        writeFileSync(join(receiptDirectory, 'mounted-continuation.json'), JSON.stringify({ ...report, seconds: (performance.now() - started) / 1000 }, null, 2) + '\n');
      }
    } finally { pending?.world.dispose(); serializer?.dispose(); world.dispose(); }
  }
}

if (process.env.NALATI_FULL_REWARDS !== '1') test('nalati-grasslands: a stallion tamed on real inputs, then ridden to a kokpar win and the Titan', { timeout: 240_000 }, t => earnTameKokparTitan(t));
