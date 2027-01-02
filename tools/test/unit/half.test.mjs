// 话说到一半关掉页面，再打开“续卷”：从那一句接着说，台上的人和东西都在原处；外传里关掉，回来还在外传里。
// 每章每篇外传都把场景真搭出来演几段，每段随便挑一处拔电源（做法见 lib/half.mjs）。想多拔几回：SCENES=8 SEED=3 npm test -- half
import test, { after } from 'node:test'; import assert from 'node:assert/strict'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { load, book, close } from '../lib/load.mjs'; after(close);
const M = new Map(), LS = { getItem: (k) => M.has(k) ? M.get(k) : null, setItem: (k, v) => M.set(k, String(v)), removeItem: (k) => M.delete(k) }; globalThis.localStorage = LS;
const { Game, newState } = await load('/src/engine/game.js'), Mid = await load('/src/engine/mid.js'), B = await book(), shell = (o = {}) => Object.assign(Object.create(Game.prototype), { book: B, state: newState(), meta: {}, settings: {}, runner: { nodes: {}, halt() { } } }, o);
const save = JSON.stringify({ ...newState(), chapter: 'ch1' }), mid = () => ({ v: 1, b: Mid.hash(save), g: 'x', node: 'n', n: 3, t: [], d: {}, x: [], l: [0, []], p: [0, 0, 0] });
const one = fileURLToPath(new URL('../half.mjs', import.meta.url)), run = (id, n, seed) => new Promise((res) => { const p = spawn(process.execPath, [one, id, String(n), String(seed)], { env: { ...process.env, NODE_NO_WARNINGS: '1' } }); let s = ''; p.stdout.on('data', (d) => s += d); p.stderr.on('data', (d) => s += d); p.on('close', () => { const m = /^\{"id".*$/m.exec(s); res(m ? JSON.parse(m[0]) : { id, scenes: 0, marks: 0, bad: ['没跑完 ' + s.slice(-400)] }); }); });
test('全书随处拔电源，都接得上', { timeout: 900000 }, async () => {
  const q = [...B.chapters.map((c) => c.id), ...B.encounters.map((e) => e.id)], all = q.length, n = +(process.env.SCENES || 2), seed = +(process.env.SEED || 1), R = []; await Promise.all([0, 1].map(async () => { while (q.length) R.push(await run(q.shift(), n, seed)); }));
  assert.equal(R.length, all); assert.deepEqual(R.flatMap((r) => r.bad), []); assert.deepEqual(R.filter((r) => !r.scenes).map((r) => r.id), [], '一段都没试成'); assert.ok(R.every((r) => r.slow < 1500), '补演太慢：' + R.map((r) => r.id + ' ' + Math.round(r.slow)).join('，')); assert.ok(R.every((r) => r.bytes < 60000), '半段戏的记录太大');
});
test('半段戏的记录：坏的、对不上存档的、剧本改过的，一律不接', () => {
  M.clear(); M.set('eot_save', save); const g = shell(); for (const t of ['', '{', 'null', '[]', '{"v":1}', '{"v":2}', JSON.stringify({ ...mid(), b: 'zz' }), JSON.stringify({ ...mid(), t: 0 }), JSON.stringify({ ...mid(), n: 0 })]) { M.set('eot_mid', t); assert.equal(Mid.load(g), null, t); }
  M.set('eot_mid', JSON.stringify(mid())); const o = Mid.load(g); assert.ok(o); g.chapter = { story: '改过的剧本' }; g.runner.nodes.n = []; assert.equal(Mid.fits(g, o), false); assert.equal(Mid.fits(g, { ...o, g: Mid.hash('改过的剧本') }), true); assert.equal(Mid.fits(g, { ...o, g: Mid.hash('改过的剧本'), node: '没有' }), false);
});
test('主线一存，两份记录都作废；没有它们，旧存档照读', () => { M.clear(); M.set('eot_mid', '{}'); M.set('eot_side', '{}'); const g = shell(); g.state.chapter = 'ch1'; g.writeSave(g.state); assert.deepEqual([...M.keys()].filter((k) => /mid|side/.test(k)), []); assert.equal(g.loadSave().chapter, 'ch1'); });
test('外传的记录：认存档、认得出是哪一篇；坏的当没有', () => {
  M.clear(); M.set('eot_save', save); const g = shell(), s = { ...newState(), _x: true, chapter: 'x_jiangxue' }, o = { v: 1, id: 'x_jiangxue', b: Mid.hash(save), hv: [0, 0, 0], m: true, x0: [], s }; M.set('eot_side', JSON.stringify(o)); assert.ok(Mid.loadSide(g));
  for (const e of [{ b: 'zz' }, { id: 'x_没有', s: { ...s, chapter: 'x_没有' } }, { s: null }, { v: 2 }, { s: { ...s, _x: false } }]) { M.set('eot_side', JSON.stringify({ ...o, ...e })); assert.equal(Mid.loadSide(g), null, JSON.stringify(e).slice(0, 60)); }
});
