// 玩法「对壁」：他背对着墙，朝窗外看，看见什么说什么；你在墙上把那几个字找出来，指给他。
// 摇杆在字上一格一格地走（右边是第一行），按一下就是指。最后一回他不说话了，随你指哪个。
import { THREE, Layer, clamp } from '../_kit.js';
import { POEM, SM, X as BX, Y0 as BY, at } from './bi.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Q = [
  { shot: 'cloud view', fog: .5, li: '那边。白的，一大块，走得比船慢。', to: [3, 0], ok: (i, j) => i === 3 && j < 2, yes: ['“白云千载空悠悠”。', '……他也看见它走得慢。'] },
  { shot: 'trees view', fog: .42, li: '对岸。一棵一棵的，数得清。', to: [4, 5], ok: (i, j) => i === 4 && j > 1, yes: ['“历历汉阳树”。', '历历。他数过了！'] },
  { shot: 'isle view', fog: .42, li: '江心那块地。绿得像刚洗过。', to: [5, 1], ok: (i) => i === 5, me: '（“春草”。我背的是“芳草”。）', yes: ['“春草萋萋鹦鹉洲”。', '草也没了。'] },
  { shot: 'pillar view', fog: .6, li: '不看外头了。看屋里。这根柱子，这个顶。', to: [1, 5], ok: (i, j) => i === 1 && j > 3, yes: ['“此地空余黄鹤楼”。', '他连楼也没放过。'] },
  { shot: 'water view', fog: .62, li: '水上那一层灰的。那不是雾，是烟。', to: [7, 0], ok: (i, j) => i === 7 && j < 3, yes: ['“烟波江上”。', '他就不能给人留一样？'] },
];
const NO = ['不是那个。……那个也好。', '不是。你别念出声！', '你指到哪儿去了？'], NUM = '一二三四五六七八';
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, f = g.state.flags, L = new Layer(ctx), port = () => w.camera.aspect < 1, me = player.actor; player.lock(true); me.g.visible = false; css();
  let k = -1, i = 0, j = 0, st = 'look', t = 0, rep = 0, wrong = 0, miss = 0, lose = g.autoLose ? 2 : 0, last = '', T = 0, done; const end = new Promise((r) => { done = r; }), bu = f.hh_bu;
  const ring = new THREE.Mesh(new THREE.RingGeometry(.155, .182, 30).rotateY(-Math.PI / 2), w.rawMat({ transparent: true, side: THREE.DoubleSide, uniforms: { uK: { value: 0 } }, vert: 'void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mv=viewMatrix*w;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'uniform float uK;void main(){float n=texture2D(uNoise,vWP.zy*1.7).r;gl_FragColor=vec4(mix(vec3(.66,.2,.13),vec3(.9,.35,.2),uK),smoothstep(.2,.42,n)*.95);}' })); ring.renderOrder = 9; ring.visible = false; w.add(ring);
  const dots = new THREE.Group(); w.add(dots); const read = L.add('hh-read'); read.style.opacity = 0; const say = (who, s, ms = 2400, y = .2) => { const o = L.say(who, (who === 'li' ? '李白：' : who === 'jiang' ? '泥水匠：' : '') + s, { ms, kind: who === 'me' ? 'think' : '' }); o.screen = (W, H) => [W / 2, H * y]; L.place(o); };
  const wall = (cut) => { const q = at(i, j), p = port(); w.shot(V(p ? BX - 3.3 : -4.35, BY + 1.2, p ? clamp(-2, 2, q.z) : q.z * .1), V(BX, BY + (p ? 1.05 : 1.12), p ? clamp(-2, 2, q.z) : q.z * .1), p ? 46 : 39, 6); if (cut) w.cut(); };
  const spell = () => { const s = i + ',' + j; if (s === last) return; last = s; const q = at(i, j); ring.position.set(BX - .03, q.y, q.z); read.replaceChildren(...[...POEM[i]].map((c, n) => { const b = document.createElement('b'), gap = !i && (n === 4 || n === 5); b.textContent = gap ? (SM[bu]?.[n - 4] || '□') : c; if (n === j) b.className = 'on'; return b; })); };
  const next = () => { k++; miss = 0; t = 0; if (k >= Q.length) { st = 'free'; w.peek(.95); wall(1); spell(); ring.visible = true; read.style.opacity = 1; say('me', '（他不说话了。手还抬着，像在等。）', 2600, .24); tipLow(L, '随你指一处', 5); ui.interact('指给他'); return; } const q = Q[k]; st = 'look'; ring.visible = false; read.style.opacity = 0; ui.interact(null); w.peek(q.fog); const s = w.shots[q.shot]; w.shot(V(...s[0]), V(...s[1]), port() ? s[2] * 1.35 : s[2], 6); w.cut(); say('li', q.li, 3300, .2); };
  const find = () => { st = 'find'; t = 0; wall(1); spell(); ring.visible = true; read.style.opacity = 1; ui.interact('指给他'); if (!k) tipLow(L, input.touch ? '推杆在墙上找字，按圆钮指给他' : '用方向键（W A S D）在墙上找字，按 E 指给他', 7); ui.goal?.('墙上哪几个字，说的是它', null); };
  const hit = () => { const a = at(i, j), d = new THREE.Mesh(new THREE.CircleGeometry(.03, 14).rotateY(-Math.PI / 2), w.paintMat({ color: '#a93a28', line: 0 })); d.position.set(BX - .02, a.y, a.z + .19); dots.add(d); g.audio.sfx('knock', .5); };
  const point = () => {
    if (st === 'free') { hit(); st = 'end'; t = 0; f.hh_zhi = i + ',' + j; const guan = i === 6; if (guan) f.hh_yan = true; const s = guan ? '……' : i === 7 && j === 6 ? '“愁”。末一个字，也叫他用了。' : !i && (j === 4 || j === 5) ? '那两个没了。你指没了的给我看？' : '这个也好。每一个都好。'; say('li', s, 2200); if (guan) setTimeout(() => L.el.isConnected && say('li', '你眼睛真毒。', 2300), g.fast ? 1 : 2100); return; }
    const q = Q[k]; if (q.ok(i, j)) { hit(); st = 'yes'; t = 0; ui.interact(null); say('li', q.yes[0], 2100); if (q.me) say('me', q.me, 2600, .74); setTimeout(() => L.el.isConnected && k < Q.length && say('li', q.yes[1], 2300), g.fast ? 1 : 1900); return; }
    wrong++; miss++; g.audio.sfx('step_pebble', .4); if (!i && (j === 4 || j === 5)) say('jiang', '那两个没了。喝了。', 2200); else say('li', NO[(wrong - 1) % 3], 2000); if (miss === 2) setTimeout(() => L.el.isConnected && st === 'find' && say('me', `（从右往左，第${NUM[q.to[0]]}行。）`, 3200, .74), g.fast ? 1 : 2000);
  };
  const off = input.on('interact', () => { if (!g.auto && (st === 'find' || st === 'free') && t > .25) point(); });
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1) * (g.fast ? 8 : 1); t += dt; T += dt; L.update(dt); ring.material.uniforms.uK.value = .5 + .5 * Math.sin(T * 4);
    if (k < 0) { if (t > .3) next(); return; } if (st === 'look') { if (t > 3.2 || (t > 1 && input.buttons.has('interact') && !g.auto)) find(); return; } if (st === 'yes') { if (t > 4.3) next(); return; } if (st === 'end') { if (t > (f.hh_yan ? 4.6 : 2.8)) done(); return; }
    let mx = input.move?.x || 0, my = input.move?.y || 0; const to = k < Q.length ? Q[k].to : [6, 3]; if (g.auto) { if (lose && t > .5 && st === 'find') { lose--; t = 0; const [a, b] = [i, j]; i = 0; j = 4; spell(); point(); i = a; j = b; return; } mx = Math.sign(i - to[0]); my = mx ? 0 : Math.sign(j - to[1]); if (!mx && !my && t > .8) return point(); }
    if (Math.abs(mx) < .4 && Math.abs(my) < .4) rep = 0; else if ((rep -= dt) <= 0) { rep = .19; if (Math.abs(mx) >= Math.abs(my)) i = clamp(0, 7, i - Math.sign(mx)); else j = clamp(0, 6, j - Math.sign(my)); spell(); g.audio.sfx('ui_tap', .12); if (port()) wall(); }
    if (st === 'find' && t > 26 && !miss) { miss = 1; say('me', `（从右往左，第${NUM[to[0]]}行。）`, 3200, .74); }
  });
  try { await end; } finally { stop(); off?.(); ui.interact(null); L.dispose(); w.scene.remove(ring, dots); ring.geometry.dispose(); ring.material.dispose(); dots.children.forEach((d) => { d.geometry.dispose(); d.material.dispose(); }); w.api.fogback(); w.fogK = Math.max(w.fogK, .7); me.g.visible = true; player.lock(false); }
  const a = +(f.hh_zhi || '6').split(',')[0]; return { result: 'win', stars: !wrong ? 3 : wrong < 4 ? 2 : 1, score: wrong, detail: [['替他找着', Q.length + ' 样'], ['指错', wrong + ' 回'], ['最后指的', '“' + POEM[a] + '”']] };
}
/** 操作提示放在气泡底下，竖屏也不叠在一起 */
export const tipLow = (L, s, sec) => { L.tip(s, sec); L._tip.classList.add('hh-tip'); };
export function css() { if (document.getElementById('hh-css')) return; const s = document.createElement('style'); s.id = 'hh-css'; s.textContent = `.hh-read{position:absolute;left:50%;bottom:max(11vh,76px);transform:translateX(-50%);display:flex;gap:min(.8vw,7px);padding:6px 18px;font-family:'EOT Kai',KaiTi,serif;font-size:clamp(20px,3.6vmin,32px);color:#f6eedd;background:radial-gradient(closest-side,rgba(28,24,21,.72),rgba(28,24,21,.46) 62%,transparent);transition:opacity .3s;white-space:nowrap}.hh-read b{font-weight:400;width:1.2em;text-align:center;opacity:.55}.hh-read b.on{opacity:1;color:#ffcf9a;border-bottom:2px solid #c8553a}.hh-eat{position:absolute;left:50%;bottom:max(12vh,84px);width:min(40vw,260px);height:7px;transform:translateX(-50%);background:rgba(244,236,214,.28);border-radius:4px;opacity:0;transition:opacity .2s}.hh-eat.in{opacity:1}.hh-eat i{position:absolute;inset:0;border-radius:4px;background:#f4ecd6;transform-origin:left}.hh-eat.ok i{background:#9fc28a}.md-tip.hh-tip{top:calc(29vh + 16px)}@media(max-width:560px){.hh-read{bottom:30vh}.hh-eat{bottom:33vh}}`; document.head.append(s); }
