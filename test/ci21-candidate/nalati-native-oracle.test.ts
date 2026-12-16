import { expect, test } from 'vitest';
import { encodeCanonicalJson, hashImmutableBytes } from '@wildshard/sdk/immutable';
import { fencedNativeOracle } from '../fixtures/native-oracle';
import { nalatiNativeBootInputs } from '../fixtures/nalati-native-boot-inputs';
import { nalatiNativeAssemblyInputs } from '../fixtures/nalati-native-assembly-inputs';

const inputs = ['src', 'package.json', 'pnpm-lock.yaml', 'test/fixtures'];
const nalatiNativeBoot = () => fencedNativeOracle({ id: 'ci21-nalati-boot', loader: 'simulation', script: 'test/fixtures/nalati-native-boot-compile.mjs', inputs }, nalatiNativeBootInputs);
const nalatiNativeAssembly = () => fencedNativeOracle({ id: 'ci21-nalati-assembly', loader: 'simulation', transformTypes: true, script: 'test/fixtures/nalati-native-assembly-compile.mjs', inputs }, () => nalatiNativeAssemblyInputs());

test('the fenced typed Nalati oracle retains every former boot byte', async () => {
  const rows = await nalatiNativeBoot(), ordered = `${JSON.stringify(rows)}\n`;
  expect(ordered).toBe(encodeCanonicalJson(rows));
  const wire = new TextEncoder().encode(ordered);
  // OF24y adds one telegraph channel and the matching compiled program identity to each riding phase; H13 renames each program's module to its v2 module (same length). HA27 (sdk 0.10.0) labels the five v2-built rows abi
  // 2.0 and their modules' hashes move with it (same length); nothing else differs from the 0.9.21 oracle.
  // sdk 0.10.15 (lane f114): `timed` and `elites` go on. The weather program carries the patrol brain and the mounts
  // program the wind and herd laws, so the boot wire grows 109341 -> 143818 bytes; with the three off it is the old wire.
  expect(wire.byteLength).toBe(143818);
  expect(hashImmutableBytes(wire)).toBe('e07889340804939907183ad51e3f1ea3646e68380ab98f17aa5cd4c3eea42644');
});

test('the fenced typed Nalati oracle retains every former assembly byte', async () => {
  const rows = await nalatiNativeAssembly(), ordered = `${JSON.stringify(rows)}\n`;
  expect(ordered).toBe(encodeCanonicalJson(rows));
  const wire = new TextEncoder().encode(ordered);
  // The three lairs' first-kill skins are all this oracle has gained: every former byte holds around them. ONE-FORMAT OF24
  // moved the ride's gaits onto the declared horse (`mount.gaits`), so the 58-byte `"speeds"` row left `nativeRide`. H13 renames each program's module to its v2 module (same length). HA27 (sdk 0.10.0): its one row says abi 2.0, with
  // its module's hash (same length); nothing else differs from the 0.9.21 oracle.
  const skins = /"drop":\{"skin":(?:null|"[^"]*")\},/gu;
  expect(ordered.match(skins)).toEqual(['"drop":{"skin":"irbis-sabre"},', '"drop":{"skin":null},', '"drop":{"skin":"sky-wolf-bow"},']);
  const former = new TextEncoder().encode(ordered.replaceAll(skins, ''));
  expect(wire.byteLength).toBe(32374);
  expect(former.byteLength).toBe(32292);
  expect(hashImmutableBytes(former)).toBe('d50b87bd34488c21b4a0858a25686761de6dafc288da935464ef944679f8b609');
});
