// 揭命纸（序章，三维）：手卷就是桌上那一卷，命纸真的一寸一寸卷起来，底下的字一个一个露出来。
// 只有一个动作：按住＝往上揭，松开＝缓一缓。按久了手会越来越快，太快，纸就毛一块。胶重的地方，纸会先抖。
// 不会输：毛了接着揭；七秒不动，手自己慢慢往下走。二十来秒。返回 'clean' 一处没毛 | 'frayed' 毛过。
// 键盘 F（和后面几章“揭”是同一个键）、E、空格、回车，鼠标，手指，手柄 RT 或互动键，都是按住。
import { reduced } from '../../../ui/dom.js';
const mix = (a, b, k) => a + (b - a) * k, clamp = (a, b, x) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const k = clamp(0, 1, (x - a) / (b - a)); return k * k * (3 - 2 * k); };
const END = .45, STICK = [.3, .66], SAFE = .1;
export default async function jiezhi(ctx) {
  const g = ctx.game, w = ctx.world, S = w.api?.scroll, F = g.state.flags; if (g.fast || !S?.at) { S?.setPeel(END); return 'clean'; }
  const TH = w.THREE, { N } = w, A = S.at, V = (x, y, z) => new TH.Vector3(x, y, z), calm = reduced(), touch = g.ui.input.touch || matchMedia('(pointer:coarse)').matches, off = [], on = (t, n, f) => { t.addEventListener(n, f); off.push(() => t.removeEventListener(n, f)); };
  const el = document.createElement('div'); el.className = 'v2mode jiezhi d3'; el.tabIndex = -1; el.style.touchAction = 'none'; el.setAttribute('aria-label', '揭命纸');
  el.innerHTML = '<p role="status" style="position:absolute;left:6%;right:6%;bottom:max(9%,34px);margin:0;text-align:center;font:400 clamp(16px,2.6vmin,23px)/1.6 var(--kai);letter-spacing:.1em;color:#f7ecd0;text-shadow:0 1px 3px rgba(10,8,6,.95),0 0 12px rgba(10,8,6,.85);transition:opacity .5s;opacity:0;pointer-events:none"></p>'; g.ui.el.append(el);
  const tip = el.querySelector('p'), say = (t, ms = 0) => { clearTimeout(st.tt); if (t) tip.textContent = t; tip.style.opacity = t ? 1 : 0; if (t && ms) st.tt = setTimeout(() => { tip.style.opacity = 0; }, ms); };
  const st = { t: 0, p: 0, v: 0, over: 0, cool: 0, fray: 0, idle: 0, snd: 0, back: 0, spot: 0, down: false }, HOW = touch ? '按住，慢慢揭。松手，缓一缓。' : '按住 F，慢慢揭。松手，缓一缓。';
  const press = () => { st.down = true; st.idle = 0; }, up = () => { st.down = false; }, KEY = ['KeyF', 'Space', 'KeyE', 'Enter'];
  on(window, 'keydown', (e) => { if (!KEY.includes(e.code)) return; e.preventDefault(); if (!e.repeat && st.t > .7) press(); }); on(window, 'keyup', (e) => { if (KEY.includes(e.code)) up(); }); on(window, 'blur', up); on(el, 'contextmenu', (e) => e.preventDefault()); on(el, 'pointerdown', (e) => { e.preventDefault(); if (st.t > .7) press(); }); on(window, 'pointerup', up); on(window, 'pointercancel', up);
  /* 手一按下去就有纤维声，跟着揭的快慢变，松开就停；按下、松开各有轻轻一下 */ const fib = g.audio.layer('audio/v2/amb_peel_hold.mp3', { loopStart: .25, loopEnd: 9.25 }); let was = false; const touchSnd = () => { if (st.down === was) return; was = st.down; if (st.end) return; ctx.audio.sfx('page', was ? .34 : .16, was ? 1.25 : .85); fib.set(was ? .8 : 0, was ? .03 : .07); };
  // 镊子，和毛掉的纸茬
  const root = new TH.Group(), tw = N.mesh([N.tube([[0, 0, .004], [.03, .06, .012], [.075, .15, .004]], [.0016, .004, .005], { color: '#a9b0b4' }, 6), N.tube([[0, 0, -.004], [.03, .06, -.012], [.075, .15, -.004]], [.0016, .004, .005], { color: '#8f979c' }, 6)], N.solidMat({ line: .7, wash: .4 })); root.add(tw); w.scene.add(root);
  const scar = (x, z) => { const s = new TH.Shape(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = .011 * (.55 + .9 * Math.abs(Math.sin(i * 5.3 + st.fray * 2))); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 1.5); } const m = new TH.Mesh(new TH.ShapeGeometry(s), w.paintMat({ color: '#dccba0', side: TH.DoubleSide, line: .5, wash: 1.6 })); m.rotation.x = -Math.PI / 2; m.position.set(x, A.y + .009, z); w.scene.add(m); };
  const port = () => w.port, view = () => port() ? [V(A.x + .33, A.y + 1.02, A.z + .4), V(A.x + .33, A.y, A.z + .0), 41] : [V(A.x + .34, A.y + .56, A.z + .4), V(A.x + .31, A.y, A.z + .015), 42];
  ctx.player.lock(true); g.ui.hud(false); const me = ctx.player.actor; if (me) me.g.visible = false; const c0 = w.camera.position.clone(), d0 = V(0, 0, 0); w.camera.getWorldDirection(d0); const l0 = c0.clone().addScaledVector(d0, .9), f0 = w.camera.fov; w.cam.mode = 'ext'; w.cam.pos.copy(c0); w.cam.look.copy(l0); w.cam.fov = f0;
  let done; const over = new Promise((r) => done = r); requestAnimationFrame(() => el.focus({ preventScroll: true })); if (import.meta.env?.DEV) w._jz0 = st;
  const stop = ctx.tick((dt) => {
    dt = clamp(0, .05, dt || 0); st.t += dt; st.idle += dt; st.cool -= dt; if (g.auto && st.t > 2) { st.down = st.v < SAFE * .62; st.idle = 0; } touchSnd(); if (was && !st.end) fib.set(.8 + st.v * 6, .08);
    const near = Math.min(...STICK.map((s) => Math.abs(st.p - s))), sticky = near < .045, safe = sticky ? SAFE * .5 : SAFE, live = !st.end && st.t > .7;
    if (live) {
      if (st.t > 1.2 && !st.told) { st.told = 1; say(HOW); }
      const drift = !st.down && st.idle > 7 ? .034 : 0; st.v += ((st.down && st.cool <= 0 ? SAFE * 1.75 : drift) - st.v) * Math.min(1, dt * (st.down ? .62 : 3.4)); st.p = Math.min(1, st.p + st.v * dt); if (st.p > .1 && st.told === 1) { st.told = 2; say(''); }
      if (st.idle > 9 && st.told === 2) { st.told = 3; say(HOW, 3200); }
      const k = STICK.findIndex((s) => st.p > s - .06); if (k >= 0 && !(st.spot >> k & 1)) { st.spot |= 1 << k; if (!k) say('这儿胶重。慢一点。', 2400); }
      if (st.p > .45 && !st.talk) { st.talk = 1; say('命纸和画心之间，一千三百年没进过别的东西。', 4200); } // 念白放在手上有活的时候说
      if (st.p > .84 && st.talk === 1) { st.talk = 2; say('……有字。', 2200); }
      st.over = clamp(0, 1, st.over + dt * (st.v > safe ? (st.v / safe - 1) * 2.6 + .35 : -1.6));
      if (st.over >= 1) { st.over = 0; st.fray++; st.cool = .7; st.v = 0; st.back = .012; ctx.audio.sfx('paper', 1, 1.5); navigator.vibrate?.(30); const u = A.w * (1 - st.p * END * .985) - .03; scar(A.x + u, A.z + [.06, -.09, .13, -.02][st.fray % 4]); say(['嘶——毛了一小块。', '又毛了一块。手重了。', '……缓一缓。'][Math.min(2, st.fray - 1)], 2200); }
      if ((st.snd += st.v * dt) > .022) { st.snd = 0; ctx.audio.sfx('paper', .16 + .3 * st.over, .8 + st.v * 5 + st.over * .5); }
      if (st.p >= 1) { st.end = 1; st.v = 0; fib.set(0, .15); say(''); setTimeout(done, calm ? 600 : 1500); }
    }
    st.back = Math.max(0, st.back - dt * .02); const p = clamp(0, 1, st.p - st.back), k = p * END, sk = mix(.44, .06, sm(.72, 1, p)) * sm(0, .06, p), ten = sm(.25, 1, st.over); S.setPeel(k, sk, calm ? 0 : ten * .0035);
    { const e = A.w * (1 - k * .985) - .022, z = .165, ee = e + z * sk * (1 - k), r = .02 + (A.w - ee) * .012; tw.position.set(A.x + ee + r * .6, A.y + .01 + r * 1.7 + (calm ? 0 : ten * .002 * Math.sin(st.t * 60)), A.z + z); tw.rotation.y = -1.15; }
    const [cp, cl, cf] = view(), q = sm(0, 1.1, st.t), px = -.05 * p; w.cam.pos.lerpVectors(c0, cp, q); w.cam.look.lerpVectors(l0, cl, q); w.cam.pos.x += px * q; w.cam.look.x += px * q; w.cam.fov = mix(f0, cf, q);
  });
  try { await over; } finally { stop(); fib.stop(); off.forEach((f) => f()); clearTimeout(st.tt); S.setPeel(END); w.scene.remove(root); tw.geometry.dispose(); el.remove(); if (me) me.g.visible = true; ctx.player.lock(false); g.ui.hud(true); }
  F.c0_ready = true; return st.fray ? 'frayed' : 'clean';
}
