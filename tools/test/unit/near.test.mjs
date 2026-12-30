// 跟前好几样东西，提示亮哪一样（src/engine/near.js）
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { nearest, score } from '../../../src/engine/near.js'; import { load, close, read } from '../lib/load.mjs'; import { after } from 'node:test'; after(close);
const spot = (id, d, r, o = {}) => ({ id, d, r, kind: 'spot', ...o }), man = (id, d, o = {}) => ({ id, d, r: 2.9, kind: 'man', ...o }), pick = (...L) => nearest(L)?.id;
test('目标与人重叠，取目标', () => { assert.equal(pick(man('李白', .3), spot('鞋', .3, 1.7, { goal: true })), '鞋'); assert.equal(pick(man('李白', .5), spot('鞋', 1.1, 1.7, { goal: true, seen: true })), '鞋'); });
test('第一章的空地：人踩在空地上，李白在一步半开外还是目标，开的也是空地', () => { for (const seen of [false, true]) assert.equal(pick(man('李白', 1.68, { goal: true }), spot('空地', .12, 1.8, { seen })), '空地'); });
test('没有目标指着，取最近的', () => { assert.equal(pick(man('甲', 2.4), spot('井', .9, 1.3)), '井'); assert.equal(pick(man('甲', .8), spot('井', 1.2, 2.6)), '甲'); });
test('差不多近，取正对着的；踩在脚下的不看朝向', () => { assert.equal(pick(spot('左', 1, 2, { turn: 2.6 }), spot('右', 1.1, 2, { turn: .1 })), '右'); assert.equal(score(spot('下', .2, 2, { turn: 3 })), score(spot('下', .2, 2, { turn: 0 }))); });
test('人和热点同在一点，没有目标指着，算人的', () => { assert.equal(pick(spot('案', 1, 1.8), man('李阳冰', 1)), '李阳冰'); });
test('序章：台灯碰过了，手机差半步也点得到；没碰过的台灯就在手边，先点台灯', () => { const ph = spot('手机', 1.45, 1.1, { goal: true }); assert.equal(pick(spot('台灯', .5, 1, { seen: true }), ph), '手机'); assert.equal(pick(spot('台灯', .3, 1), ph), '台灯'); });
test('够不着的不亮', () => { assert.equal(pick(spot('井', 2.7, 2.6), man('甲', 3)), undefined); assert.equal(pick(spot('井', 2, 1.1, { goal: true })), undefined); });
test('猫和路人让着正经东西', () => { assert.equal(pick({ id: '猫', d: .3, r: 1.5, kind: 'cat' }, spot('案', 1.2, 1.8)), '案'); assert.equal(pick({ id: '路人', d: .3, r: 1.6, kind: 'crowd' }, man('甲', 1.4)), '甲'); });
test('换年代时，街上换上来的真人要退场：名册和收人记在真的世界上，不记在“某一年的副本”上', async () => {
  const { extras } = await load('/src/engine/extras.js'), up = [], root = { onUpdate: (f) => up.push(f), actors: new Map(), scene: {}, era: 743 }, f = Object.create(root); f.root = root; f.onUpdate = () => assert.fail('收人的那一步挂在副本上了，翻过去它就停'); extras(f, { visible: true }, [], 3); assert.equal(up.length, 1);
  const { readdirSync } = await import('node:fs'), D = 'src/books/tang/scenes/'; for (const n of readdirSync(D)) if (/\.js$/.test(n)) for (const m of read(D + n).matchAll(/const (\w+) = Object\.create\(w\)/g)) assert.match(read(D + n), new RegExp(`${m[1]}\\.root = w`), n + ' 造了世界的副本，要写明 root');
});
