// J186 Ring 2, CI only, never a hook. The Nalati stealth leg on the built
// output (meta BUILD-MAX NAL-3), re-pinned onto the room's senses (HOST-AUDIT
// ha20-2): from spawn through the camp gate into the feather-grass field.
// Since the senses port (dd74087) Nalati hides on `actors/senses`: one `field`
// cover over the baked grass, taken crouched, not while sprinting. The page's
// old stealth law and its Hidden HUD stand down there, and `stealth` on ships
// no `player/stealth` rows, so the leg asks the room's senses, as an ambush
// does: crouched in the camp is not hidden, standing in the grass is not,
// holding crouch in it is (unseen at any range), standing up is not, and crouched again out of the grass is not. The herd's Noticed and
// Detected were that old law's HUD states; no senses-shard page draws them.
// Only the inputs the page sends drive it (moves, crouch held, sprint).
import '@wildshard/sdk/headless/scripts/sim-node-loader.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';

const { loadHeadlessFolder } = await import('@wildshard/sdk/headless/host/headlessFolder');
const { openWorld } = await import('@wildshard/sdk/internal/engine/host/openWorld');
const { outputDescriptor } = await import('@wildshard/sdk/headless/game/shardfile/outputDescriptor');
const { serverReadsFile } = await import('@wildshard/format/serverReads');
const { loadRapier } = await import('@wildshard/sdk/headless/physics/rapier');
import { engineRequire } from '@wildshard/sdk/headless';
// The sdk exports no senses view yet: the room's own module, by the engine package's path (the module openWorld installs).
const { hostWorldSenses } = await import(pathToFileURL(engineRequire.resolve('./src/server/game/shardfile/worldSenses.ts')).href);

// From spawn through the camp gate to the feather grass (the engine's native stealth proof walks the same line).
const INTO_GRASS = [[20, 216], [40, 218], [60, 214], [66, 209.5], [60, 205], [45, 205], [34, 198]];
const OUT_OF_GRASS = [[45, 205], [60, 205], [66, 209.5]];

test('nalati-grasslands: hidden in the feather grass on the room\'s senses, on real inputs', { timeout: 180_000 }, async () => {
  const started = performance.now(), directory = resolve('out/nalati-grasslands'), product = await loadHeadlessFolder(directory), shard = product.shardfile;
  const descriptor = outputDescriptor(shard); assert.ok(descriptor, 'The built shard must pass admission');
  const assets = new Map(descriptor.index.files.filter(file => serverReadsFile(file, shard.terrain?.collider) && (file.name === undefined || file.kind === 'wasm' || file.kind === 'tile'))
    .map(file => [file.commons === true ? `commons:${file.hash}` : file.hash, readFileSync(join(directory, file.path))]));
  const rapier = await loadRapier(readFileSync(engineRequire.resolve('@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm')));
  const { resident } = await openWorld({ shard, assets, product, rapier }, { room: true }), { host } = resident;
  try {
    const senses = hostWorldSenses(host); assert.ok(senses, 'Nalati declares actors/senses, so the room carries its stealth');
    const [grass] = senses.rows.cover ?? [];
    assert.ok(grass && grass.kind === 'field' && grass.crouch && grass.notice === 0 && grass.except?.includes('sprinting'), 'One field cover: crouched, unseen, not sprinting');
    const player = [...host.players.values()][0]; assert.ok(player);
    assert.ok(Math.hypot(player.position.x - shard.spawn.x, player.position.z - shard.spawn.z) < 0.5, 'The leg starts at the shard spawn');
    const hidden = () => senses.cover(player) !== undefined;
    const step = command => { resident.step(command === undefined ? [] : [command]); assert.deepEqual(resident.effects, [], 'Stealth invents no quest facts'); };
    const still = (fields = {}) => ({ kind: 'player', moveX: 0, moveZ: 0, yaw: 0, commandVersion: 1, steer: { keyX: 0, keyY: 0, stickX: 0, stickY: 0 }, ...fields });
    const hold = (ticks, command) => { for (let tick = 0; tick < ticks; tick++) step(command); };
    const walk = (route, sprint, crouch = false) => {
      for (const [x, z] of route) {
        const allowance = Math.max(300, Math.ceil(Math.hypot(x - player.position.x, z - player.position.z) * 90));
        let reached = false;
        for (let tick = 0; tick < allowance && !reached; tick++) {
          const dx = x - player.position.x, dz = z - player.position.z, distance = Math.hypot(dx, dz);
          if (distance < 0.4) { reached = true; break; }
          step({ kind: 'player', moveX: dx / distance, moveZ: dz / distance, yaw: Math.atan2(-dx, -dz), commandVersion: 1, sprint, crouch,
            steer: { keyX: 0, keyY: 1, stickX: 0, stickY: 0 } });
        }
        assert.ok(reached, `The walk is blocked at ${x}, ${z}: ${player.position.x}, ${player.position.z}`);
      }
    };

    hold(60, still({ crouch: true }));
    assert.equal(player.crouching, true, 'Crouch held crouches the rider');
    assert.equal(hidden(), false, 'The camp is no place to hide');
    hold(30, still());
    walk(INTO_GRASS, false);
    hold(60, still());
    assert.equal(hidden(), false, 'Standing in the feather grass is seen');
    let hiddenTick = -1;
    for (let tick = 0; tick < 300 && hiddenTick < 0; tick++) { step(still({ crouch: true })); if (hidden()) hiddenTick = tick; }
    assert.ok(hiddenTick >= 0, `Crouched in the feather grass is hidden: crouching ${player.crouching}`);
    assert.equal(senses.cover(player), 0, 'Hidden in the grass is unseen at any range');
    const field = { x: Math.round(player.position.x * 10) / 10, z: Math.round(player.position.z * 10) / 10 };
    hold(120, still({ crouch: true }));
    hold(60, still());
    assert.equal(player.crouching, false); assert.equal(hidden(), false, 'Standing up in the same grass is seen');
    walk(OUT_OF_GRASS, false);
    hold(120, still({ crouch: true }));
    assert.equal(player.crouching, true); assert.equal(hidden(), false, 'Out of the grass, crouching hides no one');
    assert.equal(player.health.alive, true);
    console.log(`stealth-journey ${JSON.stringify({ field, hiddenTick, ticks: host.state.tick, elapsedMs: Math.round(performance.now() - started) })}`);
  } finally { resident.dispose(); }
});
