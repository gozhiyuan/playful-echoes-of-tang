// 给 qa.py 出图：每人每个机位一张成品图、一张分色图。机位、光、分辨率全写死在这里，不许为了好看去调。
// node tools/models3d/qa/shoot.cjs <目录> <标签> <人物,人物> [--shots back,side] [--holdout] [--kit 网址]     需开着 npm run dev（URL=网址）
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'); const [dir, tag, ids, ...f] = process.argv.slice(2), kit = f.includes('--kit') ? f[f.indexOf('--kit') + 1] : '';
const Z = +process.env.BIG || 1, B = { t: 1.2, w: 480 * Z, h: 720 * Z }, DAILY = {
  front: { cam: [0, 1.05, 4.2, 0, .88, 0], fov: 27, pose: 'idle' }, q45: { cam: [2.97, 1.05, 2.97, 0, .88, 0], fov: 27, pose: 'idle' }, side: { cam: [4.2, 1.05, 0, 0, .88, 0], fov: 27, pose: 'idle' }, back: { cam: [0, 1.05, -4.2, 0, .88, 0], fov: 27, pose: 'idle' },
  crown: { cam: [-.9, 2.35, -1.5, 0, 1.45, 0], fov: 24, pose: 'idle' }, // 玩的时候镜头就在身后偏上：头发顶穿帽子只有这里看得见
  head: { cam: [.5, 1.58, 1.1, 0, 1.47, 0], fov: 27, pose: 'idle' }, walk: { cam: [2.6, 1.0, 2.6, 0, .85, 0], fov: 29, pose: 'walk', speed: 1.6, t: 1.4 }, sit: { cam: [1.3, 1.15, 2.9, 0, .5, 0], fov: 30, pose: 'sit' } },
// 留着最后验收才看的：换动作、换角度、换光。平时改模型不许看，免得改成只有那几个角度好看
HOLDOUT = { h_low: { cam: [-1.5, .35, 3.3, 0, .9, 0], fov: 32, pose: 'walk', speed: 1.6, t: 1.55, time: 'dusk' }, h_top: { cam: [-1.6, 2.7, -2.2, 0, .95, 0], fov: 32, pose: 'drink', t: 1.6, time: 'night' }, h_kneel: { cam: [-2.4, 1.0, 1.7, 0, .5, 0], fov: 30, pose: 'kneel', time: 'dawn' } };
const only = f.includes('--shots') ? f[f.indexOf('--shots') + 1].split(',') : null, S = f.includes('--holdout') ? HOLDOUT : Object.fromEntries(Object.entries(DAILY).filter(([k]) => !only || only.includes(k))), out = path.join(dir, tag); fs.mkdirSync(out, { recursive: true });
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); try {
  const p = await b.newPage({ viewport: { width: 640, height: 480 } }); p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 300))); await p.goto(`${process.env.URL || 'http://localhost:5190'}/tools/models3d/look/look.html?kit=${encodeURIComponent(kit)}&ids=${ids}`); await p.waitForFunction('window.__ready', null, { timeout: 90000 });
  const save = (n, u) => fs.writeFileSync(path.join(out, n), Buffer.from(u.split(',')[1], 'base64')), map = {};
  for (const id of ids.split(',')) await p.evaluate((a) => snap(a).then(() => 0), { id, use: kit ? 'kit' : '', ...B, ...S[Object.keys(S)[0]] });   // 头一张不要：模型刚到手，姿势还没落定
  for (const id of ids.split(',')) for (const [k, v] of Object.entries(S)) { const r = await p.evaluate(async (a) => { const s = await snap(a); return [s, parts(a.id)]; }, { id, use: kit ? 'kit' : '', time: 'day', ...B, ...v }); save(`${id}.${k}.jpg`, r[0]); save(`${id}.${k}.png`, r[1].url); map[id] = r[1].map; }
  fs.writeFileSync(path.join(out, 'parts.json'), JSON.stringify(map)); console.log(`${ids.split(',').length} 人 × ${Object.keys(S).length} 个机位 → ${out}`);
} finally { await b.close(); } })().catch((e) => { console.error(e.message); process.exit(1); });
