// 手机上跑不顺时自己让一让。先降清晰度，再少画远处的零碎、影子隔几帧画一次，最后才关掉平滑和光晕。
// 有的手机（省电模式）本来就封在每秒三十帧：连让三级都没快起来，就退回去，不白白糊了画面。
export const STEPS = [
  { scale: .8 },
  { scale: .68 },
  { scale: .68, sh: 3, cap: 32e4 },
  { scale: .56, sh: 3, cap: 32e4 },
  { scale: .5, sh: 3, cap: 32e4, plain: 1 },
  { scale: .5, sh: 4, cap: 22e4, plain: 1 },
];
const N = 60, SLOW = 26; // 每六十帧算一回；慢过 26 毫秒（不到三十八帧）就让一级
export class Pace {
  constructor() { this.at = 0; this.reset(); this.log = []; this.held = 0; }
  reset() { this.n = 0; this.sum = 0; this.max = 0; }
  /** 每帧叫一次。要换级时返回新的那一级，否则返回 null */
  tick(ms) {
    if (!(ms > 0) || ms > 400) return null; this.n++; this.sum += ms; this.max = Math.max(this.max, ms); if (this.n < N) return null;
    const m = this.ms = this.sum / this.n; this.worst = this.max; this.reset(); if (this.skip) { this.skip = 0; return null; } // 刚换过级，头一轮不作数
    if (this.held) { if (m < this.held * 1.25) return null; this.held = 0; this.log = []; }
    if (m <= SLOW) { this.log = []; return null; }
    this.log.push([this.at, m]); const L = this.log, a = L.at(-4); if (a && m > a[1] * .95) { this.held = m; this.log = []; return this.go(a[0]); }
    return this.at < STEPS.length - 1 ? this.go(this.at + 1) : null;
  }
  go(i) { if (i === this.at) return null; this.at = i; this.skip = 1; return STEPS[i]; }
}
