// 丝绸人（Silk 3.2 一路的模型）：脸是形态键（眨、笑、愁、说），坐跪的衣摆也是形态键，手指有骨头。
// 对外和 actors.js 的 Face 一个样：set(神情)、pose、tick。认得出这种模型才用它，认不出返回 null，走老路。
import * as THREE from 'three';
const sat = (v) => Math.max(0, Math.min(1, v || 0));
// 神情 → 四个键各推多少；eye 是眼皮常驻的量（笑眯眼、醉眼）
const LOOKS = { normal: {}, smile: { Smile: .75 }, laugh: { Smile: 1, Speak: .62, eye: .2 }, happy: { Smile: .75 }, sad: { Concern: 1, eye: .1 }, worry: { Concern: .7 }, surprise: { Wide: 1, Speak: .4 }, serious: { Concern: .42, Anger: .1 }, cold: { Anger: .42 }, angry: { Anger: 1 }, drunk: { Smile: .5, eye: .3 }, closed: { eye: 1 } };
const POSE = { laugh: 'laugh', cheer: 'laugh', clap: 'smile', dance: 'smile', hug: 'smile', wave: 'smile', toast: 'smile', sad: 'sad', wipe: 'sad', cough: 'sad', shiver: 'sad', startle: 'surprise', stumble: 'surprise', fall: 'surprise', angry: 'angry', scold: 'angry', swordform: 'cold', think: 'serious' };
export class SilkFace {
  /** 这副身子是不是这一路的 */
  static of(root) {
    let face, cloth; const all = []; root.traverse((o) => { const d = o.isSkinnedMesh && o.morphTargetDictionary; if (!d) return; if ('Blink' in d) face = o; if ('sit' in d) all.push(cloth = o); }); if (!face) return null;
    const f = new SilkFace(); f.f = face; f.c = all; f.cloth = !!cloth; f.lid = root.getObjectByName('lids'); f.lz = .085; f.ly = .093; /* 动作里写的是绝对位置，零点照动作集的骨架，不照这副脸的 */ const go = () => f.tick(performance.now()); (cloth || face).onBeforeRender = go; if (cloth) face.onBeforeRender = go; return f;
  }
  constructor() { this.expr = 'normal'; this.pose = ''; this.k = { Blink: 0, Smile: 0, Concern: 0, Speak: 0, Anger: 0, Wide: 0 }; this.next = 1500 + Math.random() * 3000; this.shut = 0; this.mouth = 0; this.talkT = 0; this.up = []; this.mo = []; }
  set(e) { this.expr = e || 'normal'; }
  /** 衣摆：量由动作里 lids 骨骼的 x / y 偏移给出（.1 = 全量） */
  drape() { const p = this.lid?.position; if (!p) return; for (const m of this.c) { const d = m.morphTargetDictionary, I = m.morphTargetInfluences; I[d.sit] = sat(p.x * 10); I[d.kneel] = sat((p.y - this.ly) * 10); } }
  tick(t) {
    this.drape(); const gap = t - (this.last ?? t); if (!gap && this.last !== undefined) return; this.last = t;
    const base = this.pose.replace(/_sit$/, ''), L = LOOKS[this.expr !== 'normal' ? this.expr : POSE[base] || 'normal'] || LOOKS.normal, K = this.k;
    if (t > this.next) { this.shut = gap < 120 ? t + 150 : 0; this.next = t + (Math.random() < .18 ? 320 : 2200 + Math.random() * 3800); }
    const asleep = this.lid && this.lid.position.z - this.lz > .016, talk = /^(talk|scold|recite)/.test(base);
    if (talk && t > this.talkT) { const r = Math.random(); this.mouth = this.mouth ? (r < .5 ? 0 : .25 + Math.random() * .5) : .35 + Math.random() * .55; this.talkT = t + (r < .16 ? 220 + Math.random() * 260 : 70 + Math.random() * 70); } else if (!talk) this.mouth = 0;
    const dt = Math.max(0, Math.min(gap, 200)) / 1000, to = (k, v, s) => { K[k] += (v - K[k]) * (1 - Math.exp(-dt * s)); }; to('Blink', asleep ? 1 : t < this.shut ? 1 : L.eye || 0, asleep ? 6 : 34); to('Smile', L.Smile || -(this.grin && (L === LOOKS.serious || L === LOOKS.cold) ? this.grin : L === LOOKS.sad ? this.grin || .45 : 0), 6); /* 嘴角往下；贴图上画着笑的（grin）要压得多 */ to('Concern', this.grin && L === LOOKS.serious ? .95 : this.grin && L === LOOKS.cold ? .6 : L.Concern || 0, 5); to('Anger', L.Anger || 0, 7); to('Wide', L.Wide || 0, 12); to('Speak', Math.max(this.mouth, L.Speak || 0), 22);
    const d = this.f.morphTargetDictionary, I = this.f.morphTargetInfluences; for (const k in K) if (k in d) I[d[k]] = k === 'Smile' ? Math.max(-1.5, Math.min(1, K[k])) : sat(K[k]); // 笑可以是负的：把画上去的笑压平
  }
}
