// 会自己动的小东西：一条不会叫的狗，一只踢得动的球。各章的 _…touch.js 拿去用。
const TAU = Math.PI * 2, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), soft = (k, dt) => 1 - Math.exp(-k * dt);
/**
 * 狗。old=0 是小的（头大腿短），old=1 是老的（嘴巴白了，慢）。
 * d.at(x,z,yaw) 放下；d.go(x,z,快慢) 走过去（返回 Promise）；d.pose = 'stand'|'sit'|'lie'|'roll'；d.wag 摇尾巴的劲 0~1；d.look = {x,z,y}；d.bow() 点一下头。每帧 d.tick(dt)
 */
export function dog(w, { old = 0, col = '#c79a62', dark = '#8d6238', pale = '#ecdcbc' } = {}) {
  const { N } = w, T = w.THREE, S = N.sharedMat(), g = new T.Group(), G = (x, y, z, p, q) => { const o = new T.Group(); o.position.set(x, y, z); if (q) o.add(N.mesh(q, S)); p.add(o); return o; }, b = (r, c, pos, scale) => N.ball(r, { color: c, pos, scale, jitter: .08 }, 2), h = old ? 1 : .5, hd = old ? 1 : 1.55, fat = old ? 1 : 1.18, muz = old ? '#f2ece0' : pale;
  g.scale.setScalar(h); const root = G(0, .46, 0, g), body = G(0, 0, -.24, root, [N.tube([[0, .02, -.06], [0, .03, .1], [0, .0, .3], [0, .05, .5], [0, .1, .6]], [.08 * fat, .135 * fat, .125 * fat, .15 * fat, .09], { color: col, jitter: .08 }, 10), b(.105 * fat, pale, [0, -.05, .43], [.9, .8, 1.35])]);
  const neck = G(0, .1, .54, body, [N.tube([[0, -.05, -.06], [0, .08, .06], [0, .16, .1]], [.11, .088, .08], { color: col }, 8)]), head = G(0, .19, .11, neck); head.scale.setScalar(hd);
  head.add(N.mesh([b(.105, col, [0, .03, .02], [1, .92, 1.05]), N.tube([[0, .01, .07], [0, -.012, .17], [0, -.018, .235]], [.068, .05, .034], { color: muz }, 8), b(.024, '#2a211d', [0, .006, .25], [1.1, .8, .8]), ...[-1, 1].flatMap((s) => [b(.0165, '#241c19', [s * .05, .052, .108]), ...(old ? [b(.022, '#efe6d6', [s * .05, .082, .1], [1.2, .5, .6])] : [])])], S)); const ears = [-1, 1].map((s) => { const e = G(s * .07, .1, -.005, head, [b(.052, dark, [s * .018, old ? -.028 : .02, .012], [.75, 1.25, .32])]); e.rotation.z = -s * (old ? .75 : .45); return e; });
  const jaw = G(0, -.02, .1, head, [N.tube([[0, -.012, 0], [0, -.022, .1]], [.036, .024], { color: muz }, 6), b(.02, '#c9606a', [0, -.004, .09], [1, .35, 1.8])]);
  const tail = G(0, .08, -.08, body), tl = [[0, 0, 0], [0, .1, -.09], [0, .22, -.09], [0, .28, .0], [0, .22, .07]]; tail.add(N.mesh([N.tube(tl.slice(0, old ? 5 : 4), old ? [.04, .05, .055, .045, .015] : [.04, .045, .04, .015], { color: col }, 7), b(.03, pale, tl[old ? 4 : 3])], S));
  const legs = [[-1, .3], [1, .3], [-1, -.24], [1, -.24]].map(([s, z], i) => { const f = i < 2, up = G(s * .085, -.06, z, root, [N.tube([[0, .06, 0], [0, -.08, f ? .01 : .03], [0, -.19, f ? 0 : -.03]], f ? [.062, .048, .036] : [.082, .062, .038], { color: col }, 7)]), lo = G(0, -.19, f ? 0 : -.03, up, [N.tube([[0, 0, 0], [0, -.1, f ? 0 : .01], [0, -.18, .012]], [.035, .03, .032], { color: col }, 6), b(.044, pale, [0, -.185, .03], [.9, .55, 1.3])]); return { up, lo, f, s, y0: up.position.y, z0: z }; });
  const d = { g, pos: g.position, yaw: 0, pose: 'stand', wag: 0, look: null, sp: 0, ph: Math.random() * 9, k: { sit: 0, lie: 0, roll: 0 }, mouth: 0, nod: 0, way: null, body, head, tail };
  d.at = (x, z, yaw = d.yaw) => { d.pos.set(x, w.heightAt(x, z), z); d.yaw = yaw; g.rotation.y = yaw; return d; };
  d.stop = () => { const r = d.way?.r; d.way = null; d.sp = 0; r?.(); };
  d.go = (x, z, v = old ? .75 : 1.5) => { d.stop(); return new Promise((r) => { d.way = { x, z, v, r, t: 0 }; }); };
  /** 张嘴叫一声。没有声音 */
  d.bark = () => { d.mouth = 1; d.nod = -.5; };
  d.tick = (dt, t = w.time) => {
    dt = Math.min(dt, .05); const W = d.way; let moving = 0; if (W) { const dx = W.x - d.pos.x, dz = W.z - d.pos.z, l = Math.hypot(dx, dz); W.t += dt; if (l < .07 || W.t > 25) { d.way = null; d.sp = 0; W.r(); } else { const v = Math.min(W.v, l * 3 + .25); d.sp += (v - d.sp) * soft(5, dt); const a = Math.atan2(dx, dz); d.yaw += wrap(a - d.yaw) * soft(7, dt); const s = Math.min(l, d.sp * dt); d.pos.x += dx / l * s; d.pos.z += dz / l * s; moving = 1; } }
    const gy = w.heightAt(d.pos.x, d.pos.z); d.pos.y += (gy - d.pos.y) * (Math.abs(gy - d.pos.y) > .6 ? 1 : soft(14, dt)); g.rotation.y = d.yaw;
    const P = moving ? 'stand' : d.pose, K = d.k; for (const n of ['sit', 'lie', 'roll']) K[n] += ((P === n ? 1 : 0) - K[n]) * soft(old ? 3.2 : 6, dt); const { sit, lie, roll } = K, down = Math.max(lie, roll);
    d.ph += dt * (d.sp / h) * 7.2; const am = moving ? Math.min(1, d.sp / (.5 * h + .25)) : 0, bob = Math.abs(Math.sin(d.ph)) * .03 * am;
    root.position.y = .46 + bob - sit * .1 - down * .27; body.rotation.x = -sit * .72 + (old ? .02 : 0); root.rotation.z = roll * 2.7 + Math.sin(t * 5) * .16 * roll; root.position.z = 0;
    legs.forEach((L, i) => { const q = Math.sin(d.ph + (i === 0 || i === 3 ? 0 : Math.PI)), kn = Math.max(0, Math.cos(d.ph + (i === 0 || i === 3 ? 0 : Math.PI))); let a = q * .55 * am, b1 = kn * .7 * am * (L.f ? 1 : -1); L.up.position.set(L.s * .085, L.y0, L.z0);
      if (L.f) { a += -sit * .06 - lie * 1.45 - roll * (1 + Math.sin(t * 9 + i) * .3); b1 += -lie * .1 + roll * 1.6; L.up.position.y += sit * .235 - lie * .02; L.up.position.z -= sit * .1; } else { a += -sit * 1.25 - lie * 1.2 - roll * (.5 + Math.sin(t * 8 + i) * .3); b1 += sit * 1.35 + lie * 1.4 + roll * 1.1; L.up.position.y -= sit * .075; L.up.position.z += sit * .02; L.up.position.x += L.s * (sit + lie) * .035; }
      L.up.rotation.x = a; L.lo.rotation.x = b1; if (L.f && sit > .02) L.up.scale.y = 1 + sit * .22; else L.up.scale.y = 1; });
    const tw = Math.sin(t * (10 + d.wag * 9)) * d.wag; tail.rotation.set(-sit * -.5 + down * -.9, 0, 0); if (old && lie > .5) tail.rotation.x = -1.35 + Math.max(0, tw) * .7; else { tail.rotation.z = tw * .75; body.rotation.y = tw * (old ? .03 : .1); }
    let ly = 0, lp = lie * .55 - sit * .1; if (d.look) { const dx = d.look.x - d.pos.x, dz = d.look.z - d.pos.z, D = Math.max(.3, Math.hypot(dx, dz)); ly = Math.max(-1.1, Math.min(1.1, wrap(Math.atan2(dx, dz) - d.yaw))); lp = -Math.max(-.4, Math.min(.75, Math.atan2((d.look.y ?? d.pos.y + 1.4) - d.pos.y - .5 * h, D))) + lie * .15; }
    d._ly = (d._ly || 0) + (ly - (d._ly || 0)) * soft(5, dt); d._lp = (d._lp || 0) + (lp - (d._lp || 0)) * soft(4, dt); d.nod += (0 - d.nod) * soft(5, dt); d.mouth += (0 - d.mouth) * soft(3.5, dt);
    neck.rotation.set(sit * .5 + d._lp * .4 + lie * .35 + d.nod * .4, d._ly * .5, 0); head.rotation.set(d._lp * .6 + d.nod + Math.sin(t * 1.7) * .02 * (1 - lie), d._ly * .5, d.look && !old ? Math.sin(t * .9) * .16 : 0); jaw.rotation.x = d.mouth * .75 + (d.wag > .5 && !old ? .22 + Math.sin(t * 12) * .06 : 0);
    ears.forEach((e, i) => { e.rotation.x = Math.sin(d.ph * 2 + i) * .12 * am + (d.ear || 0) * -.4; }); const br = 1 + Math.sin(t * (old ? 1.7 : 3)) * .018; body.scale.set(br, br, 1);
  };
  return d;
}
/** 踢得动的球。o.home=[x0,x1,z0,z1] 出不了这个框；b.kick(朝向, 劲, 起)；走着碰到也会滚。每帧 b.tick(dt, 玩家) */
export function kickball(w, mesh, { r = .13, home, onBounce, onStop } = {}) {
  const v = { x: 0, y: 0, z: 0 }, p = mesh.position, q = new w.THREE.Quaternion(), ax = new w.THREE.Vector3(), b = { mesh, v, r, live: true, last: 0 };
  b.kick = (yaw, f = 5, up = 2) => { v.x = Math.sin(yaw) * f; v.z = Math.cos(yaw) * f; v.y = up; b.air = 1; };
  b.at = (x, z) => { p.set(x, w.heightAt(x, z) + r, z); v.x = v.y = v.z = 0; return b; };
  b.tick = (dt, pl) => { if (!b.live) return; dt = Math.min(dt, .04); const gy = w.heightAt(p.x, p.z) + r;
    if (pl) { const dx = p.x - pl.x, dz = p.z - pl.z, d = Math.hypot(dx, dz) || .01, L = b._pl ||= { x: pl.x, z: pl.z }, sx = (pl.x - L.x) / Math.max(dt, .001), sz = (pl.z - L.z) / Math.max(dt, .001), sp = Math.hypot(sx, sz); L.x = pl.x; L.z = pl.z; if (d < .3 + r && p.y - gy < .5 && sp > .4 && sp < 9 && (sx * dx + sz * dz) > 0) { const f = sp * 1.35 + .4; v.x = (dx / d * .55 + sx / sp * .45) * f; v.z = (dz / d * .55 + sz / sp * .45) * f; v.y = Math.max(v.y, .5); b.air = 1; if (w.time - b.last > .4) { b.last = w.time; onBounce?.(.3); } } }
    const s = Math.hypot(v.x, v.z); if (s < .03 && !b.air) { if (b.run) { b.run = 0; onStop?.(); } return; } b.run = 1; const hit = (x, z) => (home && (x < home[0] || x > home[1] || z < home[2] || z > home[3])) || (p.y - gy < 1.3 && w.blocked(x, z, r)); let nx = p.x + v.x * dt, nz = p.z + v.z * dt; if (hit(nx, nz)) { if (!hit(nx, p.z)) v.z *= -.55, nz = p.z; else if (!hit(p.x, nz)) v.x *= -.55, nx = p.x; else { v.x *= -.5; v.z *= -.5; nx = p.x; nz = p.z; } if (s > 1.2) onBounce?.(Math.min(1, s / 6)); }
    p.x = nx; p.z = nz; const g2 = w.heightAt(p.x, p.z) + r; if (b.air) { v.y -= 9.8 * dt; p.y += v.y * dt; if (p.y <= g2) { p.y = g2; if (v.y < -1.1) { onBounce?.(Math.min(1, -v.y / 6)); v.y *= -.5; } else { v.y = 0; b.air = 0; } } } else { p.y = g2; const e = .6, sx = (w.heightAt(p.x + e, p.z) - w.heightAt(p.x - e, p.z)) / (2 * e), sz = (w.heightAt(p.x, p.z + e) - w.heightAt(p.x, p.z - e)) / (2 * e); if (Math.hypot(sx, sz) > .04) { v.x -= sx * 7 * dt; v.z -= sz * 7 * dt; } } const f = Math.exp(-dt * (b.air ? .15 : 1.1)); v.x *= f; v.z *= f; if (!b.air && s < .12) v.x = v.z = 0;
    if (s > .01) { ax.set(v.z, 0, -v.x).normalize(); q.setFromAxisAngle(ax, s * dt / r); mesh.quaternion.premultiply(q); } };
  return b;
}
/** 八片皮子缝的球；flat 是瘪了的；color 给现在那种黑白的 */
export function ballMesh(w, { r = .13, flat = 0, now = 0 } = {}) {
  const { N } = w, T = w.THREE, g = new T.SphereGeometry(r, 24, 16), p = g.attributes.position, C = new Float32Array(p.count * 3), a = new T.Color('#b0713f'), b = new T.Color('#c98c55'), k = new T.Color('#5a3a26'), W = new T.Color('#f3efe6'), B = new T.Color('#2b2a2c'), c = new T.Color();
  const pts = []; if (now) { const f = (1 + Math.sqrt(5)) / 2; for (const s of [-1, 1]) for (const u of [-1, 1]) pts.push([0, s, u * f], [s, u * f, 0], [u * f, 0, s]); pts.forEach((q) => { const l = Math.hypot(...q); q.forEach((_, i) => q[i] /= l); }); }
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r; if (now) { const m = Math.max(...pts.map((q) => q[0] * x + q[1] * y + q[2] * z)); c.copy(m > .93 ? B : W); } else { const s = (Math.atan2(z, x) / TAU + .5) * 8, e = Math.abs(s % 1 - .5) * 2; c.copy(e > .84 && Math.abs(y) < .96 ? k : (s | 0) % 2 ? a : b); if (flat) c.lerp(new T.Color('#7d776b'), .5); } C.set([c.r, c.g, c.b], i * 3); if (flat) { const n = 1 - flat * (.25 + .35 * N.fbm(x * 1.7 + 3, z * 1.7 + y, 2)); p.setXYZ(i, x * r * (1 + flat * .12), y * r * n * (1 - flat * (y > 0 ? .62 : .15)), z * r * (1 + flat * .08)); } }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); g.computeVertexNormals(); const m = N.mesh(g, N.sharedMat()), o = new T.Group(); o.add(m); return o;
}
