// 上线前体检：node tools/audit_build.mjs [dist] —— 大小、文件数、最大的 20 个；超过 Cloudflare 免费档的限制就报错
import fs from 'node:fs'; import path from 'node:path';
const root = process.argv[2] || 'dist', L = [], bad = []; (function w(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? w(p) : L.push([fs.statSync(p).size, path.relative(root, p)]); } })(root);
L.sort((a, b) => b[0] - a[0]); const sum = L.reduce((a, x) => a + x[0], 0), mb = (n) => (n / 1048576).toFixed(2) + ' MiB', cat = {};
for (const [n, f] of L) { const k = f.split('/')[1] || '(root)', c = cat[k] ||= [0, 0]; c[0] += n; c[1]++; }
if (L[0][0] > 25 * 1048576) bad.push('有文件超过 25 MiB：' + L[0][1]); if (L.length > 20000) bad.push('文件数超过 20,000'); for (const [, f] of L) if (f.startsWith('assets/') && !/LICENSE/.test(f) && !/[.-][\w-]{8}\.\w+$/.test(f)) bad.push('没有内容哈希：' + f);
/* Cloudflare 会把带 @ 之类字符的地址来回跳转，手机上就取不到模型 */ for (const [, f] of L) if (/[^\w./-]/.test(f)) bad.push('文件名只能用字母、数字、点、横线、下划线：' + f); const hd = path.join(root, '_headers'); if (!fs.existsSync(hd)) bad.push('缺 _headers'); if (L.some(([, f]) => /\.(map|glb)$/.test(f))) bad.push('混进了 .map / .glb');
console.log(`总大小 ${sum.toLocaleString()} 字节（${mb(sum)}），${L.length} 个文件；最大 ${mb(L[0][0])} ${L[0][1]}`); console.log(Object.entries(cat).sort((a, b) => b[1][0] - a[1][0]).map(([k, [n, c]]) => `  ${k.padEnd(12)} ${mb(n).padStart(10)}  ${c} 个`).join('\n')); console.log('最大的 20 个：\n' + L.slice(0, 20).map(([n, f], i) => `  ${String(i + 1).padStart(2)}. ${n.toLocaleString().padStart(9)}  ${f}`).join('\n'));
if (bad.length) { console.error('不合格：\n  ' + bad.slice(0, 20).join('\n  ')); process.exit(1); } console.log('合格：单文件 ≤ 25 MiB，文件数 ≤ 20,000，资源都带哈希');
