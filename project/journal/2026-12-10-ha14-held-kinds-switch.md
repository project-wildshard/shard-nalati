# HA14: the two field-less held kinds dropped, behind a switch (lane w2-nalati)

Z-NALATI's gap 5, the smallest of HA14: `held.cosmetics` and `held.ranged-feel` are plan rows with no fields; their
data is rows already (`held/finishes` `cosmetics`, the bow's and rifle's `equipment.rangedFeel`). The generic piece
is built for Wave 2's cut: engine `plan/w2-nalati` installs each from its rows when a plan does not name it, and
shard-format `plan/w2-format-nalati` deprecates the two kinds (`held.feel-kinds`, no migration).

Switch `held` (`generators/output.ts`) leaves both kinds out of the client plan. Off is the shipped build.

## Numbers (linked: sdk plan/w1-sdk, format 0.109.0, engine plan/ha-zones 98fef2f2c = w1-engine + the lane's two commits)

- The shipped build and the `held` build, each admitted by the engine's `admittedFolderClientPlan`: 41 install steps
  both, the finishes at kit/30 and the feel at play/30 both, the sorted (phase, rank, kind, owner) lists equal (digest
  21bdd97fbb1e both). `installClientPhase` orders by rank and the row's key, so where a row sits in the plan never
  moved it.
- Build diff: `client/plan.json`, `server/plan.json` (it carries the client rows) and `look/map.json`'s `tilesHash`.

Flip with the engine that carries "finishes and feel install from rows": add `held` to `ON`, and the D step deletes the
kinds. On today's engine the switch would lose the finishes and the feel, so it stays off until that pin.
