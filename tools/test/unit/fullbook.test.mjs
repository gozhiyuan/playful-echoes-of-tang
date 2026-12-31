// 全本：对话进书；老存档靠“读过的句子”倒推；简本不变
import test, { after } from 'node:test'; import assert from 'node:assert/strict';
import { book, load, close } from '../lib/load.mjs'; import { makeSim } from '../lib/sim.mjs';
after(close); const B = await book(), S = await makeSim(B), { compile } = await load('/src/novel/index.js'), { scripts, prose } = await load('/src/novel/scene.js');
const r = await S.run(7000, { way: 'poet' }), st = r.g.state, scr = await scripts(st, B), read = r.g.readSet, bare = (s) => String(s).replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '$1').replace(/[\s“”‘’「」『』]/g, '');
const text = (c) => c.blocks.map((b) => b.text || '').join(''), only = (s) => ({ ...s, log: s.log.filter((e) => e.t !== 'say') });
test('记下的每一句台词都在全本里', () => {
  const all = bare(compile(st, B, { scr }).chapters.map(text).join('')); let n = 0, miss = [];
  for (const t of read) { const q = bare(t).replace(/[。，]$/, ''); if (q.length < 6) continue; n++; if (!all.includes(q)) miss.push(q); } assert.ok(n > 1500, String(n)); assert.ok(miss.length / n < .02, `${miss.length}/${n} ${miss.slice(0, 6).join('｜')}`);
});
test('简本与从前一样：没有记账的旧存档、不给剧本时，一字不差', () => { assert.equal(JSON.stringify(compile(st, B).chapters), JSON.stringify(compile(only(st), B).chapters)); });
test('旧存档倒推：每章都比简本厚得多，同一句不重复', () => {
  const old = only(st), a = compile(old, B).chapters, b = compile(old, B, { scr, isRead: (t) => read.has(t) || read.has(t.replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '$1')) }).chapters;
  for (const c of a) { if (c.id === 'ch8' || c.side) continue; const d = b.find((x) => x.id === c.id); assert.ok(text(d).length > text(c).length * 2, `${c.id} ${text(c).length} ${text(d).length}`); const L = d.blocks.filter((x) => x.live).map((x) => x.text).filter((x) => x.length > 24); assert.equal(new Set(L).size, L.length, c.id); }
});
test('没读过的机器上打开旧存档：照简本', () => { const old = only(st); assert.equal(JSON.stringify(compile(old, B, { scr, isRead: () => false }).chapters), JSON.stringify(compile(old, B).chapters)); });
test('选择写成话或动作；两人对话不必句句点名', () => {
  const f = (s) => s, L = [{ me: 1, text: '（不说）' }, { kind: 'say', who: '李白', text: '嗯？' }, { me: 1, text: '不会的。' }, { kind: 'say', who: '李白', text: '好。' }, { kind: 'say', who: '我', text: '走。' }, { me: 1, text: '把手机扣过去' }];
  assert.deepEqual(prose(L, f, '沈舟'), ['我没有说话。', '李白说：“嗯？”', '我说：“不会的。”', '“好。”', '“走。”', '我把手机扣过去。']);
});
