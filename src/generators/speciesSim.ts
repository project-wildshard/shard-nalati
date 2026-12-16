// HOST-AUDIT HA15 (switch `creatures`, lane ha15-3): each declared species row carries its kind's sim record, the
// species look book row's own metadata (format 0.119 `sim`), so the engine raises an encounter's body (the patrol's
// riders, the arena guest, the slots, the wind elite) from the row and not from the book file `actors/sheep.json`.
import { haPort } from './haPorts';

/** HOST-AUDIT HA15 (`creatures`, lane ha15-4): the look book's generic home (format 0.119 `look/creature-books/<id>`), which
 *  the species rows name; off, the shipped `actors/species-looks.json`. */
export const CREATURE_BOOK = 'look/creature-books/grasslands.json';

interface SpeciesRows { readonly species: { readonly kind: string; sim?: unknown; book?: string; directed?: unknown }[] }

/** The look book's rows by kind, from the species presentation (`lookBook.rows[]`). */
function bookRecords(presentation: unknown): ReadonlyMap<string, unknown> {
  const rows: unknown = typeof presentation === 'object' && presentation !== null ? Reflect.get(Reflect.get(presentation, 'lookBook') ?? {}, 'rows') : undefined;
  if (!Array.isArray(rows)) throw new Error('Missing species look book');
  return new Map(rows.map((row: unknown) => {
    const metadata: unknown = typeof row === 'object' && row !== null ? Reflect.get(row, 'metadata') : undefined;
    const kind: unknown = typeof metadata === 'object' && metadata !== null ? Reflect.get(metadata, 'kind') : undefined;
    if (typeof kind !== 'string') throw new Error('Look book row has no kind');
    return [kind, row];
  }));
}

/** The rows, each species with its look book record as `sim` when `creatures` is on; off, the rows as they are. */
export function withSpeciesSims<T extends SpeciesRows>(looks: T, presentation: unknown): T {
  if (!haPort('creatures')) return looks;
  const records = bookRecords(presentation);
  for (const row of looks.species) {
    const record = records.get(row.kind);
    if (record === undefined) throw new Error(`Species ${row.kind} has no look book record`);
    row.sim = structuredClone(Reflect.get(record as object, 'metadata'));
    row.book = CREATURE_BOOK;
    // HOST-AUDIT HA15 (lane ha15-5): a directed kind's row (the patrol's riders) rides on its species row (format 0.119)
    const directed: unknown = Reflect.get(record as object, 'directed');
    if (directed !== undefined) row.directed = structuredClone(directed);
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
  // HOST-AUDIT HA15 (lane ha15-5): the species program the directed kinds decide by (format 0.119 `program`)
  const program = field(field(presentation, 'lookBook'), 'program');
  return { ...looks, skeletons, ...program === undefined ? {} : { program: structuredClone(program) } };
}

/** HOST-AUDIT HA15 (`creatures`, lane ha15-5): the page herd's crowd body and binary under the generic folder (format 0.119
 *  `look/crowd-bodies/<id>`), which the camps' `herd` names; off, the shipped `actors/sheep.json` and `.bin`. */
export function crowdNames(): { readonly json: string; readonly binary: string } {
  return haPort('creatures') ? { json: 'look/crowd-bodies/sheep.json', binary: 'look/crowd-bodies/sheep.bin' } : { json: 'actors/sheep.json', binary: 'actors/sheep.bin' };
}
/** The crowd file: on, the crowd body alone (its species presentation rides on the rows and the look book); off, whole. */
export function crowdFile<T extends { readonly species: unknown }>(file: T): T | Omit<T, 'species'> {
  if (!haPort('creatures')) return file;
  const { species: _species, ...body } = file;
  return body;
}

/** HOST-AUDIT HA15 (`creatures`, lane ha15-6): the population table (the page wildlife rows) and the habitat the bake's
 *  owners read, under their folder homes (format 0.119), where the shard shipped `actors/wildlife.json` and
 *  `sim/population-metadata.json`. */
export function populationNames(): { readonly table: string; readonly habitat: string } {
  return haPort('creatures') ? { table: 'actors/populations/grasslands.json', habitat: 'world/habitats/grasslands.json' }
    : { table: 'actors/wildlife.json', habitat: 'sim/population-metadata.json' };
}
/** HOST-AUDIT HA3/HA27: the wildlife population's own plan row (moved from output.ts, lane ha15-5). */
export const NALATI_WILDLIFE_ROW = { kind: 'population.wildlife', file: 'actors/wildlife.json', crowd: { json: 'actors/sheep.json', binary: 'actors/sheep.bin' },
  navSteer: true, publish: 'wildlife', frame: { id: 'engine.population.wildlife', after: [], before: ['engine.creatures.update'] } } as const;
/** HOST-AUDIT HA15 (`creatures`, lane ha15-5): the same herd as the camps' own (`actors/creatures` `herd`, format 0.119),
 *  over the crowd body's generic names, so the page needs no `population.wildlife` row. */
export function nalatiPageHerd(): { file: string; crowd: { json: string; binary: string }; navSteer: boolean; publish: string; frame: { id: string; after: string[]; before: string[] } } {
  const { kind: _kind, crowd: _crowd, frame, ...row } = NALATI_WILDLIFE_ROW;
  return { ...row, file: populationNames().table, crowd: { ...crowdNames() }, frame: { id: frame.id, after: [...frame.after], before: [...frame.before] } };
}
