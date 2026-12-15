# The Titan off a second time (lane f114)

Written by: Claude (agent), lane f114 (HOST-AUDIT HA18).

db24e13 turned `titan` on again after fixing the two readers that had turned it red (ring-2's mounted journey and the
CI21 compile child). Main ci was red again, on three more readers of the old fight that no local gate runs:

- ring-2's `test/ci/titan-journey.test.mjs` (the Titan refuses an unearned encounter) reads the old fight's prompt;
- CI21 `balbal-v2` checks raw return-module hashes that move when the Titan's module is the brain's;
- CI21 `nalati-chapter-binding` needs `nalatiTitanOf(host)`, the old fight's owner.

The switch goes off again (haPorts, its test and the off hero stamp as at 2bafe7a); db24e13's reader fixes stay, as
they read either fight. The lesson, mine: before a switch goes on, grep every reader of the old owner across ring-2 and
CI21 and run each locally, not only the ones that failed last time. The next `titan` on lists them all first.
