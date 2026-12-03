import type { AuthorGraph as GraphIr, AuthorPostGraphLook as PostGraphLookRow } from '@wildshard/sdk/bake/materialGraph';
import * as THREE from 'three';
import { dot, max, min, mix, saturate, screenUV, smoothstep, vec3 } from 'three/tsl';
import { graph, param, sample } from '@wildshard/sdk/materials';
import { PANO_FOG_SRGB } from './panoramaData';

const LUM = [0.2126, 0.7152, 0.0722] as const;

/**
 * The painted grade (look/grade.ts) as a post graph: a gentle filmic shoulder x(1 + x/9)/(1 + x) on 1.12 × exposure, the
 * saturation, the cool-shadow / golden-light split, a mild S-curve and the look's saturation, over the scene colour.
 */
function gradeGraph(shadow: readonly number[], light: readonly number[], uniforms: { readonly uV2Exposure: number; readonly uV2Sat: number; readonly uV2LookSat: number }, bloom: number): GraphIr {
  const v3 = (c: readonly number[]) => vec3(c[0] ?? 0, c[1] ?? 0, c[2] ?? 0);
  const ONE = vec3(1, 1, 1), lum = v3(LUM);
  const src = sample(param('tSrc', { type: 'texture', role: 'lent', value: 'tSrc' }), screenUV), scene = src.xyz;
  // the desktop bloom's light (black where it does not draw), screen-blended as the bloom effect blends: a + b − min(ab, 1)
  const glow = sample(param('tBloom', { type: 'texture', role: 'lent', value: 'tBloom' }), screenUV);
  const b = glow.xyz.mul(param('uBloomIntensity', { type: 'float', value: bloom }));
  const rgb = scene.add(b).sub(min(scene.mul(b), ONE));
  const exposure = param('uV2Exposure', { type: 'float', value: uniforms.uV2Exposure }), sat = param('uV2Sat', { type: 'float', value: uniforms.uV2Sat });
  const lookSat = param('uV2LookSat', { type: 'float', value: uniforms.uV2LookSat });
  // the filmic shoulder x(1 + x/9)/(1 + x) on 1.12 × exposure
  const x = max(rgb, vec3(0, 0, 0)).mul(1.12).mul(exposure);
  const c0 = x.mul(x.div(9).add(ONE)).div(x.add(ONE));
  const l0 = dot(c0, lum);
  // the saturation, then the cool-shadow / golden-light split
  const c1 = mix(vec3(l0, l0, l0), c0, sat), tone = mix(v3(shadow), v3(light), smoothstep(0.05, 0.6, l0));
  const c3 = saturate(c1.mul(tone));
  // the mild S-curve: c²(3 − 2c) × 0.35 + c × 0.65
  const c4 = c3.mul(c3).mul(vec3(3, 3, 3).sub(c3.mul(2))).mul(0.35).add(c3.mul(0.65));
  const l1 = dot(c4, lum);
  return graph({ post: { colour: mix(vec3(l1, l1, l1), c4, lookSat), alpha: src.w } });
}

/** Author the painted grade as a post-graph look (G600 L1, game/looks/postGraphLook): the scene pass, the desktop bloom blur
 *  and the grade (which blends that bloom) over the live grade uniforms the world lends ('nalati-grade'); the client only
 *  binds them. The grid cell carries the same chain, its bloom included. */
export function postChainRows(): { readonly postGraph: PostGraphLookRow; readonly paintedFog: { readonly haze: readonly number[]; readonly order: number }; readonly world: { readonly grade: { readonly lend: string; readonly uniforms: { readonly uV2Exposure: number; readonly uV2Sat: number; readonly uV2LookSat: number }; readonly saturation: string }; readonly tint: Readonly<Record<string, string>> }; readonly shadow: readonly number[]; readonly light: readonly number[]; readonly lum: readonly number[]; readonly uniforms: { readonly uV2Exposure: number; readonly uV2Sat: number; readonly uV2LookSat: number }; readonly fogLut: readonly number[] } {
  const shadow = [0.92, 0.96, 1.05], light = [1.07, 0.99, 0.84], lum = [...LUM];
  const uniforms = { uV2Exposure: 1, uV2Sat: 1.05, uV2LookSat: 1 };
  const bloom = 0.28, postGraph = {
    passes: { grade: { name: 'GradeV2Graph', programs: { grade: { graph: gradeGraph(shadow, light, uniforms, bloom), links: ['tBloom', 'uBloomIntensity', 'uV2Exposure', 'uV2Sat', 'uV2LookSat'] } },
      targets: { frame: { name: 'GradeV2.frame', of: 'input', scale: 1, filter: 'nearest' } }, draws: [{ program: 'grade', to: 'frame', textures: { tSrc: 'input' } }],
      settings: {}, outputs: { frame: 'frame' } } },
    sides: [{ bloom: 'bloom', tiers: ['desktop'], threshold: 0.95, smoothing: 0.3, radius: 0.7 }], composite: { pass: 'grade', output: 'frame' },
    inputs: { tBloom: { side: 'bloom', output: 'bloom' } }, uniforms: { uBloomIntensity: bloom }, live: 'nalati-grade', scene: {},
  } satisfies PostGraphLookRow;
  // the painted world's grade (game/looks/postGraphLook `world.grade`, lent for the grade graph) and the panorama's names for
  // the engine's panorama tint
  const world = { grade: { lend: 'nalati-grade', uniforms, saturation: 'uV2LookSat' },
    tint: { uV2KeyTint: 'key', uV2Moon: 'moon', uV2Light: 'light', uV2Veil: 'veil', uV2VeilCol: 'veilColour', uV2Flash: 'flash' } };
  // the panorama fog's near / zenith haze and its fog slot (game/looks/postGraphLook `fog`)
  const paintedFog = { haze: [0.2, 0.21, 0.26], order: 300 };
  return { postGraph, world, paintedFog, shadow, light, lum, uniforms, fogLut: ungradedFog(shadow, light, lum, uniforms.uV2Exposure, uniforms.uV2Sat) };
}

/**
 * The painted fog LUT (panoramaData.ts) taken back through the grade's exact inverse (`v2Ungrade`), so the fog writes the
 * scene-linear value the grade maps back onto the painting. Stored as sRGB again: the page's heading texture decodes sRGB.
 */
function ungradedFog(shadow: readonly number[], light: readonly number[], lum: readonly number[], e: number, s: number): number[] {
  const luma = (c: readonly number[]): number => (c[0] ?? 0) * (lum[0] ?? 0) + (c[1] ?? 0) * (lum[1] ?? 0) + (c[2] ?? 0) * (lum[2] ?? 0);
  const smooth = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const split = (l: number, k: number): number => (shadow[k] ?? 1) + ((light[k] ?? 1) - (shadow[k] ?? 1)) * smooth(0.05, 0.6, l);
  const colour = new THREE.Color(), out: number[] = [];
  for (let i = 0; i < PANO_FOG_SRGB.length; i += 3) {
    colour.setRGB(PANO_FOG_SRGB[i] ?? 0, PANO_FOG_SRGB[i + 1] ?? 0, PANO_FOG_SRGB[i + 2] ?? 0, THREE.SRGBColorSpace);
    const c = [colour.r, colour.g, colour.b].map(y => {
      const yk = Math.min(1, Math.max(0, y)); let v = yk;
      for (let n = 0; n < 3; n++) v = Math.min(1, Math.max(0, v - (v * v * (3 - 2 * v) * 0.35 + v * 0.65 - yk) / (2.1 * v * (1 - v) + 0.65)));
      return v;
    });
    let l = luma(c), b = c.map((ck, k) => ck / split(l, k));
    l = luma(b); b = c.map((ck, k) => ck / split(l, k)); l = luma(b);
    const x = b.map(bk => { const d = Math.max(0, l + (bk - l) / s); return (4.5 * (-(1 - d) + Math.sqrt((1 - d) * (1 - d) + (4 * d) / 9))) / (1.12 * e); });
    colour.setRGB(x[0] ?? 0, x[1] ?? 0, x[2] ?? 0);
    const srgb = colour.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
    out.push(...[srgb.r, srgb.g, srgb.b].map(value => Math.round(value * 1e6) / 1e6));
  }
  return out;
}
