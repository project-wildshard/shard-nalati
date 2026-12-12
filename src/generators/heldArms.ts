// HOST-AUDIT HA14 (switch `arms`): the arsenal as `combat/items` `arms` over the item rows, each row naming its held
// document under `items/held/<class>/`, in place of the one-zone `held/slots.json` and the four `weapons/*` documents.
// The arms are the slots document's own rows (the engine's armsSlots projects them back onto the slot grammar), the
// documents keep their bytes, and the slot ids stay, so saves keyed on a slot id restore either way.
import mountedLoadout from '../data/mountedLoadout.json' with { type: 'json' };
import items from '../data/items.json' with { type: 'json' };
import { parseHeldSlots, type HeldSlotsRows } from '@wildshard/format/heldArms';
import type { ItemArms } from '@wildshard/format/itemArms';
import type { NalatiKokpar } from './kokparRows';
import { haPort } from './haPorts';

/** Each old weapon document and the held document it moves to (`items/held/<class>/<id>.json`). */
const HELD_DOCUMENTS: ReadonlyMap<string, string> = new Map([
  ['weapons/sabre.json', 'items/held/blade/sabre.json'],
  ['weapons/spear.json', 'items/held/polearm/spear.json'],
  ['weapons/bow-page.json', 'items/held/bow/bow.json'],
  ['weapons/rifle-page.json', 'items/held/firearm/rifle.json'],
]);

/** The name a weapon document ships under: its held document's with `arms` on, else the old one. */
export function heldName(name: string): string {
  if (!haPort('arms')) return name;
  const moved = HELD_DOCUMENTS.get(name);
  if (moved === undefined) throw new Error(`No held document for ${name}`);
  return moved;
}

/** The arsenal's slot rows. The golden bow's reward fires the Kokpar round program: the rows carry the build's own
 *  program, never the frozen copy in data/mountedLoadout.json (after WASM-HOST H13 that copy named the retired ABI-1
 *  module, which the shard file no longer ships; ring-2 taming journey, ci 47726682209). As written, the slots document. */
export function nalatiHeldSlotsDocument(kokpar: Pick<NalatiKokpar, 'program'>): unknown {
  const rows: unknown = structuredClone(mountedLoadout);
  let swapped = 0;
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) { for (const item of value) visit(item); return; }
    if (value === null || typeof value !== 'object') return;
    const program: unknown = Reflect.get(value, 'program');
    if (program !== null && typeof program === 'object' && Reflect.get(program, 'script') !== undefined) { Reflect.set(value, 'program', kokpar.program); swapped++; }
    for (const item of Object.values(value)) visit(item);
  };
  visit(rows);
  if (swapped !== 1) throw new Error(`Nalati held slots carry ${String(swapped)} programs; the bow reward carries exactly one`);
  return rows;
}

/** The arsenal's slot rows, parsed; with `arms` on, each slot's document is named by its held path. */
export function nalatiHeldSlots(kokpar: Pick<NalatiKokpar, 'program'>): HeldSlotsRows {
  const slots = parseHeldSlots(nalatiHeldSlotsDocument(kokpar));
  if (!haPort('arms')) return slots;
  return { ...slots, slots: slots.slots.map(movedSlot) };
}
/** A slot row with its document under its held name. */
function movedSlot(row: HeldSlotsRows['slots'][number]): HeldSlotsRows['slots'][number] {
  if (row.kind === 'blade') return row.source.kind === 'passes' ? { ...row, source: { ...row.source, file: heldName(row.source.file) } } : row;
  return row.kind === 'tool' ? row : { ...row, file: heldName(row.file) };
}

/** The held document a slot row names. */
function slotDocument(row: HeldSlotsRows['slots'][number]): string {
  if (row.kind === 'blade') { if (row.source.kind !== 'passes') throw new Error(`Held slot ${row.id} has no passes document`); return row.source.file; }
  if (row.kind === 'tool') throw new Error(`Held slot ${row.id} is a tool`);
  return row.file;
}

/** The slots document as `items.arms`: the same ids, order, hands, selection, mounts, refills and upgrades. */
export function nalatiItemArms(slots: HeldSlotsRows): ItemArms {
  const { equipment, selection } = slots;
  return { id: slots.id, slots: slots.slots.map(row => ({ id: row.id, item: row.item })), registration: [...slots.registration],
    bindAt: slots.bindAt, pause: slots.pause, primary: equipment.primary, extras: [...equipment.extras],
    ...(equipment.rifle === undefined ? {} : { rifle: equipment.rifle }), ...(equipment.secondary === undefined ? {} : { secondary: equipment.secondary }),
    ...(equipment.order === undefined ? {} : { order: [...equipment.order] }), unlock: [...selection.unlock],
    ...(selection.initial === undefined ? {} : { initial: selection.initial }), mount: [...slots.mount], refills: [...slots.refills],
    upgrades: slots.upgrades as ItemArms['upgrades'] };
}

/** The shard's items: with `arms` on, the arms and each slot's row naming its held document; off, the rows as written. */
export function nalatiItems(kokpar: Pick<NalatiKokpar, 'program'>): typeof items & { readonly arms?: ItemArms } {
  if (!haPort('arms')) return items;
  const slots = nalatiHeldSlots(kokpar), held = new Map(slots.slots.map(row => [row.item, slotDocument(row)] as const));
  return { ...items, rows: items.rows.map(row => withHeld(row, held.get(row.id))), arms: nalatiItemArms(slots) };
}
/** An item row naming its held document, when it has one. */
function withHeld<T extends object>(row: T, document: string | undefined): T { return document === undefined ? row : { ...row, held: document }; }
