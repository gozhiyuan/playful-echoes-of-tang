// 群众里离镜头最近的几个，换成真人物（和主角同一套身子、手指、表情）；远处的照旧用一次画一大片的简笔人（crowd.js）。
// 只在看不出来的时候换：镜头刚切、那人在画外、或者离得还远。换不成（模型没到、机器吃力、动作没有对应的）就还是简笔人。
// 用几个看画质档 tiers.js real；0 = 不用。
import * as THREE from 'three';
import { cloneMat } from './paint.js';
import { Actor, hasModel, loadModel } from './actors.js';
// 哪种人可以由谁来演：都是戏份少的面孔，正在台上说话的人不会被借来（who 里会跳过）
const CASTING = {
  gent: ['pp_ke', 'qt_zhang', 'hh_cui', 'qt_gao', 'villager_m'], scholar: ['shisheng', 'qt_shu', 'hh_cui'], worker: ['bx_cook', 'hh_jiang', 'laowei', 'qt_bing', 'villager_m'], elder: ['laowei', 'pp_shan', 'woodcutter'], guard: ['soldier_tang', 'xt_niu'], monk: ['monk', 'fq_master'], hu: ['hu_shang'],
  lady: ['qt_ji1', 'qt_ji2', 'qt_shuang', 'tealady'], maid: ['shiyi', 'teagirl', 'qt_ji2'], hunv: ['huji', 'bx_pipa'], granny: ['ym_mu', 'granny'], boy: ['child', 'ym_tong', 'boqin', 'w8_douzi', 'wineboy'], girl: ['pingyang', 'teagirl', 'w8_ajiu'],
}, OWN = new Set(['guard', 'monk', 'hunv']);   // 这几种不改衣色
// 简笔人的动作 → 动作集里的。站着的、坐着的分开；没写的那几样（挑担、转盘子、骑在肩上）只有简笔人会
const STAND = { idle: 'idle', fold: 'idle', guard: 'idle', pray: 'idle', listen: 'idle', look: 'idle', hug: 'idle', warm: 'idle', chat: 'talk', sell: 'talk2', laugh: 'laugh', point: 'point', clap: 'clap', cheer: 'cheer', walk: 'walk', run: 'run', dance: 'dance', cower: 'shiver' };
const SIT = { drink: 'drink', eat: 'drink', sleepy: 'sit', idle: 'sit', fold: 'sit', guard: 'sit', listen: 'sit', look: 'sit', pray: 'kneel', chat: 'talk', sell: 'talk2', laugh: 'laugh', clap: 'clap', cheer: 'cheer', point: 'point', warm: 'warm', bow: 'kneel' };
const HAND = new Set([0, 21, 31, 32, 34, 35, 36, 38, 44, undefined]), IN0 = 7.5, OUT0 = 10, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), c0 = new THREE.Color(), hsl = {};
export const playable = (p) => !!CASTING[p.type] && !p.spin && !p.roll && !p.pitch && HAND.has(p.prop) && (p.sitK ? SIT : STAND)[p.act] !== undefined;
/** 衣裳换个颜色：衣料那块网格整块乘一个色。深浅照原来的走 */
function tint(a, col) {
  a.root.traverse((o) => { if (!o.isSkinnedMesh || o.name !== 'robe' && o.parent?.name !== 'robe') return; const C = o.geometry.attributes.color; if (!C) return; const k = o.geometry.userData.mean ||= (() => { const m = [0, 0, 0]; let n = 0; for (let i = 0; i < C.count; i += 7) { m[0] += C.getX(i); m[1] += C.getY(i); m[2] += C.getZ(i); n++; } return m.map((x) => Math.max(.08, x / n)); })();
    c0.set(col).getHSL(hsl, THREE.SRGBColorSpace); c0.setHSL(hsl.h, hsl.s * .8, Math.min(.5, hsl.l * .82), THREE.SRGBColorSpace).convertLinearToSRGB(); if (!o.userData.tint) { o.material = cloneMat(o.material); o.userData.tint = 1; } o.material.color.setRGB(Math.min(2.2, c0.r / k[0]), Math.min(2.2, c0.g / k[1]), Math.min(2.2, c0.b / k[2])); });
}
export function extras(w, group, people, N) {
  const W = w.root || w; /* 长安按年代各建一份时，w 是那一年的副本；名册和收人都得记在真的那个世界上，不然翻过去人还站着 */ const pool = [], on = new Map(), busy = new Set(), last = new THREE.Vector3(1e9, 0, 0); let cut = 9;
  const who = (p) => { const used = new Set([...(w.actors?.values() || [])].filter((a) => a.g.visible).map((a) => a.model)), L = (CASTING[p.type] || []).filter((m) => hasModel(m) && !used.has(m)); if (!L.length) return null; const n = (m) => { let k = 0; for (const s of on.values()) if (s.p && s.m === m) k++; return k; }, lo = Math.min(...L.map(n)), F = L.filter((m) => n(m) === lo); /* 先挑还没上场的，一群里少见双胞胎 */ return F[(p.seed * 997 | 0) % F.length]; };
  for (const m of new Set(people.filter(playable).slice(0, 24).map(who).filter(Boolean))) loadModel(m).catch(() => 0);
  let era; const eraOf = () => { if (era === undefined && group.parent) { era = null; for (let o = group; o; o = o.parent) { const m = /^era(\d+)$/.exec(o.name); if (m) era = +m[1]; } } return era; };   // 有两层年代的地方，这群人是哪一年的
  const shown = () => { if (eraOf() != null && w.era !== era) return false; for (let o = group; o; o = o.parent) { if (!o.visible) return false; if (o === w.scene) return true; } return false; };
  const free = (p) => { const s = on.get(p); if (!s) return; on.delete(p); s.p = null; s.a.g.visible = false; };
  async function take(p) {
    const m = who(p); if (!m) { p.noreal = w.time + 8; return; } let s = pool.find((x) => !x.p && x.ready && x.a.model === m && !busy.has(x)); if (!s) { if (pool.length >= N * 2) { const old = pool.findIndex((x) => !x.p && x.ready); if (old < 0) return; const o = pool.splice(old, 1)[0]; w.scene.remove(o.a.g); W.extras?.delete(o.a); } s = { a: new Actor('extra' + pool.length, m), ready: false }; pool.push(s); s.p = p; s.m = m; on.set(p, s); try { await s.a.load(); } catch { pool.splice(pool.indexOf(s), 1); on.delete(p); p.noreal = 1e9; return; } if (!w.scene || w.gone) return; s.ready = true; s.fresh = 1; s.a.g.visible = false; s.a.era = eraOf() ?? null; (W.extras ||= new Set()).add(s.a); w.scene.add(s.a.g); if (on.get(p) !== s) { s.p = null; return; } }
    s.p = p; s.m = m; on.set(p, s); s.fresh = 1; if (!OWN.has(p.type)) tint(s.a, p.ca);
  }
  // 群众整个收起来（换年代、换场次）时他们自己的更新就停了，替身得有人另外收；era 写不进去 = 哪个年代都跑
  const sweep = () => { if (on.size && !shown()) for (const p of [...on.keys()]) free(p); }; Object.defineProperty(sweep, 'era', { get: () => undefined, set() { } }); W.onUpdate(sweep);
  return {
    /** 这个人现在由真人物演着吗（简笔人就别画了） */
    has: (p) => { const s = on.get(p); return !!s && s.ready && s.a.g.visible; },
    /** 每帧：谁上谁下。cands 由近到远 */
    cast(cands, cam) {
      const zoom = Math.tan((w.camera?.fov || 46) * Math.PI / 360) / .4245, IN = IN0 / zoom, OUT = OUT0 / zoom; /* 长焦镜头站得远，看着却近 */ cut = last.distanceTo(cam) > 2.5 ? 0 : cut + 1; last.copy(cam); const show = shown(); if (!show) { for (const p of [...on.keys()]) free(p); return; }
      const seen = new Set(cands); for (const [p, s] of [...on]) if (s.ready && (!seen.has(p) && Math.hypot(p.x - cam.x, p.z - cam.z) > OUT || p.dc > OUT || !playable(p))) free(p);
      if (on.size >= N) { /* 名额满了：近处还有简笔人，就让看不见的、或者（镜头刚切时）最远的那个让出来 */ const want = cands.find((p) => !on.has(p) && playable(p) && !(p.noreal > w.time) && p.dc < IN); if (want) { let far = null; for (const [p, s] of on) if (s.ready && (p.back || cut < 20) && p.dc > want.dc + 1.5 && (!far || p.dc > far.dc)) far = p; if (far) free(far); } }
      if (on.size < N) for (const p of cands) { if (p.dc > IN || on.size >= N) break; if (on.has(p) || !playable(p) || p.noreal > w.time) continue; if (cut < 40 || p.back || p.dc > 6 || w.time < 3) take(p); }
    },
    play(dt) {
      for (const [p, s] of on) {
        if (!s.ready) continue; const a = s.a, sit = !!p.sitK, vis = p.vis > .45; a.pos.set(p.x, p.y, p.z); a.targetYaw = p.a; if (s.fresh) { a.yaw = p.a; a._lp = null; a.basePose = sit ? 'sit' : 'idle'; s.act = null; s.fresh = 0; s.now = 1; }
        a.g.visible = vis; if (!vis) continue; const mv = p.mvNow > .05, want = mv ? (p.mvNow > 1.7 ? 'run' : 'walk') : (sit ? SIT : STAND)[p.now] || (sit ? 'sit' : 'idle'); a.moveSp = mv ? p.mvNow : undefined;
        if (s.act !== want) { const now = s.now; s.now = 0; s.act = want; if (want === 'sit' || want === 'idle' || want === 'kneel') a.basePose = want; a.play(want, now ? 0 : undefined); /* 刚换上来的直接就是那个姿势，不现坐下去 */ if (!mv) a.face(want === 'laugh' || want === 'cheer' || want === 'clap' ? 'laugh' : p.cry ? 'sad' : 'normal'); }
        a.look = Math.abs(p.hy) > .25 && p.lookAt ? p.lookAt : null; a.update(dt, w);
      }
    },
    get size() { return on.size; }, pool,
  };
}
