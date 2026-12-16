// HOST-AUDIT HA15 (switch `creatures`, lane f114-nalati): with `creatures` on the herd's files move to generic homes
// (speciesSim.ts): `actors/wildlife.json` becomes `actors/populations/grasslands.json`, `actors/species-looks.json`
// becomes `look/creature-books/grasslands.json` (carrying the species program) and `actors/sheep.json` keeps only the
// crowd's bodies (`look/crowd-bodies/sheep.json`). The retained fixtures read through these: the shipped file when the
// product still writes it, else the new home, as the engine's own readers do (encounterBook.ts `readSpeciesProgram`).
import * as v from 'valibot';
import { SpeciesActorsFileSchema } from '@wildshard/format/speciesBookRows';
import type { ShardFolder } from '@wildshard/sdk/internal/engine/game/shardfile/shardFolder';
import { readSpeciesProgram } from '@wildshard/sdk/internal/engine/game/population/encounterBook';
import { CREATURE_BOOK } from '../../src/generators/speciesSim';

type Product = Pick<ShardFolder, 'json' | 'hasFile'>;

/** The population table: the wildlife file's pasture actor and group effects. */
export function nalatiPopulationFile(product: Pick<ShardFolder, 'hasFile'>): string {
  return product.hasFile('actors/wildlife.json') ? 'actors/wildlife.json' : 'actors/populations/grasslands.json';
}

/** The species program the elites decide by: the species book's when the product writes one, else the creature book's. */
export async function nalatiSpeciesProgram(product: Product): Promise<unknown> {
  if (product.hasFile('actors/sheep.json'))
    return v.parse(SpeciesActorsFileSchema, await product.json<unknown>('actors/sheep.json')).species.lookBook.program;
  return readSpeciesProgram(product, CREATURE_BOOK, () => { throw new Error('The creature book carries no species program'); });
}
