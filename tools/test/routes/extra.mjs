// 主线章节以外的两样：上手（scenes/_*_touch.js，不说话的互动）和外传（encounters/*）。
import fs from 'node:fs'; import path from 'node:path'; import { ROOT, read } from '../lib/load.mjs';
const DIR = path.join(ROOT, 'src/books/tang/scenes');
/** 从源码里读出每一样上手：{ch,id,era,if,max,auto,node:它会开哪个节点,sets:演出里自己写的旗标}。条件里的常量名就地换成字 */
export function touches() {
  const out = [], ev = (x, scope) => { try { return new Function('__s', 'with (__s) { return (' + x + '); }')(new Proxy(scope, { has: (_, k) => typeof k === 'string' && k !== 'undefined', get: (o, k) => k === Symbol.unscopables ? undefined : o[k] })); } catch { return undefined; } };
  for (const f of fs.readdirSync(DIR).filter((f) => /^_\w+_touch\.js$/.test(f))) { const t = read('src/books/tang/scenes/' + f), P = [...t.matchAll(/add\(\{ (?:\.\.\.\w+, )?id: '(\w+)'/g)];
    P.forEach((m, i) => { const ch = 'ch' + /^c(\d+b?)_/.exec(m[1])[1], C = { ch5: ch === 'ch5', ring: true }; for (const c of t.matchAll(/\b([A-Z]\w*|hold9) = ('[^']*'|`[^`]*`|[A-Z]\w*)(?=[,;])/g)) { const v = ev(c[2], C); if (typeof v === 'string' && !(c[1] in C)) C[c[1]] = v; }
      const b = t.slice(m.index, P[i + 1]?.index), head = b.slice(0, b.indexOf('async do')), c = /\bif: (.*?), (?=(?:max|auto|cool|label|pri|hold|y|r|at|era)\b|$)/.exec(head)?.[1], v = c ? ev(c, C) : ''; if (c && v === undefined) console.warn('看不懂的条件', m[1], c);
      out.push({ ch, id: m[1], era: +/\bera: (\d+)/.exec(head)?.[1] || null, if: v || '', max: +/\bmax: (\d+)/.exec(head)?.[1] || 0, auto: /\bauto: true/.test(head), hold: /\bhold: true/.test(head), node: /g\.start\('(\w+)'\)/.exec(b)?.[1], sets: [...[...b.matchAll(/\bt\.set\('(\w+)'/g)].map((x) => `t_${m[1]}_${x[1]}`), ...[...b.matchAll(/\.flags\.(t_\w+) = true/g)].map((x) => x[1])], label: /label: '([^']*)'/.exec(head)?.[1] || '' }); }); }
  // 外传自己的：scene.js 里 w.touch = [ … ]
  for (const d of fs.readdirSync(path.join(ROOT, 'src/books/tang/encounters'))) { const f = `src/books/tang/encounters/${d}/scene.js`; if (!fs.existsSync(path.join(ROOT, f))) continue; const t = read(f), k = t.indexOf('w.touch = ['); if (k < 0) continue; const B2 = t.slice(k, t.indexOf('\n    ];', k)), P = [...B2.matchAll(/^\s*\{ id: '(\w+)'/gm)]; P.forEach((m, i) => { const b = B2.slice(m.index, P[i + 1]?.index), head = b.slice(0, b.indexOf('async do')), c = /\bif: '([^']*)'/.exec(head)?.[1]; if (!c && /\bif:/.test(head)) console.warn('看不懂的条件', m[1]); out.push({ ch: 'x_' + d, id: m[1], era: +/\bera: (\d+)/.exec(head)?.[1] || null, if: c || '', max: +/\bmax: (\d+)/.exec(head)?.[1] || 0, auto: /\bauto: true/.test(head), hold: /\bhold: true/.test(head), node: /g\.start\('(\w+)'\)/.exec(b)?.[1], sets: [...b.matchAll(/\bt\.set\('(\w+)'/g)].map((x) => `t_${m[1]}_${x[1]}`), label: /label: '([^']*)'/.exec(head)?.[1] || '' }); }); }
  out.push({ ch: 'x_huanghe', id: 'still_gap', era: 760, if: 'flag.hh_mo && !flag.hh_bu && !flag.hh_cui', max: 0, auto: false, hold: false, node: 'hh_lift', sets: [], label: '在漏风的缺口跟前站着不动' });   // 黄鹤楼：scene.js 里数着站了几秒，不走 w.touch
  out.push({ ch: 'x_baixue', id: 'pet_horse', era: null, if: 'flag.bx_met && !flag.bx_gate', max: 0, auto: false, hold: false, sets: [], label: '摸摸马脖子' });   // 摸动物：engine/pets.js，不走 w.touch
  return out;
}
/** 外传当成一章来走：id 前面加 x_，跟引擎里一样 */
export const sides = (B) => (B.encounters || []).filter((p) => p.def?.story).map((p) => ({ no: '漫游', eras: p.def.v2?.eras, ...p.def, id: 'x_' + p.id, unlock: p.unlock }));
export const isSide = (id) => id.startsWith('x_');
