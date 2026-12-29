// 剧本让玩家自己走的那几步（@goto me 某处 &）还没走完，玩家就按了方向键：两股劲不许对拉（第四章外篇院门口出过，人钉在门槛上）。长卷、三维一条规矩
import { test, after } from 'node:test'; import assert from 'node:assert/strict'; import { load, close } from '../lib/load.mjs';
const { Game } = await load('/src/engine/game.js'), { Illus } = await load('/src/engine/scroll/illus.js'), { Actor } = await load('/src/engine/actors.js'), { LED } = await load('/src/engine/drive.js'); after(close);
const make = ({ scroll, rise, far = 60.4 }) => {
  const w = { scroll, time: 0, actors: new Map(), def: {}, cam: { yaw: 0 }, heightAt: () => .95, tryMove: (p, dx, dz) => { p.x += dx; p.z += dz; return true; }, here: () => true, onDeck: () => false }, p = scroll ? new Illus('player', 'me', w) : new Actor('player', 'me');
  p.play = () => {}; p.pos.set(62.2, rise ? 2.35 : .95, .1); p.speed = 1.8; p.walk([[far, .1]]); if (rise) p.rise = [62.2, 2.35, far, .95, -4.6, 0];
  const g = Object.create(Game.prototype); Object.assign(g, { world: w, pl: p, audio: { sfx() {} }, save() {}, saveT: 0 }); w.app = g; return { w, p, g };
};
/** 往右按。tap：跟走查的机器人一样，按 0.2 秒歇 0.15 秒 */
const push = ({ w, p, g }, T, tap) => { const at = []; for (let t = 0; t < T; t += 1 / 60) { w.time += 1 / 60; g.movePlayer(1 / 60, { move: { x: !tap || t % .35 < .2 ? 1 : 0, y: 0 }, buttons: new Set() }); p.update(1 / 60, w); at.push(p.pos.x); } return at; };
for (const scroll of [true, false]) test((scroll ? '长卷' : '三维') + '平地：一按就归玩家，不往回扯', () => { for (const tap of [0, 1]) { const s = make({ scroll }), at = push(s, 1.5, tap); assert.ok(!s.p.path && at.at(-1) > 63, 'x=' + at.at(-1)); assert.ok(Math.min(...at) > 62.1, '往回扯了 ' + Math.min(...at)); } });
test('长卷台阶上：先走完那几步，再听使唤', () => { for (const tap of [0, 1]) { const s = make({ scroll: true, rise: 1 }); push(s, 6, tap); assert.ok(!s.p.path && !s.p.rise && Math.abs(s.p.pos.y - .95) < .01 && s.p.pos.x > 63, `x=${s.p.pos.x} y=${s.p.pos.y}`); } });
test('长卷台阶上：走不到也放手', () => { const s = make({ scroll: true, rise: 1, far: 0 }); push(s, LED + .1); assert.ok(!s.p.path && !s.p.rise); const x = s.p.pos.x; push(s, .5); assert.ok(s.p.pos.x > x + .8 && Math.abs(s.p.pos.y - .95) < .01, `x=${s.p.pos.x} y=${s.p.pos.y}`); assert.ok(LED <= 3); });
