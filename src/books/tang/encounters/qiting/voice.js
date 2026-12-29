// 唱诗的人声：没有录音，现合成（锯齿波过三个共振峰，像一个“啊”字）。隔着屏风，听不清字，听得清调子和字数。
// 字按《集异记》通行本里唱的样子（跟诗人集子里的有出入，见 index.js 的 codex x_qt_yiwen）；王翰那一首按《全唐诗》。
// VO.sing(曲号, {from, char(i,字), line(i), end()}) 从第 from 句唱到底；VO.line(曲号, 第几句) 只唱一句，返回 Promise；VO.stop()。换成真录音：把 note 换掉，时间表不动。
export const SONGS = {
  han: { who: 'chl', by: 'ji1', lines: ['寒雨连江夜入吴', '平明送客楚山孤', '洛阳亲友如相问', '一片冰心在玉壶'], up: 0, tune: [[7, 9, 7, 5, 4, 2, 4], [2, 4, 7, 5, 4, 2, 0], [7, 9, 12, 9, 7, 9, 7], [9, 7, 5, 4, 2, 4, 0]] },
  qie: { who: 'gao', by: 'ji2', lines: ['开箧泪沾臆', '见君前日书', '夜台何寂寞', '犹是子云居'], up: -3, tune: [[4, 2, 0, 2, -1], [0, 2, 4, 2, 0], [4, 5, 4, 2, 0], [2, 0, -1, -3, -3]] },
  zhou: { who: 'chl', by: 'ji3', lines: ['奉帚平明金殿开', '强将团扇共徘徊', '玉颜不及寒鸦色', '犹带昭阳日影来'], up: 2, tune: [[4, 5, 7, 9, 7, 5, 7], [9, 7, 5, 7, 5, 4, 2], [7, 9, 12, 11, 9, 7, 9], [7, 5, 4, 5, 4, 2, 0]] },
  pu: { who: null, by: 'yue', nan: true, title: '凉州词', lines: ['葡萄美酒夜光杯', '欲饮琵琶马上催', '醉卧沙场君莫笑', '古来征战几人回'], up: 0, tune: [[0, 4, 7, 7, 9, 7, 12], [12, 9, 7, 9, 7, 4, 7], [7, 9, 12, 12, 9, 7, 9], [7, 4, 7, 5, 4, 2, 0]] },
  he: { who: 'zhi', by: 'shuang', title: '凉州词', lines: ['黄河远上白云间', '一片孤城万仞山', '羌笛何须怨杨柳', '春风不度玉门关'], up: 4, tune: [[0, 4, 7, 9, 12, 14, 12], [12, 9, 7, 9, 12, 9, 7], [7, 9, 12, 14, 12, 9, 11], [12, 9, 7, 5, 4, 2, 0]] },
};
/** 第 i 个字唱多长：七言在第四、第七字拖，五言在第二、第五字拖 */
export const beat = (n, i) => (i === n - 1 ? 1.5 : i === (n === 7 ? 3 : 1) ? .92 : .5);
export const lineLen = (id) => { const n = [...SONGS[id].lines[0]].length; let s = 0; for (let i = 0; i < n; i++) s += beat(n, i); return s + .35; };
export function voice(w, game) {
  const P = { on: false, vol: 1 }; let q = [], t = 0, cb = {}, out = null, oc = null, live = [];
  const ac = () => (game.audio.gS && game.audio.ctx?.state === 'running' && !game.paused ? game.audio.ctx : null);
  const bus = (c) => { if (oc === c) return out; oc = c; out = c.createGain(); out.gain.value = .5; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; out.connect(lp); lp.connect(game.audio.gS); return out; };
  const note = (semi, dur, v, nan, slideTo) => {
    const c = ac(); if (!c) return; const b = bus(c), at = c.currentTime + .02, f = (nan ? 146.8 : 329.6) * 2 ** (semi / 12), o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), vib = c.createOscillator(), vg = c.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; for (const x of [o, o2]) { x.frequency.setValueAtTime(f * .97, at); x.frequency.linearRampToValueAtTime(f, at + .07); if (slideTo != null) x.frequency.linearRampToValueAtTime(f * 2 ** ((slideTo - semi) / 12), at + dur * .55); vg.connect(x.frequency); }
    vib.frequency.value = 5.3; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(f * (dur > .7 ? .013 : .004), at + Math.min(dur, .5)); vib.connect(vg); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(v, at + .06); g.gain.setTargetAtTime(v * .7, at + .1, .2); g.gain.setTargetAtTime(.0001, at + dur * .82, dur * .09);
    for (const [ff, q0, k] of nan ? [[620, 5, 1], [1080, 7, .6], [2400, 9, .18]] : [[850, 5, 1], [1250, 7, .7], [2900, 9, .22]]) { const bp = c.createBiquadFilter(), bg = c.createGain(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q0; bg.gain.value = k; o.connect(bp); bp.connect(bg); bg.connect(g); } const tg = c.createGain(); tg.gain.value = .16; o2.connect(tg); tg.connect(g); g.connect(b); for (const x of [o, o2, vib]) { x.start(at); x.stop(at + dur + .25); } live.push(g); if (live.length > 6) live.shift();
  };
  P.stop = () => { P.on = false; q = []; const c = game.audio.ctx; if (c) for (const g of live) try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(.0001, c.currentTime, .05); } catch { } live = []; const e = cb.stop; cb = {}; e?.(); };
  P.sing = (id, o = {}) => { P.stop(); const s = SONGS[id]; cb = o; q = []; let at = .05; s.lines.forEach((l, li) => { if (li < (o.from || 0) || li > (o.to ?? 3)) return; const cs = [...l]; cs.forEach((ch, i) => { const d = beat(cs.length, i); q.push({ at, d, ch, li, i, last: i === cs.length - 1, semi: s.tune[li][i] + s.up, nx: i === cs.length - 1 ? s.tune[li][i] + s.up - 2 : null, nan: s.nan }); at += d; }); at += .35; }); P.on = true; P.id = id; P.vol = o.vol ?? 1; t = 0; P.left = at; P.len = at; };
  P.line = (id, i, { vol = 1, fast } = {}) => new Promise((r) => { if (fast) return r(); let ok = 0; const fin = () => { if (!ok) { ok = 1; r(); } }; P.sing(id, { from: i, to: i, vol, end: fin, stop: fin }); });
  w.onUpdate((_, dt) => {
    if (!P.on || game.paused) return; t += Math.min(dt, .12); P.left = P.len - t; while (q.length && q[0].at <= t) { const n = q.shift(); note(n.semi, n.d, .55 * P.vol, n.nan, n.nx); cb.char?.(n); if (n.last) cb.line?.(n.li); }
    if (!q.length && t >= P.len) { const e = cb.end; P.on = false; cb = {}; e?.(); }
  });
  return P;
}
