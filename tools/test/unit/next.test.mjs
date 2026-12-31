// 章末“下一步”那句话、放片子的跳句落点
import { test, after } from 'node:test'; import assert from 'node:assert/strict'; import { book, load, close } from '../lib/load.mjs';
after(close); const B = await book(), N = B.next, ids = B.chapters.map((c) => c.id);
test('下一步：除了头一章，每一章都有一句，不超过四十五个字', () => { for (const id of ids.slice(1)) { const t = N[id]?.say; assert.ok(t, id + ' 没写下一步'); assert.ok([...t].length <= 45, `${id} 太长：${[...t].length}`); assert.match(t, /[。！？]$/, id); } for (const k of Object.keys(N)) assert.ok(k === 'done' || ids.includes(k), '没有这一章：' + k); });
test('下一步：走完全书也有去处', () => { assert.ok(N.done?.title && [...N.done.say].length <= 45, '通关的话 ' + [...(N.done?.say || '')].length); });
test('下一步：每一章在舆图上都有落脚处', () => { for (const id of ids) { const at = N[id]?.at, p = Object.values(B.places).filter((q) => (q.ch || []).includes(id) && !q.only); assert.ok(at ? at.name && at.ll?.length === 2 : p.length, id + ' 图上没有地方'); } });
test('跳句：落在每句开口前，太近的并成一个，念完了没有下一个', async () => {
  const { stopsOf, nextStop } = await load('/src/engine/reel.js'), S = stopsOf([5, 9, 9.4, 14], [6, 12, 30], 31);
  assert.deepEqual(S.map((x) => +x.toFixed(2)), [4.65, 8.65, 13.65, 30]); assert.equal(nextStop(S, 0), S[0]); assert.equal(nextStop(S, S[0]), S[1]); assert.equal(nextStop(S, 30.5), null);
});
