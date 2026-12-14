# The CI21 King host retires (lane f114)

Written by: Claude (agent), lane f114 (HOST-AUDIT).

Engine v0.1.147 deleted the King's old room fight (7c27d7e84, ship-146), and with it `NativeArenaSand`. Every served
Nalati head (r24) runs the King as his encounter brain. Only one Nalati file still named the old fight's pieces: the
CI21 candidate archive's King host (`test/fixtures/nalati-king-host.ts`), which composed the old sand, seal, phased
brain and pose by hand for the chapter's four King stages.

Those stages cannot run on any engine from v0.1.147 on, so the host now refuses entry by name, and its seal and
brain-restore helpers go. Chapter one's closed King loan stays. The retained-fixture record
(`test/ci21-candidate-ports.json`) carries the host's new blob and drops the two files; `ci21-wire-retention` is green
on both records.

Why now: the sdk's next release drops its `internal/engine/game/boss/nativeArenaSand` shim (its engine module is
gone), and the sdk's export gate refuses that while a shard repo still imports it. Decision (lane's call): retire the
dead cases rather than vendor 100 lines of deleted engine physics into Nalati's tests to keep them compiling.

## The four King cases retire too (main red, fixed forward)

I misread the CI21 archive as dormant: main's ci runs it (`ci21-source`), and 1ecbdd3 turned it red, since the four King
cases of `nalati-chapter-one` entered the host that now refuses. With the sdk at 0.10.13 the King's old continuation
(`nalati-king-continuation.ts`) no longer compiles either: engine 0.1.147 deleted the phased boss types it borrowed.
So the four cases go from the candidate test and its record's `originalTests`, and the continuation keeps only the
read types the King pilot (`proof/nalati-grasslands/king.ts`) steers by. Both CI21 records check green.
