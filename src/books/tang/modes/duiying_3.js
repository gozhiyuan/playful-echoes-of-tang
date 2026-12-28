// 对影（三维）：规矩、台词、长短、结果都照 duiying_s.js。月亮是真的在天上走，影子是真的从他脚底下拖出来：
// 月亮在东，影子往西；月亮挪了，影子也挪了。待在影子里，人就黑下去。镜头朝南，月亮一直在画里。
// 手法：方向键／拖着走；只有一只手，就按 E 或空格，绕着他走，再按掉头。
const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => x * x * (3 - 2 * x);
const T = 32, C = [43.4, 38.6], R = 3.5;
export default async function duiying3(ctx) {
  const g = ctx.game, w = ctx.world, lb = w.actors.get('libai'), me = ctx.player.actor; if (g.fast || !lb || !me) return 'win';
  const LN = (g.chapter?.lines?.duiying || []).filter((l) => g.has(l.if)), touch = g.ui.input.touch, V = (x, y, z) => new w.THREE.Vector3(x, y, z), el = document.createElement('div'); el.className = 'v2mode duiying d3';
  el.innerHTML = `<style>
.dy-h,.dy-t{position:absolute;left:50%;transform:translateX(-50%);width:min(88vw,30em);text-align:center;color:#f7ecd0;line-height:1.7;text-shadow:0 1px 8px rgba(16,18,28,.95),0 0 3px rgba(16,18,28,.8);pointer-events:none;transition:opacity 1.2s}
.dy-h{top:max(9vh,env(safe-area-inset-top));font-size:clamp(14px,2vmin,18px)}.dy-t{bottom:max(9vh,env(safe-area-inset-bottom));font-size:clamp(16px,2.4vmin,22px);opacity:0}.dy-t.in{opacity:1}</style><div class="dy-h" role="status"></div><div class="dy-t"></div>`;
  g.ui.el.append(el); const Q = (s) => el.querySelector(s), hint = Q('.dy-h'), txt = Q('.dy-t'); hint.textContent = touch ? '你是他的影子。手指按住，拖着走，待在影子里。' : '你是他的影子。方向键走，待在影子里。';
  const off = [], subs = [], keys = new Set(), on = (t, n, f) => { t.addEventListener(n, f); off.push(() => t.removeEventListener(n, f)); }, S = { t: 0, vx: 0, vz: 0, ink: 0, inT: 0, all: 0, seg: 0, aim: null, auto: 0, dance: 0, cue: 0, said: 0, sx: 0, sz: 0 }, snd = g.audio.v2 ? g.audio.v2.mode = { id: 'shadow', ink: 0, p: 0 } : {};
  const say = (t, ms = 3200) => { txt.textContent = t; txt.classList.add('in'); clearTimeout(S.tt); S.tt = setTimeout(() => txt.classList.remove('in'), ms); };
  const ray = new w.THREE.Raycaster(), gy = w.heightAt(C[0], C[1]), pick = (e) => { const r = el.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, w.camera); const d = ray.ray.direction, o = ray.ray.origin; if (d.y > -.02) return null; const k = (gy - o.y) / d.y; return [o.x + d.x * k, o.z + d.z * k]; };
  let down = null; on(el, 'pointerdown', (e) => { down = { t: performance.now() }; S.aim = pick(e); S.auto = 0; }); on(el, 'pointermove', (e) => { if (down) S.aim = pick(e); }); on(window, 'pointerup', () => { if (!down) return; if (performance.now() - down.t > 260) S.aim = null; down = null; }); on(window, 'pointercancel', () => { down = null; S.aim = null; });
  const DIR = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1] };
  on(window, 'keydown', (e) => { if (DIR[e.code]) { keys.add(e.code); S.auto = 0; S.aim = null; e.preventDefault(); } else if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) { S.auto = S.auto ? -S.auto : 1; S.aim = null; } } }); on(window, 'keyup', (e) => keys.delete(e.code)); on(window, 'blur', () => keys.clear());
  const G = w.G, cam = w.sun.shadow.camera, R0 = w.shadowR, mats = new Map(); me.root?.traverse((o) => { if (o.isMesh) for (const m of [o.material].flat()) if (m?.color) mats.set(m, m.color.clone()); });
  ctx.player.lock(true); g.ui.hud(false); w.cam.mode = 'ext'; w.shadowR = 9; cam.near = 75; cam.updateProjectionMatrix(); // 只让四五米内的东西投影：正房的屋檐不来抢
  const dim = w.lamps.filter((l) => l.p.x > 38 && l.p.z > 26).map((l) => [l, l.on]); // 灯暗下去，月亮才亮得出来
  me.setPose('idle'); lb.path = null; lb.basePose = 'idle'; if (Math.hypot(lb.pos.x - C[0], lb.pos.z - C[1]) > 7 || !w.clear(lb.pos.x, lb.pos.z, C[0], C[1], .2)) lb.pos.set(C[0] + 1.6, w.heightAt(C[0] + 1.6, C[1]), C[1]); let cx = lb.pos.x, cz = lb.pos.z, done; const over = new Promise((r) => done = r), POSE = ['drink', 'laugh', 'dance', 'toast', 'idle', 'dance', 'startle', 'point'], cp = V(0, 0, 0), cl = V(0, 0, 0); let ini = 0; me.pos.set(cx - 1.4, w.heightAt(cx - 1.4, cz - .6), cz - .6);
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05); S.t += dt; const t = S.t, p = clamp(0, 1, t / T), seg = Math.min(3, 1 + Math.floor(p * 3)), wild = mix(.55, 1.25, ease(p));
    // 月亮：从东边屋角起来，走到当头，往西落。影子长短跟着它
    const th = mix(1, -1, ease(p)), L = V(th * .78, .5 + .16 * (1 - th * th), .8).normalize(); G.uSunDir.value.copy(L); G.uSunCol.value.set(.78, .83, 1); G.uMoon.value.set(L.x, L.y, L.z, .062); for (const [l, o] of dim) l.on = o * mix(1, .22, clamp(0, 1, t / 3)); const sh = [-L.x / L.y, -L.z / L.y], sl = Math.hypot(...sh);
    // 他跳：头一段慢慢晃，末一段脚底下没准
    const ax = C[0] + Math.sin(t * .42) * 1.5 * wild + Math.sin(t * 1.07 + 1.3) * .6 * wild + (seg === 3 ? Math.sin(t * 1.9) * .5 : 0), az = C[1] + .7 + Math.cos(t * .33) * .8 * wild + Math.sin(t * .9) * .35 * wild, k = Math.min(1, dt * 3), lim = 2.2 * dt, halt = p > .84; let dx = halt ? 0 : (ax - lb.pos.x) * k, dz = halt ? 0 : (az - lb.pos.z) * k; const dl = Math.hypot(dx, dz); if (dl > lim) { dx *= lim / dl; dz *= lim / dl; } if (!w.blocked(lb.pos.x + dx, lb.pos.z + dz, .25)) { lb.pos.x += dx; lb.pos.z += dz; } lb.pos.y = w.heightAt(lb.pos.x, lb.pos.z);
    if (halt && !S.halt) { S.halt = 1; lb.play('idle'); say(S.ink > .5 ? '他站住了。我也站住了。' : '他站住了。地上那个，还晃了一下。'); } if (!halt && t > S.dance) { S.dance = t + mix(3.4, 1.7, p); lb.play(POSE[S.di = ((S.di ?? -1) + 1) % POSE.length]); } if (dl / dt > .3) lb.targetYaw = Math.atan2(dx, dz) + Math.sin(t * 1.3) * .7 * wild; else lb.targetYaw = Math.PI + Math.sin(t * .7) * 1.2; lb.g.rotation.z = halt ? lb.g.rotation.z * (1 - Math.min(1, dt * 4)) : Math.sin(t * 1.6) * .07 * wild;
    // 我：影子是他脚底到头顶那一条
    const fx = Math.sin(S.yaw ?? 0), fz = Math.cos(S.yaw ?? 0); let mx = 0, mz = 0; for (const c of keys) { const [a, b] = DIR[c]; mx += -fz * a + fx * b; mz += fx * a + fz * b; }
    const hx = lb.pos.x, hz = lb.pos.z, top = clamp(1, 2.6, 1.55 * sl), ux = sh[0] / sl, uz = sh[1] / sl; if (!mx && !mz && S.aim) { mx = S.aim[0] - me.pos.x; mz = S.aim[1] - me.pos.z; const l = Math.hypot(mx, mz); if (l < .12) { mx = mz = 0; if (!down) S.aim = null; } else { mx *= Math.min(1, l * 2) / l; mz *= Math.min(1, l * 2) / l; } }
    if (!mx && !mz && S.auto) { const a = Math.atan2(me.pos.x - hx, me.pos.z - hz) + S.auto * .6; mx = hx + Math.sin(a) * 1.35 - me.pos.x; mz = hz + Math.cos(a) * 1.35 - me.pos.z; const l = Math.hypot(mx, mz) || 1; mx *= .62 / l; mz *= .62 / l; }
    { const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; } } S.vx += (mx * 3 - S.vx) * Math.min(1, dt * 9); S.vz += (mz * 3 - S.vz) * Math.min(1, dt * 9);
    { let x = me.pos.x + S.vx * dt, z = me.pos.z + S.vz * dt; const a = x - C[0], b = z - C[1], l = Math.hypot(a, b), q = R + 1; if (l > q) { x = C[0] + a / l * q; z = C[1] + b / l * q; } const e = x - hx, f = z - hz, m = Math.hypot(e, f); if (m < .55) { x = hx + e / (m || 1) * .55; z = hz + f / (m || 1) * .55; } if (!w.blocked(x, z, .25)) me.pos.set(x, 0, z); else if (!w.blocked(x, me.pos.z, .25)) me.pos.x = x; else if (!w.blocked(me.pos.x, z, .25)) me.pos.z = z; me.pos.y = w.heightAt(me.pos.x, me.pos.z); }
    const sp = Math.hypot(S.vx, S.vz), mv = sp > .3; me.moveSp = sp; if (mv) me.targetYaw = Math.atan2(S.vx, S.vz); if (mv !== S.mv) { S.mv = mv; me.play(mv ? 'walk' : 'idle'); }
    const rx = me.pos.x - hx, rz = me.pos.z - hz, along = clamp(.55, top, rx * ux + rz * uz), d = Math.hypot(rx - ux * along, rz - uz * along), near = 1 - clamp(0, 1, (d - .45) / .75); S.ink += (near - S.ink) * Math.min(1, dt * 3.2); snd.ink = S.ink; snd.p = p; for (const [m, c] of mats) m.color.copy(c).multiplyScalar(1 - S.ink * .9); me.g.rotation.z = lb.g.rotation.z * S.ink; const cast = S.ink < .7; if (cast !== S.cast) { S.cast = cast; me.root?.traverse((o) => { if (o.isMesh) o.castShadow = cast; }); } if (t > 3) { S.all += dt; S.inT += dt * (near > .3 ? 1 : 0); }
    // 镜头：在北边，低，朝着月亮
    const port = w.port, ex = (hx + me.pos.x) / 2, ez = (hz + me.pos.z) / 2, wp = V(mix(C[0], ex, .4) - th * .9, gy + (port ? 2 : 1.55), Math.max(28.6, mix(C[1], ez, .3) - (port ? 9 : 7.4))), wl = V(mix(C[0], ex, .6) + th * 1.1, gy + (port ? 2.2 : 1.95), ez + 2); cp.lerp(wp, ini ? Math.min(1, dt * 1.6) : 1); cl.lerp(wl, ini ? Math.min(1, dt * 1.6) : 1); ini = 1; S.yaw = Math.atan2(cl.x - cp.x, cl.z - cp.z); w.cam.pos.copy(cp); w.cam.look.copy(cl); w.cam.fov = port ? 58 : 54;
    if (t > 8) hint.style.opacity = 0; if (seg !== S.seg) { S.seg = seg; S.q = LN.filter((l) => +l.when === seg); S.cue = t + 2.4; if (seg === 2) { say('月亮挪了。影子也挪了。'); ctx.audio.sfx('echo', .3); } }
    if (S.q?.length && t > S.cue) { const l = S.q.shift(); g.bark(l.who, l.t, 2800); S.cue = t + 4.8; }
    if (!S.said && S.inT > 5) { S.said = 1; say('待住了。我低头看自己的手，是黑的。'); } if (S.said === 1 && p > .62) { S.said = 2; say(S.inT / S.all > .55 ? '他抬左手，我也抬左手。没有人教我。' : '他抬左手，我抬了右手。'); }
    if (p >= 1 && !S.end) { S.end = 1; subs.push(setTimeout(done, 1200)); }
  });
  try { await over; } finally {
    stop(); if (g.audio.v2) g.audio.v2.mode = null; off.forEach((f) => f()); subs.forEach(clearTimeout); clearTimeout(S.tt); el.remove(); for (const [m, c] of mats) m.color.copy(c); me.root?.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    for (const [l, o] of dim) l.on = o; w.shadowR = R0; cam.near = 1; cam.updateProjectionMatrix(); w._lit = null; me.g.rotation.z = lb.g.rotation.z = 0; me.moveSp = 0; me.setPose('idle'); lb.setPose('idle'); w.follow(); w.cam.snap = 1; ctx.player.lock(false); g.ui.hud(true);
  }
  return S.inT / Math.max(1, S.all) > .55 ? 'win' : 'slow';
}
