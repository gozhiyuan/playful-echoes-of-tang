// 行卷里“新得的”几样：得了就有数，点进那一栏就消；旧存档不冒红点；外传里得的带得回主线
import test, { after } from 'node:test'; import assert from 'node:assert/strict'; import { load, book, close } from '../lib/load.mjs'; after(close);
const M = new Map(); globalThis.localStorage = { getItem: (k) => M.has(k) ? M.get(k) : null, setItem: (k, v) => M.set(k, String(v)), removeItem: (k) => M.delete(k) };
const { Game, newState, mineKey } = await load('/src/engine/game.js'), { UI } = await load('/src/ui/index.js'), B = await book();
const make = (state) => { const ui = Object.assign(Object.create(UI.prototype), { book_: B }); ui.syncDot = () => { }; ui.unlock = () => { }; const g = Object.assign(Object.create(Game.prototype), { book: B, state, meta: {}, ui, audio: { tip() { } } }); Object.defineProperty(ui, 'state', { get: () => g.state }); return g; }, n = (g, k) => (g.ui.news()[k] || []).length;
const img = Object.keys(B.cards), cx = Object.keys(B.codex);
test('得了就有数，点进那一栏就消，别的栏不动', () => {
  const g = make(newState()); assert.equal(Object.values(g.ui.news()).flat().length, 0); g.giveImage(img[0]); g.giveImage(img[1]); g.giveImage(img[0]); g.fresh('people', 'libai'); g.fresh('mine', mineKey({ lines: ['甲', '乙'] })); g.meetCodex(cx[0], '', '');
  assert.deepEqual([n(g, 'images'), n(g, 'people'), n(g, 'mine'), n(g, 'codex')], [2, 1, 1, 1]); assert.equal(g.state.nw.last, 'mine'); g.ui.sawNew('images'); assert.deepEqual([n(g, 'images'), n(g, 'people'), n(g, 'codex')], [0, 1, 1]);
  g.ui.sawNew('codex'); assert.equal(n(g, 'codex'), 0); assert.equal(g.ui.unread().length, 1, '典故没点开读，栏里仍算未读');
});
test('知己一栏里不列的人不计数', () => { const g = make(newState()), id = Object.keys(B.cast).find((k) => !B.cast[k].bond && (B.cast[k].codex === false || !B.cast[k].bio)); assert.ok(id); g.fresh('people', id); assert.equal(n(g, 'people'), 0); });
test('旧存档没有这本账：不报错，也不把旧东西都算成新的', () => { const s = newState(); s.images = img.slice(0, 5); s.poems = Object.keys(B.poems).slice(0, 2); const g = make(s); assert.equal(Object.values(g.ui.news()).flat().length, 0); g.ui.sawNew('images'); g.ui.sawNew('poems'); g.giveImage(img[7]); assert.equal(n(g, 'images'), 1); });
test('外传里得的并回主线，看过的不再冒出来', () => {
  const main = { ...newState(), chapter: 'ch1', images: [img[0]], nw: { images: [img[0]] } }, g = make({ ...newState(), _x: true, chapter: 'x_jiangxue', images: [img[0]], nw: { images: [img[0]] } }); g._home = { base: JSON.stringify(main) }; g._x0 = [img[0]]; g.giveImage(img[1]); assert.deepEqual(g.bookState().nw.images, [img[0], img[1]]); g.ui.sawNew('images'); assert.equal(g.bookState().nw.images, undefined);
});
