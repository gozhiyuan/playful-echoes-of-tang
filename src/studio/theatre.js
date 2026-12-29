// 片场：故事版、深度讲解、我的故事、整部电影共用。直接在游戏的实景里拍戏，或者画一块“画板”（舆图、年表、字、译文、引文）。
// 一个镜头 shot = 实景 {set,v,time,wx,actors,cam,amb} 或 画板 {map|years|words|versions|quote|act|pic:{…}}。有两层年代的景另写 {eras 两层的年份（布景自己没写时）, era 哪一层, flags 布景认的旗标, panel 哪一角}。镜头里的时刻一律写成 0..1（占本镜头的几成），中英文旁白长短不同也能对上。
import * as THREE from 'three';
import { World } from '../engine/world.js';
import { EraWorld } from '../engine/eras.js';
import { expr } from '../engine/story.js';
import { Actor, loadProp } from '../engine/actors.js';
import { G } from '../engine/paint.js';
import * as N from '../engine/nature.js';
import { drawBoard, readyBoard, kindOf } from './boards.js';
const cl = (x) => Math.max(0, Math.min(1, x)), at = (ks, u) => { let k = ks[0]; for (const q of ks) if (u >= q[0]) k = q; return k; };
export { kindOf };
export const isBoard = (s) => !s.set && !s.film;
/** 默认环境声 */
export const AMB = { gorge: 'river', lushan: 'waterfall', changan: 'market', wangchuan: 'stream', songshan: 'wind', studio: 'snow_room', caishi: 'river' };
export function makeTheatre({ book, hero = 'player_m', noHero = false, shadow = 2048, mobile = false }) {
  const sets = new Map(); let S, cur = null, last = -1, board = null; const mdl = (m) => m === 'me' ? hero : m === 'now' ? hero.replace('_tang', '') : m;
  async function openSet(spec) {
    const key = spec.set + '|' + (spec.v || ''); let q = sets.get(key); if (q) { sets.delete(key); sets.set(key, q); return q; }
    for (const [k, o] of sets) { if (sets.size < 2) break; if (o === cur?.set) continue; o.w.actors.clear(); o.w.dispose(); sets.delete(k); } // 至多留两处景
    const mod = book.scenes[spec.set], def = (mod.default || !(typeof mod === 'function')) ? (mod.default || mod) : (await mod()).default; const app = { q: { shadow }, mobile, film: true, state: { flags: {}, env: {} }, has: (c) => !!expr(c, (k) => app.state.flags[k.replace(/^flag\./, '')]) }, E = spec.eras || def.eras, w = E ? new EraWorld(app, def, { eras: E }) : new World(app); w.def = def; w.arch = await import('../engine/arch.js'); await def.build(w, spec.v || null); w.seal?.(); w.api?.sync?.({}, null, true); w.camera.aspect = S.aspect; q = { w, def, pool: new Map(), wx: {}, spec: null }; sets.set(key, q); return q;
  }
  async function cast(q, spec) { for (const [id, a] of Object.entries(spec.actors || {})) { const m = mdl(a[0]), k = id + '|' + m; if (!q.pool.has(k)) { const o = new Actor(id, m); await o.load(); q.w.scene.add(o.g); o.g.visible = false; q.pool.set(k, o); } if (a[3]?.lamp) await lamp(q.pool.get(k)); } }
  /** 手里提一盏灯笼（演员写 {lamp:true}）；捏的是杆子尾巴，灯总是正的 */
  async function lamp(o) { if (o._lamp) return; const b = o.bone('hand_L'), g = o._lamp = new THREE.Group(); g.add(await loadProp('lantern')); if (!b) return; g.children[0].position.set(0, 0, .36); o.root.updateMatrixWorld(true); const k = 1 / (b.getWorldScale(new THREE.Vector3()).x || 1); g.scale.setScalar(k); g.position.set(0, -.07 * k, .03 * k); g.userData.level = [0, 0, 0, 1]; b.add(g); }
  const props = ['cup', 'brush', 'sword', 'fishrod'];
  /** 把一个镜头需要的东西备齐 */
  async function prepare(spec) { if (isBoard(spec)) return readyBoard(spec, book); const q = await openSet(spec); await cast(q, spec); if (props) await Promise.all(props.splice(0).map((p) => loadProp(p).catch(() => 0))); spec._q = q; }
  const ready = (spec) => isBoard(spec) ? !!spec._b : !!spec._q && sets.has(spec.set + '|' + (spec.v || '')) && sets.get(spec.set + '|' + (spec.v || '')) === spec._q;
  function enter(q, spec) {
    const w = q.w; for (const a of w.actors.values()) { a.g.visible = false; a.path = null; a._done = null; } w.actors.clear(); if (w.v2) { w.app.state.flags = spec.flags || {}; w.app.state.env.weather = spec.wx; w.era = spec.era ?? w.eras[0]; w.refresh(); w.solids(); for (const l of w.layers) l.g.visible = l.era === w.era; for (const c of w.conds) c.obj.visible = c.on && (c.era == null || c.era === w.era); w.api?.panel?.(spec.panel || 'yard'); } G.uPaint.value = spec.paint ?? 1; w.clearSpots(); G.uCut.value.w = 0; w.setTime(q.def.timesFor?.[spec.v]?.[spec.time || 'day'] ?? (spec.time || 'day')); w.timeName = spec.time || 'day'; w.isNight = w.timeName === 'night'; w.time = spec.t0 ?? 20;
    for (const [k, m] of Object.entries(q.wx)) m.visible = k === spec.wx; if (spec.wx && !q.wx[spec.wx]) { w.add(q.wx[spec.wx] = N.weather(spec.wx)); }
    for (const [id, [m, where, pose = 'idle', o = {}]] of Object.entries(spec.actors || {})) {
      if (noHero && (m === 'me' || m === 'now')) continue; const a = q.pool.get(id + '|' + mdl(m)), p = typeof where === 'string' ? w.P(where) : { x: where[0], z: where[1], yaw: (where[2] || 0) * Math.PI / 180, y: where[3] }; const y0 = p.yaw || 0, dx = o.dx || 0, dz = o.dz || 0, x = p.x + Math.cos(y0) * dx + Math.sin(y0) * dz, z = p.z - Math.sin(y0) * dx + Math.cos(y0) * dz;
      a.stop?.(); a.pos.set(x, o.y ?? p.y ?? w.heightAt(x, z), z); a.yaw = a.targetYaw = y0 + (o.turn || 0) * Math.PI / 180; a.speed = o.speed || 1.5; a.look = null; a._o = o; a._k = null; a._w = 0; a._p0 = [a.pos.x, a.pos.y, a.pos.z, a.yaw]; a.basePose = pose; a._pose = pose; a.g.visible = true; if (a._lamp) a._lamp.visible = !!o.lamp; a.face(o.face || 'normal'); a.play(pose, 0); w.actors.set(id, a); a.fly = !!o.seat;
    }
    sail(w, spec, 0);
    for (const a of w.actors.values()) if (a._o.at) { const b = w.actors.get(a._o.at); if (b) { a.faceTo(b.pos.x, b.pos.z, true); a._p0[3] = a.yaw; } } for (const a of w.actors.values()) if (a._o.look) { const b = w.actors.get(a._o.look); if (b) a.look = b.pos; }
    w.shadowR = spec.shadowR || 16; q.spec = spec; last = -1;
  }
  /** 行船 / 行车：场景在 api.vessel 里给出 {obj, home:[x,z,yaw], seat, oar}；镜头写 sail:{from:[x,z,deg], to:[x,z,deg]}，演员写 seat:'座位名' */
  function sail(w, spec, u) { const V = w.api?.vessel; if (!V) return; const s = spec.sail, D = Math.PI / 180, o = V.obj; if (s) { const a = s.from, b = s.to || a, k = cl(u); o.position.x = a[0] + (b[0] - a[0]) * k; o.position.z = a[1] + (b[1] - a[1]) * k; o.rotation.y = (a[2] + ((b[2] ?? a[2]) - a[2]) * k) * D; if (V.oar) V.oar.rotation.y = Math.sin(w.time * 2.2) * .3; } else { o.position.x = V.home[0]; o.position.z = V.home[1]; o.rotation.y = V.home[2]; } o.updateMatrixWorld(true); for (const a of w.actors.values()) if (a._o.seat) { a.pos.set(...V.seat[a._o.seat]).applyMatrix4(o.matrixWorld); a.yaw = a.targetYaw = o.rotation.y + (a._o.turn || 0) * D; } }
  function direct(w, spec, u) { sail(w, spec, u); for (const a of w.actors.values()) { const o = a._o; if (o.track) { const k = at(o.track, u); if (k !== a._k && u >= o.track[0][0]) { a._k = k; a.basePose = k[1]; if (!a.path) a.play(k[1], .35); } } if (o.faces) a.face(at(o.faces, u)[1]); if (o.walk && !a._w && u >= (o.walkAt || 0)) { a._w = 1; const [x0, , z0, y0] = a._p0, c = Math.cos(y0), s = Math.sin(y0); a.walk(o.walk.map(([r, f]) => [x0 + c * r + s * f, z0 - s * r + c * f]), o.run); } } }
  function camera(w, spec, u) {
    const c = spec.cam, C = w.camera; let K = S.aspect < .9 && c.pkeys || c.keys, i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1] || a, d = b[0] - a[0] || 1; let k = cl((u - a[0]) / d); if (K.length === 2 && !c.linear) k = k * k * (3 - 2 * k) * .55 + k * .45; const v = (j, df) => { const x = a[j] ?? df; return x + ((b[j] ?? df) - x) * k; };
    let o = [0, 0, 0, 0]; if (c.on === 'sail') { const q = w.api.vessel.obj, s = spec.sail, a = c.follow === false ? [s.from[0], s.from[1]] : [q.position.x, q.position.z]; o = [a[0], 0, a[1], c.follow === false ? s.from[2] * Math.PI / 180 : q.rotation.y]; } else if (c.on) { const A = w.actors.get(c.on); if (A) o = c.follow || A._o.seat ? [A.pos.x, A.pos.y, A.pos.z, A._o.seat ? A.yaw : A._p0[3]] : A._p0; else { const p = w.P(c.on); o = [p.x, p.y ?? w.heightAt(p.x, p.z), p.z, p.yaw || 0]; } }
    const cs = Math.cos(o[3]), sn = Math.sin(o[3]), W = (x, y, z) => new THREE.Vector3(o[0] + cs * x + sn * z, o[1] + y, o[2] - sn * x + cs * z); const T = W(v(4), v(5), v(6)), P = W(v(1), v(2), v(3)); const pk = S.aspect < .9 ? c.pk ?? (c.pkeys ? 1 : 1.3) : S.aspect < 1.3 ? c.sk ?? 1.12 : 1; P.sub(T).multiplyScalar(pk).add(T); if (S.aspect < .9 && c.pt) T.add(new THREE.Vector3(0, c.pt, 0)); const g = w.heightAt(P.x, P.z); if (!c.free && P.y < g + .25) P.y = g + .25;
    P.y += Math.sin(w.time * .7) * .008; w.cam.mode = 'shot'; w.cam.sp = P; w.cam.sl = T; w.cam.k = 99; w.cam.pos.copy(P); w.cam.look.copy(T); C.aspect = S.aspect; w.cam.fov = v(7, 40) / (S.aspect < 1 ? 1.32 : 1); C.fov = v(7, 40) * (S.aspect < .9 ? c.pf ?? 1 : 1); return [P, T, C.fov];
  }
  const def = {
    id: '_theatre', async create(stage) { S = stage; S.subtitles.color = '#241f1b'; return {
      update() {
        const r = S.shot; if (!r) return; const { spec, u, d } = r; if (isBoard(spec)) { S.ext = 'none'; board = drawBoard(S, spec, u * d, d); cur = null; return; } if (board) { board.hide(); board = null; }
        const q = spec._q, w = q.w; if (cur?.set !== q || q.spec !== spec || u < last - 1e-6) { if (cur?.set !== q || S._re) S._re = 0; enter(q, spec); camera(w, spec, 0); direct(w, spec, 0); w.update(.001, null, null); last = 0; cur = { set: q }; }
        let g = (u - last) * d; while (g > 1e-6) { const st = Math.min(g, g > 1 ? .1 : .05); last += st / d; g -= st; direct(w, spec, last); camera(w, spec, last); w.update(st, null, null); } last = u;
        const [P, T, f] = camera(w, spec, u); const C = w.camera; C.position.copy(P); C.lookAt(T); C.fov = f; C.updateProjectionMatrix(); S.ext = w; const U = S.post.u; U.uFade.value.w = 0; U.uDrunk.value = 0; U.uBloom.value = w.isNight ? .5 : .3; U.uSat.value = spec.sat ?? 1.06; U.uLine.value = 1; U.uVig.value = 1; },
      dispose() { for (const o of sets.values()) { o.w.actors.clear(); o.w.dispose(); } sets.clear(); board?.dispose(); },
    }; },
  };
  return { def, prepare, ready, resume() { const s = cur?.set?.spec; if (s) { cur = null; } } };
}
