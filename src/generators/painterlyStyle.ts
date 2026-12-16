// HOST-AUDIT HA7 (G5, switch `looks`): Nalati's painterly light, one set of numbers for both homes. Off, the client plan
// names it as the `look.painterly` page row; on, `look/look`'s style names it as the `painterly` lighting preset (the
// row's shade tint and rim colour as `shade` and `rim`, what the format's `ha7-look-style` writes) and the row goes.
// The wind stays the world's: the page's painterly update writes it before every draw, so the row's never drew.
// Lane ha7-3: on, the ground's colour function (oliveColour.json, the painted-terrain host's `famTOlive`) also leaves
// `look/colour-functions` for `look/look`'s `look.materials` entry `terrain`: its graph, and its `locals` and `layout` as
// the entry's `lowering` (format 0.118, what `ha7-colour-functions` writes), so the engine lowers the same program text.
import oliveColour from '../data/oliveColour.json' with { type: 'json' };

type Rgb = [number, number, number];

/** The painterly page row's numbers. */
export const NALATI_PAINTERLY: { shadeTint: Rgb; rimColor: Rgb; wind: { x: number; z: number; strength: number } } = {
  shadeTint: [0.1, 0.16, 0.36], rimColor: [1.5, 1.28, 0.95], wind: { x: 1, z: 0.35, strength: 1 },
};

/** `look/look`'s style with the painterly lighting preset. */
export function nalatiLookStyle(): { lighting: { preset: 'painterly'; params: { shade: Rgb; rim: Rgb } } } {
  return { lighting: { preset: 'painterly', params: { shade: [...NALATI_PAINTERLY.shadeTint], rim: [...NALATI_PAINTERLY.rimColor] } } };
}

/** `look.materials`' `terrain`: the ground's colour function as a lowered graph entry. */
export function nalatiGroundColour(): { family: 'graph'; graph: typeof oliveColour.graph; lowering: { locals: string[]; layout: string } } {
  return { family: 'graph', graph: oliveColour.graph, lowering: { locals: [...oliveColour.locals], layout: oliveColour.layout } };
}

/** Lane ha7-4: the style with look/post.json's chain rows (its bloom side and the grade's graph pass). */
export function nalatiStyleWithChain(chain: readonly Record<string, unknown>[]): ReturnType<typeof nalatiLookStyle> & { chain: Record<string, unknown>[] } {
  return { ...nalatiLookStyle(), chain: [...chain] };
}
