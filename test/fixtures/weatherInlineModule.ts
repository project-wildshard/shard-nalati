// WASM-HOST H13: the night and encounter oracles run the weather program's own v2 module inline; no ABI-1 witness ships.
import { NALATI_NIGHT } from './nalati-night';
import { NALATI_WEATHER } from './nalati-weather';
import * as v from 'valibot';

const bytes=Buffer.from(NALATI_WEATHER.binary).toString('base64');
export const weatherModuleBytes=Uint8Array.from(NALATI_WEATHER.binary);
export const weatherRaw=NALATI_WEATHER.rows;
export const weatherProgram={script:NALATI_WEATHER.rows.script,bytes:'',v2:{...NALATI_WEATHER.rows.v2,bytes}};
export function withWeatherModule<T extends {program:{script:{module:string};bytes:string;v2?:object}}>(row:T): T {
  if(row.program.script.module!==NALATI_WEATHER.rows.script.module)throw new Error('Night program names another weather module');
  return {...row,program:{...row.program,v2:{...NALATI_WEATHER.rows.v2,bytes}}};
}

export const nightParameters=v.parse(v.object({parameters:v.record(v.string(),v.number())}),
  structuredClone(NALATI_NIGHT)).parameters;
