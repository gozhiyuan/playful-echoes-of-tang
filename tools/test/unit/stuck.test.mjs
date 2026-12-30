// 走得进去、走得出来：先在一小块假地上考走路规则（坑、窄缝、隔墙），再搭两处真场景走一遍。全书在 stuck_all.test.mjs。
import test, { after } from 'node:test'; import assert from 'node:assert/strict'; import { load, close } from '../lib/load.mjs'; import { makeGame, enter, leave } from '../lib/stage3d.mjs'; import { sweep, chapter, linked, state, V } from '../lib/stuck.mjs';
after(async () => { await close(); setTimeout(() => process.exit(), 50).unref?.(); });
const field = async (hf, o = {}) => { const { World } = await load('/src/engine/world.js'); return Object.assign(Object.create(World.prototype), { points: { a: { x: 0, z: 0, yaw: 0 } }, circles: [], boxes: [], decks: [], hf, inB: (x, z) => Math.abs(x) < 9.5 && Math.abs(z) < 9.5, navR: 12, navDirty: true, ...o }); };
const push = (w, p, a, n) => { for (let i = 0; i < n; i++) w.tryMove(p, Math.sin(a) * V, Math.cos(a) * V); return p; };
test('掉进巴掌大的坑、挤进窄缝，推一推就出来；不隔着墙挪', async () => {
  await makeGame(); const well = await field((x, z) => Math.hypot(x - 3, z) < .22 ? -.8 : 0); { const p = push(well, { x: 3, z: 0 }, 0, 60); assert.ok(Math.hypot(p.x - 3, p.z) > 1, '井里出不来'); }
  const slot = await field((x, z) => Math.abs(x - 3) < .13 && Math.abs(z) < .4 ? -.8 : 0); { const p = push(slot, { x: 3, z: 0 }, 0, 120); assert.ok(Math.hypot(p.x - 3, p.z) > 1, '缝里出不来'); }
  // 缝的一边紧挨一堵墙：该挪到没墙的那边
  const by = await field((x, z) => Math.abs(x - 3) < .13 && Math.abs(z) < .4 ? -.8 : 0, { boxes: [{ x: 3.75, z: 0, hw: .2, hd: 9, c: 1, s: 0, h: 3 }] }); { const p = push(by, { x: 3, z: 0 }, 0, 120); assert.ok(p.x < 3.3 && Math.hypot(p.x - 3, p.z) > 1, '挪到墙那边去了 ' + p.x); }
});
test('好好的墙角里不乱挪人', async () => { const w = await field(() => 0, { boxes: [{ x: 2, z: 0, hw: .2, hd: 3, c: 1, s: 0, h: 3 }, { x: 0, z: 3, hw: 3, hd: .2, c: 1, s: 0, h: 3 }] }); const p = { x: 0, z: 0 }; let far = 0; for (let i = 0; i < 300; i++) { const x = p.x, z = p.z; w.tryMove(p, V * .7, V * .7); far = Math.max(far, Math.hypot(p.x - x, p.z - z)); } assert.ok(far < V * 1.3, '跳了 ' + far); });
test('这把尺子量得出毛病：关掉自救，坑就该报出来', async () => { const w = await field((x, z) => Math.abs(x - 3) < .3 && Math.abs(z) < 9 ? -.8 : 0); w.pocket = () => false; w.legRoom = () => 12; const r = sweep(w, ['a'], { turns: 0, secs: 2 }); assert.ok(r.stops > 0); const k = await field((x, z) => Math.hypot(x - 3, z) < .5 ? -.8 : 0); k.pocket = () => false; k.legRoom = () => 12; assert.ok(sweep(k, ['a'], { turns: 0, secs: 2 }).bad.length > 0); });
test('夜雨的码头、韦八的小店：走得出来', { timeout: 200000 }, async () => { const g = await makeGame(); for (const id of ['yeyu', 'ch6b']) { const R = await chapter(g, id, [], { enter, turns: 0 }); assert.deepEqual(R.flatMap((r) => r.bad.map((b) => `${id} ${r.era} ${r.name} ${b.x},${b.z} ${b.why}`)), []); await leave(g); } });
test('换旗标地形真的跟着变：断涧没桥过不去，有桥过得去', { timeout: 200000 }, async () => { const g = await makeGame(), w = await enter(g, 'ch1', { flags: { _st_ch1: true } }), P = w.points; g._f0 = { ...g.state.flags }; const F = {}; for (const k of [false, true]) { state(g, w, { c1_bridge: k }); w.navDirty = true; F[k] = linked(w, P.start, P.platform); } await leave(g); assert.deepEqual(F, { false: false, true: true }); });
test('揭到另一层，那边整片不能站：人要挪到走得开的地方，再远也找', async () => { const w = await field(() => 0, { inB: (x) => x < -6 && x > -9.5 }), p = { x: 8, z: 0 }; w.tryMove(p, 0, 0); assert.ok(p.x < -6 && !w.blocked(p.x, p.z, .28), '钉死在 ' + p.x); });
test('分两层年代的章：随便站在哪个点位揭过去，都走得开', { timeout: 300000 }, async () => {
  const g = await makeGame(), { book } = await import('../lib/load.mjs'), B = await book(), bad = []; let n = 0;
  for (const c of B.chapters) { const w = await enter(g, c.id, {}); if (!w.scroll && w.eras?.length > 1) for (const a of w.eras) { w.era = a; w.solids?.(); w.navDirty = true; const L = Object.entries(w.points).filter(([, q]) => !w.blocked(q.x, q.z, .28)).map(([k, q]) => [k, q.x, q.z]); for (const b of w.eras) if (b !== a) { w.era = b; w.solids?.(); w.navDirty = true; for (const [k, x, z] of L) { const p = { x, y: 0, z }; if (w.blocked(x, z, .28)) w.tryMove(p, 0, 0); n++; if (w.blocked(p.x, p.z, .28)) bad.push(`${c.id} ${a}→${b} ${k}`); } } } await leave(g); }
  assert.ok(n > 100, '看得太少 ' + n); assert.deepEqual(bad, []);
});
