import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { hashImmutableBytes } from '@wildshard/sdk/immutable';
import { parseDecisionScripts, type DecisionScriptRow } from '@wildshard/sdk/decisionScripts';
import { parseReturnProjectionV2, type ReturnProjectionV2Rows } from '@wildshard/format/returnProjectionV2';
import { NALATI_DECISION_SOURCES, TIMED_SOURCES } from './decisionSourceInventory';
import { TIMED_BATCH, TIMED_OUTPUTS, timedFold, type ModuleNames } from './timedBrain';
import { haPort } from './haPorts';

/**
 * The steppe storm as weather reactions (G474, engine `game/weather/reactions` WeatherReactions) at 10 Hz: the bolt clock runs
 * while nothing is armed; a ready storm arms a strike on the highest point of a cell round the player (the yurts and the
 * covered player excepted) and lands it 1.2 s later; a gust front or a waning storm only flashes in the cloud; GET LOW
 * while the player is the highest thing within 30 m; the wind the phase asks for (the Storm Titan holds his storm open).
 * The page and the renderer-free host add the struck points and the shelters.
 */
const reg=(name: string): string=>`register.${name}`,inp=(name: string): string=>`input.${name}`,out=(name: string): [string, string]=>[name,`output.${name}`];
const player=['px','py','pz','crouched','mounted','sheltered'].map(name=>[name,inp(name)]);
export const STORM={version:1,hz:10,hud:{chips:[{state:'building',within:45,title:'Storm in {left}',tone:'soon'},{state:'gust',title:'Storm',tone:'storm'},{state:'storm',title:'Storm {left}',tone:'storm'},{state:'clearing',title:'Clearing',tone:'clearing'}],sub:'WIND {wind} m/s',low:'low'},actions:{event:'lightning',unless:'armed'},active:['gust','storm'],flash:'flash',shelter:{margin:1.5,circles:[]},points:[],steps:[
 {signal:'tick',observe:[['dt','dt'],['armed',reg('armed')],['pendingT',reg('pendingT')],['ready',reg('ready')],['storm','state.storm'],['gust','state.gust'],['bearing',reg('stormFrom')],['flash',reg('flash')]],random:true,
  write:[['pendingT',reg('pendingT')],['land',reg('land')],['arm',reg('arm')],['flash',reg('flash')]],emit:[{event:'flash',when:'distance',fields:[out('distance'),out('bearing')]}]},
 {signal:'arm',when:reg('arm'),observe:[['px',inp('px')],['pz',inp('pz')],['lowFor',reg('lowFor')]],random:true,write:[['x',reg('cx')],['z',reg('cz')],['radius',reg('cradius')]],emit:[]},
 {signal:'pick',when:reg('arm'),observe:[...player,['cx',reg('cx')],['cz',reg('cz')],['radius',reg('cradius')]],probe:{x:reg('cx'),z:reg('cz'),radius:reg('cradius')},
  write:[['x',reg('sx')],['y',reg('sy')],['z',reg('sz')],['kind',reg('skind')],['armed',reg('armed')],['pendingT',reg('pendingT')]],emit:[{event:'telegraph',when:'x',fields:[out('x'),out('y'),out('z'),out('kind')]}]},
 {signal:'hit',when:reg('land'),observe:[...player,['x',reg('sx')],['y',reg('sy')],['z',reg('sz')],['kind',reg('skind')]],write:[['flash',reg('flash')],['armed',reg('armed')],['land',reg('land')]],
  emit:[{event:'strike',when:'distance',fields:[['x',reg('sx')],['y',reg('sy')],['z',reg('sz')],['kind',reg('skind')]]},{event:'flash',when:'distance',fields:[out('distance'),out('bearing')]},{event:'hurt',when:'damage',fields:[out('damage')]},{event:'burn',when:'burn',fields:[['x',reg('sx')],['y',reg('sy')],['z',reg('sz')]]}]},
 {signal:'low',observe:[...player,['dt','dt'],['lowFor',reg('lowFor')],['gust','state.gust'],['storm','state.storm']],probe:{x:inp('px'),z:inp('pz'),radius:30},write:[['low',reg('low')],['lowFor',reg('lowFor')]],emit:[]},
 {signal:'wind',observe:[['titanHeld',inp('held')],...['storm','gust','building','after'].map(state=>[state,`state.${state}`]),['phaseT','phaseT'],['phaseLen','phaseLen'],['asked',reg('asked')],
   ...['calmSpeed','calmDir','calmGust'].map(name=>[name,inp(name)]),['windSpeed',reg('windSpeed')],['windGustiness',reg('windGustiness')]],
  write:[['phaseT','phaseT'],['asked',reg('asked')]],emit:[{event:'wind',when:'speed',fields:[out('speed'),out('dir'),out('gustiness'),out('seconds')]}]},
]};



const FIELDS_OFF: readonly string[] = ["phase", "living", "kills", "empty", "killed", "hidden", "active", "after", "armed", "asked", "bearing", "bestIndex", "bestKind", "bestScore", "bestX", "bestY", "bestZ", "blocked", "building", "calmDir", "calmGust", "calmSpeed", "count", "crouched", "cx", "cz", "dt", "first", "gust", "index", "kind", "lowFor", "mounted", "pendingT", "phaseLen", "phaseT", "px", "py", "pz", "radius", "ready", "scan", "sheltered", "storm", "titanHeld", "top", "windGustiness", "windSpeed", "x", "y", "z", "at", "slot", "s", "ax", "az", "mode", "theta", "dir", "t", "respawn", "hold", "night", "alive", "dead", "dying", "fade", "fadeTarget", "vx", "vz", "gone", "fireT", "quiet", "distance", "engaged", "flash", "canter", "center", "x0", "x1", "x2", "x3", "z1", "z2", "z3", "z4", "d1", "d2", "d3", "d4"];
const CHANNELS_OFF: readonly string[] = ["vx", "vz", "first", "phase", "kills", "dissolve", "arm", "armed", "burn", "asked", "bearing", "damage", "dir", "distance", "flash", "gustiness", "index", "kind", "land", "low", "lowFor", "pendingT", "phaseT", "radius", "score", "seconds", "speed", "x", "y", "z", "s", "yaw", "mode", "theta", "t", "turn", "respawn", "spawn", "killed", "dead", "dying", "fade", "fadeTarget", "retire", "dx", "dy", "dz", "broken", "statue", "fireT", "shoot"];
const SIGNALS_OFF: readonly string[] = ["patrolMotion", "warriorCycle", "patrolFire", "patrolCycle", "patrolEmpty", "patrolDissolve", "arm", "hit", "low", "pick", "tick", "wind", "lineStart", "lineSlot", "line", "target", "roster", "rider", "aim", "tonight", "warrior", "fire", "retry"];
/** HOST-AUDIT HA9 (switch `weather`): the names behaviour/climate.as adds (none the storm already has). */
const CLIMATE_SOURCE = 'behaviour/climate.as';
const CLIMATE_FIELDS: readonly string[] = ['clear', 'clearing', 'nextBolt', 'nextGust', 'prevWet', 'u', 'windTarget'];
const CLIMATE_CHANNELS: readonly string[] = ['front', 'nextBolt', 'nextGust', 'overcast', 'rain', 'rainbow', 'ready', 'wet', 'windGustiness', 'windSpeed', 'windTarget'];
const CLIMATE_SIGNALS: readonly string[] = ['actions', 'enter', 'force', 'lightning', 'values'];
/** Original admitted weather script plus its owned executable bytes. */
export interface NalatiWeatherDecision {
  script: DecisionScriptRow;
  bytes: '';
  /** The program on ABI v2 (WASM-HOST H13): `script` names `binary`, its v2 module; no ABI-1 witness ships. */
  v2: ReturnProjectionV2Rows & { readonly bytes: '' };
  binary: Uint8Array;
}
/** The weather module's own names (climate's with `weather` on): the night patrol's brain shares them when `timed` is on. */
export function weatherNames(): ModuleNames {
  const climate = haPort('weather');
  return { fields: climate ? [...FIELDS_OFF, ...CLIMATE_FIELDS] : FIELDS_OFF, channels: climate ? [...CHANNELS_OFF, ...CLIMATE_CHANNELS] : CHANNELS_OFF,
    signals: climate ? [...SIGNALS_OFF, ...CLIMATE_SIGNALS] : SIGNALS_OFF };
}
const WEATHER_BINDING = './generated/nalatiWeather';
/** Every other listener of one weather step in one call (R1-17), each with its observations and up to eight probes. */
const WEATHER_BATCH = { requests: 16, rows: 4096, pages: 4 } as const;

const aliases = (names: readonly string[]): Record<string, string> =>
  Object.fromEntries(names.map((name): [string, string] => [name, name]));
const registry = (names: readonly string[]): Map<string, number> =>
  new Map([...names].sort((a, b) => a < b ? -1 : a > b ? 1 : 0).map((name, index): [string, number] => [name, index + 1]));

/** Compile the original weather ABI through injected capabilities and the complete literal AS inventory.
 * Keep the original registries, 3,184-line ceiling and single-signal option; no filesystem service or fallback is used. */
export async function weatherDecision(ctx: Pick<ProjectGenerationContext, 'cached' | 'compileReturnProjection'>): Promise<NalatiWeatherDecision> {
  const compile = ctx.compileReturnProjection;
  if (compile === undefined) throw new Error('Weather source requires injected decision compilation');
  // HA18 (lanes nal-fights and nal-fights-2, `timed`): the night patrol's law (behaviour/timedBrain.as, proved in the
  // engine's encounter-brain-timed-law-as.test.ts) folds into this module, shrunk to fit its frame (timedBrain.ts): the
  // module's entry becomes weatherTimed.as, its names weather's and the brain's, its output room 102 (four pages at the
  // batch). Off, nothing here changes.
  const timed = haPort('timed');
  // HOST-AUDIT HA9 (switch `weather`): behaviour/climate.as (the sky's numbers and register actions) compiles onto the end
  // of weather.as, one module, so the climate program and the storm share the module the return scripts lend
  const climate = haPort('weather'), FIELDS = climate ? [...FIELDS_OFF, ...CLIMATE_FIELDS] : FIELDS_OFF;
  const CHANNELS = climate ? [...CHANNELS_OFF, ...CLIMATE_CHANNELS] : CHANNELS_OFF, SIGNALS = climate ? [...SIGNALS_OFF, ...CLIMATE_SIGNALS] : SIGNALS_OFF;
  const sources = [...NALATI_DECISION_SOURCES, ...climate ? [CLIMATE_SOURCE] : [], ...timed ? TIMED_SOURCES : []];
  const cacheId = `weather-decision-v2-${climate ? 'climate' : 'only'}${timed ? '-timed' : ''}`;
  const files = await ctx.cached({ id: cacheId, inputs: sources }, async inputs => {
    const text = new TextDecoder('utf-8', { fatal: true });
    const authored = new Map(NALATI_DECISION_SOURCES.map((name): [string, string] => {
      const bytes = inputs.get(name);
      if (bytes === undefined || bytes.length === 0) throw new Error(`Missing original weather source: ${name}`);
      return [name, text.decode(bytes)];
    }));
    const plain = authored.get('behaviour/weather.as'), law = inputs.get(TIMED_SOURCES[0] ?? '');
    if (climate) {
      const own = inputs.get(CLIMATE_SOURCE), weather = authored.get('behaviour/weather.as'), call = 'resultCount=0;decide(signal,value,source);';
      if (own === undefined || weather?.includes(call) !== true) throw new Error('Missing climate source or its call site');
      authored.set('behaviour/weather.as', `${weather.replace(call, `${call}climate(signal);`)}\n${text.decode(own)}`);
    }
    // `timed`: the law reads a copy of the plain weather.as (no climate) through its in-module frame
    const fold = timed ? timedFold({ fields: FIELDS, channels: CHANNELS, signals: SIGNALS },
      new Map([['behaviour/weather.as', plain ?? ''], ['behaviour/timedBrain.as', law === undefined ? '' : text.decode(law)]]), WEATHER_BINDING) : undefined;
    const foldLines = fold === undefined ? 0 : [...fold.sources.values()].reduce((sum, source) => sum + source.split('\n').length, 0);
    for (const [name, source] of fold?.sources ?? []) authored.set(name, source);
    const names = fold?.names ?? { fields: aliases(FIELDS), channels: aliases(CHANNELS), signals: aliases(SIGNALS) };
    const source = { id: 'nalati.weather', abi: '2.0', side: 'sim', module: `blobs/wasm/${'0'.repeat(64)}.wasm`, source: fold?.entry ?? 'behaviour/weather.as',
      binding: { shard: true }, pages: 1, onFail: 'hold', on: ['signal'], tick: null, stateVersion: 1, state: [], params: {},
      reads: ['field', 'random', 'groundHeight', 'radial'], commands: ['channel'], ...names };
    const named = (book: Readonly<Record<string, string>>): Map<string, number> => registry(Object.values(book));
    const dual = await compile(source, { fields: named(names.fields), channels: named(names.channels), signals: named(names.signals) }, authored,
      { asLineCeiling: 3184 + foldLines, singleSignal: true, outputCapacity: fold === undefined ? CHANNELS.length : TIMED_OUTPUTS,
        batch: fold === undefined ? WEATHER_BATCH : { ...TIMED_BATCH, pages: WEATHER_BATCH.pages } });
    return new Map([['weather.json', new TextEncoder().encode(JSON.stringify(dual.program))], ['weather.wasm', dual.binary]]);
  });
  const metadata = files.get('weather.json'), binary = files.get('weather.wasm');
  if (files.size !== 2 || metadata === undefined || binary === undefined || binary.length === 0) throw new Error('Owned weather inventory differs');
  const row: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(metadata));
  if (typeof row !== 'object' || row === null || !('script' in row) || !('bytes' in row) || !('v2' in row) || row.bytes !== '') throw new Error('Invalid owned weather metadata');
  const script = parseDecisionScripts([row.script])[0];
  if (script === undefined || script.id !== 'nalati.weather' || script.source !== (timed ? 'behaviour/weatherTimed.as' : 'behaviour/weather.as') || script.pages !== 1
    || script.module !== `blobs/wasm/${hashImmutableBytes(binary)}.wasm`) throw new Error('Owned weather executable identity differs');
  const v2 = parseReturnProjectionV2(row.v2);
  if (v2.bytes !== '' || v2.batch === undefined || v2.artifact.hash !== hashImmutableBytes(binary)) throw new Error('Owned weather projection identity differs');
  return { script, bytes: '', v2: { ...v2, bytes: '' }, binary };
}
