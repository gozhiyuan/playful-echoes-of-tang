// 硬错直接断言失败；“还在路上”的东西（图没画完、字体没重裁）只提醒，发行前用 STRICT=1 变成失败。
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { ROOT } from './load.mjs';
export const STRICT = !!process.env.STRICT, OUT = path.join(ROOT, 'out/test');
export function soft(name, list, how = '') { if (!list.length) return; const f = path.join(OUT, '提醒'); fs.mkdirSync(f, { recursive: true }); fs.writeFileSync(path.join(f, name + '.txt'), (how ? how + '\n\n' : '') + list.join('\n') + '\n'); console.log(`§提醒 ${name}：${list.length} 项（out/test/提醒/${name}.txt）${how ? ' — ' + how : ''}`); if (STRICT) assert.fail(`${name}：${list.length} 项，例如 ${list.slice(0, 5).join('；')}`); }
export function none(list, what, n = 12) { assert.equal(list.length, 0, `${what}：${list.length} 处\n    ` + list.slice(0, n).join('\n    ')); }
