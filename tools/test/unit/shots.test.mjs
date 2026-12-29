// 主线最要紧的几场戏，外加录像里出过毛病的几处：横屏竖屏各演一遍，说话的人得在画里、没被挡住，镜头不在墙里。
// 只搭场景不画（lib/stage3d.mjs、lib/shoot.mjs）；一章搭一次，横竖屏接着演，演完就放掉。第二章长安、第五章凤翔两座城最大（一座两三百兆），留给全量：npm run test:shots（全书每一个机位，十来分钟）。
import test, { after } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { close, ROOT } from '../lib/load.mjs'; import v8 from 'node:v8'; import vm from 'node:vm'; import { makeGame, enter, leave } from '../lib/stage3d.mjs'; import { shoot } from '../lib/shoot.mjs';
after(async () => { await close(); setTimeout(() => process.exit(), 50).unref?.(); });
const BOAT = ['panel river', 'warp libai boat_b', 'warp boatman boat_c', 'warp player boat', 'pose libai sit'], S = [
  // [章, 开头的节点, 旗, 先做的命令, 只跑动作（上手小动作的 id）]
  ['ch1', ['ch1_meet'], {}], ['ch3', ['ch3_confide'], {}], ['ch4', ['ch4_pawn'], { c4_met_dufu: true }], ['ch4', ['ch4_go'], { c4_met_dufu: true, parting: 'told' }, ['warp libai sm_r', 'warp dufu sm_l', 'warp player shimen']],
  ['ch6', ['ch6_haul'], { c6_boarded: true }, BOAT], ['ch6', ['ch6_echo'], { c6_boarded: true, c6_night: true, c6_met: true, fog_line: 'huangniu' }],
  ['fengqiao', ['fq_start'], {}], // 夜航船上：船帮半人高，光查头查不出来
  ['ch7', ['ch7_table'], { banquet: true, c7_gone: true, gongyue: true }], ['ch7', ['ch7_final'], { c7_gone: true, c7_dawn: true }],
  ['ch6', ['ch6_n_tea'], { c6_met: true, c6_match: true }], ['ch6', [], { t_c6_slide: true }, [], ['c6_slide', 'c6_climb']], // 矮棚檐底下；城头翻墙，旗子挡人
];
const faces = fs.readdirSync(path.join(ROOT, 'public/assets/art/face')).filter((f) => /_normal\.webp$/.test(f)).map((f) => f.replace('_normal.webp', '')); const warn = console.warn; console.warn = (...a) => /cam\?|missing node/.test(a.join(' ')) && warn(...a);
v8.setFlagsFromString('--expose_gc'); globalThis.gc ||= vm.runInNewContext('gc'); const N = { 横屏: 0, 竖屏: 0 }; let g;
for (const ch of [...new Set(S.map((s) => s[0]))]) test(`${ch}：说话的人都在画里`, { timeout: 300000 }, async () => {
  g ||= await makeGame(); g.ui.portrait = async (id) => faces.includes(id) ? 'x' : null; const L = S.filter((s) => s[0] === ch); await enter(g, ch, { flags: { ...L[0][2] } }); const st0 = JSON.stringify(g.state), at0 = [...g.world.actors.values()].map((a) => [a, a.pos.clone(), a.yaw, a.basePose]), now = [];
  for (const [nm, w, h] of [['横屏', 1280, 720], ['竖屏', 390, 844]]) for (const [, nodes, flags, pre = [], touch] of L) {
    for (const k of ['camTo', 'twoShot', 'cmd']) delete g[k]; g.w = g.root.clientWidth = w; g.h = g.root.clientHeight = h; g.world.camera.aspect = w / h; g.world.follow(); g.state = JSON.parse(st0); g.state.flags = { ...flags }; for (const [a, p, y, b] of at0) { a.path = null; a.pos.copy(p); a.yaw = a.targetYaw = y; a.setPose(b); } g.speaker = g.talkTo = null; g.camManual = false; await g.sync();
    for (const c of pre) { const a = c.split(' '); await g.cmd(a[0], a.slice(1), a.slice(1).join(' ')); } for (let i = 0; i < 4; i++) g.frame(.1); g._touch0 ||= g._touch?.list; if (g._touch) g._touch.list = touch ? g._touch0.filter((e) => touch.includes(e.id)) : g._touch0;
    const r = await shoot(g, { w, h, seed: 7, faces, curious: 0, ms: 60000, nodes, touch: !!touch }); N[nm] += r.out.length; for (const x of r.notes) now.push(`${nm} ${ch} ${nodes} ${x}`); for (const x of r.out) for (const e of x.err) now.push(`${nm} ${ch} ${x.n} [${x.cam}] ${e.join('：')}「${x.t}」`); }
  g._touch0 = null; await leave(g); if (process.env.V) console.log(ch, N, Object.values(process.memoryUsage()).map((x) => x / 1e6 | 0).join('/'), process.cpuUsage().user / 1e6 | 0); assert.ok(now.length <= 2, now.length + ' 处：\n' + now.join('\n'));
});
test('真走到了：横屏竖屏都够一百三十句', () => { assert.ok(N.横屏 > 130 && N.竖屏 > 130, JSON.stringify(N)); });
