// 写在门上的诗：手机上整首都在对话框上头（src/engine/shots.js 的 page）。真场景、真机位，不开浏览器；框高从 ui.css 里读。
import test, { after } from 'node:test'; import { ok, equal } from 'node:assert/strict'; import * as THREE from 'three'; import { load, close, read } from '../lib/load.mjs'; import { makeGame, enter, leave } from '../lib/stage3d.mjs';
after(async () => { await close(); setTimeout(() => process.exit(), 50).unref?.(); });
const css = read('src/ui/ui.css'), BH = (media) => +new RegExp(media.replace(/[()/]/g, '\\$&') + '\\{[\\s\\S]*?\\.eot-talk\\{--bh:(\\d+)px').exec(css)?.[1];
test('手机上，门上的诗一个字也不叫对话框压住；电脑上机位照旧', { timeout: 120000 }, async () => {
  const P = BH('@media (max-aspect-ratio:4/5)'), L = BH('@media (max-height:500px)'); ok(P > 100 && L > 100, `没读到框高 ${P} ${L}`); const g = await makeGame(), w = await enter(g, 'zhuang'), { VERSE: [[x0, y0, z], [x1, y1]] } = await load('/src/books/tang/encounters/zhuang/scene.js'), { setPage } = await load('/src/engine/shots.js'), no = []; let paged = null; g.ui.talkEl = { classList: { toggle: (c, on) => { paged = on; } } };
  /** 摆好这个机位，走一步镜头，看四个角落在屏幕哪儿（像素） */
  const look = (W, H, top, shot) => { g.root.clientWidth = W; g.root.clientHeight = H; w.camera.aspect = W / H; g.ui.bandEl = { offsetTop: top }; shot(); w.cut(); w.updateCam(1 / 60, null, null); w.camera.updateMatrixWorld(); const q = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => new THREE.Vector3(x, y, z).project(w.camera)); return { l: Math.min(...q.map((v) => v.x + 1)) * W / 2, r: Math.max(...q.map((v) => v.x + 1)) * W / 2, t: Math.min(...q.map((v) => 1 - v.y)) * H / 2, b: Math.max(...q.map((v) => 1 - v.y)) * H / 2 }; };
  const near = () => g.camTo('door', 'near'), fits = (n, W, r, top) => { if (r.b > top || r.t < 0 || r.l < 0 || r.r > W) no.push(`${n}：字占 ${Object.values(r).map(Math.round)}（左右上下），框从 ${top} 起`); if ((r.b - r.t) / 7 < 24) no.push(`${n}：字太小，一个字 ${((r.b - r.t) / 7).toFixed(0)} 像素`); };
  for (const [W, H] of [[390, 844], [360, 640], [430, 932], [375, 667], [320, 568]]) for (const sab of [0, 34]) fits(`${W}x${H} 刘海 ${sab}`, W, look(W, H, H - P - sab, near), H - P - sab); equal(paged, true, '大像没收起来');
  for (const [W, H] of [[844, 390], [667, 375], [932, 430]]) fits(`${W}x${H}`, W, look(W, H, H - L - 21, near), H - L - 21);
  { const s = w.shots['door write'], v = (a) => new THREE.Vector3(...a); fits('挑字的框', 360, look(360, 640, 0, () => { w.shot(v(s[0]), v(s[1]), s[2], 5); setPage(w, s[4], () => [60, 322]); }), 322); }
  ok(!no.length, no.join('\n')); near(); const a = look(1440, 900, 657, near), c = w.cam; equal(c.fov, w.shots['door near'][2], '电脑上视角变了'); equal(paged, false, '电脑上大像也收了'); ok(a.b > a.t); w.follow(); w.updateCam(1 / 60, null, null); equal(paged, false); await leave(g);
});
