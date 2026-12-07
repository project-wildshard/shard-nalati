import { nalatiNightRows } from '../../src/generators/nightRows';
import { NALATI_WEATHER } from './nalati-weather';

/** GR6: the night roster rows as the shard build makes them (nightRows.ts) around the compiled weather decision; the retired
 *  job's data/night.generated.json no longer exists. */
export const NALATI_NIGHT: ReturnType<typeof nalatiNightRows> = nalatiNightRows({ script: NALATI_WEATHER.rows.script, bytes: NALATI_WEATHER.rows.bytes, v2: NALATI_WEATHER.rows.v2 });
