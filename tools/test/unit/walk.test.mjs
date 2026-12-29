// 走路的八秒保险只兜自己那一趟：第一趟早走完了，八秒后人正在走第二趟，不许被拽回第一趟的终点
import { test, after } from 'node:test'; import assert from 'node:assert/strict'; import { makeGame, enter } from '../lib/stage3d.mjs'; import { book, close, load } from '../lib/load.mjs';
after(close);
test('走路的保险不冲掉下一趟', async () => {
  await book(); const g = await makeGame({ w: 640, h: 360 }); g.ui.portrait = async () => null; await enter(g, 'ch7'); const me = g.pl, w = g.world, near = (n) => Math.hypot(me.pos.x - w.points[n].x, me.pos.z - w.points[n].z); g.fast = false;
  const real = globalThis.setTimeout, late = []; globalThis.setTimeout = (f, ms, ...a) => ms >= 8000 ? (late.push(f), 0) : real(f, ms, ...a); // 八秒不真等，到时候一起放
  const beat = () => new Promise((r) => setImmediate(r)), go = async (p) => { let ok = false; p.then(() => { ok = true; }); await beat(); for (let i = 0; i < 2000 && !ok; i++) { me.update(.033, w); await beat(); } assert.ok(ok, '一直没走到'); };
  try {
    w.place(me, 'stove'); await go(g.stage.goto(['me', 'bedside'])); assert.ok(near('bedside') < .3, '第一趟没走到');
    const p = g.stage.goto(['me', 'stove']); await beat(); me.update(.033, w); assert.ok(me.path, '第二趟没走起来'); late.shift()(); assert.ok(me.path, '第二趟被第一趟的保险打断了'); await go(p); assert.ok(near('stove') < .3, '第二趟没走到');
  } finally { globalThis.setTimeout = real; }
});

test('远路最多走五秒半：在画里的不许凭空一跳，走完一定到', async () => {
  await book(); const { hurry } = await load('/src/engine/stage.js'), v = (x, z) => ({ x, y: 0, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; }, clone() { return { ...this, project() { return this; } }; } });
  const mk = (see) => ({ act: { pos: v(0, 0), speed: 1.8, model: 'libai' }, w: { heightAt: () => 0, camera: {} }, see }), len = (p, r) => { let L = 0, [x, z] = [p.x, p.z]; for (const [a, b] of r) { L += Math.hypot(a - x, b - z); x = a; z = b; } return L; };
  for (const see of [true, false]) { const { act, w } = mk(see); act.pos.clone = () => ({ y: 0, project() { this.x = see ? 0 : 3; this.z = .5; return this; } }); const r = [[10, 0], [10, 30], [40, 30]], hop = hurry(act, r, false, w); const t = len(act.pos, r) / act.speed; assert.ok(t < 5.6, `还要走 ${t.toFixed(1)} 秒`);
    if (see) { assert.equal(act.pos.x, 0, '在画里的人被挪了'); assert.equal(typeof hop, 'function', '省了后半截，却没有补到终点'); hop(); assert.deepEqual([act.pos.x, act.pos.z], [40, 30]); } else { assert.ok(!hop); assert.deepEqual(r.at(-1), [40, 30], '不在画里的，最后一步要落在终点'); } }
  const { act, w } = mk(true), r = [[5, 0]]; assert.ok(!hurry(act, r, false, w)); assert.equal(act.speed, 1.8, '近路不该变快');
});
