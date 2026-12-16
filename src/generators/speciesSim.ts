// HOST-AUDIT HA15 (switch `creatures`, lane ha15-3): each declared species row carries its kind's sim record, the
// species look book row's own metadata (format 0.119 `sim`), so the engine raises an encounter's body (the patrol's
// riders, the arena guest, the slots, the wind elite) from the row and not from the book file `actors/sheep.json`.
import { haPort } from './haPorts';

interface SpeciesRows { readonly species: { readonly kind: string; sim?: unknown }[] }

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
  }
  return looks;
}
