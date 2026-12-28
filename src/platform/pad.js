// 手柄：转成游戏已经认得的键（所以菜单、小玩法、写诗都不用另改），摇杆直接给走路和镜头。
// 键位按标准映射：A 说话/确定　B 返回　X 入神　Y 行卷　LB 舆图　RB 跑　RT 揭（按住）
const BTN = { 0: 'KeyE', 1: 'Escape', 2: 'KeyQ', 3: 'KeyB', 4: 'KeyM', 5: 'ShiftLeft', 7: 'KeyF', 9: 'Escape', 12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight' };
const KEY = { ShiftLeft: 'Shift', Escape: 'Escape', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight' };
const send = (t, code) => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(t, { code, key: KEY[code] || code.slice(3).toLowerCase(), bubbles: true, cancelable: true }));
const dead = (v) => Math.abs(v) < .18 ? 0 : (v - Math.sign(v) * .18) / .82;
/** input = 界面层的 Input；返回停止函数 */
export function startPad(input) {
  if (!navigator.getGamepads) return () => 0; let on = false, raf = 0, was = {}, nav = 0;
  const tick = (t) => {
    raf = on ? requestAnimationFrame(tick) : 0; const p = [...navigator.getGamepads()].find((q) => q?.connected && q.mapping === 'standard') || [...navigator.getGamepads()].find((q) => q?.connected); if (!p) return;
    for (const i in BTN) { const d = !!p.buttons[i]?.pressed; if (d !== !!was[i]) { was[i] = d; send(d ? 'keydown' : 'keyup', BTN[i]); } }
    const x = dead(p.axes[0] || 0), y = dead(p.axes[1] || 0);
    if (input.blocked) { /* 菜单里：摇杆当方向键，推住会连发 */ const c = Math.abs(x) > .6 ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : Math.abs(y) > .6 ? (y > 0 ? 'ArrowDown' : 'ArrowUp') : ''; if (!c) nav = 0; else if (t > nav) { nav = t + (nav ? 140 : 380); send('keydown', c); send('keyup', c); } was.st = 0; }
    else if (x || y || was.st) { input._stick.x = x; input._stick.y = -y; was.st = x || y ? 1 : 0; }
    input.look.dx += dead(p.axes[2] || 0) * 13; input.look.dy += dead(p.axes[3] || 0) * 9;
  };
  const go = () => { on = true; raf ||= requestAnimationFrame(tick); }, off = () => { on = [...navigator.getGamepads()].some((q) => q?.connected); };
  addEventListener('gamepadconnected', go); addEventListener('gamepaddisconnected', off); if ([...navigator.getGamepads()].some((q) => q?.connected)) go();
  return () => { on = false; cancelAnimationFrame(raf); removeEventListener('gamepadconnected', go); removeEventListener('gamepaddisconnected', off); };
}
