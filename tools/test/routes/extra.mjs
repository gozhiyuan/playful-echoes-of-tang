// 主线章节以外的两样：上手（scenes/_*_touch.js，不说话的互动）和外传（encounters/*）。
import fs from 'node:fs'; import path from 'node:path'; import { ROOT, read } from '../lib/load.mjs';
const DIR = path.join(ROOT, 'src/books/tang/scenes');
/** 从源码里读出每一样上手：{ch,id,era,if,max,auto,node:它会开哪个节点,sets:演出里自己写的旗标}。条件里的常量名就地换成字 */
export function touches() {
  const out = []; for (const f of fs.readdirSync(DIR).filter((f) => /^_\w+_touch\.js$/.test(f))) { const t = read('src/books/tang/scenes/' + f), C = {}; for (const m of t.matchAll(/\b(\w+) = ('[^']*'|`[^`]*`)(?=[,;])/g)) C[m[1]] ??= m[2].slice(1, -1); for (const m of t.matchAll(/\b(\w+) = (\w+)(?=[,;])/g)) if (C[m[2]] && !C[m[1]]) C[m[1]] = C[m[2]];
    const P = [...t.matchAll(/add\(\{ (?:\.\.\.\w+, )?id: '(\w+)'/g)]; P.forEach((m, i) => { const b = t.slice(m.index, P[i + 1]?.index), head = b.slice(0, b.indexOf('async do')), c = /\bif: ((?:'[^']*'|`[^`]*`|\w+)(?: \+ (?:'[^']*'|`[^`]*`|\w+))*)/.exec(head)?.[1]; const val = c ? c.split(' + ').map((x) => /^['`]/.test(x) ? x.slice(1, -1) : C[x] ?? x).join('') : ''; let cond = val; for (let k = 0; k < 4; k++) cond = cond.replace(/\$\{(\w+)\}/g, (_, x) => C[x] ?? _); out.push({ ch: 'ch' + /^c(\d+b?)_/.exec(m[1])[1], id: m[1], era: +/\bera: (\d+)/.exec(head)?.[1] || null, if: cond, max: +/\bmax: (\d+)/.exec(head)?.[1] || 0, auto: /\bauto: true/.test(head), hold: /\bhold: true/.test(head), node: /g\.start\('(\w+)'\)/.exec(b)?.[1], sets: [...b.matchAll(/\bt\.set\('(\w+)'/g)].map((x) => `t_${m[1]}_${x[1]}`), label: /label: '([^']*)'/.exec(head)?.[1] || '' }); }); }
  return out;
}
/** 外传当成一章来走：id 前面加 x_，跟引擎里一样 */
export const sides = (B) => (B.encounters || []).filter((p) => p.def?.story).map((p) => ({ no: '漫游', eras: p.def.v2?.eras, ...p.def, id: 'x_' + p.id, unlock: p.unlock }));
export const isSide = (id) => id.startsWith('x_');
