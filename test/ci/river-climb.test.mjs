// Ring 2: a player on foot crosses the Kunes beside the bridge and climbs out on the far bank (HOST-AUDIT Z-NALATI,
// lane nal-river). The braided channels were cut with walls of 50 to 62 degrees: a walker who stepped off the south bank
// swam the first channel, stood up on its north wall (the bottom rose under SWIM_OUT) and could not walk a slope past
// the motor's 40 degrees, so it sat in the riverbed at z 164.4, y -11.0 for good. Real movement frames only: from the
// spawn over the bridge to the south bank, then straight north through the water.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boot, rider } from './journey-rider.mjs';

test('nalati-grasslands: a walker crosses the Kunes beside the bridge and climbs the north bank', { timeout: 120_000 }, async () => {
  const started = performance.now(), { world } = await boot();
  try {
    const r = rider(world.resident), { host, player } = r;
    // over the bridge to the south bank, then off the deck's foot to 3.5 m west of its line (+x is west)
    r.walk([[0, 200], [0, 183], [0, 170], [0, 158], [0, 150], [0, 146], [1, 146], [3.5, 146]]);
    // north off the bank into the river and out of it: a point not reached in its allowance fails with where it stuck
    r.walk([[3.5, 186]]);
    const ground = host.groundHeightAt(player.position.x, player.position.z);
    assert.ok(player.position.z > 185, `The walker is out past the corridor: ${JSON.stringify(player.position)}`);
    assert.ok(Math.abs(player.position.y - ground) < 0.5, `The walker stands on the north bank (ground ${ground}): ${JSON.stringify(player.position)}`);
    console.log(`river climb: ${((performance.now() - started) / 1000).toFixed(1)} s, ${host.state.tick} ticks`);
  } finally { world.dispose(); }
});
