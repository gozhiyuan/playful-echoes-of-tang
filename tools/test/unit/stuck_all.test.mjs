// 全书每一章、每篇外传、每一层年代、每样会变的地形：从每个点位往八个方向跑，停下来的地方都得走得开。这是轻的一遍；换几回方向、再真走回去的那遍：node tools/test/stuck.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { run, ALL } from '../stuck.mjs';
test('全书没有走进去出不来的地方', { timeout: 1500000 }, async () => {
  const R = await run(ALL, { light: true }), rows = R.flatMap((r) => r.rows || []), sum = (f) => rows.reduce((a, r) => a + f(r), 0); assert.deepEqual(R.filter((r) => r.err).map((r) => r.id + ' ' + r.err), []); assert.equal(R.length, ALL.length);
  assert.deepEqual(rows.flatMap((r) => r.bad.map((b) => `${r.id} ${r.era || ''} ${r.name}：从 ${b.from} 跑到 ${b.x},${b.z}，${b.why}`)), []); assert.ok(sum((r) => r.stops) > 9000, '看得太少'); const S = sum((r) => r.pits.length); assert.ok(S < 80, `靠自救的坑多了：${S} 处，看看 V=1 node tools/test/stuck.mjs`);
});
