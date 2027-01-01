// 卷末手卷：每一章该有画的地方都得有画（2027-01-01 发现七章是空白绢）
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), C = R + '/src/books/tang/chapters', art = (p) => fs.existsSync(`${R}/public/assets/art/${p}.webp`);
for (const f of ['ch1_v2', 'ch2_v2', 'ch3_v2', 'ch4_v2', 'ch4b', 'ch5_v2', 'ch6', 'ch6b', 'ch7_v2']) test('卷末手卷有画 ' + f, () => {
  const s = fs.readFileSync(`${C}/${f}.js`, 'utf8'), m = /pics: (\[.*?\]) \}/.exec(s);
  if (m) { const L = [...m[1].matchAll(/'((?:cg|juan)\/[^']+)'/g)].map((x) => x[1]); assert.ok(L.length >= 2); for (const p of L) assert.ok(art(p), p); return; }
  const k = f === 'ch6' ? 'baidi' : f === 'ch4b' ? 'tianmu' : null; assert.ok(k, f + ' 没写 juan.pics，也没有画好的长卷'); assert.ok(fs.readdirSync(`${R}/public/assets/art/${k}`).length > 3);
});
