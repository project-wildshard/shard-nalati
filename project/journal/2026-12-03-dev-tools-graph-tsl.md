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
