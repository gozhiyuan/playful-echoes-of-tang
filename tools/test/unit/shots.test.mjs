// 主线最要紧的十场戏，外加录像里出过毛病的几处：横屏竖屏各演一遍，说话的人得在画里、没被挡住，镜头不在墙里。
// 只搭场景不画（lib/stage3d.mjs、lib/shoot.mjs）。全书每一个机位：npm run test:shots（十来分钟）。
import test, { after } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
import { close, ROOT } from '../lib/load.mjs'; import { makeGame, enter } from '../lib/stage3d.mjs'; import { shoot } from '../lib/shoot.mjs';
after(async () => { await close(); setTimeout(() => process.exit(), 50).unref?.(); });
const BOAT = ['panel river', 'warp libai boat_b', 'warp boatman boat_c', 'warp player boat', 'pose libai sit'], S = [
  // [章, 开头的节点, 旗, 先做的命令, 只跑动作（上手小动作的 id）]
  ['ch1', ['ch1_meet'], {}], ['ch2', ['ch2_meet'], { c2_jug: true }], ['ch3', ['ch3_confide'], {}], ['ch4', ['ch4_pawn'], { c4_met_dufu: true }], ['ch4', ['ch4_go'], { c4_met_dufu: true, parting: 'told' }, ['warp libai sm_r', 'warp dufu sm_l', 'warp player shimen']],
  ['ch5', ['ch5_gate'], { c5_fourteen: true, c5_whistle_given: true, c5_met_xiaoman: true, c5_song: true, c4_look: true }], ['ch6', ['ch6_haul'], { c6_boarded: true }, BOAT], ['ch6', ['ch6_echo'], { c6_boarded: true, c6_night: true, c6_met: true, fog_line: 'huangniu' }],
  ['ch7', ['ch7_table'], { banquet: true, c7_gone: true, gongyue: true }], ['ch7', ['ch7_final'], { c7_gone: true, c7_dawn: true }],
  ['ch6', ['ch6_n_tea'], { c6_met: true, c6_match: true }], ['ch6', [], { t_c6_slide: true }, [], ['c6_slide', 'c6_climb']], // 矮棚檐底下；城头翻墙，旗子挡人
];
const faces = fs.readdirSync(path.join(ROOT, 'public/assets/art/face')).filter((f) => /_normal\.webp$/.test(f)).map((f) => f.replace('_normal.webp', '')); const warn = console.warn; console.warn = (...a) => /cam\?|missing node/.test(a.join(' ')) && warn(...a);
for (const [nm, w, h] of [['横屏', 1280, 720], ['竖屏', 390, 844]]) test(`${nm}：要紧的十场戏，说话的人都在画里`, { timeout: 600000 }, async () => {
  const g = await makeGame({ w, h }), bad = []; let n = 0; g.ui.portrait = async (id) => faces.includes(id) ? 'x' : null; for (const f of faces) await g.ui.portrait(f);
  for (const [ch, nodes, flags, pre = [], touch] of S) { for (const k of ['camTo', 'twoShot', 'cmd']) delete g[k]; await enter(g, ch, { flags: { ...flags } }); await g.sync(); for (const c of pre) { const a = c.split(' '); await g.cmd(a[0], a.slice(1), a.slice(1).join(' ')); } for (let i = 0; i < 4; i++) g.frame(.1); if (touch) g._touch.list = g._touch.list.filter((e) => touch.includes(e.id));
    const r = await shoot(g, { w, h, seed: 7, faces, curious: 0, ms: 60000, nodes, touch: !!touch }); n += r.out.length; for (const x of r.notes) bad.push(`${ch} ${nodes} ${x}`); for (const x of r.out) for (const e of x.err) bad.push(`${ch} ${x.n} [${x.cam}] ${e.join('：')}「${x.t}」`); }
  assert.ok(n > 150, `只走到 ${n} 句`); assert.ok(bad.length <= 2, bad.length + ' 处：\n' + bad.join('\n'));
});
