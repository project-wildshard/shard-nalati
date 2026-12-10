import { haPort } from './haPorts';
import type { AuthorDayClock as DayClockRow } from '@wildshard/sdk/rows';
import NALATI_MANIFEST_ROWS from '../data/manifestRows.json' with { type: 'json' };

/** The page and native clock's initial sun alignment, resolved from the authored manifest at build time. */
export function nalatiDayClockRow(): DayClockRow {
 const sun = NALATI_MANIFEST_ROWS.sky.sun, maxEl = 58;
 const x = Math.PI - Math.asin(Math.min(1, Math.max(-1, sun.elevation / maxEl)));
 const hour = 6 + x * 12 / Math.PI, az = 90 + (hour - 6) * 15;
 return { units: 'hour', start: hour, sun: { maxElevation: maxEl, azimuthOffset: sun.azimuth - az },
 schedule: [
  { phase: 'dawn', from: 4.5, to: 7, minutes: 2.5 },
  { phase: 'day', from: 7, to: 16.5, minutes: 10 },
  { phase: 'golden', from: 16.5, to: 18, minutes: 3 },
  { phase: 'dusk', from: 18, to: 19.75, minutes: 3.5 },
  { phase: 'night', from: 19.75, to: 28.5, minutes: 7 },
 ], pauseOnPin: true,
 fixed: { midday: 12, golden: 17.1, sunset: 17.85, night: 22.5 }, presets: { dawn: 5.6, noon: 12, dusk: 18.15, night: 22.5 },
 };
}

/** HOST-AUDIT HA3/HA27: the same clock as a `world/days` row, so the engine's forest-weather fallback can go. A days row
 *  runs 0-24, so the night that wraps past midnight (19.75-28.5) splits at 24, its 7 minutes shared by hours: every
 *  segment keeps its rate and the day its length. The row has no `pauseOnPin`: the page's pin is the page clock's. */
export function nalatiDaysRow(): { id: string; units: 'hour'; start: number; schedule: { phase: 'dawn' | 'day' | 'golden' | 'dusk' | 'night'; from: number; to: number; minutes: number }[]; sun: { maxElevation: number; azimuthOffset: number }; fixed: { midday: number; golden: number; sunset: number; night: number }; presets: { dawn: number; noon: number; dusk: number; night: number }; pauseOnPin?: boolean } {
  const clock = nalatiDayClockRow();
  const schedule = clock.schedule.flatMap(row => {
    if (row.to <= 24) return [{ ...row }];
    const hours = row.to - row.from, early = row.to - 24;
    return [{ phase: row.phase, from: 0, to: early, minutes: row.minutes * early / hours }, { phase: row.phase, from: row.from, to: 24, minutes: row.minutes * (24 - row.from) / hours }];
  }).sort((a, b) => a.from - b.from);
  // HA6 (switch `sky`): the painted sky runs on this row, so it carries the page clock's pause on a pinned light preset
  return { id: 'nalati.day', units: 'hour', start: clock.start % 24, schedule, sun: { ...clock.sun }, fixed: { ...clock.fixed }, presets: { ...clock.presets },
    ...haPort('sky') ? { pauseOnPin: true } : {} };
}
