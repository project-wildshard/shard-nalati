// HOST-AUDIT HA19 (lane nal-quests, switch `quests`): the chapter view's plan row and its three files (the view, its
// chapters' presentation and the kokpar goat) as quest table rows, one per file in the file's own words (format 0.118's
// `chapterViews`, `chapterStories`, `carriedProps`). The view names the other two rows where it named their files, and
// the view row's entry names the owners the plan row named, so it installs by itself. Off, the files ship as before.
import * as v from 'valibot';
import { makeCarriedQuestRows } from './carriedQuest';
import { nalatiDressingSpecimens } from './dressingScene';
import type { NalatiKokpar } from './kokparRows';
import { nalatiQuestProp } from './questProp';

/** The three files the chapter view reads, off. */
export const NALATI_CHAPTER_FILES = { content: 'quests/content.json', chapters: 'quests/chapters.json', carried: 'quests/carried.json' } as const;
/** The owners the chapter view borrows: the King's room, the Titan's fight and the riding owner. */
const ENTRY = { arena: 'arena', fight: 'fight', taming: 'riding' } as const;
const VIEW = 'tulpar', STORY = 'tulpar', CARRIED = 'kokpar';

/** Off: the client plan's chapter view row, naming its two files. */
export function nalatiChapterViewRow(): { kind: 'quest.chapter-view'; chapterView: string; story: string; arena: string; fight: string; taming: string } {
  return { kind: 'quest.chapter-view', chapterView: NALATI_CHAPTER_FILES.content, story: NALATI_CHAPTER_FILES.chapters, ...ENTRY };
}

interface ChapterFiles<Content extends { readonly view: object }> { readonly content: Content; readonly story: unknown; readonly carried: unknown }
/** The quest table's chapter rows, the file values unchanged but the view's two names. */
export interface NalatiChapterTable<Content extends { readonly view: object } = { readonly view: object }> {
  readonly chapterViews: readonly [{ readonly id: string; readonly view: Content; readonly entry: typeof ENTRY }];
  readonly chapterStories: readonly [{ readonly id: string; readonly story: unknown }];
  readonly carriedProps: readonly [{ readonly id: string; readonly carried: unknown }];
}
/** On: the rows that hold what the three files held. */
export function nalatiChapterTable<Content extends { readonly view: object }>(files: ChapterFiles<Content>): NalatiChapterTable<Content> {
  return { chapterViews: [{ id: VIEW, view: { ...files.content, view: { ...files.content.view, story: STORY, carried: CARRIED } }, entry: { ...ENTRY } }],
    chapterStories: [{ id: STORY, story: files.story }], carriedProps: [{ id: CARRIED, carried: files.carried }] };
}

/** The kokpar goat's rows from the places bake, as the output step makes them (its geometry and the camp's poi look). */
export function nalatiCarriedFromPlaces(placeFiles: ReadonlyMap<string, Uint8Array>, catalogue: unknown, materials: unknown, kokpar: Pick<NalatiKokpar, 'program' | 'home' | 'goals' | 'messages'>): ReturnType<typeof makeCarriedQuestRows> {
  const parts = placeFiles.get('placeParts.json'), specimens = placeFiles.get('placeSpecimens.json');
  if (parts === undefined || specimens === undefined) throw new Error('Missing owned native quest prop');
  const geometry = v.parse(v.record(v.string(), v.unknown()), JSON.parse(new TextDecoder().decode(parts)));
  const poi = nalatiDressingSpecimens(catalogue, materials, JSON.parse(new TextDecoder().decode(specimens)) as unknown).materials['poi'];
  if (poi === undefined) throw new Error('Missing admitted native specimen bindings');
  return makeCarriedQuestRows(nalatiQuestProp(geometry['actor:goat'], poi), kokpar);
}
