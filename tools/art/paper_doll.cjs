// 三维人物摆好姿势，出成长卷里用的纸人（透明底）。画面里的长卷和别章的三维世界因此是同一批人，不必另画。
// node tools/art/paper_doll.cjs [--url http://localhost:5180] [--only libai_mid,boqin] [--out 目录]   （要开发服务器；图写到 public/assets/art/char/<人>/，连 meta.json）
// 做法：同一姿势在黑底、白底上各画一次，两张相减得透明度，墨线照样留着。
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const opt = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; }, OUT = opt('out', path.join(__dirname, '../../public/assets/art/char'));
// 人 → 图名: [动作, 第几秒, 朝向（不写＝斜侧脸）]。借谁的身子、穿什么颜色照 src/books/tang/models.js
const STAND = { idle: ['idle', .4], talk: ['talk', .9], laugh: ['laugh', .7], sad: ['sad', .9], walk1: ['walk', .12], walk2: ['walk', .62], sit: ['sit', .5], sit_talk: ['talk_sit', .9], bow: ['bow', .9] };
const D = {
  libai_mid: { ...STAND, read: ['recite', .8], point: ['point', .8], drink: ['drink_sit', .9], sit_laugh: ['laugh_sit', .7], lie: ['sleep', .6, -1.75], write: ['write', .6] },
  hezhizhang: { idle: STAND.idle, talk: STAND.talk, sit: ['fish', .6], sit_talk: STAND.sit_talk, laugh: STAND.laugh },
  boqin: { ...STAND, hold: ['carry', .5] }, boqin_bear: STAND, pingyang: { ...STAND, hold: ['carry', .5] }, laolu: STAND,
};
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 480, height: 300 } }); p.on('pageerror', (e) => console.log('!', e.message));
  await p.goto(opt('url', 'http://localhost:5180') + '/?v2=all#dbg'); await p.waitForFunction('window.__game&&window.__ready', null, { timeout: 90000 });
  await p.evaluate(async () => {
    const T = await import(performance.getEntriesByType('resource').map((r) => r.name).find((n) => /deps\/three\.js/.test(n))), { Actor } = await import('/src/engine/actors.js'), { paintMat, G, applyTime } = await import('/src/engine/paint.js'), g = __game; g.norender = true;
    const P = g.post, W = 900, sc = new T.Scene(), cam = new T.OrthographicCamera(-1.5, 1.5, 2.3, -.7, .1, 30); cam.position.set(0, .35, 9); cam.lookAt(0, .35, 0); g.renderer.setPixelRatio(1); g.renderer.setSize(W, W, false); P.resize(W, W, 4);
    applyTime('day', {}); G.uPaint.value = 1; G.uFog.value.set(400, 900, 0, 0); G.uSunDir.value.set(-.45, .75, .6).normalize(); const sun = new T.DirectionalLight(0xffffff, 1); sun.position.set(-4, 8, 6); sc.add(sun);
    // 草蓑衣：几层往下垂的草条，罩住头和身子
    // open：正面留一道口子露脸。帽子跟着头，披身跟着胸口
    const straw = (r0, r1, y0, y1, n, c, seed, open = 0) => { const pos = [], idx = [], nor = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.sin(i * 7.3 + seed) * .03, w = .034, k = 1 + Math.sin(i * 12.9 + seed) * .12, x0 = Math.sin(a), z0 = Math.cos(a), b = pos.length / 3; if (z0 > 1 - open) continue; pos.push(x0 * r0 - z0 * w * .6, y0, z0 * r0 + x0 * w * .6, x0 * r0 + z0 * w * .6, y0, z0 * r0 - x0 * w * .6, x0 * r1 * k, y1 - Math.abs(Math.sin(i * 5.1 + seed)) * .07, z0 * r1 * k); for (let q = 0; q < 3; q++) nor.push(x0, .35, z0); idx.push(b, b + 1, b + 2); } const G2 = new T.BufferGeometry(); G2.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G2.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); G2.setIndex(idx); return new T.Mesh(G2, paintMat({ color: c, side: T.DoubleSide, line: 0 })); };
    const cape = (a) => { const H = new T.Group(), C = new T.Group(), cs = ['#c79c5c', '#dcb876', '#cda464']; cs.forEach((c, i) => { C.add(straw(.1, .3, .1 - i * .12, -.22 - i * .13, 90, c, i * 3)); H.add(straw(.015, .17, .25 - i * .015, .06 - i * .09, 70, c, i * 5 + 1, i ? .62 : .42)); }); for (const x of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(.05, 14, 10), paintMat({ color: '#8f6c3b', line: 0 })); e.position.set(x * .105, .21, .0); H.add(e); } sc.add(H, C); const B = (r) => { let b; a.g.traverse((o) => { if (!b && o.isBone && r.test(o.name)) b = o; }); return b; }, hb = B(/^head$/i), cb = B(/neck/i) || B(/chest|spine/i), v = new T.Vector3(), q = new T.Quaternion(); a._cape = { H, C, put() { hb.getWorldPosition(v); H.position.copy(v); H.quaternion.copy(hb.getWorldQuaternion(q)).multiply(a._h0 ||= q.clone().invert().multiply(a.g.quaternion)); cb.getWorldPosition(v); C.position.copy(v); C.position.y -= .06; C.quaternion.copy(a.g.quaternion); } }; };
    window.__doll = async (id) => { if (window.__a) { sc.remove(__a.g); __a._cape && sc.remove(__a._cape.H, __a._cape.C); } const a = window.__a = new Actor(id, id); await a.load(); sc.add(a.g); a.g.visible = true; a.g.rotation.y = -1.02; a.yaw = a.targetYaw = -1.02; if (id === 'boqin_bear') { a.g.updateMatrixWorld(true); cape(a); a._cape.put(); } return true; };
    window.__snap = async ([clip, t, yaw = -1.02]) => {
      const a = window.__a, c = a.clips[clip]; if (!c) return null; a.mixer.stopAllAction(); const ac = a.mixer.clipAction(c); ac.reset().play(); ac.setEffectiveWeight(1); a.mixer.setTime(Math.min(t, c.duration * .95)); a.g.rotation.y = yaw; a.g.updateMatrixWorld(true); a._cape?.put();
      const shot = (col) => { sc.background = new T.Color(col); P.u.uFade.value.w = 0; P.render(sc, cam); const x = document.createElement('canvas'); x.width = x.height = W; const k = x.getContext('2d', { willReadFrequently: true }); k.drawImage(g.canvas, 0, 0, W, W); return k.getImageData(0, 0, W, W); };
      const B = shot('#000000'), H = shot('#ffffff'), o = new ImageData(W, W); const eB = [B.data[0], B.data[1], B.data[2]], eH = [H.data[0], H.data[1], H.data[2]];
      for (let i = 0; i < W * 798 * 4; i += 4) { /* 第 795 行是地面，底下的（垂下去的袖子）不要 */ let d = 0, m = 0; for (let q = 0; q < 3; q++) { d += H.data[i + q] - B.data[i + q]; m += eH[q] - eB[q]; } let al = 1 - d / Math.max(1, m); al = Math.min(1, Math.max(0, (al - .06) / .88)); for (let q = 0; q < 3; q++) o.data[i + q] = al > .01 ? Math.min(255, Math.max(0, (B.data[i + q] - eB[q] * (1 - al)) / al * 246 / eH[q])) : 0; o.data[i + 3] = al * 255; }
      const x = document.createElement('canvas'); x.width = x.height = W; x.getContext('2d').putImageData(o, 0, 0); return { png: x.toDataURL('image/png'), eB, eH };
    };
  });
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'doll-')), ids = opt('only', '') ? opt('only').split(',') : Object.keys(D);
  for (const id of ids) { await p.evaluate((i) => __doll(i), id); for (const [n, a] of Object.entries(D[id])) { const r = await p.evaluate((q) => __snap(q), a); if (!r) { console.log('缺动作', id, a[0]); continue; } fs.writeFileSync(path.join(tmp, `${id}.${n}.png`), Buffer.from(r.png.split(',')[1], 'base64')); if (n === 'idle') console.log(id, '黑底', r.eB.join(), '白底', r.eH.join()); } }
  await b.close(); const py = fs.existsSync(opt('py', '')) ? opt('py') : 'python3', r = spawnSync(py, [path.join(__dirname, 'paper_doll.py'), tmp, OUT], { encoding: 'utf8' }); process.stdout.write(r.stdout + r.stderr); fs.rmSync(tmp, { recursive: true, force: true });
})().catch((e) => { console.error(e.stack); process.exit(1); });
