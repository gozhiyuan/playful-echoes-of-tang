// 藏着的路：清单还对不对得上剧本，有没有新写的内容没有走法。细看：npm run test:routes
//   走法对不上剧本：算没过（改了选项、顺序就会断，断了以后后面的章全跟着没人看着）。补：npm run routes:find，十秒上下，补好的 walks.json 一起提交
//   新写的内容还没有走法、别的零碎：平时只提醒，发行前 STRICT=1 算没过
import { test } from 'node:test'; import { spawnSync } from 'node:child_process'; import { ROOT } from '../lib/load.mjs'; import { soft } from '../lib/soft.mjs';
const r = spawnSync(process.execPath, ['tools/test/routes/run.mjs'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64e6 }), bad = (r.stdout + r.stderr).split('\n').filter((l) => /^  ✗ /.test(l)).map((l) => l.slice(4)), broken = bad.filter((l) => /^走法 .+ 对不上/.test(l)), n = /走法 (\d+) 段，对得上 (\d+)/.exec(r.stdout || '');
test('走法表对得上剧本', () => { if (!n) throw new Error('对账自己跑垮了：' + (r.stderr || r.stdout || '').trim().split('\n').slice(0, 6).join(' ')); if (n[1] !== n[2]) throw new Error(`走法 ${n[1]} 段，只对得上 ${n[2]} 段。剧本的选项或顺序改了：跑 npm run routes:find 补上，walks.json 一起提交；补不上的就是真走不到。头一处：${broken.find((l) => !/上一段没走成/.test(l)) || broken[0] || ''}`); });
test('藏着的路都有走法，小说和影片只写做过的事', () => { if (r.status && !bad.length) throw new Error('对账自己跑垮了（不是内容的事，不能只提醒）：' + (r.stderr || r.stdout).trim().split('\n').slice(0, 6).join(' ')); soft('藏着的路', bad.filter((l) => !broken.includes(l)), '细看 npm run test:routes'); });
