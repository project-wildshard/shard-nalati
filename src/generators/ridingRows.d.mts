/** GR6: the riding program builder's typed surface (`ridingRows.mjs`). */
import type { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import type rules from '../data/ridingRules.json';
import type reins from '../data/reins.json';
import type forager from '../data/marmotForager.json';
import type { Brain } from '@wildshard/format/encounterBrain';

type Dual = Awaited<ReturnType<typeof compileReturnProjectionV2>>;
type Rules = typeof rules;
/** The mounts / taming / riding program: the ABI-1 row and its ABI-2 projection, both with empty inline bytes. */
export interface NalatiRidingProgram { script: Dual['program']['script']; bytes: string; v2: Dual['candidate'] & { bytes: string } }
/** Population rows the native groups and the elite assembly read (the authored rows plus variants, flocks, forager). */
export type NalatiRidingPopulation = Rules['population'] & {
  variants: { kind: string; rows: { id: string; scale: unknown }[] }[];
  flocks: { row: Record<string, unknown> & { seed: number }; dog: boolean }[];
  forager: { row: typeof forager; seed: number };
};
/** The riding rows as the retired job's riding.generated.json held them. */
export interface NalatiRidingPrograms {
  client: Rules['client']; reins: typeof reins; population: NalatiRidingPopulation; initial: Rules['initial'];
  approach: NalatiRidingProgram; breaking: NalatiRidingProgram; riding: NalatiRidingProgram;
  compiled: { source: string; bytes: number; hash: string };
  /** HA18 (lane elites, `elites` on): the wind elite's brain row, its law folded into this module (windBrain.ts). */
  brain?: Brain;
  /** HA18 (lane elites-2, `elites` on): Aqbars' brain row, his law folded into this module beside the wind's (elitesFold.ts). */
  pouncer?: Brain;
  /** HA18 (lane elites-3, `elites` on): Kokbori's brain row, her law folded into this module beside the other two. */
  howler?: Brain;
  /** HA18 (lane elites-4, `elites` on): argymaq's brain row, his law folded into this module beside the other three. */
  herd?: Brain;
}
/** The ecology rows the population reads. */
export interface NalatiRidingEcology {
  readonly species: { readonly kokbori: { readonly kind: string; readonly variants: readonly { readonly id: string; readonly scale: unknown }[] } };
  readonly flocks: { readonly world: readonly { readonly seed: number }[] };
  readonly wildlife: { readonly flocks: readonly { readonly dog?: boolean }[] };
}
export const NALATI_RIDING_SOURCES: readonly string[];
export function nalatiRidingPopulation(ecology: NalatiRidingEcology): NalatiRidingPopulation;
/** `elitesLaws` (HA18, `elites` on): behaviour/windBrain.as, aqbarsBrain.as, kokboriBrain.as and argymaqBrain.as, folded into the mounts module (elitesFold.ts). */
export function nalatiRidingRows(compile: typeof compileReturnProjectionV2, read: (source: string) => string, ecology: NalatiRidingEcology, elitesLaws?: { readonly wind: string; readonly aqbars: string; readonly kokbori: string; readonly argymaq: string }):
  Promise<{ programs: NalatiRidingPrograms; wasm: Uint8Array }>;
