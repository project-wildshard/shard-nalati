// HOST-AUDIT Z step (lane w2-nalati): each port off an engine host onto its generic row is built and proven behind a
// switch, so main keeps building on the pinned sdk until the engine that reads the new rows is live. A switch is on when
// `WS_HA_PORTS` (comma separated) names it, or when it is in ON below. ON grows at the pin that carries its reader.
// Off, the build is byte for byte the shipped one.
export type HaPort = 'water' | 'held' | 'hud' | 'weather' | 'ride' | 'camps' | 'panels' | 'sky' | 'arms' | 'king';

// sdk 0.10.11 (format 0.112.0, engine v0.1.144): `camps` joins Wave 2. `thrown` stays off in the ride fields. `camps`
// waited for c627501be, which v0.1.144 carries: before it, a camped page stopped at "Wildlife feature is not installed"
// because riding, taming, elite and stealth still borrowed `population.wildlife`.
// `arms` (HA14) is off: the arsenal as `combat/items` `arms` over the item rows' `items/held/` documents,
// in place of `held/slots.json` and the four `weapons/*` documents
// (heldArms.ts). On, v0.1.138's page stops at "Held slot preparation requires its declared world sources" and the
// ci21 chapter fixtures read `held/slots.json` by name (ci 48990628896), so it waits for a page proof. `panels` (HA19)
// is off (on only for 0.0.19 r20 on staging): the Bag drew no Finds tab on r17 (v0.1.144) nor on r20 (v0.1.145). Engine
// d8b1032a7 installs the quest book panels on the regional runtime's entry only; the live session's data-cell HUD entry
// (liveSession.ts enterDataPlay), the path a staging room takes, passes no folder. The old `bag.finds` host ships until
// an engine release passes it there.
// `king` (HA18 step 5b) is off: the Golden King's fight as an in-step encounter brain, his law folded into the
// admission projection, the `golden-king` encounter row and its hazards' strike rows (goldenKingBrain.ts). It needs
// format 0.113 (brain, floor, `shares`) and the sdk's `Read.present`, so it waits for their bundled release.
const ON: ReadonlySet<HaPort> = new Set<HaPort>(['water', 'held', 'hud', 'weather', 'ride', 'sky', 'camps']);

/** Whether a HOST-AUDIT port is switched on for this build. */
export function haPort(port: HaPort): boolean {
  if (ON.has(port)) return true;
  return (process.env['WS_HA_PORTS'] ?? '').split(',').map((name): string => name.trim()).includes(port);
}
