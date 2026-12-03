# sdk 0.9.14, the grade graph in TSL, the author lint extend (meta DEV-TOOLS DT3c)

- `wildshard upgrade` to 0.9.14: `graph()` now takes a post stage's
  alpha, so the grade post graph in src/generators/postChain.ts is TSL
  (`graph()`, `param()`, `sample()`), not a hand graph object. Proof: the
  built shard file's 29 graphs are the same expression trees as before
  (node ids and key order aside); the grade's `clamp(c2, 0, 1)` comes out
  as `saturate(c2)`. Every image and binary is byte-identical; only
  hashes and the byte counts of that one JSON blob moved. The hero's
  curated art is unchanged and re-stamped for the new content hash.
- `.oxlintrc.author.json` is the 5-line extend of the SDK base, every
  author rule on. 0.9.14's `wildshard check` lints type-aware with the
  repo's tsgolint, which found 50 more:
  - 45 `no-unsafe-*` on the big JSON rows (physicsRows, poiContacts):
    the root tsconfig lacked `allowArbitraryExtensions`, so their
    `.d.json.ts` types never loaded. Added, as test/tsconfig.json has it.
  - the `?raw` course import typed as error: `vite/client` added to the
    root tsconfig's types, as test/tsconfig.json has it.
  - 3 `no-generated-empty-object-type`: an empty `{}` row typed
    `NonNullable<unknown>` is now `Record<string, never>`.
  - `no-deprecated` on `bakeRawColourTexture` in modelParts.ts: nothing
    imports that file (modelPartsProgram writes PNGs), so it is gone.

## The post chain pin moves (ci 47068384257, 47072149245)

ring-2-content's test:shards went red on this conversion: the post
chain bytes test pins the post declaration's bytes and hash, and the
TSL grade graph writes the same tree in 9941 bytes (node ids, and
saturate for the clamp). The pin now holds the new bytes and says why.

The job's cook-play step has a second red that is not this lane's
bump: engine 0.1.117's cook refuses a zone over 100 MB (ZONE-SIZE-
LIMITS ZL7), and the step cooks the unprepared build output, whose
phone whole set is 102 MB (the sdk 0.9.3 build measures the same). The
uploaded product, prepared with the recorded phone fence, cooks to
66.9 MB. That waits on a call about the cap for an unprepared product.
