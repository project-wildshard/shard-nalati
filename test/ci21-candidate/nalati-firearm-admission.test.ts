import { expect, test } from 'vitest';
import { parseHeldFirearmRows, parseHeldFirearmView } from '@wildshard/format/weaponProfiles';
import { registeredJsonSchema } from '@wildshard/sdk/internal/engine/host/formatJsonSchema';
import { fixtureJsonCheck } from '../fixtures/productFile';
import { nameBlob } from '@wildshard/sdk/blobs';
import { emptyShardfile } from '@wildshard/sdk/internal/engine/host/author';
import { createShardFolder } from '@wildshard/sdk/internal/engine/game/shardfile/shardFolder';
import source from '../fixtures/nalati-rifle-original.json' with { type: 'json' };
import { nalatiWeaponFile } from '../fixtures/nalati-held-files';

// The held document's shipped name: format 0.121 retired weapons/*, and the build names it under items/held/<class>/.
const RIFLE=nalatiWeaponFile('weapons/rifle-page.json');
const heldSchema=(name:string):NonNullable<ReturnType<typeof registeredJsonSchema>>=>{const found=registeredJsonSchema(name);if(found===undefined)throw new Error(`Unregistered held document ${name}`);return found;};

const encode = (input: unknown): Uint8Array => new TextEncoder().encode(JSON.stringify(input));
test('baked firearm admission preserves every feel and playback row and refuses invalid products', async () => {
  const schema = heldSchema(RIFLE), bytes = encode(source);
  const blob = nameBlob(RIFLE, 'json', bytes, { jsonSchema: schema });
  const identity = { slug: 'firearm-admission', name: 'Firearm admission', author: 'Wildshard', revision: 1, seed: 1 };
  const product = (input: unknown) => createShardFolder({ slug: identity.slug, revision: 1, shardfile: emptyShardfile(identity), sections: new Map(), jsonCheck: fixtureJsonCheck,
    files: new Map([[RIFLE, { ...blob.file, url: 'https://example.test/firearm' }]]), read: () => Promise.resolve(encode(input)) });
  const admitted = await product(source).json<typeof source>(RIFLE);
  expect(encode(admitted)).toEqual(bytes);
  expect(admitted.feel).toEqual(source.feel);
  expect(admitted.view).toEqual(parseHeldFirearmView(source.view));
  expect(admitted.rows).toEqual(parseHeldFirearmRows(source.rows));
  for (const input of [
    { ...source, feel: { ...source.feel, ads: { ...source.feel.ads, blend: 'slow' } } },
    { ...source, view: { ...source.view, flash: { ...source.view.flash, frames: 'two' } } },
    { ...source, rows: { ...source.rows, mount: 'foreign' } },
  ]) {
    expect(() => nameBlob(RIFLE, 'json', encode(input), { jsonSchema: schema })).toThrow();
    await expect(product(input).json(RIFLE)).rejects.toThrow('refuses its schema');
  }
});
