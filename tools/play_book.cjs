// 真按键把一本新书从标题玩到结局，逐句截图。开发服务器先开着：EOT_BOOK=<id> npx vite --port 5180
// 用法：node tools/play_book.cjs [--url http://localhost:5180/] [--out out/play] [--pick "照实说|给他安上"] [--secs 170] [--size 960x540] [--phone] [--every 1] [--save a.json] [--load a.json] [--talk 名字] [--mode 我的玩法.cjs]
//   --pick  选项里含这些字就选它，按先后；都没有就选第一个      --phone 触屏、手机档素材      --save / --load 存下、接上浏览器里的存档，长书分几段跑
//   --talk  路过时先跟他搭话（名字的一部分）                    --mode  文件里 module.exports = async (page, 玩法名) => {…}，替你玩那个小玩法；不给就只按空格和方向键乱试
// 结束时列出选过什么、结局、报错，图片清单在 <out>/list.txt。不跳过走路、等待和对白，只有寻路是替玩家算的。
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), o = { url: 'http://localhost:5180/', out: 'out/play', pick: '', secs: 170, size: '960x540', every: 1 };
for (let a = process.argv.slice(2), i = 0; i < a.length; i++) { const k = a[i].replace(/^--/, ''); o[k] = k === 'phone' ? true : a[++i]; }
if (o.phone && o.size === '960x540') o.size = '844x390'; const [w, h] = o.size.split('x').map(Number), P = o.pick.split('|').filter(Boolean), modeFn = o.mode && require(path.resolve(o.mode)); fs.mkdirSync(o.out, { recursive: true });
(async () => {
  const T = Date.now(), sec = () => ((Date.now() - T) / 1000).toFixed(0), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = new Set(), E = (s) => { if (!errs.has(s)) { errs.add(s); console.log('!', s.slice(0, 300)); } }, shots = []; let ended = false, k = 0, said = 0;
  try {
    const c = await b.newContext({ viewport: { width: w, height: h }, ...(o.phone ? { hasTouch: true, isMobile: true } : {}) });
    if (o.load) await c.addInitScript((L) => { if (!sessionStorage._l) { sessionStorage._l = 1; for (const x in L) localStorage.setItem(x, L[x]); } }, JSON.parse(fs.readFileSync(o.load)));
    const p = await c.newPage(); p.on('pageerror', (e) => E('[页面报错] ' + e.stack)); p.on('console', (m) => m.type() === 'error' && E(m.text())); p.on('response', (r) => r.status() >= 400 && E(r.status() + ' ' + r.url()));
    const shot = async (n) => { const f = `${o.out}/${String(k++).padStart(3, '0')}_${n}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 74, timeout: 30000 }).then(() => shots.push(f), () => 0); };
    await p.goto(o.url); await p.waitForSelector('.t-menu .tm', { timeout: 80000 }); await p.waitForTimeout(2500); await shot('title');
    const menu = await p.$$('.t-menu .tm'); console.log('菜单：' + (await Promise.all(menu.map((x) => x.innerText()))).join('|').replace(/\n/g, ' ')); await menu[0].click();
    const look = () => p.evaluate(() => { const g = window.__game, q = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length); return { ch: g.state.chapter, n: g.node, busy: g.runner?.busy, play: g.playing, mode: g.modeOn, opts: q('.opts .opt').map((e) => e.innerText.replace(/\s+/g, ' ')), name: !!q('.namepg input').length, say: g.lastLine?.text, who: g.lastLine?.who, end: g.state.endings?.length }; });
    let node = '', line = '', walk = 0, idle = 0, lastE = ''; const seenMode = new Set();
    while (Date.now() - T < o.secs * 1000) {
      const s = await look(); if (s.n !== node) { node = s.n; console.log(`${sec()}s  ${s.ch} ${s.n}`); }
      if (s.end) { await p.waitForTimeout(3500); await shot('END'); ended = true; console.log('结局：' + JSON.stringify(await p.evaluate(() => ({ endings: __game.state.endings, flags: __game.state.flags, 小说段数: __game.state.log.filter((l) => l.t === 'novel').length })))); break; }
      if (s.name) { if (await p.evaluate(() => document.querySelector('.namepg input')?.disabled ?? true)) { await p.waitForTimeout(300); continue; } await p.fill('.namepg input', '苏晚'); await shot('name'); const B = await p.$$('.namepg button'); await B[B.length - 1].click(); await p.waitForTimeout(700); continue; }
      if (s.mode) { if (!seenMode.has(s.mode)) { seenMode.add(s.mode); await p.waitForTimeout(500); await shot('mode_' + s.mode); if (!modeFn) console.log(`  玩法 ${s.mode}：没给 --mode，只会乱按。要看清每一种结果，写一段替它玩`); } if (modeFn) await modeFn(p, s.mode, shot); else for (const x of ['Space', 'ArrowLeft', 'Space', 'ArrowRight', 'Enter']) await p.keyboard.press(x, { delay: 90 }); await p.waitForTimeout(250); continue; }
      if (s.opts.length) { await p.waitForTimeout(250); await shot('choice'); let i = -1; for (const q of P) if ((i = s.opts.findIndex((x) => x.includes(q))) >= 0) break; if (i < 0) i = 0; console.log(`  选：${s.opts.join(' / ')}  → ${s.opts[i]}`); await (await p.$$('.opts .opt'))[i]?.click(); await p.waitForTimeout(450); continue; }
      if (s.busy || !s.play) { const key = s.who + s.say; if (key !== line && s.say && s.play) { line = key; if (said++ % o.every === 0) { await p.waitForTimeout(300); await shot('say'); } } if (o.phone) await p.touchscreen.tap(w / 2, h * .45); else await p.keyboard.press('Space'); await p.waitForTimeout(220); continue; }
      const d = await p.evaluate(() => { const g = __game, go = (g.chapter.goals || []).find((x) => g.has(x.if)); if (!go) return null; const a = go.actor && g.world.actors.get(go.actor), q = a ? a.pos : g.world.points[go.at]; if (!q) return null; const r = g.world.route(g.pl.pos.x, g.pl.pos.z, q.x, q.z), n = r ? r[Math.min(2, r.length - 1)] : [q.x, q.z], y = g.world.cam.yaw, dx = n[0] - g.pl.pos.x, dz = n[1] - g.pl.pos.z; return { t: go.text, d: Math.hypot(q.x - g.pl.pos.x, q.z - g.pl.pos.z), r: dx * Math.cos(y) - dz * Math.sin(y), u: -(dx * Math.sin(y) + dz * Math.cos(y)), near: g.near?.label }; });
      if (!d) { if (++idle > 60) { console.log('没有目标了，也没到结局'); await shot('stuck'); break; } await p.waitForTimeout(300); continue; } idle = 0;
      if (walk % 30 === 0) await shot('walk'); if (++walk > 170) { console.log('走不到：' + JSON.stringify(d)); await shot('stuck'); break; }
      if (d.near && ((d.d < 2.3 && (d.near !== lastE || d.d < 1)) || (o.talk && d.near.includes(o.talk) && d.near !== lastE))) { lastE = d.near; console.log('  E → ' + d.near); await p.keyboard.press('e'); await p.waitForTimeout(500); walk = 0; continue; }
      const K = []; if (Math.abs(d.r) > .2) K.push(d.r > 0 ? 'd' : 'a'); if (Math.abs(d.u) > .2) K.push(d.u > 0 ? 'w' : 's'); if (!K.length) K.push('w'); for (const x of K) await p.keyboard.down(x); await p.waitForTimeout(d.d > 4 ? 420 : 180); for (const x of K) await p.keyboard.up(x); await p.waitForTimeout(60);
    }
    if (o.save) fs.writeFileSync(o.save, JSON.stringify(await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((x) => [x, localStorage[x]])))));
    fs.writeFileSync(`${o.out}/list.txt`, shots.join('\n')); console.log(`${ended ? '走到结局' : '时间到了，还没到结局（加 --secs，或用 --save / --load 分段）'}；${sec()} 秒，${shots.length} 张图，${errs.size} 种报错`);
  } finally { await b.close(); } process.exit(ended && !errs.size ? 0 : 1);
})().catch((e) => { console.error(e.message.slice(0, 500)); process.exit(1); });
