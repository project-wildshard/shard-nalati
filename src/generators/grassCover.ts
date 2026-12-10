/**
 * HOST-AUDIT HA20 (Z): Nalati's stealth on the generic senses host. The old `player/stealth` host hid a crouched player
 * whose grass cover, (grass - floor) / (low - floor), reached `hiddenCover`, with no threat near; a shot from hiding
 * did x`sneak.multiplier`. On `actors/senses` that is one `field` cover over the baked grass (`look.fields` `grass`,
 * `src/scripts/bake-grass-cover.mjs`): crouched where the grass stands at least floor + hiddenCover x (low - floor)
 * (0.915 m), unseen at any range (`notice` 0), not while sprinting; and `ambush` is the sneak multiplier. Engine's
 * `senses-stealth-parity` test proves this exact derivation hides the player on the same spans and lands the same
 * arrows. The `player/stealth` rows stay: the plan's `stealth.entry` (night, riding, the herd's shot landings) still
 * names them, and with `actors/senses` declared the old host stands down.
 */
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import type { AuthorSenses, AuthorWorldField } from '@wildshard/sdk/hostRows';
import type { Shardfile } from '@wildshard/format/shardSchema';

/** The committed bake (src/assets/grass-cover-<hash>), rewritten by `node src/scripts/bake-grass-cover.mjs`. */
export const GRASS_COVER_HASH = '406a28d22c8e616252464a5477486f8d6a9d911438faa359698884eb200ca518';

/** The bake's place: the tall grass's box over the zone (every cell above 0.9 m stands in it), 0.5 m cells, u8 shares
 *  of `span` metres (the tallest grass is 1.15 m). Bilinear between 0.5 m cells, it calls the hidden line as the old
 *  host's own grass does at 99.96% of points. */
export const GRASS_COVER = {
  groups: 'nalati.groups',
  span: 1.25,
  field: { id: 'grass', channels: 1, cell: 1, min: [-240, -144] as [number, number], max: [238, 204] as [number, number], encoding: 'u8' as const },
};

/** The old stealth rows' numbers the cover is drawn from. */
export interface StealthNumbers { readonly tuning: Readonly<Record<string, unknown>>; readonly sneak: { readonly multiplier: number } }

const tuned = (rows: StealthNumbers, name: string): number => {
  const value = rows.tuning[name];
  if (typeof value !== 'number') throw new Error(`Nalati stealth tuning has no ${name}`);
  return value;
};

/** `actors/senses` from the stealth rows: hidden is crouched in grass at the old hidden line, unseen at any range. */
export function nalatiSenses(rows: StealthNumbers): AuthorSenses {
  const floor = tuned(rows, 'floor'), min = (floor + tuned(rows, 'hiddenCover') * (tuned(rows, 'low') - floor)) / GRASS_COVER.span;
  return { version: 1, cover: [{ id: 'tall-grass', kind: 'field', tags: [], notice: 0, crouch: true, still: false, except: ['sprinting'],
    worldField: { id: GRASS_COVER.field.id, channel: 0, min } }], ambush: { damage: rows.sneak.multiplier, crit: 0 } };
}

/** The grass field row and its file. */
export interface NalatiGrassCover { readonly field: AuthorWorldField; readonly file: Shardfile['files'][number] }

/** The grass field row and its file, from the committed bake. */
export async function nalatiGrassCover(ctx: Pick<ProjectGenerationContext, 'cached' | 'asset'>): Promise<NalatiGrassCover> {
  const input = `assets/grass-cover-${GRASS_COVER_HASH}`;
  const files = await ctx.cached({ id: 'grass-cover', inputs: [input] }, inputs => {
    const bytes = inputs.get(input);
    if (bytes === undefined || bytes.length === 0) throw new Error('Missing Nalati grass cover: run node src/scripts/bake-grass-cover.mjs');
    return new Map([['grass-cover.bin', bytes]]);
  });
  const bytes = files.get('grass-cover.bin');
  if (bytes === undefined) throw new Error('Missing owned Nalati grass cover bytes');
  const hash = ctx.asset(bytes);
  if (hash !== GRASS_COVER_HASH) throw new Error('Nalati grass cover identity differs');
  return { field: { ...GRASS_COVER.field, rest: [0], source: 'bake', file: hash },
    // a server read (the senses' cover) and a page read at rest: a plain binary file, uncharged to the GPU
    file: { hash, kind: 'binary', compressed: bytes.byteLength, decoded: bytes.byteLength, gpu: 0, triangles: 0, draws: 0, dependencies: [], critical: true } };
}
