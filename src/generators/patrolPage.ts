import assembly from '../data/headlessAssembly.json' with { type: 'json' };
import { buildEliteEntryPageRows } from './eliteEntryRows';
import { fightFile, withFightFiles } from './haPorts';
import { EAGLE_ROCK } from './layout';
import { populationNames } from './speciesSim';

// HOST-AUDIT HA18 (lane nalati-r4): the night's row and the elites' rows stand on the night patrol's `page` (format
// 0.122.2): the night's fields, its rows' file the stand's own `rows`, and the elites' rows under `elites`, over the
// page's night and weather. Lane final-sweep (sdk 0.13): the `pages` switch and its plan rows (`timed.encounters`,
// `elite.construct`, `elite.entry`, kinds format 0.123.0 deleted) are gone, and so are the constants' kind fields.

/** The night's fields. */
function nightRow() { return withFightFiles(assembly.constants.timedEntry); }
/** The elites' construction fields. */
function eliteRow() {
  return { ...assembly.constants.eliteEntry, admission: populationNames().table, rows: buildEliteEntryPageRows() };
}
/** The elites' play fields. */
const ENTRY = { adventure: 'progress', body: 'animals', rock: EAGLE_ROCK, taming: 'riding' } as const;

/** The night patrol stand's `page`: the night's fields and its elites. */
export function nalatiPatrolPage(rows: string): Readonly<Record<string, unknown>> {
  const { file, ...night } = nightRow();
  const { weather, night: owner, ...construct } = eliteRow();
  if (file !== rows || file !== fightFile('combat/timed-encounters.json') || weather !== night.weather || owner !== night.owner)
    throw new Error('The night patrol\'s page names another file, night or weather');
  return { ...night, elites: { ...construct, ...ENTRY } };
}
