// HOST-AUDIT HA14 (switch `arms`, lane f114-nalati3): with `arms` on the arsenal is `combat/items`' `arms` over the item
// rows, and the four weapon documents move to `items/held/<class>/` (heldArms.ts); no `held/slots.json` ships. The
// retained fixtures read through these, as the engine's own reader does (armsSlots.ts `readHeldSlots`): the items'
// arms when the product declares them, else the slots file, and each weapon document under the name the build gave it.
import { readHeldSlots } from '@wildshard/sdk/internal/engine/game/shardfile/armsSlots';
import type { HeldSlotsRows } from '@wildshard/format/heldArms';
import { heldName } from '../../src/generators/heldArms';

type Product = Parameters<typeof readHeldSlots>[0];

/** The arsenal's slot rows: the items' arms, else `held/slots.json`. */
export function nalatiHeldSlots(product: Product): Promise<HeldSlotsRows> {
  return readHeldSlots(product, 'held/slots.json');
}

/** A weapon document's shipped name: `weapons/<name>` off, its `items/held/<class>/` home on. */
export function nalatiWeaponFile(name: 'weapons/sabre.json' | 'weapons/spear.json' | 'weapons/bow-page.json' | 'weapons/rifle-page.json'): string {
  return heldName(name);
}
