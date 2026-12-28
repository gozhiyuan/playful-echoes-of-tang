// 对影（《月下独酌》“对影成三人”“我舞影零乱”）：李白在月下跳，玩家当他的影子。
// 不是并排走。他的影子拖在地上，月亮一挪，影子就换到另一边；玩家要一直待在影子里，待住了，人就黑下去，变成一个影子。
// 月亮在东、当头、偏西三段，他越跳越乱。约一分钟，没有失败：跟得多 'win'，跟得少 'slow'，两样都接得上。
// 手法：左右键／拖着走；只有一只手，就按 E 或空格掉头（点画面也行）。台词在章定义 lines.duiying。
const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (x) => x * x * (3 - 2 * x);
const T = 52, L0 = 94.2, L1 = 103.6;
export default async function duiying(ctx) {
  const g = ctx.game, w = ctx.world, lb = w.actors.get('libai'), me = ctx.player.actor; if (g.fast || !lb?.u || !me?.u) return 'win';
  const LN = (g.chapter?.lines?.duiying || []).filter((l) => g.has(l.if)), touch = g.ui.input.touch, el = document.createElement('div'); el.className = 'v2mode';
  el.innerHTML = `<style>
.dy-m{position:absolute;left:0;top:0;width:15vmin;height:15vmin;margin:-7.5vmin 0 0 -7.5vmin;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fffbe6 0 26%,rgba(255,246,214,.55) 30%,rgba(255,240,196,.16) 52%,transparent 70%);will-change:transform}
.dy-h,.dy-t{position:absolute;left:50%;transform:translateX(-50%);width:min(88vw,30em);text-align:center;color:#f7ecd0;line-height:1.7;text-shadow:0 1px 8px rgba(16,18,28,.95),0 0 3px rgba(16,18,28,.8);pointer-events:none;transition:opacity 1.2s}
.dy-h{top:max(9vh,env(safe-area-inset-top));font-size:clamp(14px,2vmin,18px)}.dy-t{bottom:max(9vh,env(safe-area-inset-bottom));font-size:clamp(16px,2.4vmin,22px);opacity:0}.dy-t.in{opacity:1}</style><div class="dy-m"></div><div class="dy-h" role="status"></div><div class="dy-t"></div>`;
  g.ui.el.append(el); const Q = (s) => el.querySelector(s), moon = Q('.dy-m'), hint = Q('.dy-h'), txt = Q('.dy-t'); hint.textContent = touch ? '你是他的影子。手指按住，拖着走，待在影子里。' : '你是他的影子。左右键走，待在影子里。';
  const off = [], subs = [], keys = new Set(), on = (t, n, f) => { t.addEventListener(n, f); off.push(() => t.removeEventListener(n, f)); }, S = { t: 0, x: me.pos.x, v: 0, ink: 0, inT: 0, all: 0, seg: 0, aim: null, auto: 0, dance: 0, cue: 0, said: 0 }, snd = g.audio.v2 ? g.audio.v2.mode = { id: 'shadow', ink: 0, p: 0 } : {};
  const say = (t, ms = 3200) => { txt.textContent = t; txt.classList.add('in'); clearTimeout(S.tt); S.tt = setTimeout(() => txt.classList.remove('in'), ms); };
  const wx = (e) => { const r = el.getBoundingClientRect(), a = w.screen(S.x, 1)[0], b = w.screen(S.x + 1, 1)[0]; return S.x + ((e.clientX - r.left) / r.width - a) / (b - a); };
  let down = null; on(el, 'pointerdown', (e) => { down = { x: e.clientX, t: performance.now() }; S.aim = wx(e); S.auto = 0; }); on(el, 'pointermove', (e) => { if (down) S.aim = wx(e); }); on(window, 'pointerup', (e) => { if (!down) return; if (performance.now() - down.t > 260) S.aim = null; down = null; }); on(window, 'pointercancel', () => { down = null; S.aim = null; });
  on(window, 'keydown', (e) => { if (/^Arrow(Left|Right)$|^Key[AD]$/.test(e.code)) { keys.add(e.code); S.auto = 0; S.aim = null; e.preventDefault(); } else if (['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) { S.auto = -(S.auto || Math.sign(S.x - S.shx || 1)); S.aim = null; } } }); on(window, 'keyup', (e) => keys.delete(e.code)); on(window, 'blur', () => keys.clear());
  // 影子：拿他此刻的姿势，压扁，涂黑，从脚底往外拖。沿地面往玩家这一侧斜下来
  const V3 = w.THREE, geo = new V3.PlaneGeometry(1, 1, 1, 8); geo.translate(.5, .5, 0);
  const mk = (src, a) => { const u = { uT: { value: null }, uD: { value: new V3.Vector4(1, 1, .5, 0) }, uK: { value: 0 }, uF: { value: 1 }, uA: { value: a }, uW: { value: 0 } }; const m = new V3.Mesh(geo, new V3.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: 2, uniforms: u, vertexShader: 'uniform vec4 uD;uniform float uK,uF,uW;varying vec2 v;varying float y;void main(){v=uv;y=uv.y;float h=uD.y*uv.y;vec3 p=vec3((uv.x-uD.z)*uD.x*uF*(1.+.25*uv.y)+uK*h+sin(uv.y*7.+uW)*.05*uv.y,-h*.34,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform sampler2D uT;uniform float uA;varying vec2 v;varying float y;void main(){float a=texture2D(uT,v).a;a=(a+texture2D(uT,v+vec2(.012,0.)).a+texture2D(uT,v-vec2(.012,0.)).a)/3.;gl_FragColor=vec4(.09,.08,.15,a*uA*(1.-y*.35));}' })); m.frustumCulled = false; m.renderOrder = 7; m.layers.set(0); w.scene.add(m); return { m, u, src }; };
  const sh = mk(lb, .62), ms = mk(me, .4), put = (o, k, t) => { const a = o.src, U = a.u; o.u.uT.value = U.uTB.value; o.u.uD.value.copy(U.uB.value); o.u.uD.value.x *= a.sc || 1; o.u.uF.value = Math.sign(U.uFlip.value) || 1; o.u.uK.value = k; o.u.uW.value = t * 3; o.m.position.set(a.pos.x, a.pos.y + .03, 0); };
  ctx.player.lock(true); g.ui.hud(false); me.setPose?.('idle'); me.play('idle'); lb.basePose = 'idle'; const x0 = lb.pos.x; S.x = clamp(L0, L1, x0 - 1.6); let done; const over = new Promise((r) => done = r), POSE = ['drink', 'laugh', 'point', 'drink', 'idle', 'laugh', 'surprise', 'point'];
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .05); S.t += dt; const t = S.t, p = clamp(0, 1, t / T), seg = Math.min(3, 1 + Math.floor(p * 3)), wild = mix(.55, 1.25, ease(p));
    // 他跳：头一段慢慢晃，末一段脚底下没准
    const aim = 98.8 + Math.sin(t * .42) * 1.7 * wild + Math.sin(t * 1.07 + 1.3) * .8 * wild + (seg === 3 ? Math.sin(t * 1.9) * .7 : 0), px = lb.pos.x; lb.pos.x += clamp(-2.2 * dt, 2.2 * dt, (aim - lb.pos.x) * Math.min(1, dt * 3)); const v = (lb.pos.x - px) / dt; if (Math.abs(v) > .35) lb.targetYaw = v > 0 ? Math.PI / 2 : -Math.PI / 2; lb.u.uLean.value = Math.sin(t * 1.6) * .07 * wild; if (t > S.dance) { S.dance = t + mix(3, 1.5, p); lb.play(POSE[S.di = ((S.di ?? -1) + 1) % POSE.length]); }
    // 月亮从左走到右，影子从右甩到左
    const mk_ = Math.sin(mix(-1.05, 1.05, ease(p))), k = -mk_ * 1.5, reach = 1.7 * k * .62; S.shx = clamp(L0, L1, lb.pos.x + reach + (Math.abs(reach) < .35 ? .35 * (Math.sign(reach) || 1) : 0));
    // 我
    let d = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0); if (!d && S.aim != null) { const q = S.aim - S.x; d = Math.abs(q) < .08 ? 0 : clamp(-1, 1, q * 3); if (!d && !down) S.aim = null; } if (!d) d = S.auto * .8;
    S.v += (d * 3.1 - S.v) * Math.min(1, dt * 9); S.x = clamp(L0, L1, S.x + S.v * dt); me.pos.x = S.x; me.pos.z = .45; me.moving = Math.abs(S.v) > .25; me.moveSp = Math.abs(S.v); if (me.moving) me.targetYaw = S.v > 0 ? Math.PI / 2 : -Math.PI / 2; if (me.moving !== S.mv) { S.mv = me.moving; me.play(me.moving ? 'walk' : 'idle'); }
    const near = 1 - clamp(0, 1, (Math.abs(S.x - S.shx) - .45) / .75); S.ink += (near - S.ink) * Math.min(1, dt * 3.2); snd.ink = S.ink; snd.p = p; me.u.uInk.value = S.ink * .94; me.u.uLean.value = lb.u.uLean.value * S.ink; if (t > 3) { S.all += dt; S.inT += dt * (near > .3 ? 1 : 0); }
    sh.u.uA.value = .5 + .2 * S.ink; put(sh, k, t); ms.u.uA.value = .38 * (1 - S.ink); put(ms, k, t + 2);
    w.frame(mix(98.9, (lb.pos.x + S.x) / 2, w.port ? .8 : .35), w.port ? 3 : 2.6, w.port ? 7 : 5.6, 2); moon.style.transform = `translate(${mix(.14, .86, ease(p)) * g.w}px,${(.27 - Math.sin(p * Math.PI) * .13) * g.h}px)`;
    if (t > 8) hint.style.opacity = 0; if (seg !== S.seg) { S.seg = seg; S.q = LN.filter((l) => +l.when === seg); S.cue = t + 2.4; if (seg === 2) { say('月亮挪了。影子也挪了。'); ctx.audio.sfx('echo', .3); } }
    if (S.q?.length && t > S.cue) { const l = S.q.shift(); g.bark(l.who, l.t, 2800); S.cue = t + 4.8; }
    if (!S.said && S.inT > 5) { S.said = 1; say('待住了。我低头看自己的手，是黑的。'); } if (S.said === 1 && p > .8) { S.said = 2; say(S.inT / S.all > .55 ? '他抬左手，我也抬左手。没有人教我。' : '他抬左手，我抬了右手。'); }
    if (p >= 1 && !S.end) { S.end = 1; subs.push(setTimeout(done, 1200)); }
  });
  try { await over; } finally { stop(); if (g.audio.v2) g.audio.v2.mode = null; off.forEach((f) => f()); subs.forEach(clearTimeout); clearTimeout(S.tt); for (const o of [sh, ms]) { w.scene.remove(o.m); o.m.material.dispose(); } geo.dispose(); el.remove(); me.u.uInk.value = 0; me.u.uLean.value = 0; me.moving = false; me.play('idle'); lb.play('idle'); lb.u.uLean.value = 0; ctx.player.lock(false); g.ui.hud(true); }
  return S.inT / Math.max(1, S.all) > .55 ? 'win' : 'slow';
}
