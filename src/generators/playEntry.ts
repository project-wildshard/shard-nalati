/**
 * HOST-AUDIT HA20 (lane ha20): the play's entry. With `actors/senses` carrying Nalati's stealth (grassCover.ts), the plan's
 * `stealth.entry` still did three things that are not stealth: the night patrol takes the play's animals, the ride is
 * entered with the arsenal's kit (and exposed as `nalati.ride`), and a shot landing more than 4.5 m from the shooter
 * disturbs the herd and the ride. `stealth` on writes them as the generic `play.entry` row (format 0.118) and drops the
 * `player/stealth` rows, which only the old host read. Off, the build is byte for byte the shipped one.
 */
import type { ClientFeatureRow } from '@wildshard/format/clientPlan';
import { haPort } from './haPorts';

/** The entry row either build writes. */
export type NalatiPlayEntryRow = Extract<ClientFeatureRow, { kind: 'play.entry' | 'stealth.entry' }>;

/** The row's owners and the landing's exclusion, one place for both builds. */
const ENTRY = { claims: 'nalati.arsenal', ride: 'nalati.riding', night: 'nalati.night', exclusion: 4.5, debug: 'nalati.ride' } as const;

/** The plan row: `play.entry` with `stealth` on, else the shipped `stealth.entry`. */
export function nalatiPlayEntry(): NalatiPlayEntryRow {
  if (haPort('stealth')) return { kind: 'play.entry', claims: ENTRY.claims, ride: ENTRY.ride, animals: [ENTRY.night], landing: { exclusion: ENTRY.exclusion }, debug: ENTRY.debug };
  return { kind: 'stealth.entry', owner: 'nalati.stealth', claims: ENTRY.claims, riding: ENTRY.ride, night: ENTRY.night, bow: 'bow', melee: 'polearm',
    impactExclusion: ENTRY.exclusion, debugRiding: ENTRY.debug, frame: { id: 'shard.nalati.stealth', after: ['engine.population.wildlife'], before: ['engine.creatures.update'] } };
}

/** The `player/stealth` section: shipped with `stealth` off only. */
export function nalatiStealthSections<T>(rows: T): readonly (readonly ['player/stealth', T])[] {
  return haPort('stealth') ? [] : [['player/stealth', rows]];
}
