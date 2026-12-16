// HOST-AUDIT HA7 (lane ha7-2, switch `looks`): the painterly light moves from the `look.painterly` page row to
// `look/look`'s style, the `painterly` lighting preset with the row's shade tint and rim colour as `shade` and `rim`
// (what the format's `ha7-look-style` repair writes from the row). Off, nothing moves.
import { afterEach, expect, test } from 'vitest';
import * as v from 'valibot';
import { LookStyleSchema } from '@wildshard/format/lookStyle';
import { haPort } from '../src/generators/haPorts';
import { NALATI_PAINTERLY, nalatiGroundColour, nalatiLookStyle } from '../src/generators/painterlyStyle';
import oliveColour from '../src/data/oliveColour.json' with { type: 'json' };

const saved = process.env['WS_HA_PORTS'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; });

test('looks is off until the engine that installs the painterly preset is pinned', () => {
  delete process.env['WS_HA_PORTS'];
  expect(haPort('looks')).toBe(false);
  process.env['WS_HA_PORTS'] = 'looks';
  expect(haPort('looks')).toBe(true);
});

test('the style names the row\'s light as the painterly preset, as the format repair writes it', () => {
  const style = v.parse(LookStyleSchema, nalatiLookStyle());
  expect(style.lighting).toEqual({ preset: 'painterly', params: { shade: NALATI_PAINTERLY.shadeTint, rim: NALATI_PAINTERLY.rimColor } });
});

// lane ha7-3: `looks` also moves the ground's colour function from `look/colour-functions` to `look/look`'s
// `look.materials` entry `terrain`, its graph with the function's `locals` and `layout` as the entry's `lowering` (what the
// format's `ha7-colour-functions` writes). The name is the painted-terrain host's and the input the sole param.
test('the ground colour material is the colour function with its lowering, as the format step writes it', () => {
  const entry = nalatiGroundColour();
  expect(entry).toEqual({ family: 'graph', graph: oliveColour.graph, lowering: { locals: oliveColour.locals, layout: oliveColour.layout } });
  expect(oliveColour.name).toBe('famTOlive');
  expect(Object.keys(oliveColour.graph.params)).toEqual([oliveColour.input]);
});
