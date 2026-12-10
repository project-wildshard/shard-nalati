// HOST-AUDIT HA20: the grass the player hides in, as a baked world field (`look.fields` `grass`), which the
// `actors/senses` `field` cover reads. A standalone author tool: it opens the built shard (out/nalati-grasslands, so
// run `pnpm build` first), reads the standing grass the old `player/stealth` host read (the native population field's
// `grassStandingAt`), and writes it as u8 cells (format 0.101's layout, `bakeWorldField`) to src/assets/grass-cover-<sha256>.
// `--check` reports a stale bank and writes nothing. The grass comes from terrain and meadow data only, so a bake
// stays true until those change.
import '@wildshard/sdk/headless/scripts/sim-node-loader.mjs';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { GRASS_COVER } from '../generators/grassCover.ts';

const { loadHeadlessFolder } = await import('@wildshard/sdk/headless/host/headlessFolder');
const { outputDescriptor } = await import('@wildshard/sdk/headless/game/shardfile/outputDescriptor');
const { loadRapier } = await import('@wildshard/sdk/headless/physics/rapier');
const { openWorld } = await import('@wildshard/sdk/internal/engine/host/openWorld');
const { nativeGroupCollection } = await import('@wildshard/sdk/internal/engine/game/shardfile/groupRuntime');
const { engineRequire } = await import('@wildshard/sdk/headless');
const { bakeWorldField } = await import('@wildshard/sdk/hostRows');

const root = resolve(import.meta.dirname, '..', '..'), directory = resolve(root, 'out/nalati-grasslands');
const product = await loadHeadlessFolder(directory), shard = product.shardfile, descriptor = outputDescriptor(shard);
if (descriptor === undefined) throw new Error('Build Nalati first: out/nalati-grasslands has no output');
const assets = new Map(descriptor.index.files.map(file => [file.commons === true ? `commons:${file.hash}` : file.hash, readFileSync(join(directory, file.path))]));
const rapier = await loadRapier(readFileSync(engineRequire.resolve('@dimforge/rapier3d-simd/rapier_wasm3d_bg.wasm')));
const { resident } = await openWorld({ shard, assets, product, rapier }, { room: true });
const grass = nativeGroupCollection(resident.host, GRASS_COVER.groups).environment;
if (grass === undefined) throw new Error(`No grass in ${GRASS_COVER.groups}`);
const bytes = bakeWorldField(GRASS_COVER.field, (x, z) => grass.grassStandingAt(x, z) / GRASS_COVER.span);
resident.dispose();

const hash = createHash('sha256').update(bytes).digest('hex'), name = `grass-cover-${hash}`, folder = resolve(root, 'src/assets');
const stale = readdirSync(folder).filter(file => file.startsWith('grass-cover-') && file !== name);
const fresh = readdirSync(folder).includes(name);
if (process.argv.includes('--check')) {
  if (!fresh || stale.length > 0) { console.error(`nalati-grass-cover: stale (want ${name}); run node src/scripts/bake-grass-cover.mjs`); process.exitCode = 1; }
  else console.log(`nalati-grass-cover: ${name} is current`);
} else {
  for (const file of stale) rmSync(resolve(folder, file));
  if (!fresh) writeFileSync(resolve(folder, name), bytes);
  console.log(`nalati-grass-cover: ${name} (${String(bytes.byteLength)} bytes); set GRASS_COVER_HASH in src/generators/grassCover.ts`);
}
