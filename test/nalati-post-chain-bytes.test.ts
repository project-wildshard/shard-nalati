import { hashImmutableBytes } from '@wildshard/sdk/immutable';
import { expect, test } from 'vitest';
import { postChainRows } from '../src/generators/postChain';

// DEV-TOOLS DT3c (4410ac8): the grade graph is TSL through graph(); the same expression tree (node ids aside, clamp to
// 0..1 as saturate) in 9941 bytes. Any other change to the post declaration's bytes moves this pin on purpose.
test('the relocated Nalati post declaration retains the original bytes', () => {
  const bytes = new TextEncoder().encode(JSON.stringify(postChainRows()));
  expect({ bytes: bytes.length, hash: hashImmutableBytes(bytes) }).toEqual({
    bytes: 9941, hash: 'f59cd6fd910937f68231be44e29bbd747ef376ec0994e70836d1c9212622b732',
  });
});
