import assembly from '../data/headlessAssembly.json' with { type: 'json' };
import { buildEliteEntryPageRows } from './eliteEntryRows';
import { fightFile, haPort, withFightFiles } from './haPorts';
import { EAGLE_ROCK } from './layout';
import { populationNames } from './speciesSim';

// HOST-AUDIT HA18 (lane nalati-r4, switch `pages`): the night's `timed.encounters` row and the elites' `elite.construct`
// and `elite.entry` rows. Off, the plan writes the three as it always has; on, they are the night patrol's stand `page`
// (format 0.122.2): the timed row's fields, the rows' file the stand's own `rows`, and the elites' rows under `elites`,
// over the page's night and weather. The fields no engine reads (`species`, `fight`) go.

/** The night's page row, as the plan wrote it. */
function timedRow() { return withFightFiles(assembly.constants.timedEntry); }
/** The elites' construction row, as the plan wrote it. */
function constructRow() {
  const { file: _file, ...entry } = assembly.constants.eliteEntry;
  return { ...entry, admission: populationNames().table, rows: buildEliteEntryPageRows() };
}
/** The elites' play entry row, as the plan wrote it. */
const ENTRY_ROW = { kind: 'elite.entry', owner: 'nalati.elites', adventure: 'progress', body: 'animals', rock: EAGLE_ROCK, taming: 'riding' } as const;

/** The plan's elite entry row (`pages` off). */
export function nalatiEliteEntryRows(): readonly (typeof ENTRY_ROW)[] { return haPort('pages') ? [] : [ENTRY_ROW]; }
/** The plan's elite construction and night rows (`pages` off), in the plan's place. */
export function nalatiNightPlanRows(): readonly (ReturnType<typeof constructRow> | ReturnType<typeof timedRow>)[] {
  return haPort('pages') ? [] : [constructRow(), timedRow()];
}
/** The night patrol stand's `page` (`pages` on): the night's row and its elites, as the three plan rows held them. */
export function nalatiPatrolPage(rows: string): Readonly<Record<string, unknown>> | undefined {
  if (!haPort('pages')) return undefined;
  const { kind: _timed, species: _species, file, ...night } = timedRow();
  const { kind: _construct, fight: _fight, weather, night: owner, ...construct } = constructRow();
  const { kind: _entry, owner: _owner, ...entry } = ENTRY_ROW;
  if (file !== rows || file !== fightFile('combat/timed-encounters.json') || weather !== night.weather || owner !== night.owner || _owner !== construct.owner)
    throw new Error('The night patrol\'s page names another file, night or weather');
  return { ...night, elites: { ...construct, ...entry } };
}
