# The Titan off again on main (lane f114)

Written by: Claude (agent), lane f114 (HOST-AUDIT HA18).

`titan` went on with sdk 0.10.13 (2a9fc57) and main ci went red in two jobs I had not run locally:

- ring-2-content's mounted journey (`test/ci/taming-journey.test.mjs`) rides to the cairn and wakes the Titan through
  `openArenaOf(host)` and the `nalati.titan` adapter. With the brain on there is neither: the engine's brain owner
  (`openArenaBrainOf`) has no package export in engine 0.1.147. A brain-shaped stage that only earns the tie on the
  `tied` route did not earn it either (the mounted prompt press did not tie in 120 ticks); that needs reading, not a
  guess on a red main.
- ci21-source builds the product through the CI21 candidate harness, which does not compile the Titan's brain
  (`A titan build compiles the Titan's brain`, `src/generators/shardfile.ts`).

So `titan` is off again (the rule "fix forward or revert at once"): the switch only, no code goes. Everything built
for it stays: the brain generator, its proofs (port, ride, elite, all identical) and sdk 0.10.13. It comes back on
with the journey stage reading the brain (an engine export of the brain owner, in the 0.115 train) and the CI21
harness compiling the brain, both run locally before the push.
