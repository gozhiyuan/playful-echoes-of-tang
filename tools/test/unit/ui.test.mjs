// 样式重名：一个样式表给单独一个类名定了大小位置（.slip{width:52px}），另一个样式表里它却是别的东西的子元素（.opt .slip），两边互相压，页面不报错，只是难看。
// 现有的看过，是同一样东西在不同场合的改写，记在 fixtures/css_same.json。新冒出来的：换个类名；确实是同一样东西，就把报的那一行加进去。
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT, read } from '../lib/load.mjs';
const DIR = path.join(ROOT, 'src/ui'), SIZE = /(^|;)\s*((min-|max-)?(width|height)|position|inset|left|right|top|bottom|display|padding(-\w+)?|transform)\s*:/;
/** 逗号只在括号外头才是分隔：:is(a, b) 不拆 */
const split = (s) => { const o = ['']; let d = 0; for (const c of s) { if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ',' && !d) o.push(''); else o[o.length - 1] += c; } return o.map((x) => x.trim().replace(/\s+/g, ' ')); };
function clash(sheets) { // {文件名: 内容} → ['slip：ui3.css 单独定了大小位置，ui.css 里是 .opt 的子元素']
  const base = new Map(), kid = [], out = new Set(); for (const [f, css] of Object.entries(sheets)) for (const [, sel, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const x of split(sel)) {
    let m = /^\.([\w-]+)$/.exec(x); if (m) { if (SIZE.test(body)) base.set(m[1], (base.get(m[1]) || new Set()).add(f)); continue; }
    m = /^(.*\S)(?:\s*[>+~]\s*|\s+)([\w-]*(?:\.[\w-]+)+)(?:::?[\w-]+(?:\([^)]*\))?)*$/.exec(x); if (m) for (const c of m[2].split('.').slice(1)) kid.push([c, f, m[1]]); }
  for (const [c, f, p] of kid) { const b = base.get(c); if (b && !b.has(f)) out.add(`${c}：${[...b].join('、')} 单独定了大小位置，${f} 里是 ${p} 的子元素`); } return [...out].sort(); }
const now = () => Object.fromEntries(fs.readdirSync(DIR).filter((f) => f.endsWith('.css')).map((f) => [f, fs.readFileSync(path.join(DIR, f), 'utf8')]));
test('样式表之间没有新的重名', () => { const F = path.join(ROOT, 'tools/test/fixtures/css_same.json'); if (process.env.SAVE_CSS) fs.writeFileSync(F, JSON.stringify(clash(now()), null, 1) + '\n'); const ok = new Set(JSON.parse(read('tools/test/fixtures/css_same.json'))), bad = clash(now()).filter((x) => !ok.has(x)); assert.ok(!bad.length, '类名重了，换一个：\n' + bad.join('\n')); });
test('认得出那一回：题签的 .slip 压住了选项的底', () => { const S = now(); S['ui.css'] += '.opt .slip{position:absolute;inset:0}'; S['ui3.css'] += '.slip{width:52px;height:180px}'; assert.ok(clash(S).some((x) => /^slip：.*ui3\.css.*\.opt 的子元素/.test(x))); });
test('选项的底还在：.opt 里有 i.obg，样式铺满', () => { assert.match(read('src/ui/index.js'), /h\('button\.opt[\s\S]{0,900}?h\('i\.obg'\)/, '选项里没有底'); assert.match(read('src/ui/ui.css'), /\.opt \.obg\{[^}]*position:absolute;inset:0;/, '.opt .obg 不是铺满的'); });
