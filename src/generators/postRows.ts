// HOST-AUDIT HA7 (lane ha7-4, switch `looks`): the whole look as one row (game/looks/postGraphLook over its painted
// world): the grade's post graph, then the painted world's fog, air, ground, grass and the panorama / key light / capture
// world rows (G613). Off it ships as look/post.json; on it moves to `look/look`'s rows (format 0.118, what the format's
// `ha7-post` writes from the file): the grade a lowered `look.post` pass, the bloom side and the grade's uniforms
// `look.style.chain` rows, the painted world `look.painted`. Engine plan/ha7-4 joins them back into this row.
import campMaterials from '../data/campMaterials.json' with { type: 'json' };
import captureRows from '../data/staticCapture.json' with { type: 'json' };
import type { NalatiGrass } from './grassBake.mjs';
import { NALATI_PAINTED } from './paintedRows';
import { PANO_RIDGE_V } from './panoramaData';
import { postChainRows } from './postChain';

const lookRows = postChainRows(), painted = NALATI_PAINTED;
/** look/post.json's row: the grade's post-graph look and its painted world. */
type PostLook = typeof lookRows.postGraph & { readonly painted: {
  readonly fog: typeof painted.fog & typeof lookRows.paintedFog & { readonly lut: typeof lookRows.fogLut }; readonly air: typeof painted.air;
  readonly ground: unknown; readonly tiles: typeof campMaterials; readonly capture: typeof captureRows; readonly grass: { readonly rows: NalatiGrass['rows'] };
  readonly world: { readonly rows: unknown; readonly panorama: unknown; readonly key: unknown; readonly ridge: typeof PANO_RIDGE_V } & typeof lookRows.world } };
/** look/post.json: the grade's post graph and the painted world over the grass rows. */
// The candidate leg's exactOptionalPropertyTypes reads the readonly tuples of the two row sets as unequal: the same
// values, joined as the file always joined them.
export const nalatiPostLook = (grassRows: NalatiGrass['rows']): PostLook => ({ ...lookRows.postGraph, painted: { fog: { ...painted.fog, ...lookRows.paintedFog, lut: lookRows.fogLut }, air: painted.air,
  ground: 'ground' in painted ? painted.ground : null, tiles: campMaterials, capture: captureRows, grass: { rows: grassRows },
  world: { rows: 'world' in painted ? painted.world : null, panorama: 'panorama' in painted ? painted.panorama : null, key: 'key' in painted ? painted.key : null,
    ridge: PANO_RIDGE_V, ...lookRows.world } } }) as unknown as PostLook;

/** The rows the file becomes: its one graph pass with its lowering, the bloom and graph chain rows, its painted world. */
export function nalatiPostRows(file: PostLook): { post: { graph: unknown; lowering: Record<string, unknown> }[]; chain: Record<string, unknown>[]; painted: PostLook['painted'] } {
  const pass = file.passes.grade, program = pass.programs.grade, [bloom] = file.sides;
  if (bloom === undefined || file.composite.pass !== 'grade') throw new Error('Nalati post look: the grade composite and its bloom side');
  const { bloom: _side, tiers, ...params } = bloom as typeof bloom & { readonly bloom?: unknown };
  return {
    post: [{ graph: program.graph, lowering: { pass: 'grade', program: 'grade', name: pass.name, links: program.links, targets: pass.targets, draws: pass.draws,
      settings: pass.settings, outputs: pass.outputs, display: file.composite.output, reads: Object.fromEntries(Object.keys(file.inputs).map(key => [key, 'bloom'])),
      live: file.live, scene: file.scene } }],
    chain: [{ pass: 'bloom', tiers, params }, { pass: 'graph', post: 0, params: file.uniforms }],
    painted: file.painted,
  };
}
