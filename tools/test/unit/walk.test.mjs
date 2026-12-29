// 走路的八秒保险只兜自己那一趟：第一趟早走完了，八秒后人正在走第二趟，不许被拽回第一趟的终点
import { test, after } from 'node:test'; import assert from 'node:assert/strict'; import { makeGame, enter } from '../lib/stage3d.mjs'; import { book, close } from '../lib/load.mjs';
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
