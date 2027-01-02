// 演到一半也能接上：对白中途关掉页面，回来从那一句接着说；外传里也边走边存，“续卷”直接回到外传里。
//   eot_save  主线存档，一段戏演完才写。这里从不改它的格式
//   eot_mid   这一段戏演到哪儿：开头的节点 + 走过的步数 + 一路上的岔口（story.js 的 n 和 t），外加那一刻与存档不同的那些字段
//   eot_side  外传里的那份临时状态（字段见 saveSide）
// 接的时候：先照存档进场（人和物都在这段戏开头的位置），把前面的动作无声地快走一遍（话不说、题不再答、收过的东西不再报），走到那一步，换上当时的状态，往下照常。
// 两份记录都认得自己是接在哪一份存档后面的（b = 那份存档的指纹）。对不上、剧本改过、读坏了，一律当没有，从存档接，跟以前一样。
import { store as LS, getJSON } from '../platform/index.js';
import * as SC from './scroll/play.js';
const plain = (t) => t.replace(/\[\[(.+?)(?:\|.+?)?\]\]/g, '$1');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** 指纹：只用来认“是不是同一份”，不是防改 */
export const hash = (t) => { let a = 0x811c9dc5, b = 0x1b873593; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x85ebca6b) ^ (b >>> 13); } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + t.length.toString(36); };
const baseKey = (g) => g.state._x ? 'eot_side' : 'eot_save', sigOf = (ch) => ch._sg ||= hash(ch.story || '');
const round = (v) => +v.toFixed(3);

// ---------- 记 ----------
/** 一段戏开头：记住它接在哪份存档后面。没有存档可接（刚开新局）就不记 */
export function begin(g, node, actor) {
  g._mid = null; const t = LS.get(baseKey(g)); if (!t || !g.pl) return; let b; try { b = JSON.parse(t); } catch { return; } if (g.state._x) b = b?.s; if (!b?.chapter || b.chapter !== g.state.chapter) return;
  const J = {}; for (const k in b) if (k !== 'log') J[k] = JSON.stringify(b[k]); const p = g.pl.pos;
  g._mid = { b: hash(t), J, ln: b.log?.length || 0, o: { node, who: actor?.id || null, p: [round(p.x), round(p.z), round(g.pl.yaw)], au: g._auto || null } };
}
/** 每句话之前、每个要动手的地方之前记一次。两句话之间的岔口不单记：没头没尾地冒出几个选项，不知道在答什么 */
const STOP = new Set(['cine', 'duel', 'mode', 'fill', 'compose', 'ask', 'nameentry', 'chapter', 'ending', 'leave']);
export function mark(g, s) {
  const M = g._mid; if (!M) return; if (s.k === 'say') M.said = 1; else if (s.k === 'choice') { if (M.said) return; } else if (s.k !== 'cmd' || !STOP.has(s.c)) return; else M.said = 0;
  const S = g.state, R = g.runner, d = {}, x = []; for (const k in S) if (k !== 'log' && S[k] !== undefined && M.J[k] !== JSON.stringify(S[k])) d[k] = S[k]; for (const k in M.J) if (S[k] === undefined) x.push(k); const i = Math.max(0, Math.min(M.ln, S.log.length) - 1); /* 最后一条可能还在往里添话 */
  const o = { v: 1, b: M.b, g: sigOf(g.chapter), ...M.o, n: R.n, t: R.t, d, x, l: [i, S.log.slice(i)], r: g.result ?? null, a: people(g), h: things(g), bx: g.ui.el?.classList.contains('boxed') ? 1 : 0 }; if (!LS.set('eot_mid', JSON.stringify(o))) { o.l[1] = o.l[1].map((e) => e.data ? { ...e, data: null } : e); LS.set('eot_mid', JSON.stringify(o)); }
}
/** 谁在哪儿、什么姿势。走着的、骑着的不记：补演会把他们送到该去的地方 */
const people = (g) => { const o = {}; for (const [id, a] of g.world.actors) if (a.g?.visible && !a.path && !a.mount && !a.rider) o[id] = [round(a.pos.x), round(a.pos.y), round(a.pos.z), round(a.targetYaw || 0), a.basePose, a.scripted ? 1 : 0, a.carry || 0]; return o; };
/** 台上的道具。只有上一段戏留下来的用得着：这一段自己摆的，补演会摆 */
const things = (g) => g.world.scroll ? [] : [...g.stage.props].filter(([, p]) => !p.entry || p.q?.hand).map(([id, p]) => p.q?.hand ? [id, p.model, p.scale || 1, p.q.actor.id + '/' + p.q.hand] : [id, p.model, p.scale || 1, round(p.o.position.x), round(p.o.position.y), round(p.o.position.z), round(p.o.rotation.y)]);
export const drop = () => LS.del('eot_mid');

// ---------- 接 ----------
/** 有没有能接上的半段戏 */
export function load(g) { const o = getJSON('eot_mid'); if (o?.v !== 1 || !(o.n > 0) || !Array.isArray(o.t) || !o.l || !o.d) return null; const t = LS.get(baseKey(g)); return t && o.b === hash(t) ? o : null; }
/** 剧本没动过才接 */
export const fits = (g, o) => !!o && o.g === sigOf(g.chapter) && !!g.runner.nodes[o.node];
/** 那一刻的状态：存档 + 不同的那些字段 */
export function stateAt(base, o) { const s = { ...base, ...o.d }; for (const k of o.x || []) delete s[k]; s.log = [...(base.log || []).slice(0, o.l[0]), ...o.l[1]]; return s; }
const HUSH = ['toast', 'unlock', 'memo', 'bark', 'minor'], MUTE = ['sfx', 'voice', 'tip', 'ambShot', 'turn'], nop = () => { };
/** 照记录把这段戏接上；进场之后调用，演完才返回。接不上返回 false */
export async function resume(g, o) {
  const base = LS.get(baseKey(g)), R = g.runner, u = g.post.u.uFade.value, was = [g.fast, g.norender]; let b = JSON.parse(base); if (g.state._x) b = b.s; const T = { act: new Map(), hand: new Map(), era: g.world.era }; g._re = T; T.was = was; T.base = { ...g.state, ...b, env: { ...g.state.env, ...b.env } }; T.state = g.state; g.state = JSON.parse(JSON.stringify(g.state)); /* 补演动的是一份草稿 */
  g.fast = true; g.norender = true; g.playing = false; u.w = 0; T.own = [...HUSH.map((k) => [g.ui, k]), ...MUTE.map((k) => [g.audio, k])].map(([x, k]) => { const d = Object.getOwnPropertyDescriptor(x, k); x[k] = nop; return () => { delete x[k]; if (d) Object.defineProperty(x, k, d); }; }); const A = g.audio, c = A.ctx; if (c) for (const n of [A.gS, A.gV]) { n.gain.cancelScheduledValues(c.currentTime); n.gain.setValueAtTime(0, c.currentTime); }
  const [x, z, yaw] = o.p; g.pl.pos.set(x, g.world.heightAt(x, z), z); g.pl.yaw = g.pl.targetYaw = yaw; T.up = new Promise((r) => { T.landed = r; }); g.ui.loading(T.up); R.rp = o; const a = o.who && g.world.actors.get(o.who) || null;
  await g.start(o.node, null, a); if (!R.rp) return true; /* 走完了也没走到那一步（按说不会）：认账，从存档接 */
  R.rp = null; calm(g); g.state = T.state; g._re = null; T.landed(); drop(); return false;
}
function calm(g) { const T = g._re; [g.fast, g.norender] = T.was; for (const f of T.own) f(); setTimeout(() => g.audio.volumes(), 500); g.playing = true; }
const SKIP = new Set([...STOP, 'wait', 'novel', 'quote', 'illus', 'plate', 'voice', 'sfx', 'shake', 'title', 'fx', 'bark', 'clasp', 'pat']);
/** 补演一步：只留台上看得见的。镜头、音乐、插画、手势只有最后一个算数，留到接上时做 */
export async function redo(g, s) {
  const T = g._re; if (s.k === 'say') { const me = s.who === '我', text = plain(g.interp(s.text)); g.ui.history?.push({ kind: s.kind, name: s.kind === 'say' ? me ? T.base.player?.name || '我' : s.who || '' : '', text, me }); return; }
  const { c, a, rest } = s, id = (a[0] && g.actor(a[0])?.id) || a[0], B = a.filter((x) => x !== '&');
  if (c === 'rest') { T.act.delete(id); T.hand.delete(id); } if (['pose', 'goto', 'move', 'walk', 'warp', 'ride', 'wear'].includes(c)) { T.act.delete(id); T.hand.delete(id); } if (SKIP.has(c)) return;
  if (c === 'cam') { T.cam = s; return; } if (c === 'music') { if (a[0] !== 'dip') g.state.env.music = a[0]; return; } if (c === 'cg') { if (a[0] === 'to') T.seek = s; else { T.cg = a[0] === 'none' ? null : s; T.seek = null; } return; }
  if (c === 'act') { if (B.some((x) => /^hold(=|$)/.test(x))) T.act.set(id, B); else T.act.delete(id); return; } if (c === 'hand') { if (B[1] === 'none' || B.some((x, i) => i > 1 && /^\d+$/.test(x))) T.hand.delete(id); else T.hand.set(id, B); return; }
  if (c === 'emote' && !/眼$/.test(a[1] || '')) return;
  try {
    if (c === 'api') { const f = g.world.api?.[a[0]]; if (f?.live) { g.fast = false; f(g, ...B.slice(1)); g.fast = true; return; } }
    const ms = { paint: [B[0], B[1] || '10', '1'], paintall: ['1'], unpaint: ['1'] }[c]; await Promise.race([ms ? g.cmd(c, ms, ms.join(' ')) : g.cmd(c, a, rest), wait(2500)]);
  } catch (e) { console.warn('补演', c, rest, e); }
}
/** 走到了：换上当时的状态，把留着的最后一个镜头、音乐、插画补上，从白纸里显出来 */
export async function land(g, o) {
  const T = g._re, w = g.world, u = g.post.u.uFade.value, goal = [u.x, u.y, u.z, u.w]; calm(g); const S = g.state = stateAt(T.base, o), E = S.env; g.result = o.r ?? undefined; g._auto = o.au;
  try {
  if (w.v2) { if (E.era != null && E.era !== w.era && w.eras.includes(E.era)) { const k = g.fast; g.fast = true; await w.lift(E.era, 0); await g.sync('era'); g.fast = k; } g.v2ui(w, g.chapter); }
  w.api?.sync?.(S.flags, g.chapter.id, true); g.restoreEnv(); g.playing = false; g.setWeather(E.weather); g.playing = true; for (const [k, c] of Object.entries(E.fills || {})) if (T.base.env?.fills?.[k] !== c) w.blanks?.[k]?.apply(c, w, true); if (E.persist && !g.persist) await g.mode(E.persist, true); g.audio.music(E.music);
  for (const [id, q] of Object.entries(o.a || {})) { const a = w.actors.get(id); if (!a || a.mount || a.rider) continue; if (a.path) a.stop(); if (q[5]) a.scripted = true; if (Math.hypot(a.pos.x - q[0], a.pos.z - q[2]) > .05 || Math.abs(a.pos.y - q[1]) > .05) a.pos.set(q[0], q[1], q[2]); a.yaw = a.targetYaw = q[3]; if (a.basePose !== q[4]) a.setPose(q[4]); if (q[6] && a.carry !== q[6]) g.stage.hold([id, q[6]]); }
  for (const [id, model, k, x, y, z, yaw] of o.h || []) if (!g.stage.props.has(id) || typeof x === 'string' && g.stage.props.get(id).q?.hand !== x.slice(-1)) { if (typeof x === 'number') w.points['_m_' + id] = { x, y, z, yaw }; await g.stage.prop([id, 'at', typeof x === 'number' ? '_m_' + id : x, 'model=' + model, 'scale=' + k]); }
  const st = (k, L) => Promise.resolve(g.stage[k](L, true)).catch((e) => console.warn('补演', k, e)); for (const L of T.act.values()) st('act', L); for (const L of T.hand.values()) st('hand', L);
  const n = S.log.length; if (T.cg) { await SC.cmds.cg(g, T.cg.a); if (T.seek) SC.cmds.cg(g, T.seek.a); S.log.length = n; } g.camManual = false; g.speaker = null; if (T.cam) { w.cam.wantCut = 1; await g.cmd('cam', T.cam.a, T.cam.rest); w.cut?.(); } else { w.follow(); w.cam.snap = 1; }
  } catch (e) { console.warn('补演：台上没摆全，话照接着说', e); }
  g._re = null; g.ui.letterbox?.(!!o.bx); g.emit(); T.landed(); if (goal[3] > .5) { [u.x, u.y, u.z] = goal; u.w = 1; } else { u.x = .937; u.y = .902; u.z = .824; u.w = 1; g._u = g.fade('clear', 800); }
}

// ---------- 外传 ----------
const xid = (e) => { const i = e.def?.id || e.id; return i.startsWith('x_') ? i : 'x_' + i; };
/** 一篇外传进场用的那份章节定义。舆图和“续卷”用同一份 */
export const packDef = (B, e) => ({ no: '外传', title: e.title, sub: [e.year, B.places?.[e.place]?.name || e.placeName || e.title].filter(Boolean).join(' · '), art: e.card, ...e.def, id: e.def?.id || e.id });
const packOf = (B, id) => (B.encounters || []).find((e) => xid(e) === id);
/** 外传里存一次。hv = 已经并进主线存档的数目（再并时要先减掉），x0 = 进门时带着的意象，m = 是从主线半路进来的。漫游和闯关不记 */
export function saveSide(g, fresh) {
  const s = g.state; if (!s._x || g.trialReq || !g._home || g.runner.busy || !packOf(g.book, g._x?.id)) return; if (!fresh && g.pl && g.playing) s.at = [round(g.pl.pos.x), round(g.pl.pos.z), round(g.pl.yaw)];
  const o = { v: 1, id: g._x.id, b: hash(LS.get('eot_save') || ''), hv: fresh || !g._home.base ? [0, 0, 0] : [s.cats, s.playtime, s.myPoems.length], m: !!g._home.state, x0: g._x0 || [], s }; drop(); if (!LS.set('eot_side', JSON.stringify(o))) LS.set('eot_side', JSON.stringify({ ...o, s: { ...s, log: s.log.map((l) => l.data ? { ...l, data: null } : l) } }));
}
/** 有没有走到一半的外传 */
export function loadSide(g) { const o = getJSON('eot_side'); return o?.v === 1 && o.s?._x && o.s.chapter === o.id && o.b === hash(LS.get('eot_save') || '') && packOf(g.book, o.id) ? o : null; }
export const dropSide = () => LS.del('eot_side');
/** 回到外传里。返回 { home, x, x0, state }，由 game.resumeSide 装上 */
export function openSide(g, o, main) {
  let base = null; if (main) { const b = JSON.parse(JSON.stringify(main)), [c, t, p] = o.hv || [0, 0, 0]; b.cats = Math.max(0, (b.cats || 0) - c); b.playtime = Math.max(0, (b.playtime || 0) - t); if (p) b.myPoems = b.myPoems.slice(0, -p); base = JSON.stringify(b); }
  return { home: { state: o.m && main ? main : null, base }, x: { story: '', ...packDef(g.book, packOf(g.book, o.id)), id: o.id }, x0: o.x0 || [], state: o.s };
}
