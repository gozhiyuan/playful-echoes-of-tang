// 手柄：转成游戏已经认得的键（所以菜单、小玩法、写诗都不用另改），摇杆直接给走路和镜头。
// 键位按标准映射：A 说话/确定　B 返回　X 入神　Y 行卷　LB 舆图　RB 跑（按住）　按下左摇杆 跑/走切换　RT 揭（按住）
const BTN = { 0: 'KeyE', 1: 'Escape', 2: 'KeyQ', 3: 'KeyB', 4: 'KeyM', 5: 'ShiftLeft', 7: 'KeyF', 9: 'Escape', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' };
const KEY = { ShiftLeft: 'Shift', Escape: 'Escape', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight' };
const send = (t, code) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(t, { code, key: KEY[code] || code.slice(3).toLowerCase(), bubbles: true, cancelable: true }));
/** 摇杆：圆形死区（斜推不会被“吸”到正方向），再加一点曲线，轻推更细 */
export const stick = (x = 0, y = 0, z = .16, pow = 1.3) => { const l = Math.hypot(x, y); if (l < z) return [0, 0]; const k = Math.min(1, (l - z) / (.95 - z)) ** pow / l; return [x * k, y * k]; };
/** input = 界面层的 Input；返回停止函数 */
export function startPad(input) {
  if (!navigator.getGamepads) return () => 0; let on = false, raf = 0, was = {}, nav = 0, last = 0, tog = false;
  const tick = (t) => {
    raf = on ? requestAnimationFrame(tick) : 0; const f = Math.min(3, (t - last) / 16.7 || 1); last = t; const p = [...navigator.getGamepads()].find((q) => q?.connected && q.mapping === 'standard') || [...navigator.getGamepads()].find((q) => q?.connected); if (!p) return;
    for (const i in BTN) { const d = !!p.buttons[i]?.pressed; if (d !== !!was[i]) { was[i] = d; send(d ? 'keydown' : 'keyup', BTN[i]); } }
    const [x, y] = stick(p.axes[0], p.axes[1]), [lx, ly] = stick(p.axes[2], p.axes[3], .14, 1.7), l3 = !!p.buttons[10]?.pressed; if (l3 && !was.l3) { tog = !tog; if (!tog) input.buttons.delete('run'); } was.l3 = l3; if (tog) { if (x || y) input.buttons.add('run'); else { tog = false; input.buttons.delete('run'); } }
    if (input.blocked) { /* 菜单里：摇杆当方向键，推住会连发 */ const c = Math.abs(x) > .6 ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : Math.abs(y) > .6 ? (y > 0 ? 'ArrowDown' : 'ArrowUp') : ''; if (!c) nav = 0; else if (t > nav) { nav = t + (nav ? 140 : 380); send('keydown', c); send('keyup', c); } was.st = 0; }
    else if (x || y || was.st) { input._stick.x = x; input._stick.y = -y; was.st = x || y ? 1 : 0; }
    if (lx || ly) { input.look.dx += lx * 13 * f; input.look.dy += ly * 9 * f; } // 按时间算，高刷屏不会转得更快
  };
  const go = () => { on = true; raf ||= requestAnimationFrame(tick); }, off = () => { on = [...navigator.getGamepads()].some((q) => q?.connected); };
  addEventListener('gamepadconnected', go); addEventListener('gamepaddisconnected', off); if ([...navigator.getGamepads()].some((q) => q?.connected)) go();
  return () => { on = false; cancelAnimationFrame(raf); removeEventListener('gamepadconnected', go); removeEventListener('gamepaddisconnected', off); };
}
