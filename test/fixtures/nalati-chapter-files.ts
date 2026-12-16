// HOST-AUDIT HA19 (switch `quests`, lane f114-nalati): with `quests` on the chapter view's three files ship as the quest
// table's rows (`chapterViews`, `chapterStories`, `carriedProps`, each holding what its file held; chapterTable.ts). The
// retained fixtures read a file's value through this: the row's value when the table carries it, else the file. The
// view row names its two siblings by row id; the file named them by path, so the file's own words are put back.
import { NALATI_CHAPTER_FILES } from '../../src/generators/chapterTable';

type ChapterFile = keyof typeof NALATI_CHAPTER_FILES;
interface ChapterProduct { readonly json: (name: string) => Promise<unknown>; readonly shardfile: { readonly quests: object } }
interface Row { readonly view?: { readonly view?: object }; readonly story?: unknown; readonly carried?: unknown }

const first = (table: object, key: string): Row | undefined => {
  const rows: unknown = Reflect.get(table, key);
  return Array.isArray(rows) ? rows[0] as Row | undefined : undefined;
};

/** One of the chapter view's three files as the product ships it: a quest table row with `quests` on, else the file. */
export function nalatiChapterFile(product: ChapterProduct, file: ChapterFile): Promise<unknown> {
  const table = product.shardfile.quests;
  if (file === 'content') {
    const row = first(table, 'chapterViews');
    if (row?.view !== undefined) return Promise.resolve({ ...row.view, view: { ...row.view.view, story: NALATI_CHAPTER_FILES.chapters, carried: NALATI_CHAPTER_FILES.carried } });
  } else if (file === 'chapters') {
    const row = first(table, 'chapterStories');
    if (row !== undefined) return Promise.resolve(row.story);
  } else {
    const row = first(table, 'carriedProps');
    if (row !== undefined) return Promise.resolve(row.carried);
  }
  return product.json(NALATI_CHAPTER_FILES[file]);
}
