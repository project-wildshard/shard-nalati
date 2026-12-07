import { nalatiNativeProgram } from './nalati-native-program';
import rows from './nalati-weather-original.json' with { type: 'json' };
import weather from './nalati-weatherChannels-original.json' with { type: 'json' };
import herd from './nalati-herdChannels-original.json' with { type: 'json' };
import { parseClientChannels } from '@wildshard/sdk/rows';
import { parseDecisionScripts } from '@wildshard/sdk/decisionScripts';
import { parseReturnProjectionV2 } from '@wildshard/format/returnProjectionV2';
import { hashImmutableBytes } from '@wildshard/format/immutable';
import type { NalatiWeather } from '../../src/generators/weatherProgram';
import { originalScriptOrder } from './original-script-order';
import * as v from 'valibot';

// Native typed admission retains every original field while making the
// declaration-only JSON boundary explicit to the pinned lint compiler.
const channelInput = v.looseObject({ clientChannels: v.unknown(), presentation: v.looseObject({}), sky: v.looseObject({}) });
const weatherInput: unknown = weather, herdInput: unknown = herd;
const weatherRows = v.parse(channelInput, weatherInput), herdRows = v.parse(channelInput, herdInput);

// WASM-HOST H13: the program and its v2 module come from the defining builder (nalati-weather-compile.mjs); the frozen
// rows keep only the reaction table and channels, since no ABI-1 witness ships.
const built = v.parse(v.object({ rows: v.looseObject({ script: v.unknown(), v2: v.unknown() }), binary: v.string() }), JSON.parse(await nalatiNativeProgram('weather')));
const binary = new Uint8Array(Buffer.from(built.binary, 'base64'));
const script = parseDecisionScripts([built.rows.script])[0], v2 = parseReturnProjectionV2(built.rows.v2);
if (script === undefined || script.module !== `blobs/wasm/${hashImmutableBytes(binary)}.wasm` || v2.artifact.hash !== hashImmutableBytes(binary))
  throw new Error('Weather executable differs');
/** Complete independent predecessor inputs; production always constructs its own weather. */
export const NALATI_WEATHER: NalatiWeather = {
  binary, rows: { ...rows, bytes: '', script: originalScriptOrder(built.rows.script, script), v2: { ...v2, bytes: '' }, compiled: { ...rows.compiled, bytes: binary.byteLength } },
  channels: {
    weather: { ...weatherRows, clientChannels: parseClientChannels(weatherRows.clientChannels) },
    herd: { ...herdRows, clientChannels: parseClientChannels(herdRows.clientChannels) },
  },
};
