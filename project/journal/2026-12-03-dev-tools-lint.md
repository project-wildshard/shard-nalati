# sdk 0.9.13, the author lint base (meta DEV-TOOLS DT3b)

- Moved the sdk pins to 0.9.13 with `wildshard upgrade`. 0.9.13 owns the
  author lint rules and ships the base `@wildshard/sdk/lint/author.json`.
- The upgrade re-stamped src/hero.json's look hash and wrote CLAUDE.md
  again; CLAUDE.md stays out (repo-kit dropped it).
- The config conversion waits: with the base on, `no-hand-graph` finds
  the grade post graph in src/generators/postChain.ts. The SDK's
  `graph()` takes a post stage's colour only, and this graph also passes
  the scene alpha through (`stages.post.alpha`). Writing it in TSL today
  would drop that alpha to 1.0, which can change the frame, so the
  config stays as it is until `graph()` takes a post alpha.
- `no-runtime-in-build` passes on the new base: the SDK reads
  src/scripts/ as build-time now, so its override can go with the rest.
