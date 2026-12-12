// HOST-AUDIT Z step (lane w2-nalati): each port off an engine host onto its generic row is built and proven behind a
// switch, so main keeps building on the pinned sdk until the engine that reads the new rows is live. A switch is on when
// `WS_HA_PORTS` (comma separated) names it, or when it is in ON below. ON grows at the pin that carries its reader.
// Off, the build is byte for byte the shipped one.
export type HaPort = 'water' | 'held' | 'hud' | 'weather' | 'ride' | 'camps' | 'panels' | 'sky' | 'arms';

// Wave 2 (sdk 0.10.8, format 0.110.0, engine v0.1.138): every proven port on but `camps`. `thrown` stays off in the
// ride fields. `camps` is held: with it the page's `population.wildlife` stops, and the page's riding, taming, elite and
// stealth entries still borrow that wildlife, so phone WebKit's entry stops at "Wildlife feature is not installed"
// until the engine carries c627501be (the release after v0.1.143). `arms` (HA14) is off: the arsenal as `combat/items`
// `arms` over the item rows' `items/held/` documents, in place of `held/slots.json` and the four `weapons/*` documents
// (heldArms.ts). On, v0.1.138's page stops at "Held slot preparation requires its declared world sources" and the
// ci21 chapter fixtures read `held/slots.json` by name (ci 48990628896), so it waits for a page proof. `panels` (HA19)
// is off again from 0.0.17: on the staging walk of r17 (v0.1.144 page) the Bag drew no Finds tab, so the old
// `bag.finds` host ships until the engine's page draws the quest book panel.
const ON: ReadonlySet<HaPort> = new Set<HaPort>(['water', 'held', 'hud', 'weather', 'ride', 'sky']);

/** Whether a HOST-AUDIT port is switched on for this build. */
export function haPort(port: HaPort): boolean {
  if (ON.has(port)) return true;
  return (process.env['WS_HA_PORTS'] ?? '').split(',').map((name): string => name.trim()).includes(port);
}
