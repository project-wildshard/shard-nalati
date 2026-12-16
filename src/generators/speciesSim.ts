// HOST-AUDIT HA15 (switch `creatures`, lane ha15-3): each declared species row carries its kind's sim record, the
// species look book row's own metadata (format 0.119 `sim`), so the engine raises an encounter's body (the patrol's
// riders, the arena guest, the slots, the wind elite) from the row and not from the book file `actors/sheep.json`.
import { haPort } from './haPorts';

/** HOST-AUDIT HA15 (`creatures`, lane ha15-4): the look book's generic home (format 0.119 `look/creature-books/<id>`), which
 *  the species rows name; off, the shipped `actors/species-looks.json`. */
export const CREATURE_BOOK = 'look/creature-books/grasslands.json';

interface SpeciesRows { readonly species: { readonly kind: string; sim?: unknown; book?: string }[] }

/** The look book's metadata by kind, from the species presentation (`lookBook.rows[].metadata`). */
function bookRecords(presentation: unknown): ReadonlyMap<string, unknown> {
  const rows: unknown = typeof presentation === 'object' && presentation !== null ? Reflect.get(Reflect.get(presentation, 'lookBook') ?? {}, 'rows') : undefined;
  if (!Array.isArray(rows)) throw new Error('Missing species look book');
  return new Map(rows.map((row: unknown) => {
    const metadata: unknown = typeof row === 'object' && row !== null ? Reflect.get(row, 'metadata') : undefined;
    const kind: unknown = typeof metadata === 'object' && metadata !== null ? Reflect.get(metadata, 'kind') : undefined;
    if (typeof kind !== 'string') throw new Error('Look book row has no kind');
    return [kind, metadata];
  }));
}

/** The rows, each species with its look book record as `sim` when `creatures` is on; off, the rows as they are. */
export function withSpeciesSims<T extends SpeciesRows>(looks: T, presentation: unknown): T {
  if (!haPort('creatures')) return looks;
  const records = bookRecords(presentation);
  for (const row of looks.species) {
    const record = records.get(row.kind);
    if (record === undefined) throw new Error(`Species ${row.kind} has no look book record`);
    row.sim = structuredClone(record);
    row.book = CREATURE_BOOK;
  }
  return looks;
}

export function creatureBookName(): string { return haPort('creatures') ? CREATURE_BOOK : 'actors/species-looks.json'; }

/** The packed looks, with each look row's skeleton's bones (the packed body of its first variant, from the species
 *  presentation's compact bodies) when `creatures` is on, so no reader opens `actors/sheep.json` for a pose; off, as they are. */
export function withLookBones<T extends { readonly rows: readonly unknown[] }>(looks: T, presentation: unknown): T | (T & { skeletons: Record<string, unknown> }) {
  if (!haPort('creatures')) return looks;
  const field = (value: unknown, key: string): unknown => typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined;
  const bodies = field(presentation, 'packedBodies'), book = field(field(presentation, 'lookBook'), 'rows');
  const packed = field(bodies, 'rows'), skeletonRows = field(bodies, 'skeletons');
  if (!Array.isArray(book) || !Array.isArray(packed) || !Array.isArray(skeletonRows)) throw new Error('Missing species packed bodies');
  const skeletons: Record<string, unknown> = {};
  for (const look of looks.rows) {
    const kind = field(look, 'kind'), skeleton = field(look, 'skeleton');
    const row: unknown = book.find((entry: unknown) => field(field(entry, 'metadata'), 'kind') === kind);
    const first = field(field(field(row, 'metadata'), 'variants'), '0');
    const body = field(field(field(row, 'variants'), String(field(first, 'id'))), 'body');
    const at: unknown = packed.find((entry: unknown) => field(entry, 'kind') === field(row, 'family') && field(entry, 'variant') === body);
    const bones = field(skeletonRows[Number(field(at, 'skeleton'))], 'bones');
    if (typeof skeleton !== 'string' || bones === undefined) throw new Error(`Look ${String(kind)} has no packed skeleton`);
    const known = skeletons[skeleton];
    if (known !== undefined && JSON.stringify(known) !== JSON.stringify(bones)) throw new Error(`Skeleton ${skeleton} differs between looks`);
    skeletons[skeleton] = structuredClone(bones);
  }
  return { ...looks, skeletons };
}
