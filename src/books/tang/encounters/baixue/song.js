// 关卡「送」：不是关卡。陪他走一段，想送多远送多远；他转过山梁不见了，雪上剩一行马蹄印，雪慢慢把它填平。
// 他走了以后没有目标、没有提示、没有倒计时。走回城门就算完。一直留到印子没了（一分半钟），会看见一点别的（bx_stay）。
// 等的时候隔十来秒有一点动静（LATE）：印子从城门这头一个个没掉，远处山脚一点人影，城里一句半句，门楼上灯，门洞里灯。都是看见、听见的事，不叫人等。
import { Layer, Snd, polyline, clamp, THREE, rawMat, smooth } from '../_kit.js';
import { LAY } from './scene.js';
import { thought } from './fx.js';
const LIFE = 74, FULL = 90, PART = 44, BEND = 62;   // 秒，秒；后两个是沿路的米数
/** 轮到哪个印子被雪填平：从城门这头往外一个个没。靴印浅，先没；拐角后头他停过的地方，最后才没 → [隔几秒开始, 几秒填平] */
const fill = (at) => { const L = Array.from({ length: 45 }, (_, i) => { const q = at(i * 2); return [q.x, q.z, i * 2]; }); return (x, z, kind) => { let b = 1e9, s = 0; for (const q of L) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < b) { b = d; s = q[2]; } } const end = s > BEND - 5; return [end ? 60 : 3 + 52 * s / BEND * (kind === 1 ? .62 : 1), end ? 17 : 11 + Math.random() * 5]; }; };
const FAR = [[102, -29], [104, -22], [107, -15], [108, -9], [110, -3], [111, 4]];   // 转过山梁以后，对面山脚还看得见的一截（从城门看，刚好露在近处山梁上头）
export default async function run(ctx) {
  const { game: g, world: w, player, ui, input } = ctx, S = w.bx, F = g.state.flags, L = new Layer(ctx, true), snd = new Snd(ctx), me = player.actor, wu = g.actor('wu'), ho = g.actor('horse'), at = polyline(LAY.road), P = S.prints, solo = !wu || !ho; if (S.snow < .9) S.setSnow(1); S.freeze = 1;
  let peek = 0, s = 9.5, ph = solo ? 2 : 0, t = 0, still = 0, ti = 0, talk = 1.5, done, last = 0, alone = 0, wait = 0, rode = 0, side = 1, bend = 0, tossed = 0, read = 0, asked = 0, off = null, lab = '', full = 0, chen = null, reads = []; const end = new Promise((r) => { done = r; }); P.u.uLife.value = LIFE; /* 走了也不改回去：改回去，填平的印子又全冒出来 */ const T = LINES(F);
  player.lock(false); w.follow(); if (Math.hypot(me.pos.x - 43, me.pos.z) > 9) w.place(me, 'gate_me'); w.cam.yaw = -1.19; w.cam.keepYaw = w.cam.snap = 1;   /* 从城门洞里往外看：他、马、路，都在前头 */
  ctx.hint(null); ui.goal?.(null, null);
  const btn = (l) => { if (l !== lab) { lab = l; ui.interact(l || null); } }, say = (who, tx, ms = 2800) => L.say(who, tx, { at: who === 'wu' ? wu : me, ms, dy: who === 'wu' && ph === 1 ? 2.75 : 2.0 }), th = (tx, ms = 3400) => { thought(L, tx, ms, (W, H) => [W / 2, H * (W < H ? .585 : .76)]); };
  const print = (q, k, lat, along = 0, yaw = q.yaw) => P.add(q.x + Math.cos(q.yaw) * lat + Math.sin(q.yaw) * along, q.z - Math.sin(q.yaw) * lat + Math.cos(q.yaw) * along, yaw, k, { hold: 1 }), hoof = (q) => { side = -side; print(q, 0, .16 * side, 0); print(q, 0, -.14 * side, .34); };
  const put = (a, q, lat, v) => { a.pos.set(q.x + Math.cos(q.yaw) * lat, 0, q.z - Math.sin(q.yaw) * lat); a.pos.y = w.heightAt(a.pos.x, a.pos.z); a.targetYaw = q.yaw; a.moveSp = v; const c = v > .1 ? 'walk' : 'idle'; if (a.pose !== c) a.play(c); };
  // 拐角后面留下的东西
  const twig = () => { const N = w.N, c = at(BEND), x = c.x - 1.5, z = c.z - 1.2, y = w.heightAt(x, z), b = [N.tube([[0, -.1, 0], [.03, .4, .02], [.12, .85, -.03]], [.02, .012], { color: '#5c4d42' }, 5), N.tube([[.03, .36, .02], [-.16, .62, .08]], [.011, .006], { color: '#5c4d42' }, 4), N.tube([[.06, .55, 0], [.26, .74, .1]], [.011, .006], { color: '#5c4d42' }, 4)], G = new THREE.Group(), tips = [[.12, .85, -.03], [-.16, .62, .08], [.26, .74, .1], [.07, .62, 0], [-.05, .5, .05], [.17, .65, .05]]; G.add(N.mesh(N.merge(b))); const mk = (id, col, k) => { const m = new THREE.Mesh(N.merge(tips.flatMap((p, i) => [0, 1].map((r) => N.card(id, .26 * k, .24 * k, { color: col, pos: [p[0], p[1] + .03, p[2]], rot: [0, i * 1.1 + r * 1.57, 0] })))), N.foliageMat()); G.add(m); return m; }; const a = mk('dab', '#f6f9fd', .8), f = mk('blossom', '#fff6ee', 1.25); a.visible = f.visible = false; G.position.set(x, y, z); w.add(G); S.twig = { x, z, a, f }; };
  const words = () => { const c = at(BEND), x = c.x - 1.2, z = c.z - .6, cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const q = cv.getContext('2d'); q.fillStyle = '#fff'; q.font = '190px "EOT Cursive","EOT Brush","EOT Kai",serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('平安', 256, 134); const tx = new THREE.CanvasTexture(cv), u = { uT: { value: tx }, uK: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .95, 12, 6).rotateX(-Math.PI / 2), rawMat({ transparent: true, uniforms: u, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, vert: 'void main(){vUv=uv;vec4 q=modelMatrix*vec4(position,1.);vWP=q.xyz;vec4 mv=viewMatrix*q;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'uniform sampler2D uT;uniform float uK;void main(){float a=texture2D(uT,vUv).a,b=texture2D(uT,vUv+vec2(.012,-.02)).a;vec3 c=mix(uShade*vec3(.76,.84,.98),uSunCol,clamp(b-a,0.,1.));float al=max(a,(b-a)*.6)*(1.-smoothstep(0.,1.,uK));gl_FragColor=vec4(c,al*.92);}' })), yaw = Math.PI * .62; m.rotation.y = yaw; m.position.set(x, 0, z); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i); p.setY(i, w.heightAt(x + X * Math.cos(yaw) + Z * Math.sin(yaw), z - X * Math.sin(yaw) + Z * Math.cos(yaw)) + .035); } m.renderOrder = 3; w.add(m); S.words = { u, x, z }; };
  const leave = () => { // 他在拐角后头停过一回。停下来做了什么，雪上看得出来
    const q = at(BEND), back = q.yaw + Math.PI; for (let i = 0; i < 9; i++) P.add(q.x + Math.cos(i * .7) * .7 + .3, q.z + Math.sin(i * .7) * .7, q.yaw + i * .7, 0, { hold: 1 });
    if (F.bx_say === 'self') { for (let i = 0; i < 6; i++) print({ ...at(BEND - 1 - i * .62), yaw: q.yaw + (i < 5 ? Math.PI : 0) }, 1, (i % 2 ? .13 : -.13) + 1.1, 0); twig(); reads = [[q.x, q.z, '马在这儿停过，打了个转。'], [at(BEND - 3).x, at(BEND - 3).z, '他下了马，往回走了几步。又走回去了。', 1], [S.twig.x, S.twig.z, '一根榆树枝，插在雪里。', 2]]; }
    else if (F.bx_say === 'none') { for (let i = 0; i < 4; i++) print({ ...at(BEND - .6 - i * .3), yaw: back }, 1, .9 + (i % 2) * .26, 0); words(); reads = [[q.x, q.z, '马在这儿停过，打了个转。'], [S.words.x, S.words.z, '他拿手指头写的。这回也没有纸笔。', 1]]; }
    else { const c = at(BEND - 1.6), k = { x: c.x, z: c.z, yaw: Math.PI * 1.62 }; for (const o of [-.2, .2]) { P.add(k.x + Math.cos(k.yaw) * o, k.z - Math.sin(k.yaw) * o, k.yaw, 2, { hold: 1 }); P.add(k.x + Math.cos(k.yaw) * o * 1.3 + Math.sin(k.yaw) * .85, k.z - Math.sin(k.yaw) * o * 1.3 + Math.cos(k.yaw) * .85, k.yaw, 3, { hold: 1 }); } reads = [[q.x, q.z, '马在这儿停过，打了个转。'], [k.x, k.z, '两个膝盖，两只手。朝着轮台，磕了一个头。', 1]]; } };
  off = input.on('interact', () => {
    if (lab === '问他叫什么') { btn(''); asked = 1; F.bx_asked = true; say('me', '走了一路，还没问您叫什么。', 2200); setTimeout(() => { if (!L.el.isConnected) return; S.gale = 1; snd.hiss(360, .6, 3.4, 1); say('wu', '我叫武……', 1500); }, 2300); setTimeout(() => { if (!L.el.isConnected) return; say('wu', '……记住了？', 2200); S.gale = .12; }, 5600); setTimeout(() => L.el.isConnected && say('me', F.x_baixue_done ? '记住了。上回就记住了。' : '记住了。', 1900), 7600); setTimeout(() => L.el.isConnected && !F.x_baixue_done && th('风大。我一个字也没听见。', 3600), 9800); talk = F.x_baixue_done ? 9 : 10.5; }
    else if (lab === '看') { const p = me.pos, r = reads.map((q, i) => [Math.hypot(p.x - q[0], p.z - q[1]) + (read >> i & 1 ? 99 : 0), i]).sort((a, b) => a[0] - b[0])[0]; if (r && r[0] < 2.2) { th(reads[r[1]][2], 4200); if (reads[r[1]][3]) { F.bx_bend = true; const [x, z] = reads[r[1]], y = w.heightAt(x, z); w.shot(new THREE.Vector3(x + 1.95, y + 2.1, z - .8), new THREE.Vector3(x, y, z), 40, 3); me.g.visible = false; peek = 3.6; }   /* 低头看一眼（是自己的眼睛，看不见自己）；一走动就收回来 */ read |= 1 << r[1]; btn(''); } }
  });
  if (ph === 2) { leave(); P.release(fill(at)); }
  // 等的时候隔一阵来一样
  const come = () => { if (chen) return; chen = 1; const c = g.actor('chen'); if (!c?.g.visible || Math.hypot(c.pos.x - 42.8, c.pos.z - 3.2) > 3) w.spawn('chen', S.models.chen, 'gate_chen').then(() => g.stage.prop(['x_lan', 'at', 'chen/R', 'model=lantern'])).catch(() => 0); w.lamp(41.5, 2.6, 2.4, 11, '#ffb35c', 1.1, false); }, gate = { pos: new THREE.Vector3(40, .6, 0) };
  let li = 0, dot = null; const far = polyline(FAR), LATE = [
    [7, () => th('马蹄印深。人的浅，人的先没。')],
    [19, () => { if (solo) return; dot = { s: 0 }; ho.g.visible = wu.g.visible = true; g.stage.ride(['wu', 'horse']); snd.play('horse', .1); }],
    [26, () => dot && seen(ho) && th('对面山脚多了个小点。小点在动。')],
    [37, () => { say2('槽里给你留了半把豆子。', 3000); }], [42, () => say2('……哦。走了。', 2600)],
    [52, () => { const q = [39.9, 7.6]; w.lamp(q[0], q[1], -2.2, 9, '#ffb35c', 1.2, false); w.lamp(q[0], q[1], 2.2, 9, '#ffb35c', 1.2, false); snd.drum(.12); }],
    [65, come],
    [76, () => th('就剩拐弯那几个了。')],
  ];
  const say2 = (tx, ms) => L.say('chen', tx, { at: gate, ms, dy: 2.4 });
  const seen = (a) => { const v = a.pos.clone().project(w.camera); return v.z < 1 && Math.abs(v.x) < .95 && Math.abs(v.y) < .95; };   // 背着身子的时候，不说看见了什么
  const late = (dt) => { if (g.auto) return; if (dot) { dot.s += dt * 1.5; const q = far(dot.s), k = dot.s / far.len; put(ho, q, 0, 1.5); if (k >= .99) { g.stage.ride(['wu', 'none']); ho.g.visible = wu.g.visible = false; for (const a of [wu, ho]) { a.moveSp = undefined; a.pos.set(-30, 0, 24); } dot = null; } }
    const e = LATE[li]; if (e && alone > e[0] && peek <= 0 && !L.has('th')) { li++; e[1](); } };
  const stop = ctx.tick((dt) => {
    t += dt; const p = me.pos; if (g.auto && ph < 2) { const q = at(Math.max(6, s - 2)); p.set(q.x + 1.2, w.heightAt(q.x, q.z), q.z + 1.2); }
    if (ph === 0) { // 并排走
      { const c = w.cam, r = at(s + 2.5); if (g.pl.moving && c.idle > 1.2 && g.settings.camAuto !== false) { const d = Math.atan2(Math.sin(r.yaw + Math.PI - c.yaw), Math.cos(r.yaw + Math.PI - c.yaw)); c.yaw += d * Math.min(1, dt * .8); } } /* 路是弯的：一直往前推，镜头顺着路慢慢带过去，人不会走丢了马 */
      const q = at(s), d = Math.hypot(p.x - q.x, p.z - q.z), ahead = (p.x - q.x) * Math.sin(q.yaw) + (p.z - q.z) * Math.cos(q.yaw), go = (d < 5.4 || ahead > 0) && s < PART + .5; const v = g.auto ? 6 : go ? clamp(.8, 2.5, 1.25 + ahead * .25) : 0; s += v * dt; const a = at(s); put(ho, a, .55, v); put(wu, a, -.62, v); if (v === 0) { wu.targetYaw = Math.atan2(p.x - wu.pos.x, p.z - wu.pos.z); wait += dt; } else wait = 0; if (s >= PART && d > 9 && ti < T.length) ti = T.length;
      if (s - last > .72) { last = s; const c = { ...a, x: a.x + Math.cos(a.yaw) * .55, z: a.z - Math.sin(a.yaw) * .55 }; hoof(c); print(a, 1, -.62 + (side > 0 ? .11 : -.11), .2); }
      talk -= dt * (v > 0 || s >= PART ? 1 : .25); if (talk < 0 && ti < T.length && !S.askT) { const c = T[ti++]; if (c[0] === '我') say('me', c.slice(2)); else say('wu', c); talk = 2 + c.length * .1; }
      if (!asked && s > 22 && s < PART - 5) btn('问他叫什么'); else if (!asked) btn('');
      if ((s > PART && (ti >= T.length && talk < 0 || g.auto)) || (s < PART && wait > 7)) { ph = .5; btn(''); wait = 0; wu.targetYaw = Math.atan2(p.x - wu.pos.x, p.z - wu.pos.z); put(ho, at(s), .55, 0); wu.play('idle'); say('wu', s >= PART ? '就到这儿。再送，你得在我家过年。' : '不送了？也好。脚冷。', 3200); setTimeout(() => L.el.isConnected && (say('wu', F.bx_say === 'self' ? '他要是写诗，叫他写短点。' : '你替我多看他两眼。', 3000), wu.once('bow', { sec: 2 })), g.auto ? 100 : 3600); }
    } else if (ph === .5) { wait += dt; if (wait > (g.auto ? .4 : 7)) { ph = 1; g.stage.ride(['wu', 'horse']); snd.play('horse', .5); rode = 0; } }
    else if (ph === 1) { rode += dt; const v0 = g.auto ? 12 : 2.15; let v = clamp(0, 1, rode / 1.5) * v0; if (!bend && s >= BEND) { bend = g.auto ? .1 : 6.5; leave(); } if (bend > 0) { bend -= dt; v = 0; ho.targetYaw = at(s).yaw + Math.PI; if (ho.pose !== 'idle' && !ho._once) ho.play('idle'); if (bend < 3.6 && !tossed) { tossed = 1; ho.once('toss'); snd.play('horse', .12); } ho.moveSp = 0; if (bend <= 0) bend = -1; } if (v > 0) { s += v * dt; put(ho, at(s), .2, v); if (s - last > .8) { last = s; hoof({ ...at(s) }); } }
      if (s > 47) S.whiteTo = clamp(0, .42, (s - 47) / 40); if (s > 86 || (s > 76 && Math.hypot(p.x - ho.pos.x, p.z - ho.pos.z) > 34)) { g.stage.ride(['wu', 'none']); ho.g.visible = wu.g.visible = false; for (const a of [wu, ho]) { a.moveSp = undefined; a.pos.set(-30, 0, 24); } ph = 2; P.release(fill(at)); S.whiteTo = .12; } }
    else { alone += dt; if (peek > 0 && ((peek -= dt) <= 0 || (peek < 3 && g.pl.moving))) { peek = 0; me.g.visible = true; w.follow(); } S.night = smooth(LIFE * .35, LIFE * 1.25, alone) * .72; late(dt); if (S.words) S.words.u.uK.value = alone / (LIFE * .9); if (S.twig) { S.twig.a.visible = alone > LIFE * .45; }
      const r = reads.findIndex((q, i) => !(read >> i & 1) && Math.hypot(p.x - q[0], p.z - q[1]) < 1.9); btn(r >= 0 && alone < LIFE * .9 ? '看' : '');
      if (!full && alone > FULL) { full = 1; F.bx_stay = true; S.whiteTo = 0; S.bloomTo = 1; if (S.twig) { S.twig.a.visible = false; S.twig.f.visible = true; } snd.play('bell', .25); come(); }
      if (g.auto) { if (alone > .6) { F.bx_auto = true; done(); } } else if (p.x < 42.6 && Math.abs(p.z) < 3.4 && alone > 1) done(); }
    L.update(dt);
  });
  try { await end; } finally { stop(); if (dot) { g.stage.ride(['wu', 'none']); ho.g.visible = wu.g.visible = false; for (const a of [wu, ho]) a.pos.set(-30, 0, 24); } me.g.visible = true; if (peek > 0) w.follow(); off?.(); ui.interact(null); L.dispose(); S.gale = 0; me.moveSp = undefined; if (S.twig) S.twig.kept = 1; }
  F.bx_alone = Math.round(alone); return 'win';
}
function LINES(F) { return [
  '马蹄子底下是冰。你走里边。', '我 陈金跟它说了一上午的话。', '说什么了？', '我 叫它认得回来的路。', '……那不行。它得先认得去的路。',
  ...(F.bx_ink ? ['他写了那么半天，还是两个字。', '我 您看了？', '看了。沉。'] : ['长安这会儿，还穿单衣呢。', '我 您到了，正好下雪。', '那时候的雪，就只是雪了。']), ...(F.bx_say === 'self' ? ['我还当他要翻脸。', '我 他知道五年了。', '知道五年，敬了我五年。……这人。'] : F.bx_say === 'me' ? ['话你带着。等我拐过去再说。', '我 他要是早知道呢？', '那我这五年的酒，白喝了。'] : ['你说，她还记得那年来的是谁吗？', '我 谁？', '他家里人。算了。'] )] }
