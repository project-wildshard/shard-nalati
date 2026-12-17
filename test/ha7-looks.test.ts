// HOST-AUDIT HA7 (lane ha7-2, switch `looks`): the painterly light moves from the `look.painterly` page row to
// `look/look`'s style, the `painterly` lighting preset with the row's shade tint and rim colour as `shade` and `rim`
// (what the format's `ha7-look-style` repair writes from the row). Off, nothing moves.
import { afterEach, expect, test } from 'vitest';
import * as v from 'valibot';
import { LookStyleSchema } from '@wildshard/format/lookStyle';
import { haPort } from '../src/generators/haPorts';
import { NALATI_PAINTERLY, nalatiGroundColour, nalatiLookStyle, nalatiStyleWithChain } from '../src/generators/painterlyStyle';
import { nalatiPostLook, nalatiPostRows } from '../src/generators/postRows';
import oliveColour from '../src/data/oliveColour.json' with { type: 'json' };

const saved = process.env['WS_HA_PORTS'], savedOff = process.env['WS_HA_OFF'];
afterEach(() => {
  if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved;
  if (savedOff === undefined) delete process.env['WS_HA_OFF']; else process.env['WS_HA_OFF'] = savedOff;
});

// lane f114-nalati3: on with engine 0.1.152, the render binding naming look/look's rows (haPorts.ts)
test('looks is on, and WS_HA_OFF turns it off', () => {
  delete process.env['WS_HA_PORTS'];
  delete process.env['WS_HA_OFF'];
  expect(haPort('looks')).toBe(true);
  process.env['WS_HA_OFF'] = 'looks';
  expect(haPort('looks')).toBe(false);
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

// lane ha7-4: `looks` also moves look/post.json (the grade's post graph, the desktop bloom and the painted world) to
// `look/look`: a lowered `look.post` pass, `look.style.chain` bloom and graph rows, and `look.painted` (what the format's
// `ha7-post` writes from the file). Each row of the file has its one home, and the rows give the file's row back.
test('the post rows hold look/post.json whole, as the format step writes them', () => {
  const file = nalatiPostLook({ rows: [] } as never);
  const rows = nalatiPostRows(file);
  expect(rows.post).toEqual([{ graph: file.passes.grade.programs.grade.graph, lowering: { pass: 'grade', program: 'grade',
    name: file.passes.grade.name, links: file.passes.grade.programs.grade.links, targets: file.passes.grade.targets,
    draws: file.passes.grade.draws, settings: file.passes.grade.settings, outputs: file.passes.grade.outputs, display: 'frame',
    reads: { tBloom: 'bloom' }, live: 'nalati-grade', scene: {} } }]);
  expect(rows.chain).toEqual([{ pass: 'bloom', tiers: ['desktop'], params: { threshold: 0.95, smoothing: 0.3, radius: 0.7 } },
    { pass: 'graph', post: 0, params: { uBloomIntensity: 0.28 } }]);
  expect(rows.painted).toBe(file.painted);
  expect(nalatiStyleWithChain(rows.chain)).toEqual({ ...nalatiLookStyle(), chain: rows.chain });
});
