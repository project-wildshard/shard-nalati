# Nalati main green again, then the camps round (lane nalati-camps)

Written by: Claude (agent), lane nalati-camps (HOST-AUDIT). Follows 2026-12-13-nalati-pin.md's handoff.

## 4d0e866 left main red, two ways

The King commit's ci run (49061639544) failed in ring-2-content and ci21-source.

- `Authored AssemblyScript budget exceeded: 3643 > 3184`. Each compile charges every source in the map it is handed,
  and goldenKing.as plus admissionKing.as are 556 lines. The King lane meant his sources to be charged to admission
  only, with `king` on: the titan and kokpar *programs* filter them out, and admission raises its own ceiling by the
  King's lines. But the row builders those programs call (`nalatiTitanRows`, `nalatiKokparRows`, `nalatiChargeRows`,
  species preparation) take whatever map they are given, and three tests and the CI21 fixtures hand them the whole
  folder. So the fix is in the builders: `withoutKing(authored)` (decisionSourceInventory.ts), not a bigger number.
- Is 3184 a cap Jake set? No sign of it. It came over in the lift from singleplayer as the sealed legacy
  denominator (`decisionLegacyLines / 10`), and the GUIDE has authors declare their own `asLineCeiling`. It is
  Nalati's number, and admission already grows it with reason. The other programs did not need to grow, because they
  never compile the King. So neither a raise nor a revert: the King keeps his commit, off by default.
- ci21-source typechecks against the candidate engine, where a page strike's `weight` is a union (constant, or a
  horizontal-distance falloff) and `exactOptionalPropertyTypes` is on. `goldenKingStrikes` asked for `{ value }`.
  It now takes the union's shape and throws if a King strike has no constant weight (none of them lacks one).

Local: typecheck, lint, and the whole `test:shards` suite (112) pass.

The first fix's ci run (49076436) still failed ci21-source: the candidate's strike `motion.speed` is optional too.
`pnpm typecheck` never sees it; `tsc -p test/tsconfig.ci21-candidate.json` does (exactOptionalPropertyTypes), and it
reproduces locally. The King's page strike type now takes `motion.speed` as optional, and that check is clean of it.
