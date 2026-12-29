// 一次剪辑：剪辑表 + 若干舞台（诗影、片场）+ 字幕 + 卡片。await prepare(T) 之后，frame(T) 完全由 T 决定。
import { fontSlices, slicesOf } from '../engine/fonts.js';
import * as THREE from 'three';
import { openStage, Stage, snapG, restG } from '../engine/cinema.js';
import { Post, G } from '../engine/paint.js';
import { plan, planBeats, srt } from './plan.js';
import { makeCard } from './cards.js';
import { makeTheatre, AMB, kindOf } from './theatre.js';
import SCRIPTS from './scripts.js';
import PINYIN from './pinyin.js';
import { json } from '../engine/asset.js';
const io = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
let man; const manifest = () => man ||= json('audio/manifest.json');
export const hasScript = (id) => !!SCRIPTS[id];
/** 这一部有哪些版本。st = 存档摘要（见 book.films.stateOf），没有就没有“我的故事” */
export function modesOf(book, id, st) { const f = book.films?.byId?.[id] || {}; return ['poem', ...(f.story ? ['story'] : []), ...(hasScript(id) ? ['explain'] : []), ...(f.doc ? ['doc'] : []), ...(st && book.films?.journeyOf?.(id, st) ? ['journey'] : []), ...(hasScript(id) ? ['trailer'] : [])]; }
const filmOf = async (book, id) => { const f = book.films?.byId?.[id]; return f ? (typeof f.load === 'function' ? await f.load() : f) : null; };
/** 只算剪辑表（时长、字幕），不开舞台。id 可以是诗影 id，或 'ch3' 这样的一章（我的故事 / 整部电影） */
/** 旁白时间轴：正式包里合成一个文件（vite.config.js），开发时一条一个 */
let pack = null;
const narrOf = async (k) => { if (!__NARR_PACK__) return json(`audio/studio/${k}.json`); const p = await (pack ||= json('audio/narr.json')); if (!p) pack = null; return p?.[k] || null; };
export async function makePlan({ book, id, mode = 'poem', lang = 'zh', rec, level = 'full', arr = 'film', vol, st, credit, creditSub, cover }) {
  rec ??= lang; if (level === 'none') lang = 'none'; const stems = arr !== 'film' || !!vol && [vol.music, vol.amb, vol.voice].some((v) => (v ?? 1) !== 1);
  const L = lang === 'en' ? 'en' : 'zh', M = await manifest(); let P;
  if (['story', 'doc', 'journey'].includes(mode)) {
    const f = mode === 'journey' ? await book.films.journey(id, st) : (await filmOf(book, id))[mode], cid = f.cine || (mode === 'journey' ? null : id), poem = Object.values(book.poems).find((p) => p.cine === cid) || null, tl = cid ? await json(`audio/cine/${cid}.json`) : null, key = f.narr || `${id}_${mode}`;
    const narr = await narrOf(`${key}_${L}`); P = planBeats({ id: cid || id, mode, lang, rec, level, tl, poem, beats: f.beats, narr, nurl: `audio/studio/${key}_${L}.mp3`, py: PINYIN[cid], M, bed: f.bed, amb: AMB }); let T = P.bodyEnd; if (credit !== 'none' && !f.noEnd) { P.cards.push({ a: T, b: T + 4, type: 'end', title: f.title?.[0], who: mode === 'journey' ? (st.name ? st.name + ' · ' : '') + '我的故事' : f.title ? f.who || '' : undefined, en: f.title?.[1] }); P.segs.push({ ...P.segs.at(-1), a: T, b: T + 4, cut: 'dip', under: true, ...(P.segs.at(-1).shot ? { s0: .985, s1: 1 } : { s0: P.segs.at(-1).s1 - .05, s1: P.segs.at(-1).s1 }) }); T += 4; } P.fin(T); P.enLines = null; P.hero = f.hero;
  } else {
    const poem = Object.values(book.poems).find((p) => p.cine === id) || null, script = SCRIPTS[id], tl = await json(`audio/cine/${id}.json`); if (!tl) throw new Error('缺少时间轴 ' + id);
    const narr = mode === 'explain' ? await narrOf(`${id}_${L}`) : null; P = plan({ id, mode, lang, rec, level, stems, tl, poem, script, narr, py: PINYIN[id], music: M?.music?.[script?.music || 'title'] }); P.enLines = tl.en; P.poem = poem; P.tl = tl;
    if (credit === 'none' && mode !== 'poem') { const e = P.cards.findLast((c) => c.type === 'end'); if (e) { P.cards.splice(P.cards.indexOf(e), 1); P.dur = e.a + .8; P.segs = P.segs.filter((s) => s.a < P.dur); P.segs.at(-1).b = P.dur; } }
    if (credit && credit !== 'none' && mode === 'poem' && poem) { const D = P.dur; P.cards.push({ a: D, b: D + 3.6, type: 'end' }); P.segs.push({ a: D, b: D + 3.6, s0: D - .06, s1: D - .02, under: true }); P.dur = D + 3.6; }
  }
  if (arr !== 'film') { P.tracks = P.tracks.filter((t) => t.bus !== 'bed'); const m = M?.music?.[arr]; if (arr !== 'none' && m) P.tracks.push({ url: `audio/music/${arr}.mp3`, at: 0, off: m.loopStart || 0, dur: P.dur, gain: .62, loop: m.loopEnd ? [m.loopStart || 0, m.loopEnd] : [0, 0], fi: 1, fo: 3, bus: 'bed' }); P.premixed = false; }
  P.vol = vol; for (const c of P.cards) if (c.type === 'end') { c.credit = credit; c.creditSub = creditSub; }
  P.py = PINYIN[P.id]; P.srtCaps = P.caps || P.tl.lines.map((l, i) => ({ a: l.start, b: Math.min(l.end + 2.4, P.tl.lines[i + 1]?.start - .1 || 1e9), zh: P.poem?.lines[l.i], en: P.poem?.en[l.i], py: P.py?.[l.i] })); P.srt = (m) => srt(P.srtCaps, m); return P;
}
const PU = ['uLine', 'uGrain', 'uVig', 'uFade', 'uWarp', 'uSat', 'uCon', 'uDrunk', 'uBloom'];
/** quality：1 = 与游戏相同；8/16… = 影片画质，每帧叠这么多次（快门拖影、柔影、边缘细分） */
export async function openEdit({ rec, level, arr, vol, renderer, w, h, samples = 4, shadow = 2048, book, id, mode = 'poem', lang = 'zh', subs = 'both', subSize = 1, body = 'm', st, credit, creditSub, hero = true, quality = 1, fps = 24, mobile, onNote }) {
  const P = await makePlan({ book, id, mode, lang, rec, level, arr, vol, st, credit, creditSub }); await fontSlices(...slicesOf(JSON.stringify([P.segs.map((s) => s.shot), P.caps, P.cards], (k, v) => k[0] === '_' ? undefined : v)), 'latin'); const post = new Post(renderer); post.resize(w, h, samples); const U = post.u, keep0 = snapG(), v = w < h; const cards = new Map(), stages = new Map(); let act = null, stu = null;
  const snapU = () => Object.fromEntries(PU.map((k) => { const x = U[k].value; return [k, x?.clone ? x.clone() : x]; })), setU = (o) => { for (const k in o) U[k].value?.copy && o[k]?.isVector4 ? U[k].value.copy(o[k]) : U[k].value = o[k]; }; const U0 = snapU();
  const zone = v ? [0, -.30] : [.30, 0]; // 讲解卡在一侧时，画面主体让到另一侧
  const hook = (S) => { if (P.caps) { S.capL = P.caps.filter((c) => !c.hide); if (S.captions) S.captions.all = true; }
    S.after = () => { const s = E.seg, T = E.T; if (!s) return; if (S.tt && !s.title) S.tt.forEach((x) => { x.m.visible = false; }); if (P.mode === 'poem') return; if (S.captions && !P.caps) return;
      let k = 0; const i = P.segs.indexOf(s), n = P.segs[i + 1]; if (s.cut === 'dip' && i) k = Math.max(k, 1 - (T - s.a) / .32); if (n?.cut === 'dip') k = Math.max(k, 1 - (s.b - T) / .26); S.veil = 0; if (k > 0) { const f = U.uFade.value, q = io(k), c = P.dark ? [.03, .03, .045] : [.937, .902, .824]; S.veil = q; if (S.ext === 'none' && S.board) S.board.m.material.opacity = 1 - q; if (q > f.w) f.set(c[0], c[1], c[2], q); } if (s.cut === 'flash') { const q = 1 - (T - s.a) / .16; if (q > 0) { const f = U.uFade.value; if (q * .5 > f.w) f.set(.02, .02, .03, q * .5); } } if (s.card || s.under) { U.uBloom.value *= .6; } }; return S; };
  const enter = (k) => { if (act === k) return; if (act !== null && stages.has(act)) { const o = stages.get(act); o.g = snapG(); o.u = snapU(); } cards.forEach((c) => c.dispose()); cards.clear(); const n = stages.get(k); restG(n.g); setU(n.u); act = k; };
  const build = async (k) => { const was = act !== null && stages.has(act) ? [snapG(), snapU()] : null; restG(keep0); setU(U0); let S; if (k === '_set') { stu ||= makeTheatre({ book, hero: P.hero || st?.hero || `player_${body}`, noHero: !hero, shadow, mobile }); S = new Stage({ renderer, w, h, shadow: 256, subs: subs === 'none' ? 'none' : subs, subSize, post, noHero: !hero }); S.body = body; await S.init({ id: '_theatre', create: stu.def.create }, null, { duration: P.dur, lines: [], cues: [], t: [P.srtCaps, P.segs.map((s) => { const b = s.shot && kindOf(s.shot); return b ? s.shot[b] : 0; })] }); S.frameless = 1; } else S = await openStage({ renderer, w, h, samples, shadow, id: k, book, body, subs: subs === 'none' ? 'none' : subs, subSize, post, noHero: !hero, F: st?.flags }); stages.set(k, { S: hook(S), g: snapG(), u: snapU() }); if (was) { restG(was[0]); setU(was[1]); } return S; };
  const srcOf = (s) => s.shot ? '_set' : s.film || P.id, segAt = (T) => { const i = P.segs.findIndex((q) => T >= q.a && T < q.b); return i < 0 ? P.segs.length - 1 : i; };
  const lack = (s) => !stages.has(srcOf(s)) || s.shot && !stu.ready(s.shot);
  const get = async (s) => { const k = srcOf(s); if (!stages.has(k)) { for (const o of stages.keys()) if (stages.size > 2 && o !== act && o !== '_set' && o !== P.id) { stages.get(o).S.dispose(); stages.delete(o); } await build(k); } if (s.shot && !stu.ready(s.shot)) { const g = snapG(), u = snapU(); await stu.prepare(s.shot); restG(g); setU(u); } };
  let q = Promise.resolve(); const line = (f) => { const p = q.then(f); q = p.catch(() => { }); return p; };
  let acc = null; const accum = () => { if (acc) return acc; const o = { type: THREE.HalfFloatType, depthBuffer: false }, a = new THREE.WebGLRenderTarget(w, h, { depthBuffer: true }), b = new THREE.WebGLRenderTarget(w, h, o), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', add = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { t: { value: a.texture }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(pow(texture2D(t,u).rgb,vec3(2.2))*k,k);}' }), out = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: b.texture } }, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){gl_FragColor=vec4(pow(max(texture2D(t,u).rgb,0.),vec3(1./2.2))+(h(gl_FragCoord.xy)-.5)/255.,1.);}' }), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add); m.frustumCulled = false; sc.add(m); return acc = { a, b, sc, cam, add, out, m, dispose() { a.dispose(); b.dispose(); add.dispose(); out.dispose(); m.geometry.dispose(); } }; };
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const E = { P, dur: P.dur, w, h, seg: null, T: 0, get S() { return stages.get(act)?.S || stages.values().next().value?.S; }, quality,
    /** 备料：当前镜头没齐就等，下一个镜头提前备。返回 null = 不用等 */
    prepare(T, ahead = true) { const i = segAt(T), s = P.segs[i]; if (lack(s)) { onNote?.('搭景'); return line(() => get(s)); } const n = P.segs[i + 1]; if (ahead && n && T > s.b - 2 && lack(n) && !n._p && (srcOf(n) !== '_set' || !n.shot.set || srcOf(s) !== '_set')) { n._p = 1; line(() => get(n)).finally(() => { n._p = 0; }); } return null; },
    draw(T, target, j) {
      const i = segAt(T), s = E.seg = P.segs[i], k = s.hold ? 0 : (T - s.a) / (s.b - s.a), t = s.s0 + (s.s1 - s.s0) * k; enter(srcOf(s)); const S = stages.get(act).S; S.jit = j || null; S.ext = null; if (s.shot) S.shot = { spec: s.shot, u: t, d: s.b - s.a };
      let p = 0; if (s.panel) p = io((T - s.a) / .9); else if (P.segs[i - 1]?.panel && s.cut === 'cut') p = 1 - io((T - s.a) / .6); S.off = p ? [zone[0] * p, zone[1] * p] : null; S.capT = P.caps ? T : undefined; if (S.captions) S.captions.base = undefined;
      for (const c of P.cards) { const on = T >= c.a && T < c.b; let q = cards.get(c); if (on && !q) cards.set(c, q = makeCard(S, c, { poem: P.poem || {}, py: P.py, mode: subs, k: subSize > 1 ? 1.08 : 1 })); if (on) q.update(T); else if (q) { q.dispose(); cards.delete(c); } }
      S.frame(s.shot ? T : t, target); },
    frame(T, N = E.quality) {
      T = Math.min(T, P.dur - .001); E.T = T; if (N <= 1) { E.draw(T, null); return; } const A = accum(), s = P.segs[segAt(T)], sh = .5 / fps, r = renderer, ac = r.autoClear; r.setRenderTarget(A.b); r.setClearColor(0, 0); r.clear(); for (let n = 0; n < N; n++) { const x = halton(n + 1, 2) - .5, y = halton(n + 1, 3) - .5, a = n * 2.39996, R = Math.sqrt((n + .5) / N); E.draw(Math.min(s.b - .0005, T + sh * (n + .5) / N), A.a, [x, y, Math.cos(a) * R, Math.sin(a) * R]); A.add.uniforms.k.value = 1 / N; A.m.material = A.add; r.autoClear = false; r.setRenderTarget(A.b); r.render(A.sc, A.cam); r.autoClear = ac; } A.m.material = A.out; r.setRenderTarget(null); r.render(A.sc, A.cam); E.T = T; },
    srt: (m) => P.srt(m === 'none' ? 'both' : m || subs), async dispose() { await q; cards.forEach((c) => c.dispose()); stages.forEach((o) => o.S.dispose()); stages.clear(); acc?.dispose(); for (const k of ['rt', 'b1', 'b2']) post[k]?.dispose(); restG(keep0); } };
  await get(P.segs[0]); enter(srcOf(P.segs[0])); return E;
}
export { G };
