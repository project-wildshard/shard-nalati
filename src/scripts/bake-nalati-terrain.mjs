// A standalone author tool (nal-river): the committed ground is the terrain recipe (src/generators/terrainRecipe.ts)
// sampled on Nalati's 256² lattice over the 500 m cell, in three files the build reads instead of the recipe:
//  - src/static/assets/nalati-grasslands/baked/terrain.bin, the WSTR lattice (heights as f32, then the splat: the four
//    weights rounded to bytes, the largest taking the rounding so they sum to 255), whence the render tiles and the
//    query terrain;
//  - its stamp, terrain.json;
//  - src/data/physics-ground.bin, the room's collider heightfield: the same heights in Rapier's column order (it holds
//    0 where 110 road cells of the lattice hold under 1e-13 m, so only the cells whose height moves are rewritten).
// Run it by hand after the recipe changes (`--check` reports stale files), then check the crag bank, which reads the
// lattice: `node --import @wildshard/sdk/headless/scripts/bake-loader.mjs src/scripts/bake-nalati-crags.mjs --check`.
// On the recipe of 7dfffec it rewrites all three byte for byte.
import '@wildshard/sdk/headless/scripts/bake-loader.mjs';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { byteWriter, jsonBytes, outputHash } from './bake-output.mjs';
// (after the loader: the format and the recipe are TypeScript)
const { parseBakedTerrain } = await import('@wildshard/format/bakedTerrainBytes');
const { landscapeHash } = await import('@wildshard/format/terrainField');
const { TERRAIN } = await import('../generators/terrainRecipe.ts');

const root = resolve(import.meta.dirname, '..', '..');
const bin = resolve(root, 'src/static/assets/nalati-grasslands/baked/terrain.bin');
const stamp = resolve(root, 'src/static/assets/nalati-grasslands/baked/terrain.json');
const physics = resolve(root, 'src/data/physics-ground.bin');
const was = parseBakedTerrain(new Uint8Array(readFileSync(bin)));
if (was === null || was.undergrowth !== null) throw new Error('terrain.bin must be the bare WSTR lattice');
const { res, size, seed } = was, step = size / (res - 1);

const bytes = new Uint8Array(24 + res * res * 8), view = new DataView(bytes.buffer);
bytes.set([0x57, 0x53, 0x54, 0x52]);
view.setUint32(4, 1, true); view.setUint32(8, res, true); view.setFloat32(12, size, true); view.setUint32(16, seed, true);
view.setUint32(20, landscapeHash(TERRAIN), true);
const heights = new Float32Array(bytes.buffer, 24, res * res), splat = new Uint8Array(bytes.buffer, 24 + res * res * 4, res * res * 4);
// (the stamp's range is the recipe's own heights, before f32)
let low = Infinity, high = -Infinity;
for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) {
  const x = -size / 2 + i * step, z = -size / 2 + j * step, at = j * res + i, height = TERRAIN.heightAt(x, z);
  heights[at] = height; low = Math.min(low, height); high = Math.max(high, height);
  const cell = TERRAIN.splatAt(x, z).map(weight => Math.round(weight * 255));
  let top = 0;
  for (let c = 1; c < 4; c++) if (cell[c] > cell[top]) top = c;
  cell[top] += 255 - cell.reduce((sum, value) => sum + value, 0);
  splat.set(cell, at * 4);
}

const ground = new Float32Array(Uint8Array.from(readFileSync(physics)).buffer);
if (ground.length !== res * res) throw new Error('physics-ground.bin must be the lattice\'s heightfield');
for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) {
  const at = j * res + i, before = was.heights[at];
  if (heights[at] === before) continue;
  if (ground[i * res + j] !== before) throw new Error(`physics-ground.bin is out of step with terrain.bin at cell ${i}, ${j}`);
  ground[i * res + j] = heights[at];
}

const writer = byteWriter(process.argv.includes('--check'), 'nalati-terrain');
writer.put(bin, bytes);
writer.put(physics, new Uint8Array(ground.buffer));
writer.put(stamp, jsonBytes({ hash: outputHash(bytes), version: 1, res, size, seed, landscapeHash: landscapeHash(TERRAIN),
  bytes: bytes.length, placement: null, heightRange: [low, high] }));
writer.finish();
