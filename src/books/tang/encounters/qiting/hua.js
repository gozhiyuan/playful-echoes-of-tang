// 划一刀：按住，刀往下走；她最后一个字的尾音收了，就松手。长短就是你划的长短，三十二年以后还是那么长。
// stroke(ctx, L, { sec 尾音多长, key 存到哪个 flag, x 墙上的横坐标, tilt }) → { l, off 差了几秒 }。单独当玩法用时是 x_qt_hua（764 年补那一道）。
import { THREE, Layer, clamp } from '../_kit.js';
import { WALL } from './scene.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), LMIN = .05, LMAX = .46, GOOD = .26;
export function stroke(ctx, L, { sec = 1.5, key, x = 0, tilt = 0, lead = .9, song = null }) {
  const { game: g, world: w, input } = ctx, f = g.state.flags, port = w.camera.aspect < 1, v = GOOD / sec, down = () => input.buttons.has('interact'); let t = -lead, l = 0, on = 0, off = 0, end = 0, grit = 0, rel = !down(), res; const p = new Promise((r) => { res = r; });
  css(); w.shot(V(WALL.x + x * .5 + .1, 1.75, WALL.z + (port ? 1.75 : 2.05)), V(WALL.x + x * .7, 1.44, WALL.z), port ? 44 : 34, 6); w.cut(); L.tip(input.touch ? '亮条开始走，按住圆钮往下划。声音收了就松手' : '亮条开始走，按住 E（或空格）往下划。声音收了就松手', 5);
  const bar = L.add('qt-tail'), fill = document.createElement('i'), words = song && L.add('qt-song'); bar.append(fill); if (song) w.voice.sing(song, { from: 3, char: (c) => { const b = document.createElement('b'); b.textContent = c.ch; b.className = 'on'; words.append(b); } });
  ctx.ui.interact('往下划'); const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); L.update(dt); if (end) { if ((end -= dt) <= 0 && res) { const r = res; res = null; r(); } return; } if (!rel && !down()) rel = 1; t += dt; fill.style.transform = `scaleX(${clamp(0, 1, 1 - t / sec)})`; bar.classList.toggle('go', t >= 0);
    const b = g.auto ? t >= 0 && t < sec * (g.autoLose === 1 ? .4 : .98) : rel && down(); if (b && !on && t > -.25) { on = 1; g.audio.sfx('brush', .5, 1.7); }
    if (on && b) { l = Math.min(LMAX, l + v * dt); if ((grit += dt) > .22) { grit = 0; g.audio.sfx('step_pebble', .22, 1.6); } w.wall.draw({ x, l: Math.max(.012, l), tilt, who: 9 }); }
    if ((on && !b) || t > sec + 1.5 || l >= LMAX) { off = t - sec; l = Math.max(LMIN, on ? l : 0); end = .6; w.wall.draw({ x, l, tilt, who: 9 }); }
  });
  const fin = () => { stop(); ctx.ui.interact(null); bar.remove(); words?.remove(); }; return p.then(() => { fin(); f[key] = +l.toFixed(3); w.wall.draw(); return { l, off, on }; }, (e) => { fin(); throw e; });
}
export function css() { if (document.getElementById('qt-css')) return; const s = document.createElement('style'); s.id = 'qt-css'; s.textContent = `.qt-tail{position:absolute;left:50%;bottom:max(16vh,104px);width:min(44vw,300px);height:5px;transform:translateX(-50%);background:rgba(244,236,214,.28);border-radius:3px}.qt-tail{opacity:.45}.qt-tail.go{opacity:1}.qt-tail i{position:absolute;inset:0;background:#f4ecd6;border-radius:3px;transform-origin:left}
.qt-song{position:absolute;left:50%;top:max(13vh,84px);transform:translateX(-50%);display:flex;gap:min(1.1vw,9px);padding:8px 16px;font-family:'EOT Kai',KaiTi,serif;font-size:clamp(20px,3.4vw,34px);color:#fbf4e0;text-shadow:0 1px 5px #1a1210,0 0 14px #1a1210}.qt-song b{font-weight:400;width:1.15em;text-align:center;opacity:.35;transition:opacity .3s}.qt-song b.on{opacity:1}.qt-song b.mu{opacity:.55}
.qt-who{position:absolute;left:50%;bottom:max(13vh,92px);transform:translateX(-50%);display:flex;gap:8px;pointer-events:auto}.qt-who button{text-align:center;min-width:74px;min-height:46px;padding:6px 12px;border:1px solid rgba(244,236,214,.45);border-radius:6px;background:rgba(36,26,22,.62);color:#f1e8d2;font:17px 'EOT Kai',KaiTi,serif}.qt-who button.at{background:#f1e6c8;color:#32221c;border-color:#f1e6c8}.qt-who button[disabled]{opacity:.4}@media(max-width:520px){.qt-tail{bottom:31vh}.qt-who{gap:5px;width:96vw;justify-content:center;bottom:max(24vh,170px)}.qt-who button{min-width:0;flex:1;padding:6px 2px;font-size:16px}}`; document.head.append(s); }
export default async function run(ctx) {
  const L = new Layer(ctx), g = ctx.game, me = ctx.player.actor; try { me.basePose = 'idle'; const r = await stroke(ctx, L, { sec: 1.6, key: 'qt_s4', x: .56, tilt: -.08, lead: 1.1 }); g.state.flags.qt_s4k = r.l < .16 ? 'duan' : r.l > .36 ? 'chang' : 'zheng'; return { result: 'win', stars: r.l >= .16 && r.l <= .36 ? 3 : 2, score: Math.round(r.l * 100), detail: [['这一道', Math.round(r.l * 33) / 10 + ' 寸']] }; } finally { L.dispose(); }
}
