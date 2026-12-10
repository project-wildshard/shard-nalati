import { parseFindsCatalogue } from '@wildshard/sdk/finds';
import policy from '../data/finds.json' with { type: 'json' };
import ecology from '../data/ecology.json' with { type: 'json' };
import feats from '../data/feats.json' with { type: 'json' };
import effects from '../data/weaponEffects.json' with { type: 'json' };
import content from '../data/questContent.json' with { type: 'json' };

/** Owned sticker metadata comes directly from authored elite drops and quest places.
 * Preserve policy order and the original strict catalogue admission, without a scheduler handoff. */
export function nalatiFindsCatalogue(): ReturnType<typeof parseFindsCatalogue> {
  const byId = new Map(Object.entries(ecology.elites));
  const elites = policy.elites.map(({ id, icon }) => {
    const elite = byId.get(id), skin = elite?.drop.skin ?? null;
    const name = skin === null ? null : effects.skins.find(row => row.id === skin)?.name ?? null;
    const title = feats.find(row => row.id === id)?.title ?? null;
    const prize = name === null ? policy.labels.horse : `${name} ${policy.labels.skin}`;
    return { label: elite?.name ?? id, icon, flag: policy.flags.elite + id, prize: title === null ? [prize] : [prize, title] };
  });
  const places = content.places.map(row => ({ label: row.label, icon: 'pin', flag: policy.flags.place + row.id }));
  return parseFindsCatalogue({ counters: [{ label: policy.labels.elites, flags: elites.map(row => row.flag) },
    { label: policy.labels.places, flags: places.map(row => row.flag) }], sections: [
    { title: policy.labels.elites, wide: true, items: elites }, { title: policy.labels.places, dense: true, items: places },
  ] });
}

type Section = ReturnType<typeof nalatiFindsCatalogue>['sections'][number];
type Template = Record<string, unknown>;
const ID_OF: readonly string[] = ['elites', 'places'];
/** HOST-AUDIT HA19 (switch `panels`): the finds as quest-table `collections`, one per book section, paying nothing. */
export function nalatiFindsCollections(): { id: string; title: string; finds: string[]; rewards: [] }[] {
  return nalatiFindsCatalogue().sections.map((section: Section, index: number) => ({ id: ID_OF[index] ?? `s${String(index)}`, title: section.title,
    finds: section.items.map(item => ('flag' in item ? item.flag : item.owned)), rewards: [] }));
}
/** The quest table's part of the book: the collections, and their finds among the quest flags (a collection reads
 *  declared flags). The places' `seen:` flags are each player's already (the server claims one when it is seen). */
export function nalatiFindsBook(flags: readonly string[]): { flags: string[]; collections: ReturnType<typeof nalatiFindsCollections> } {
  const collections = nalatiFindsCollections(), declared = new Set(flags);
  return { flags: [...flags, ...collections.flatMap(row => row.finds).filter(flag => !declared.has(flag))], collections };
}
/** HOST-AUDIT HA28 (switch `panels`): the finds book as a `ui/ui` panel over the quest book: the same counters, section
 *  labels and stickers (icon, label or ???, prize lines) the engine's finds renderer drew from `quests/finds.json`. */
export function nalatiFindsPanel(): { kind: 'panel'; id: string; source: 'quests'; panel: { frame: Template; body: Template[]; lifetime: 'persistent' } } {
  const sections = nalatiFindsCatalogue().sections, found = (path: string): Template => ({ left: { read: path }, op: 'eq', right: true });
  const counter: Template = { repeat: { source: 'collections', as: 'c' }, cls: { choose: found('c.full'), yes: 'ws-gmenu-counter full', no: 'ws-gmenu-counter' },
    children: [{ tag: 'span', text: { read: 'c.title' } }, { tag: 'b', text: { concat: [{ read: 'c.found' }, ' / ', { read: 'c.of' }] } }] };
  const body = sections.flatMap((section: Section, index: number): Template[] => {
    const items = new Map(section.items.map(item => [('flag' in item ? item.flag : item.owned) as string, item]));
    const of = (pick: (item: Section['items'][number]) => string | number): Record<string, string | number> => Object.fromEntries([...items].map(([id, item]) => [id, pick(item)]));
    const by = (table: Record<string, string | number>, fallback: string | number): Template => ({ lookup: table, key: { read: 'f.id' }, fallback });
    const prizes = (n: number): Template => ({ tag: 'em', cls: 'ws-gmenu-prize', when: { left: by(of(item => item.prize?.length ?? 0), 0), op: 'gte', right: n + 1 },
      text: by(of(item => item.prize?.[n] ?? ''), '') });
    const grid = `ws-gmenu-stickers${section.dense === true ? ' dense' : ''}${section.wide === true ? ' wide' : ''}`;
    return [{ cls: 'ws-gmenu-label', text: { read: `collections.${String(index)}.title` } }, { cls: grid, children: [{
      repeat: { source: `collections.${String(index)}.finds`, as: 'f' }, cls: { choose: found('f.found'), yes: 'ws-gmenu-sticker found', no: 'ws-gmenu-sticker' },
      children: [{ tag: 'i', cls: 'ws-gmenu-stickicon', icon: by(of(item => item.icon), '') },
        { tag: 'span', text: { choose: found('f.found'), yes: by(of(item => item.label), ''), no: '???' } }, prizes(0), prizes(1)] }] }];
  });
  return { kind: 'panel', id: 'nalati.finds', source: 'quests', panel: { frame: { tag: 'div' }, body: [{ cls: 'ws-gmenu-counters', children: [counter] }, ...body], lifetime: 'persistent' } };
}
