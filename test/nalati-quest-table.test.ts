// HOST-AUDIT HA19 (lane nal-quests): the `quests` switch moves the chapter view's plan row and its three files onto the
// quest table. Each row holds exactly what its file held; the view's `story` and `carried` name the other rows; the
// view row's entry is what the plan row named less the two file names.
import { afterEach, expect, test } from 'vitest';
import { haPort } from '../src/generators/haPorts';
import { NALATI_CHAPTER_FILES, nalatiChapterTable, nalatiChapterViewRow } from '../src/generators/chapterTable';

const saved = process.env['WS_HA_PORTS'], savedOff = process.env['WS_HA_OFF'];
afterEach(() => { if (saved === undefined) delete process.env['WS_HA_PORTS']; else process.env['WS_HA_PORTS'] = saved; if (savedOff === undefined) delete process.env['WS_HA_OFF']; else process.env['WS_HA_OFF'] = savedOff; });

const content = { figures: { group: 'people' }, npcs: { elder: { name: 'Elder' } }, places: [{ id: 'camp', label: 'camp', x: 1, z: 2, r: 3 }],
  program: { module: 'kokpar' }, view: { story: 'quests/chapters.json', carried: 'quests/carried.json', signal: 'quest' } };
const story = { chapters: ['tulpar'], talks: [{ id: 'elder', label: 'Elder', radius: 3 }] };
const carried = { quest: 'tulpar', objectName: 'goat', home: { x: 1, z: 2 } };

test('quests is on (lane f114-nalati); WS_HA_OFF turns it off', () => {
  delete process.env['WS_HA_PORTS']; process.env['WS_HA_OFF'] = 'quests';
  expect(haPort('quests')).toBe(false);
  delete process.env['WS_HA_OFF'];
  expect(haPort('quests')).toBe(true);
});

test('off, the plan row names the two files the view reads', () => {
  expect(nalatiChapterViewRow()).toEqual({ kind: 'quest.chapter-view', chapterView: NALATI_CHAPTER_FILES.content, story: NALATI_CHAPTER_FILES.chapters,
    arena: 'arena', fight: 'fight', taming: 'riding' });
  expect(content.view.story).toBe(NALATI_CHAPTER_FILES.chapters);
  expect(content.view.carried).toBe(NALATI_CHAPTER_FILES.carried);
});

test('on, each row holds what its file held, and the view names the rows', () => {
  const table = nalatiChapterTable({ content, story, carried });
  const [view] = table.chapterViews, [chapters] = table.chapterStories, [prop] = table.carriedProps;
  expect(table.chapterViews).toHaveLength(1);
  expect(chapters).toEqual({ id: 'tulpar', story });
  expect(prop).toEqual({ id: 'kokpar', carried });
  expect(view?.view).toEqual({ ...content, view: { ...content.view, story: chapters?.id, carried: prop?.id } });
  const { kind: _kind, chapterView: _view, story: _story, ...entry } = nalatiChapterViewRow();
  expect(view?.entry).toEqual(entry);
  expect(JSON.stringify(table)).not.toMatch(/quests\/(content|chapters|carried)\.json/u);
});
