// 尾声长卷《手卷满了》的画料：从我们自己的三维场景里拍，一章一幅，外加玩家的几个样子（透明底）。
// 用法（开发服务器先开着）：node tools/art/juan_shoot.cjs <port> [幅名,幅名|me|all] → public/assets/art/juan/*.webp
// 改机位只改下面的 SHOTS；拼卷在 src/books/tang/fulljuan.js（它的 SEG 里写着留白站在哪儿，那块地方别让人挡住）。
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '../../public/assets/art/juan'), W = 900, H = 760;
// put: [名, 模型, 点名 或 [x,z,朝向(度),高?], 动作]；pre: 剧本里那样的 @命令，一行一条；cam: [站哪儿, 看哪儿, 视角]（rel:'点名' 时是那一点的 右,上,前；写成 'xx wide' 就用场景里现成的机位）；y 写成 '+1.5' = 离地，'点名+1.5' = 离那一点的地；pts: 临时点位 {名:[x,z,朝向,y]}
const SHOTS = require('./juan_shots.cjs');
const POSES = { stand: ['sad', 28], look: ['idle', -32], back: ['idle', 168], sit: ['sit', 40] };

async function enter(p, { ch, flags = {}, time = 'day', weather = 'none', body = 'f' }) {
  await p.waitForFunction(() => window.__game && window.__ready, null, { timeout: 90000 });
  await p.evaluate(({ ch, flags, time, weather, body }) => { const g = window.__game; g._was = g.world; g.state = { ...JSON.parse(JSON.stringify(g.state)), v: 1, eng: '3d', chapter: ch, player: { name: '无名', body }, flags: { ['_st_' + ch]: true, ...flags }, images: [], at: null, env: { time, weather, music: 'none', paint: 1, fills: {}, spots: [] } }; g.enter(true).catch((e) => console.error(e.stack)); }, { ch, flags, time, weather, body });
  await p.waitForFunction(() => { const g = window.__game; return g.world && g.world !== g._was && g.pl && g.playing; }, null, { timeout: 260000 });
}
/** 摆好一幅。返回一句话：谁没找着 */
const pose = (p, s) => p.evaluate(async (s) => {
  const g = window.__game, w = g.world, bad = [], Y = (x, z, y) => { if (typeof y !== 'string') return y; const i = y.lastIndexOf('+'), n = y.slice(0, i), q = w.points[n]; return (q ? q.y ?? w.heightAt(q.x, q.z) : w.heightAt(x, z)) + +y.slice(i); }, nap = (n) => new Promise((r) => setTimeout(r, n));
  g.runner.busy = true; g.locks = 1; g.ui.hud?.(false); g.ui.endTalk?.(); document.querySelectorAll('body *').forEach((e) => { if (e !== g.canvas && !e.contains(g.canvas)) e.style.visibility = 'hidden'; });
  if (s.era && g.era !== s.era) await g.cmd('era', [String(s.era), 'now'], '').catch((e) => bad.push('era ' + e.message)); if (s.time) w.setTime(s.time); if (s.weather) g.setWeather(s.weather);
  if (s.panel) await w.api.panel(s.panel);
  if (!s.keep) for (const a of w.actors.values()) a.g.visible = false; if (g.cat) { g.cat.scripted = true; g.cat.g.visible = false; } g.pl.g.visible = false; if (g.pl.shadow) g.pl.shadow.visible = false;
  for (const [n, [x, z, d = 0, y = null]] of Object.entries(s.pts || {})) w.point(n, x, z, d, y == null ? null : Y(x, z, y));
  for (const [id, model, at, ps] of s.put || []) { let n = at; if (Array.isArray(at)) { n = '_' + id; const [x, z, d = 0, y = null] = at; w.point(n, x, z, d, y == null ? null : Y(x, z, y)); } if (!w.points[n]) { bad.push('点 ' + n); continue; } const a = await w.spawn(id, model, n, ps || 'idle', s.era || g.era); a.scripted = true; a.g.visible = true; a.entry = { id, model, at: n, pose: ps, wander: 0 }; if (Array.isArray(at) && at[3] != null) { a.fly = true; a.pos.y = w.points[n].y; } }
  for (const l of (s.pre || '').split('\n').map((x) => x.trim()).filter(Boolean)) { const [c, ...a] = l.replace(/^@/, '').split(/\s+/); await Promise.race([g.cmd(c, a, l.slice(c.length + 1)), nap(6000)]).catch((e) => bad.push(l + ' ' + e.message)); }
  if (s.clear) { const [x, z, r] = s.clear; for (let i = 0; i < 80; i++) { const q = w.crowdNear?.(x, z, r); if (!q) break; q.p.mute = 1; q.p.sz = .001; } } // 挡在镜头前的路人让一让
  if (s.js) new Function('g', 'w', s.js)(g, w);
  for (let i = 0; i < (s.steps || 70); i++) { w.update(.04, g.pl, null); if (i % 10 === 9) await nap(0); } // 机器再慢，也先让动作走到位
  const V = g.pl.pos.constructor, [a, b, f] = typeof s.cam === 'string' ? w.shots[s.cam] : s.cam, B = s.rel && w.points[s.rel], P = (q) => { if (!B) return new V(q[0], Y(q[0], q[2], q[1]), q[2]); const c = Math.cos(B.yaw), n = Math.sin(B.yaw); return new V(B.x + q[0] * c + q[2] * n, B.y + q[1], B.z - q[0] * n + q[2] * c); }; if (w.api?.drift) Object.assign(w.api.drift, { v: 0, to: 0 }); g.camManual = true; w.shot(P(a), P(b), f || 42, 3); w.cut(); g.post.u.uVig.value = 0; g.post.u.uFade.value.w = 0;
  for (let i = 0; i < 8; i++) w.update(.02, g.pl, null);
  return bad.join('；');
}, s);
const grab = (p, q = .9) => p.evaluate((q) => new Promise((r) => { const g = window.__game; g._shot = (cv) => r(cv.toDataURL('image/webp', q)); }), q);
const save = (id, url) => { fs.mkdirSync(OUT, { recursive: true }); const b = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(OUT, id + '.webp'), b); return `${id} ${b.length >> 10}KB`; };
/** 换一章就换一张新页面：几章接着开，内存会撑爆。h = { p, at } */
async function open(h, key, o) { const say = (t) => process.env.JUAN_LOG && fs.appendFileSync(process.env.JUAN_LOG, new Date().toTimeString().slice(0, 8) + ' ' + t + '\n'); if (h.at === key && !h.p.isClosed()) return; const url = h.url ||= h.p.url(); if (h.at !== undefined) { say('开新页'); const ctx = h.p.context(); await Promise.race([h.p.close().catch(() => {}), new Promise((r) => setTimeout(r, 8000))]); const q = await ctx.newPage(); h.p = q; q.setDefaultTimeout(150000); q.on('pageerror', (e) => console.log('!!', String(e.stack).slice(0, 300))); q.on('console', (m) => m.type() === 'error' && !/font|OTS|GL/.test(m.text()) && console.log('·', m.text().slice(0, 200))); await q.setViewportSize(h.size || { width: W, height: H }); await q.goto(url, { waitUntil: 'load', timeout: 90000 }); } h.at = null; say('进 ' + o.ch); await enter(h.p, o); say('进了'); h.at = key; await h.p.waitForTimeout(1500); }
async function shoot(h, id, { out = save, wait = 600 } = {}) {
  const s = SHOTS[id]; await open(h, s.ch + JSON.stringify(s.flags || {}) + (s.fresh || '') + (s.panel || ''), s);
  const bad = await pose(h.p, s); await h.p.waitForTimeout(s.wait || wait); let q = .86, u = await grab(h.p, q); while (u.length * .75 > 148e3 && q > .4) { q -= .08; u = await grab(h.p, q); } return (bad ? '〔' + bad + '〕' : '') + out(id, u);
}
/** 玩家的样子：别的都藏起来，画面取颜色，再用一张只剩人形的底图取透明 */
async function me(h, body, name, { out = save } = {}) {
  await open(h, 'me' + body, { ch: 'ch3', time: 'day', body }); const p = h.p;
  await pose(p, { cam: [[0, 2, 5], [0, 1, 0], 24], keep: false }); const [ps, deg] = POSES[name];
  await p.evaluate(({ ps, deg }) => { const g = window.__game, a = g.pl, w = g.world; a.g.visible = true; a.scripted = true; a.setPose(ps); const V = a.pos.constructor, y = a.pos.y, r = (deg * Math.PI) / 180, d = 6.4; const yaw = a.targetYaw = a.yaw; /* 人不转，镜头绕过去 */ const an = yaw + r; w.shot(new V(a.pos.x + Math.sin(an) * d, y + 1.75, a.pos.z + Math.cos(an) * d), new V(a.pos.x, y + (ps === 'sit' ? .62 : .86), a.pos.z), ps === 'sit' ? 15 : 18, 3); w.cut(); for (let i = 0; i < 50; i++) w.update(.04, a, null); }, { ps, deg }); await p.waitForTimeout(600);
  const url = await p.evaluate(async () => {
    const g = window.__game, w = g.world, sc = w.scene, r = g.renderer, cam = w.camera, a = g.pl, off = [], keep = new Set(); a.g.traverse((o) => keep.add(o)); for (let o = a.g; o; o = o.parent) keep.add(o); sc.traverse((o) => { if (!keep.has(o) && o.visible && (o.isMesh || o.isPoints || o.isSprite || o.isLine)) { o.visible = false; off.push(o); } }); const bg = sc.background; sc.background = null; const blob = a.blob || a.sh; if (blob) blob.visible = false;
    const cv = g.canvas, W = cv.width, H = cv.height; const T = g.post.rt.constructor, rt = new T(W, H, { samples: 4 }); const cc = r.getClearColor(new (sc.fog?.color || w.sun.color).constructor()), ca = r.getClearAlpha(); g.post.u.uGrain.value = 0; const bl = g.post.u.uBloom.value; g.post.u.uBloom.value = 0; g.post.render(sc, cam); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(cv, 0, 0); g.post.u.uGrain.value = 1; g.post.u.uBloom.value = bl;
    r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(sc, cam); const buf = new Uint8Array(W * H * 4); { const d = new T(W, H); void d; } r.setRenderTarget(null); r.setClearColor(cc, ca); r.readRenderTargetPixels(rt, 0, 0, W, H, buf); sc.background = bg; for (const o of off) o.visible = true;
    const im = x.getImageData(0, 0, W, H); let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let i = 0; i < W * H; i++) { const j = ((H - 1 - (i / W | 0)) * W + i % W) * 4, al = buf[j] + buf[j + 1] + buf[j + 2] + buf[j + 3] > 0 ? 255 : 0; im.data[i * 4 + 3] = al; if (al) { const X = i % W, Y = i / W | 0; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } } if (x1 < x0) return null; x.putImageData(im, 0, 0);
    const k = Math.min(1, 420 / (y1 - y0 + 1)), o = document.createElement('canvas'); o.width = Math.round((x1 - x0 + 1) * k) + 4; o.height = Math.round((y1 - y0 + 1) * k) + 4; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 2, 2, o.width - 4, o.height - 4); return o.toDataURL('image/webp', .9);
  }); return url ? out(`me_${body}_${name}`, url) : `me_${body}_${name} 没拍到人`;
}
module.exports = { SHOTS, POSES, shoot, me, save, W, H };
if (require.main === module) (async () => {
  const { chromium } = require('playwright'), [, , port, ids = 'all'] = process.argv, want = ids === 'all' ? [...Object.keys(SHOTS), 'me'] : ids.split(','); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const h = { p: await (await b.newContext({ viewport: { width: W, height: H } })).newPage() }, p = h.p; await p.goto(`http://localhost:${port}/?v2=all#dbg`, { waitUntil: 'load' });
  for (const id of want) { if (id === 'me') { for (const b2 of ['f', 'm']) for (const n of Object.keys(POSES)) console.log(await me(h, b2, n)); } else console.log(await shoot(h, id).catch((e) => { h.at = null; return id + ' 错 ' + String(e).slice(0, 200); })); } await b.close();
})();
