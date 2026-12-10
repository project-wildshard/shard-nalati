// HOST-AUDIT HA10 (G4), lane w2-nalati: the Kunes as a declared `world/water` stream body, the one water a swimmer, a
// mount and the drawn surface read. Its id is the `world.water` draw row's (`river`), so the page pairs the two.
import { RIVER_LEVEL, riverHalfAt, riverZAt } from './layout';

/** A declared stream's rows (`@wildshard/format/water` StreamWaterSchema). */
export interface StreamBody {
  readonly id: string;
  readonly kind: 'stream';
  readonly width: number;
  readonly points: readonly { readonly x: number; readonly z: number; readonly level: number }[];
}
const CELL = 250;
// the drawn strip's reach: the corridor's half-width plus 4 m either side (waterStrips.ts)
const BANK = 4;

/** The river along its centreline, every few metres across the cell, as wide as the widest wet corridor. Ground above
 *  the level stays dry: a body only wets the ground under its surface. Its banks must fit the cell, so it stops 23.5 m
 *  short of each edge, where the berm stands. */
export function nalatiRiverBody(): StreamBody {
  let widest = 0;
  for (let x = -CELL; x <= CELL; x++) widest = Math.max(widest, riverHalfAt(x) + BANK);
  const width = Math.ceil(widest * 2), reach = CELL - width / 2, count = 113;
  const points = Array.from({ length: count }, (_, index): { x: number; z: number; level: number } => {
    const x = Math.round((-reach + ((2 * reach) * index) / (count - 1)) * 100) / 100;
    return { x, z: Math.round(riverZAt(x) * 100) / 100, level: RIVER_LEVEL };
  });
  return { id: 'river', kind: 'stream', width, points };
}
