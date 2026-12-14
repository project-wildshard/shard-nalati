/** GR6: the Storm Titan and pasture program builder's typed surface (`stormTitanRows.mjs`). */
import type { compileReturnProjectionV2 } from '@wildshard/sdk/returnProjectionV2';
import type { Brain } from '@wildshard/format/encounterBrain';

type Dual = Awaited<ReturnType<typeof compileReturnProjectionV2>>;
/** One compiled programme: the ABI-1 row and its ABI-2 projection, both with empty inline bytes. */
export interface NalatiTitanProgram { script: Dual['program']['script']; bytes: string; v2: Dual['candidate'] & { bytes: string } }
/** The titan rows as the retired job's titan.generated.json held them (`wind` is pasture.generated.json). */
export interface NalatiTitanPrograms {
  attack: NalatiTitanProgram; fire: NalatiTitanProgram; wind: NalatiTitanProgram; rules: NalatiTitanProgram;
  compiled: { attack: { source: string; bytes: number; hash: string }; pasture: { source: string; bytes: number; hash: string } };
  /** HA18 (`titan` on): the Storm Titan's brain row and its module, folded into titan's (`compiled.attack` is then its). */
  brain?: { row: Brain; v2: NalatiTitanProgram['v2'] };
}
/** The module titan's row ships: the brain's with `titan` on, else the attack program's. */
export function titanModuleV2(programs: Pick<NalatiTitanPrograms, 'attack' | 'brain'>): NalatiTitanProgram['v2'];
/** One selected v2 module's bytes. */
export interface NalatiTitanModule { wasm: Uint8Array }
export const NALATI_TITAN_MODULE: string, NALATI_PASTURE_MODULE: string;
/** HA18 (`titan` on): the King's door law and the pasture entry that answers it first. */
export const KING_DOOR_SOURCE: string, KING_DOOR_PROJECT: string;
export function nalatiTitanRows(compile: typeof compileReturnProjectionV2, authored: ReadonlyMap<string, string>, options?: { door?: boolean }):
  Promise<{ programs: NalatiTitanPrograms; titan: NalatiTitanModule; pasture: NalatiTitanModule }>;
