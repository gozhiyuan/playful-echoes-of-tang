// npm run test:cg：每张剧情特写在真浏览器里真展开一次，读屏幕像素，跟原图该露出来的那一块比。横屏、竖屏各一遍。
//   有过一回：图片文件张张都好，游戏里却全是黑的（画法的开关默认开着）。所以这里只认屏幕。
//   -- --only c7,x_xt   只看名字这样开头的    BASE=… 用开着的服务器    BREAK=1 故意弄坏，看它报不报
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from './lib/load.mjs'; import { serve } from './lib/server.mjs';
const A = process.argv.slice(2), only = A.includes('--only') ? A[A.indexOf('--only') + 1].split(',') : null, dir = path.join(ROOT, 'public/assets/art/cg'), L = fs.readdirSync(dir).filter((f) => /\.webp$/.test(f) && !/\.d\.webp$/.test(f)).map((f) => f.slice(0, -5)).filter((k) => !only || only.some((o) => k.startsWith(o)));
const S = await serve(), { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] }), bad = [];
try {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.setDefaultTimeout(120000); p.on('pageerror', (e) => bad.push('报错 ' + e.message.slice(0, 200))); await p.goto(S.url + '/?v2=all#dbg'); await p.waitForFunction(() => window.__game && window.__ready);
  const R = await p.evaluate(async ({ L, brk }) => {
    const g = __game, P = await import('/src/engine/scroll/play.js'), V = await import('/src/engine/scroll/render.js'), r = g.renderer, gl = r.getContext(), out = []; g.renderEvery = 1e9; const cg = new P.CG(new V.ScrollView(r)); if (brk) cg.u.uBand.value.w = 1; const N = 8, c = new OffscreenCanvas(N, N), x = c.getContext('2d', { willReadFrequently: true });
    const small = (src, ...crop) => { x.clearRect(0, 0, N, N); x.imageSmoothingQuality = 'high'; const mid = new OffscreenCanvas(64, 64), m = mid.getContext('2d'); m.imageSmoothingQuality = 'high'; m.drawImage(src, ...crop, 0, 0, 64, 64); x.drawImage(mid, 0, 0, N, N); return x.getImageData(0, 0, N, N).data; };
    for (const k of L) for (const [W, H] of [[480, 270], [180, 390]]) {
      r.setPixelRatio(1); r.setSize(W, H, false); await cg.show('art/cg/' + k, 'still', 9000, [.5, .5]); if (cg.path !== 'art/cg/' + k) { out.push([k, W > H ? '横' : '竖', '装不上']); continue; } cg.u.uK.value = 1; cg.u.uP.value.set(0, 0); cg.u.uZ.value = 1.05; cg.u.uF.value.set(.5, .5); cg.draw(r, W / H);
      const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px); const im = new ImageData(W, H); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); const f = new OffscreenCanvas(W, H); f.getContext('2d').putImageData(im, 0, 0);
      const src = await createImageBitmap(await (await fetch('/assets/art/cg/' + k + '.webp')).blob()), a = W / H, t = src.width / src.height, sw = (a > t ? 1 : a / t) / 1.05 * src.width, sh = (a > t ? t / a : 1) / 1.05 * src.height, A = small(f, 0, 0, W, H).slice(), B = small(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh); let d = 0; for (let i = 0; i < A.length; i++) if (i % 4 < 3) d += Math.abs(A[i] - B[i]); out.push([k, W > H ? '横' : '竖', Math.round(d / (N * N * 3))]); src.close();
    } return out;
  }, { L, brk: !!process.env.BREAK });
  let worst = 0; for (const [k, s, d] of R) { if (typeof d === 'string') bad.push(`${k} ${s} ${d}`); else { worst = Math.max(worst, d); if (d > 26) bad.push(`${k} ${s}屏 跟原图差 ${d}（满分 0，26 以内算对）`); } } console.log(`特写 ${L.length} 张，横竖各展开一次；差得最多的 ${worst}`);
} catch (e) { bad.push('中途出错 ' + e.message.slice(0, 400)); } finally { await b.close(); S.stop(); }
for (const x of bad.slice(0, 30)) console.log('✗ ' + x); console.log(bad.length ? `没过 ${bad.length}` : '全过'); process.exit(bad.length ? 1 : 0);
