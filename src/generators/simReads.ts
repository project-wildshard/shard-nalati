import { ARENA_VIEW } from '@wildshard/format/arenaView';
import { returnProjectionV2Layout, parseReturnProjectionV2, type ReturnProjectionV2Rows } from '@wildshard/format/returnProjectionV2';
import { SCRIPT_V2_REVISIONS } from '@wildshard/format/scriptAdmissionV2';
import { v2CoreSource } from '@wildshard/sdk/as/wsV2';
import { hashImmutableBytes } from '@wildshard/sdk/immutable';
import type { ProjectGenerationContext } from '@wildshard/sdk/projectGeneration';
import { TITAN_SCRIPT } from './stormTitanFight';

/** A sim read's target: each body of a species (its yOffset), or a slot a native owner lends (its cells). */
export type NalatiSimReadTarget = { readonly kind: 'species'; readonly species: string; readonly count: number } | { readonly kind: 'slot'; readonly slot: string };
/** One sim read, as format `sim/reads` declares it, before its projection is compiled. */
export interface NalatiSimRead {
  readonly id: string; readonly source: string; readonly target: NalatiSimReadTarget; readonly tick: 10 | 30; readonly tickReason?: string;
  readonly carry: readonly string[]; readonly fields: readonly string[]; readonly channels: readonly string[];
}
/** A compiled `sim/reads` row. */
export interface NalatiSimReadRow {
  readonly id: string; readonly target: NalatiSimReadTarget; readonly tick: 10 | 30; readonly tickReason?: string;
  readonly carry: string[]; readonly projection: ReturnProjectionV2Rows;
}

const tell = TITAN_SCRIPT.fight.retainEvents.tell, { sources, cells } = ARENA_VIEW;
const life = (field: keyof typeof tell): string => `source:${sources.life}/${tell[field]}`;
const pose = (field: string): string => `source:${sources.pose}/${field}`;

/**
 * WASM-HOST H18 (W18): what the server's sim reads of Nalati, which ran as view modules on the server before (the
 * creature views' balbal heights, the Titan view's pose). Each read's fields and channels are listed in the order its
 * module reads them (behaviour/*.as), which is sorted, as a projection row must be; `nalatiSimReads` refuses a list
 * that is not. The views keep their glow, rings and the page's own copy of the height and pose.
 */
export const NALATI_SIM_READS: readonly NalatiSimRead[] = [
  { id: 'nalati.balbal-heights', source: 'behaviour/balbalHeights.as', target: { kind: 'species', species: 'balbal', count: 16 }, tick: 10, carry: ['dead'],
    fields: ['alive', 'carry:dead', 'dt', 'ground', 'mem:field', 'mem:floorY', 'mem:rise', 'scale'], channels: ['carry:dead', 'yOffset'] },
  { id: 'nalati.titan-pose', source: 'behaviour/titanPose.as', target: { kind: 'slot', slot: ARENA_VIEW.slot }, tick: 30,
    tickReason: 'the eased pose feeds the next fight decisions', carry: [],
    fields: ['dt', life('alpha'), life('bend'), life('bendRate'), life('castL'), life('raise'), life('raiseRate'), life('struck'), pose('bend'), pose('castL'), pose('raise')],
    channels: [`cell:${cells.alpha}`, `cell:${cells.struck}`, `cell:${cells.bend}`, `cell:${cells.castL}`, `cell:${cells.raise}`] },
];

const sorted = (names: readonly string[]): boolean => names.every((name, index) => index === 0 || (names[index - 1] ?? '') < name);
// oxlint-disable-next-line wildshard/no-base64 -- format's projection row carries its module inline as base64 (ReturnProjectionV2 bytes); the sdk has no shard-side helper until H19's bump
const base64 = (bytes: Uint8Array): string => btoa(Array.from(bytes, byte => String.fromCodePoint(byte)).join(''));

/** Compile each sim read's project module from its authored source and return its `sim/reads` row. Joins the product's
 *  sections with the sdk that takes format's `sim/reads` (H13's format release, shipped with H19). */
export async function nalatiSimReads(ctx: Pick<ProjectGenerationContext, 'cached' | 'compileScriptV2'>): Promise<NalatiSimReadRow[]> {
  const rows: NalatiSimReadRow[] = [];
  for (const read of NALATI_SIM_READS) {
    if (!sorted(read.fields) || !sorted(read.channels)) throw new Error(`Nalati sim read ${read.id} lists its names unsorted`);
    const layout = returnProjectionV2Layout(read.fields.length, 1, read.channels.length);
    const files = await ctx.cached({ id: `sim-read-${read.id.replaceAll('.', '-')}`, inputs: [read.source] }, async inputs => {
      const source = inputs.get(read.source);
      if (source === undefined) throw new Error(`Missing Nalati sim read source ${read.source}`);
      const text = new TextDecoder('utf-8', { fatal: true }).decode(source);
      return new Map([['project.wasm', await ctx.compileScriptV2(text, { lane: 'project', ioBytes: layout.bytes, sources: { 'core.ts': v2CoreSource(0) } })]]);
    });
    const bytes = files.get('project.wasm');
    if (files.size !== 1 || bytes === undefined || bytes.byteLength === 0) throw new Error(`Nalati sim read ${read.id} cache inventory differs`);
    const projection = parseReturnProjectionV2({ artifact: { abi: 2, minor: 0, compilerRevision: SCRIPT_V2_REVISIONS.compiler, admissionRevision: SCRIPT_V2_REVISIONS.admission,
      hash: hashImmutableBytes(bytes), lane: 'project', pages: 1, ioBytes: layout.bytes }, fields: [...read.fields], signals: ['step'], channels: [...read.channels],
    outputCapacity: read.channels.length, bytes: base64(bytes) });
    rows.push({ id: read.id, target: read.target, tick: read.tick, ...(read.tickReason === undefined ? {} : { tickReason: read.tickReason }), carry: [...read.carry], projection });
  }
  return rows;
}
