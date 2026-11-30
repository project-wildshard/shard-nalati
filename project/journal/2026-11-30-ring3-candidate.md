# Ring 3 candidates: one shard-format, and every engine export

- Meta BUG-FIX BF2, ported from shard-pine-hollow `84f03e4` and `412be6b`.
- One shard-format: a candidate engine reads its own format spec from
  engine's package.json at that commit, and every format edge (direct,
  sdk, build, dev, upload, kit) follows it. Pine's Ring 3 failed typecheck
  with TS2379 when 0.82.8 resolved beside the engine's 0.82.9. Guard:
  `pnpm check:one-format`, first in `pnpm check`, fails on a second copy.
- Every export: select-candidate refuses an engine commit whose Git tree
  lacks a path engine exports (the ignored boot stamps of a raw main
  commit) and names the packed `ring3/<sha>` commit to send. Jobs that
  install the raw published commit on purpose set
  `CANDIDATE_EXACT_SOURCE=1`. Guard: `pnpm check:candidate`.
