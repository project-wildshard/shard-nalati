import { brainFrame, type Brain } from '@wildshard/format/encounterBrain';
import { WIND_OUTPUTS, WIND_PROGRAM, nalatiWindRows, windBrainRow, windJoinedNames, windRowsSource } from './windBrain';
import { aqbarsBrainRow, aqbarsEntries, aqbarsOwnNames, aqbarsRowsSource, nalatiPouncerRows } from './aqbarsBrain';
import type { ModuleNames, TimedNames } from './timedBrain';

/**
 * HOST-AUDIT HA18 (behind `haPort('elites')`, lanes elites and elites-2): the elites' laws folded into the mounts module
 * (a level runs eight modules and Nalati's are all taken): the wind elite's (windBrain.ts) and Aqbars' (aqbarsBrain.ts).
 * `behaviour/mountsElites.as`, the module's entry, sends the brains' calls to their laws and every other signal to the
 * mounts. A brain call is Aqbars' when its frame carries his memory (a brain's memory rides every call it makes), else
 * the wind's. Both brains share the module's names: their verbs' channels and frame fields are one set.
 */
export const ELITES_PROGRAM = WIND_PROGRAM;

/** The module's entry with the laws folded in. */
function mountsElitesSource(binding: string, entries: readonly string[], his: string): string {
  return [
    `import {Signal,Field,Read} from '${binding}';`,
    'import {onSignal as mounts} from \'./mountsProject\';',
    'import {onSignal as wind} from \'./windBrain\';',
    'import {onSignal as aqbars} from \'./aqbarsBrain\';',
    '// HA18 (generated: elitesFold.ts, `elites` on): one module answers the mounts and the elites\' brains (a level\'s',
    '// eight modules are taken). The brains\' entries are names the mounts never answer; a call is Aqbars\' when its frame',
    '// carries his memory.',
    'export function onSignal(signal:i32,value:f64,source:i32):void{',
    `  if(${entries.map(name => `signal==Signal.${name}`).join('||')}){if(Read.present(0,Field.${his}))aqbars(signal,value,source);else wind(signal,value,source);}`,
    '  else mounts(signal,value,source);}',
    '',
  ].join('\n');
}

/** The fold: the two brain rows, the joined names, the sources the module adds, its entry and its reads. */
export function elitesFold(host: ModuleNames, laws: { readonly wind: string; readonly aqbars: string }, binding: string):
  { wind: Brain; aqbars: Brain; names: TimedNames; sources: Map<string, string>; entry: string; reads: string[] } {
  const windRows = nalatiWindRows(), pouncerRows = nalatiPouncerRows();
  const windOwn = windBrainRow(windRows, ELITES_PROGRAM), aqbarsOwn = aqbarsBrainRow(pouncerRows, ELITES_PROGRAM);
  const entries = [...new Set([...brainFrame(windOwn).signals, ...aqbarsEntries(aqbarsOwn)])];
  for (const name of entries) if (host.signals.includes(name)) throw new Error(`The mounts answer the elites' brains' ${name}`);
  const withWind = windJoinedNames(host, windOwn), his = aqbarsOwnNames(aqbarsOwn);
  const join = (base: Readonly<Record<string, string>>, more: Readonly<Record<string, string>>): Record<string, string> => {
    const out: Record<string, string> = { ...base }, have = new Set(Object.values(base));
    for (const [alias, name] of Object.entries(more)) {
      if (have.has(name)) continue;
      if (alias in out) throw new Error(`Aqbars' alias ${alias} is the module's name ${out[alias] ?? ''}`);
      out[alias] = name; have.add(name);
    }
    return out;
  };
  const names = { fields: join(withWind.fields, his.fields), channels: join(withWind.channels, his.channels), signals: join(withWind.signals, his.signals) };
  const shares = { fields: Object.values(names.fields), channels: Object.values(names.channels), signals: Object.values(names.signals), outputCapacity: WIND_OUTPUTS };
  // one module, one I/O layout: Aqbars asks the ground's height, so the wind brain's frame declares the query too (its
  // law never asks it)
  const wind = { ...windBrainRow(windRows, ELITES_PROGRAM, shares), ground: true as const }, aqbars = aqbarsBrainRow(pouncerRows, ELITES_PROGRAM, { ...names, outputCapacity: WIND_OUTPUTS });
  const memory = Object.entries(names.fields).find(([, name]) => name === aqbars.memory[0]?.field)?.[0];
  if (memory === undefined) throw new Error('Aqbars\' memory has no alias');
  const sources = new Map([['behaviour/windBrain.as', laws.wind.replaceAll('./generated/windBrain', binding)],
    ['behaviour/windRows.as', windRowsSource(windRows, wind, names, binding)],
    ['behaviour/aqbarsBrain.as', laws.aqbars.replaceAll('./generated/aqbarsBrain', binding)],
    ['behaviour/aqbarsRows.as', aqbarsRowsSource(pouncerRows, aqbars, names, binding)],
    ['behaviour/mountsElites.as', mountsElitesSource(binding, entries, memory)]]);
  return { wind, aqbars, names, sources, entry: 'behaviour/mountsElites.as', reads: ['field', 'random', 'radial', 'groundHeight'] };
}
