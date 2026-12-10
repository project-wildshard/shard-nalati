// HOST-AUDIT HA19/HA28 port proof (lane w2-nalati, switch `panels`): the finds book drawn by the old host (`bag.finds`
// over `quests/finds.json`, the engine's renderFinds) beside the new one (a `ui/ui` panel with `source: quests` over the
// quest table's `collections`, the engine's quest book panels), each through the engine's own Bag tabs on a DOM. It
// compares the Bag's tab bar (closed: what the Bag offers, the Finds tab's title, icon, order and hint) and the Finds
// page's DOM (open) with nothing found, after a collection event (a find of each collection) and with every find found.
// WS_ENGINE: the engine checkout to run (its own sources). Usage, from the shard repo:
//   WS_ENGINE=<engine> node --experimental-transform-types src/scripts/ha-panels-compare.mjs <old dir> <new dir>
import { execFileSync } from 'node:child_process';
import { register } from 'node:module';
import { join, resolve } from 'node:path';

const engineRoot = process.env.WS_ENGINE;
if (engineRoot === undefined) throw new Error('ha-panels-compare runs the engine WS_ENGINE names');
const dirty = execFileSync('git', ['-C', engineRoot, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim() !== '';
if (process.env.WS_DUMP === undefined) console.log(`engine ${execFileSync('git', ['-C', engineRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()}${dirty ? ' (dirty)' : ''}`);
// the products load headless under the engine's sim loader, in a child (a loader is the whole process's): it prints what
// the two hosts read, the plan's rows, the finds file, the widgets and the quest table
if (process.env.WS_DUMP !== undefined) {
  await import(join(engineRoot, 'src/scripts/sim-node-loader.mjs'));
  const product = await (await import(join(engineRoot, 'src/server/host/headlessFolder.ts'))).loadHeadlessFolder(resolve(process.env.WS_DUMP));
  const plan = product.section('client/plan').features, row = plan.find(entry => entry.kind === 'bag.finds');
  process.stdout.write(JSON.stringify({ slug: product.slug, plan, widgets: product.shardfile.widgets ?? [], quests: product.section('quests/quests'),
    finds: row === undefined ? null : JSON.parse(new TextDecoder().decode(await product.file(row.file))) }));
  process.exit(0);
}
const dumped = dir => JSON.parse(execFileSync(process.execPath, ['--experimental-transform-types', '--no-warnings', new URL(import.meta.url).pathname],
  { env: { ...process.env, WS_DUMP: dir }, encoding: 'utf8', maxBuffer: 1 << 28 }));
const { Window } = await import(join(engineRoot, 'node_modules/happy-dom/lib/index.js'));
const window = new Window();
for (const name of ['window', 'document', 'HTMLElement', 'HTMLButtonElement', 'HTMLInputElement', 'Element', 'Node', 'SVGElement', 'KeyboardEvent', 'Event', 'DOMParser'])
  globalThis[name] = name === 'window' ? window : window[name];
// the engine's sim loader refuses client modules (its renderer guard), and this proof draws the client's Bag: resolve the
// engine's extensionless relative imports to their .ts (or .js) sources, stub the stylesheets, and leave the rest to Node (self-references resolve
// through the engine's exports map)
register(`data:text/javascript,${encodeURIComponent(`export async function load(url, ctx, next) {
  if (/\\.(?:css|png|svg)$/u.test(url)) return { format: 'module', source: 'export default "";', shortCircuit: true };
  const loaded = await next(url, ctx);
  // Vite's import.meta.env, as the engine's unit tests see it
  return url.endsWith('.ts') && loaded.source !== undefined ? { ...loaded, source: 'import.meta.env ??= { DEV: true, PROD: false, MODE: "test" };' + String(loaded.source) } : loaded;
}
export async function resolve(spec, ctx, next) {
  try { return await next(spec, ctx); } catch (error) {
    if (!/^\\.{1,2}\\//u.test(spec) || /\\.[cm]?[jt]sx?$/u.test(spec)) throw error;
    for (const tail of ['.ts', '/index.ts', '.js']) { try { return await next(spec + tail, ctx); } catch { /* the next */ } }
    throw error;
  }
}`)}`);
const at = file => import(join(engineRoot, file));
const [tabsMod, registryMod, bagMod, findsMod, findsFormat, bookMod, boundMod, scopeMod] = await Promise.all([
  'src/client/game/bag/tabs.ts', 'src/client/engine/ui/tabs.ts', 'src/client/game/bag/bag.ts', 'src/shared/game/bag/findsCatalogue.ts',
  'node_modules/@wildshard/format/src/format/findsCatalogue.ts', 'src/client/game/quest/questBookPanels.ts', 'src/shared/game/quest/boundState.ts',
  'src/shared/engine/app/scope.ts'].map(at));
const [oldDir, newDir] = process.argv.slice(2).map(dir => resolve(dir));

const products = new Map();
/** One product's Bag: the engine's own BagMenu over a tab registry, the finds installed the product's way. */
async function bag(dir, found) {
  const data = products.get(dir) ?? dumped(dir); products.set(dir, data);
  const product = { slug: data.slug, shardfile: { widgets: data.widgets }, has: name => name === 'quests/quests', section: () => data.quests };
  const scope = new scopeMod.Scope('page'), registry = new registryMod.TabRegistry(), specs = [];
  const menu = { scope, isOpen: false, refresh: () => undefined, close: () => undefined, addTab: spec => { specs.push(spec); return registry.tab(spec); },
    addTabFragment: (tab, fragment) => registry.fragment(tab, fragment) };
  const menuBag = new tabsMod.BagMenu(menu, { progress: { rows: [], onChange: null }, inventory: { slots: 0, onChange: null }, kit: () => [] });
  const flags = { has: flag => found.has(flag), get all() { return [...found]; } };
  const row = data.plan.find(entry => entry.kind === 'bag.finds');
  if (row !== undefined) {
    // installClientFinds (shardfile/clientFinds.ts), the old host: its catalogue over the quest's flags
    const catalogue = findsMod.createFindsCatalogue(findsFormat.parseFindsCatalogue(data.finds));
    menuBag.fragment('finds', { id: row.id, render: panel => { bagMod.renderFinds(panel, catalogue({ flags, owned: { has: () => false } }), scope); } });
  } else {
    boundMod.publishBoundQuest(scope, { def: { id: 'tulpar' }, flags, isComplete: false });
    bookMod.installQuestBookPanels({ product, scope, bag: { tab: spec => menu.addTab(spec), fragment: (tab, fragment) => menuBag.fragment(tab, fragment) } }, product.shardfile.widgets ?? []);
  }
  const bar = specs.map(spec => JSON.stringify({ id: spec.id, title: spec.title, icon: spec.icon, order: spec.order, hint: spec.hint })).join('\n');
  // the Bag closed: its tab bar only, no page drawn; open: the Finds page drawn as the Bag draws it on open
  const open = () => { const page = document.createElement('div'); registry.render('finds', page); return page.innerHTML; };
  /** A collection event: finds land while the Bag is shut (the quest's flags move, the bound quest is published again). */
  const event = more => { for (const flag of more) found.add(flag); if (row === undefined) boundMod.publishBoundQuest(scope, { def: { id: 'tulpar' }, flags, isComplete: false }); };
  return { bar, open, event, page: open(), kind: row === undefined ? 'panel' : 'bag.finds', product };
}
const fresh = await bag(newDir, new Set());
const collections = fresh.product.section().quests.collections ?? [];
if (collections.length === 0) throw new Error('the new product declares no collections');
const every = new Set(collections.flatMap(row => row.finds));
const states = [['nothing found', new Set()], ['a find of each collection', new Set(collections.map(row => row.finds[0]))],
  ['a second elite and place', new Set(collections.flatMap(row => row.finds.slice(0, 2)))], ['every find', every]];
let differ = 0;
for (const [label, found] of states) {
  const a = await bag(oldDir, found), b = await bag(newDir, found);
  const bar = a.bar === b.bar, page = a.page === b.page; if (!bar || !page) differ++;
  console.log(`${label} (${String(found.size)} of ${String(every.size)}): old ${a.kind}, new ${b.kind}; tab bar ${bar ? 'equal' : 'DIFFERS'}, Finds page ${page ? `equal (${String(a.page.length)} chars)` : 'DIFFERS'}`);
  if (!page) { const at = [...a.page].findIndex((c, i) => c !== b.page[i]); console.log(`  old ${a.page.slice(Math.max(0, at - 120), at + 200)}\n  new ${b.page.slice(Math.max(0, at - 120), at + 200)}`); }
  if (!bar) console.log(`  old ${a.bar}\n  new ${b.bar}`);
}
// closed, then open, then a collection event (a find of each collection), then open again: one live Bag a host
const live = [await bag(oldDir, new Set()), await bag(newDir, new Set())];
const firsts = collections.map(row => row.finds[0]);
const steps = [['closed (tab bar)', b => b.bar], ['open', b => b.open()], ['after a collection event, reopened', b => { b.event(firsts); return b.open(); }],
  ['after every find, reopened', b => { b.event(every); return b.open(); }]];
for (const [label, read] of steps) {
  const [a, b] = live.map(read), same = a === b; if (!same) differ++;
  console.log(`live bag, ${label}: ${same ? `equal (${String(a.length)} chars)` : 'DIFFERS'}`);
}
console.log(differ === 0 ? 'every state: equal' : `${String(differ)} states differ`);
process.exit(differ === 0 ? 0 : 1);
