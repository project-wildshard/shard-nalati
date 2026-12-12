# Z1 build plan: `camps` on for Nalati's next upload (lane camps-sky)

Written by: Claude (agent), lane camps-sky (HOST-AUDIT).

The page fix the camps waited on (engine `clientPlan.ts`: a camped page keeps its `population.wildlife`, proven by
lane ports-pn in 2026-12-12-ports-pn-camps-page.md) is on engine main as c627501be. It came after v0.1.143's cut
(765c22ae9), so it rides the next engine release.

The plan for Nalati's next upload (Z1):

- Build with `camps` in `ON` (`src/generators/haPorts.ts`) beside the seven already on: `water`, `held`, `hud`,
  `weather`, `ride`, `panels`, `sky`, `camps`. Drop the Wave 2 comment that says camps are held.
- Gate: the production engine carries c627501be (the release after v0.1.143). On v0.1.143 a camps build stops phone
  WebKit at "Wildlife feature is not installed", so if Nalati uploads before that release is live, that upload keeps
  camps off and the next one turns them on.
- Before the upload: a local page entry on the release (ports-pn's steps), and the camps off/on compares again on that
  engine (`ha-port-compare` walk and pack, `ha-ride-compare` ride, taming, stealth, old saves, elite), as ports-pn ran
  them on ecadd9624.

`haPorts.ts` is untouched here: `ON` grows at the pin that carries the reader, so `camps` joins it in the upload's own
commit. Meta HOST-AUDIT `support/host-audit/Z-NALATI.md` holds the same plan.
