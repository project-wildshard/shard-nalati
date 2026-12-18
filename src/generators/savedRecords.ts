/**
 * HOST-AUDIT HA21 (lane ha21): the saves row. `state.adventure` named its saved-record policy by a fixed zone file,
 * `quests/persistence.json`. `saves` on writes the generic `state.records` row (format 0.118) with the same policy in it
 * and ships no file. The policy names the same `state/state` fields (`nalati.bosses`, `.elites`, `.horse-names`,
 * `.cosmetics`, `.bond`, `.feat-counts`) and the same legacy keys, so every old save loads as it did and a save made on
 * either build loads in the other. Off, the build is byte for byte the shipped one.
 */
import type { ClientFeatureRow } from '@wildshard/format/clientPlan';
import { haPort } from './haPorts';
import { nalatiPersistenceRows } from './persistence';

/** The saved-record row either build writes. */
/** The shipped `state.adventure` row, which format 0.122 deleted: only a build with `saves` off writes it. */
interface StateAdventureRow { readonly kind: 'state.adventure'; readonly file: string; readonly id: string; readonly progress: boolean }
export type NalatiSavedRecordsRow = Extract<ClientFeatureRow, { kind: 'state.records' }> | StateAdventureRow;

/** The owner id other rows name (`elite.entry`'s `adventure`), and the old row's file. */
const RECORDS = { id: 'progress', file: 'quests/persistence.json' } as const;

/** The plan row: `state.records` with `saves` on, else the shipped `state.adventure`. */
export function nalatiSavedRecordsRow(): NalatiSavedRecordsRow {
  if (haPort('saves')) return { kind: 'state.records', id: RECORDS.id, progress: true, records: nalatiPersistenceRows() };
  return { kind: 'state.adventure', file: RECORDS.file, id: RECORDS.id, progress: true };
}

/** The policy's file: shipped with `saves` off only. */
export function nalatiSavedRecordsBlobs<T>(blob: () => T): readonly T[] {
  return haPort('saves') ? [] : [blob()];
}
