# Nalati r19's pin lands; the camps round (lane nalati-pin)

Written by: Claude (agent), lane nalati-pin (HOST-AUDIT). Follows 2026-12-12-nalati-ship.md's handoff.

## Production is healthy on r19

Production's server log since the v0.1.144 restart (20:14Z) has no warning, refusal or start-over failure. Players
stayed at 0. Staging revised to b11269d7 at 02:46Z with no error. Production rooms run the release's bundled products,
and r19's pin is what moves them there.

## The pin is on engine main

Engine b378593f7 (the pin), b441986b2 (the darwin digest), 97d71d112 (nalati-ship's journal), and 00e587bcb, the
12 tests that read r14's shape. r145's bisect showed the same 12 red at v0.1.144 plus the pin, so none came from engine
main. Each test now reads r19's hosts: `riding.declared` for the rider, and `actors/senses` cover and ambush for
stealth. The HA20 proofs' old side is the shipped product with its senses taken out. The register was refed (13, 26),
and the frame digests were re-taken. Ring 2's bot-ride was fixed the same way. In a room, riding and stealth work on
r19: a seated rider mounts, saves mounted and restores on foot, and a hidden bow shot deals x2. See engine
`project/journal/2026-12-13-nalati-pin-tests.md`. Main went green at b406e2000. The red at 00e587bcb was HA29's
pin-local fixture, fixed by another lane. v0.1.145 cut from it.

## The camps round

e5e0d8d (sdk 0.10.11, `camps` on, 0.0.19): its ci is green. Head is now 4d0e866 (`king`, off: only source and tiles
hashes move). The shared checkout is on sdk 0.10.11 (`pnpm install` done).

The walk (`tmp/nalati-ship/walk.mjs`) gains a camp leg. It walks to the wolf camp herd.0 at (-151, 87), logs the
bodies within 40 m, then fights: it faces the nearest wolf and swings 24 times, with a frame and a log line every 6
swings. Before running it, add the new upload's hash to HASHES and set WANT=0.0.19.

Held: the v0.1.145 train cut at 04:07Z, and no uploads go up during a train. Next, after the train exits:

1. Rerun the four tick proofs (`tmp/nalati-ship/compare.sh`) on a v0.1.145 tag clone.
2. Publish staging: `gh workflow run publish.yml -R project-wildshard/shard-nalati -f channel=staging -f
   preparation=v0.1.145`. It needs a ci push run on head.
3. Walk r20 on staging: camps visible, the camp fight, the ride and the Finds tab.
4. Raise to 0.0.20 (CP13), then publish prod, shard-pin, and land the pin with ALLOW_CARRY.

`panels` can go back on once a page that draws the quest book (v0.1.145, d8b1032a7) is the one the sdk pins.
`arms` waits on its page preflight.
