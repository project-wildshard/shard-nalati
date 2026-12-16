// HOST-AUDIT HA17 (lane ha17-5): Nalati's environment, the `riding.environment` host's row, as a brain folded into the
// admission module (`mounts` on). The row's four numbers are its law's: the wind the plains start in (the weather writes
// it from the first tick) and how far a full trample flattens the grass. The law answers `grassWind` once and
// `grassHeight` (the standing grass less its trampled share, the same operations as the host's) on every read.
// The engine (plan/ha17-5, environmentBrain.ts) asks it through the plan's `environment` (format 0.118).
// Not pasture: the herd and pack group steps run in pasture and read the grass mid-call (their `visibility` word, the
// stalker's cover), and a module cannot be called while it runs ("Reentrant return projection"). Admission's own
// projections take their grass as fields, read before the call.

/** The row: one source for the host row (off) and the brain (on). */
export const NALATI_ENVIRONMENT = { wind: { x: -0.8, z: 0.6, strength: 0.5 }, flatten: 0.85 } as const;

/** The names the brain adds to its module's frame. */
export const GRASS_NAMES = {
  fields: ['grassAmount', 'grassBase'],
  channels: ['grassHeight', 'grassWindStrength', 'grassWindX', 'grassWindZ'],
  signals: ['grassHeight', 'grassWind'],
} as const;

const literal = (value: number): string => { const text = String(value); return text.includes('.') || text.includes('e') ? text : `${text}.0`; };
/** The brain's AS law (generated, so its numbers are the row's), over admission's binding. */
export function grassEnvironmentSource(rows: typeof NALATI_ENVIRONMENT = NALATI_ENVIRONMENT): string {
  return [
    "import { Signal, Field, Channel, Read, Do } from './generated/nalatiAdmission';",
    '// HA17 (generated: grassEnvironment.ts): the environment brain, the riding.environment row\'s law.',
    '@inline export function isGrass(signal:i32):bool{return signal==Signal.grassWind||signal==Signal.grassHeight;}',
    '@inline export function grassEntry(signal:i32):void{',
    ` if(signal==Signal.grassWind){Do.channel(Channel.grassWindX,${literal(rows.wind.x)});Do.channel(Channel.grassWindZ,${literal(rows.wind.z)});Do.channel(Channel.grassWindStrength,${literal(rows.wind.strength)});return;}`,
    ` Do.channel(Channel.grassHeight,Read.field(0,Field.grassBase)*(1-${literal(rows.flatten)}*Read.field(0,Field.grassAmount)));`,
    '}',
    '',
  ].join('\n');
}

/** The module's entry with the brain: its two signals first, then the entry it had (`admissionKing.as` or
 *  `admission.as`). */
export function grassEntrySource(entry: string): string {
  const from = `./${entry.replace(/^behaviour\//u, '').replace(/\.as$/u, '')}`;
  return [
    `import { onSignal as admitted } from '${from}';`,
    "import { isGrass, grassEntry } from './grassEnvironment';",
    '// HA17 (generated: grassEnvironment.ts): the environment brain\'s calls first, then the module\'s own.',
    'export function onSignal(signal:i32,value:f64,source:i32):void{if(isGrass(signal))grassEntry(signal);else admitted(signal,value,source);}',
    '',
  ].join('\n');
}
