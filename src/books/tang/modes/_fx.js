// 玩法模式共用的小工具：贴地墨晕、头顶墨滴、世界锚定的话泡、合成音、骨骼摆姿。不依赖具体模式。
import * as THREE from 'three';
import { rawMat, STDVERT, G } from '../../../engine/paint.js';
export const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), damp = (k, dt) => 1 - Math.exp(-k * dt);
export const pick = (a) => a[Math.random() * a.length | 0];
/** 不重复地轮着取 */
export const deck = (list) => { let bag = []; return () => { if (!bag.length) bag = list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); return bag.pop(); }; };
const col = (h) => new THREE.Color(h);
const CSS = `
.md-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3;font-family:"EOT Kai","Kaiti SC","STKaiti","KaiTi",serif}
.md-say{position:absolute;left:0;top:0;width:max-content;max-width:min(15.5em,74vw);padding:.42em .95em .46em;font-size:clamp(15px,2.35vmin,20px);line-height:1.5;color:#2a2622;background:rgba(243,235,217,.95);border-radius:3px 9px 4px 10px;box-shadow:0 1px 0 rgba(42,38,34,.35),0 6px 18px rgba(30,24,18,.22);opacity:0;transition:opacity .16s;will-change:transform;text-align:center;text-wrap:balance}
.md-say.in{opacity:1}.md-say::after{content:"";position:absolute;left:50%;bottom:-6px;width:10px;height:7px;margin-left:-5px;background:inherit;clip-path:polygon(0 0,100% 0,36% 100%)}
.md-say.guard{color:#f1e7d2;background:rgba(40,35,31,.93)}.md-say.guard::after{background:rgba(40,35,31,.93)}
.md-say.loud{color:#fbf1de;background:#a93a28;font-size:clamp(18px,3vmin,26px)}
.md-say.think{background:none;box-shadow:none;color:#f6eedd;text-shadow:0 1px 5px rgba(20,16,12,.95),0 0 14px rgba(20,16,12,.8);max-width:min(24em,84vw)}.md-say.think::after,.md-say.sing::after,.md-say.far::after{display:none}
.md-say.day.think{color:#3a342e;text-shadow:0 0 6px #f3ebd9,0 0 12px #f3ebd9,0 0 3px #f3ebd9}
.md-say.sing{background:none;box-shadow:none;font-family:"EOT Cursive","EOT Kai",serif;font-size:clamp(24px,4.4vmin,38px);letter-spacing:.1em;color:#ffe9b8;text-shadow:0 0 14px rgba(255,170,70,.75),0 2px 6px rgba(20,12,6,.9)}
.md-say.far{background:none;box-shadow:none;color:#2a2622;letter-spacing:.12em;text-shadow:0 0 8px #f3ebd9,0 0 3px #f3ebd9}
.md-hud{position:absolute;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:12px;color:#f3ebd9;opacity:0;transition:opacity .5s}.md-hud.in{opacity:1}
.md-drum{position:relative;width:54px;height:54px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#e0a64a calc(var(--k,0)*1turn),rgba(28,24,22,.62) 0)}.md-drum::before{content:"";position:absolute;inset:4px;border-radius:50%;background:radial-gradient(circle at 42% 36%,#efe0c0,#cdb389 72%,#8d6c49)}
.md-drum b{position:relative;font:400 23px/1 "EOT Brush","EOT Kai",serif;color:#2a2622}.md-drum.roll{background:#b8432f;box-shadow:0 0 0 5px rgba(184,67,47,.25)}.md-drum.roll b{color:#a02e1c}.md-drum.hit{animation:md-hit .2s ease-out}
@keyframes md-hit{0%{transform:scale(1.2)}100%{transform:none}}
.md-pips{display:flex;gap:7px}.md-pips i{width:9px;height:13px;border-radius:55% 55% 50% 50%/70% 70% 40% 40%;background:#efe4cc;box-shadow:0 0 0 1px rgba(30,26,22,.55),0 1px 6px rgba(0,0,0,.4);transition:.4s}.md-pips i.off{background:rgba(40,35,30,.35);transform:scale(.7)}
.md-pips.stone i{border-radius:46% 54% 50% 50%/60% 52% 48% 40%;width:14px;height:11px;background:#5a554d;box-shadow:0 0 0 1.5px rgba(243,235,217,.75)}.md-pips.stone i.off{background:transparent;box-shadow:0 0 0 1px rgba(70,64,56,.45)}
.md-tip{position:absolute;left:50%;top:calc(max(14px,env(safe-area-inset-top)) + 66px);transform:translateX(-50%);font-size:clamp(15px,2.3vmin,19px);letter-spacing:.06em;color:#fdf3dd;padding:.5em 2.4em;opacity:0;transition:opacity .4s;white-space:nowrap;isolation:isolate}
.md-tip::before{content:"";position:absolute;inset:0;z-index:-1;background:rgba(24,20,17,.8);mask:var(--tex-strip) center/100% 100% no-repeat}.md-tip.in{opacity:1}
.md-veil{position:absolute;inset:0;opacity:0;transition:none}
@media (max-width:1000px){.md-hud{top:calc(max(14px,env(safe-area-inset-top)) + 58px)}.md-tip{top:calc(max(14px,env(safe-area-inset-top)) + 122px)}}
@media (max-width:560px){.md-tip{white-space:normal;width:82vw;text-align:center}.md-hud{top:calc(max(14px,env(safe-area-inset-top)) + 84px)}.md-tip{top:calc(max(14px,env(safe-area-inset-top)) + 150px)}}
`;
const _v = new THREE.Vector3();
/** 屏幕层：话泡、提示、小控件 */
export class Layer {
  constructor(ctx, day) { this.ctx = ctx; this.day = day; if (!document.getElementById('md-css')) { const s = document.createElement('style'); s.id = 'md-css'; s.textContent = CSS; document.head.append(s); } this.el = document.createElement('div'); this.el.className = 'md-layer'; (ctx.ui.el || document.getElementById('ui') || document.body).append(this.el); this.says = new Map(); }
  add(cls, html) { const e = document.createElement('div'); e.className = cls; if (html) e.append(...html); this.el.append(e); return e; }
  /** at: ()=>Vector3|Actor；同一 key 的旧话泡被替换 */
  say(key, text, { at, ms = 2200, kind = '', dy = 2.0 } = {}) { const o = this.says.get(key); if (o) o.el.remove(); const el = this.add('md-say ' + kind + (this.day ? ' day' : '')); el.textContent = text; const s = { el, at, dy, t: Math.max(ms / 1000, .9 + text.length * .085), k: 0 }; this.says.set(key, s); this.place(s); el.offsetWidth; el.classList.add('in'); return s; }
  hush(key) { const s = this.says.get(key); if (s) s.t = Math.min(s.t, .01); }
  has(key) { return this.says.has(key); }
  place(s) { const W = this.el.clientWidth, H = this.el.clientHeight, w = s.w ??= s.el.offsetWidth, h = s.h ??= s.el.offsetHeight; let x = W / 2, y = H * .76; if (s.screen) [x, y] = s.screen(W, H); else if (s.at) { const p = s.at.pos || s.at; _v.set(p.x, p.y + s.dy, p.z).applyMatrix4(this.ctx.world.camera.matrixWorldInverse); if (_v.z > -.2) { x = _v.x > 0 ? W : 0; y = H * .4; } else { _v.applyMatrix4(this.ctx.world.camera.projectionMatrix); x = (_v.x * .5 + .5) * W; y = (-_v.y * .5 + .5) * H; } y -= h; }
    x = clamp(w / 2 + 12, W - w / 2 - 12, x); y = clamp(76, H - h - 20, y); s.sx = s.sx == null || s.screen ? x : lerp(s.sx, x, .5); s.sy = s.sy == null || s.screen ? y : lerp(s.sy, y, .5); s.el.style.transform = `translate(${(s.sx - w / 2).toFixed(1)}px,${s.sy.toFixed(1)}px)`; }
  update(dt) { for (const [k, s] of this.says) { s.t -= dt; if (s.t <= 0) { this.says.delete(k); s.el.classList.remove('in'); const e = s.el; setTimeout(() => e.remove(), 220); } }
    // 简单避让：上下错开
    const L = [...this.says.values()]; for (const s of L) this.place(s); L.sort((a, b) => b.sy - a.sy); for (let i = 1; i < L.length; i++) for (let j = 0; j < i; j++) { const a = L[i], b = L[j]; if (Math.abs(a.sx - b.sx) < (a.w + b.w) / 2 + 6 && a.sy + a.h > b.sy - 6 && a.sy < b.sy + b.h) { a.sy = Math.max(70, b.sy - a.h - 8); a.el.style.transform = `translate(${(a.sx - a.w / 2).toFixed(1)}px,${a.sy.toFixed(1)}px)`; } } }
  tip(text, sec = 4) { this._tip ||= this.add('md-tip'); this._tip.textContent = text; this._tip.classList.add('in'); clearTimeout(this._tt); this._tt = setTimeout(() => this._tip.classList.remove('in'), sec * 1000); }
  dispose() { this.el.remove(); clearTimeout(this._tt); }
}
// ---------- 贴地 ----------
const LIFT = .13;
/** 贴地圆盘网格，片元里自由作画。uv=(角/2π, r/R)；vP=相对圆心米数 */
export class GroundDisc {
  constructor(w, frag, uniforms = {}, { A = 40, B = 7, order = 5 } = {}) { this.w = w; this.A = A; this.B = B; const n = (A + 1) * (B + 1), g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const uv = new Float32Array(n * 2), ix = []; for (let b = 0; b <= B; b++) for (let a = 0; a <= A; a++) { const i = b * (A + 1) + a; uv[i * 2] = a / A; uv[i * 2 + 1] = b / B; if (a < A && b < B) ix.push(i, i + 1, i + A + 1, i + 1, i + A + 2, i + A + 1); } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.u = { uC: { value: col('#2a2622') }, uK: { value: 0 }, uA: { value: 1 }, uR: { value: 1 }, uSeed: { value: Math.random() }, ...uniforms }; this.mesh = new THREE.Mesh(g, rawMat({ transparent: true, side: THREE.DoubleSide, uniforms: this.u, vert: STDVERT, frag: 'uniform vec3 uC;uniform float uK,uA,uR,uSeed;' + frag, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; this.mesh.visible = false; w.add(this.mesh); }
  set(x, z, R) { const p = this.geo.attributes.position, { A, B, w } = this; let k = 0; const y0 = w.heightAt(x, z); for (let b = 0; b <= B; b++) for (let a = 0; a <= A; a++) { const t = a / A * Math.PI * 2, r = b / B * R, X = x + Math.cos(t) * r, Z = z + Math.sin(t) * r; let y = w.heightAt(X, Z); if (Math.abs(y - y0) > 1.6) y = y0; p.setXYZ(k++, X, y + LIFT, Z); } p.needsUpdate = true; this.u.uR.value = R; this.x = x; this.z = z; }
  dispose() { this.w.scene.remove(this.mesh); this.geo.dispose(); this.mesh.material.dispose(); }
}
// 声圈：一圈淡墨向外推开，边缘毛糙
const RING = `void main(){float n=texture2D(uNoise,vec2(vUv.x*2.,uSeed)).r*.6+texture2D(uNoise,vWP.xz*.31).r*.4;float r=vUv.y+(n-.5)*.07;float f=uK*1.02;float w=.018+.05*(1.-uK);float a=smoothstep(w*1.6,0.,abs(r-f))+.35*smoothstep(w*1.4,0.,abs(r-f*.78))+.14*smoothstep(f,f-.4,r)*step(r,f);a*=(1.-uK)*(1.-uK*.3)*uA*(.55+.75*n);gl_FragColor=vec4(uC,clamp(a,0.,.95));}`;
export class Rings {
  constructor(w, n = 7) { this.pool = Array.from({ length: n }, () => ({ d: new GroundDisc(w, RING), t: 9, T: 1 })); this.i = 0; }
  emit(x, z, R, color = '#2a2622', T = .9, a = 1) { const o = this.pool[this.i++ % this.pool.length]; o.d.set(x, z, R); o.d.u.uC.value.set(color); o.d.u.uA.value = a; o.t = 0; o.T = T; o.d.mesh.visible = true; }
  update(dt) { for (const o of this.pool) if (o.t < o.T) { o.t += dt; const k = Math.min(1, o.t / o.T); o.d.u.uK.value = 1 - (1 - k) ** 2; if (k >= 1) o.d.mesh.visible = false; } }
  dispose() { for (const o of this.pool) o.d.dispose(); }
}
/** 视野扇形：逐帧按墙裁短，贴地起伏 */
export class Fan {
  constructor(w, { range = 9, half = .56, night }) { this.w = w; this.range = range; this.half = half; const A = this.A = 34, B = this.B = 7, n = (A + 1) * (B + 1), g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('aL', new THREE.BufferAttribute(new Float32Array(n), 1)); const ix = []; for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) { const i = b * (A + 1) + a; ix.push(i, i + 1, i + A + 1, i + 1, i + A + 2, i + A + 1); } g.setIndex(ix); this.len = new Float32Array(A + 1);
    this.u = { uS: { value: 0 }, uC: { value: col(night ? '#ffc574' : '#f4ead2') }, uN: { value: night ? 1 : .8 }, uA: { value: 0 }, uAl: { value: 0 } };
    this.mesh = new THREE.Mesh(g, rawMat({ transparent: true, side: THREE.DoubleSide, uniforms: this.u, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vert: 'attribute float aL;varying float vL;' + STDVERT.replace('void main(){', 'void main(){vL=aL;'), frag: `varying float vL;uniform float uS,uN,uA,uAl;uniform vec3 uC;void main(){float n=texture2D(uNoise,vWP.xz*.17+vec2(uTime*.01,0.)).r,n2=texture2D(uNoise,vWP.xz*.6).g;float a=abs(vUv.x)+(n-.5)*.1,r=vUv.y+(n-.5)*.05;
      float side=smoothstep(1.,.86,a),far=smoothstep(1.,.84,r);float body=side*far*mix(.5,.8,uN)*mix(1.,.42,r);
      float edge=max(smoothstep(.80,.93,a)*side,smoothstep(.80,.93,r)*far)*side*far*1.9;
      vec3 c=uC;float al=mix(body*.62+edge*.42,body*.62+edge*.12,uN)*(.72+.5*n2);
      float front=uS*1.12;float ink=smoothstep(front+.03,front-.06,r+(n-.5)*.14)*step(.01,uS);float rim=smoothstep(.07,.0,abs(r+(n-.5)*.14-front))*step(.02,uS);
      float ln=smoothstep(.86,.95,a)*smoothstep(1.02,.965,a)+smoothstep(.88,.95,r)*smoothstep(1.01,.965,r)*smoothstep(1.,.9,a);ln*=smoothstep(.1,.3,vUv.y)*uN*(.55+.6*n2);c=mix(c,vec3(.23,.12,.06),clamp(ln*1.2,0.,.85));al=max(al,ln*.6);
      c=mix(c,vec3(.74,.20,.12),clamp(ink*.92+uAl*.5,0.,1.));al=max(al,ink*side*far*.6);al+=rim*side*far*.35;al*=smoothstep(.02,.1,vUv.y);
      gl_FragColor=vec4(c,clamp(al,0.,.86)*uA);}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; w.add(this.mesh); this.y = 0; }
  update(x, z, yaw, solid, on) { const { A, B, half, range, len, w } = this, P = this.geo.attributes.position, U = this.geo.attributes.uv, L = this.geo.attributes.aL; this.mesh.visible = on > .01; this.u.uA.value = on; if (on <= .01) return; const y0 = w.heightAt(x, z); this.x = x; this.z = z; this.yaw = yaw;
    for (let a = 0; a <= A; a++) { const t = yaw + (a / A * 2 - 1) * half, sx = Math.sin(t), cz = Math.cos(t); let s = .45; for (; s < range; s += .3) if (solid(x + sx * s, z + cz * s)) break; len[a] = Math.min(range, s); }
    for (let b = 0, k = 0; b <= B; b++) for (let a = 0; a <= A; a++, k++) { const t = yaw + (a / A * 2 - 1) * half, r = .35 + (len[a] - .35) * (b / B), X = x + Math.sin(t) * r, Z = z + Math.cos(t) * r; let y = w.heightAt(X, Z); if (Math.abs(y - y0) > 1.5) y = y0; P.setXYZ(k, X, y + LIFT, Z); U.setXY(k, a / A * 2 - 1, r / range); L.setX(k, len[a] / range); } P.needsUpdate = U.needsUpdate = L.needsUpdate = true; }
  /** 目标点被看见的强度 0..1，与画面一致 */
  sees(px, pz) { const dx = px - this.x, dz = pz - this.z, d = Math.hypot(dx, dz); if (d > this.range) return 0; const a = wrap(Math.atan2(dx, dz) - this.yaw) / this.half; if (Math.abs(a) > .97) return 0; const i = clamp(0, this.A, Math.round((a + 1) / 2 * this.A)); if (d > this.len[i] + .25) return 0; return smooth(1, .72, Math.abs(a)) * (1 - .62 * d / this.range) + .08; }
  dispose() { this.w.scene.remove(this.mesh); this.geo.dispose(); this.mesh.material.dispose(); }
}
/** 头顶墨滴：越涨越满，由墨转朱 */
export class Drop {
  constructor(w) { this.w = w; this.u = { uS: { value: 0 }, uM: { value: 0 } }; this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), rawMat({ transparent: true, depthTest: false, uniforms: this.u, vert: 'uniform float uS;void main(){vUv=uv;vec4 c=modelMatrix*vec4(0.,0.,0.,1.);vWP=c.xyz;vec4 mv=viewMatrix*c;float s=.62*(1.+.25*uS)*clamp(-mv.z/9.,.8,1.7);mv.xy+=position.xy*s;vD=0.;gl_Position=projectionMatrix*mv;}', frag: `uniform float uS,uM;void main(){vec2 p=(vUv-.5)*2.;p.y+=.12;float n=texture2D(uNoise,vUv*.3+uTime*.02).r-.5;float w=p.y>0.?mix(1.,.0,pow(clamp(p.y/1.02,0.,1.),.62)):1.;float d=length(vec2(p.x/max(w,.02)*(p.y>0.?1.:1.),p.y>0.?0.:p.y))*1.55+n*.10;float in1=smoothstep(1.,.9,d)*step(p.y,1.);float rim=in1*smoothstep(.62,.8,d);float fill=step(p.y,-.72+uS*1.75+n*.2+.04*sin(p.x*9.+uTime*6.));vec3 ink=vec3(.13,.115,.105),red=vec3(.76,.19,.11);vec3 c=mix(ink,red,smoothstep(.25,.75,uS));vec3 pa=vec3(.95,.92,.84);vec3 o=mix(pa,c,max(rim,fill));gl_FragColor=vec4(o,in1*uM*.96);}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 40; w.add(this.mesh); }
  set(x, y, z, s, on) { this.mesh.position.set(x, y, z); this.u.uS.value = s; this.u.uM.value = on; this.mesh.visible = on > .02; }
  dispose() { this.w.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
// ---------- 声音：有素材用素材，没有就现合成 ----------
export class Snd {
  constructor(ctx) { this.a = ctx.game?.audio || {}; this.c = ctx; }
  get ac() { return this.a.ctx; }
  has(id) { return !!this.a.man?.sfx?.[id]; }
  play(id, v = 1, r = 1, alt) { if (this.has(id)) this.c.audio.sfx(id, v, r); else if (alt && this.ac && this.a.gS) try { alt(this.ac, v, r); } catch { } }
  env(v, t, a, d) { const g = this.ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g; }
  noise() { if (this._n) return this._n; const b = this._n = this.ac.createBuffer(1, this.ac.sampleRate, this.ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  tone(f0, f1, d, v, type = 'sine', at = 0, a = .005, out) { if (!this.ac || !this.a.gS) return; const t = this.ac.currentTime + at, o = this.ac.createOscillator(), g = this.env(v, t, a, d); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + a + d); o.connect(g); g.connect(out || this.a.gS); o.start(t); o.stop(t + a + d + .05); }
  hiss(f, q, d, v, at = 0, a = .005) { if (!this.ac || !this.a.gS) return; const t = this.ac.currentTime + at, s = this.ac.createBufferSource(), b = this.ac.createBiquadFilter(), g = this.env(v, t, a, d); s.buffer = this.noise(); s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(g); g.connect(this.a.gS); s.start(t, Math.random()); s.stop(t + a + d + .05); }
  drum(v = 1) { this.tone(96, 46, .42, .8 * v, 'sine'); this.tone(170, 70, .12, .3 * v, 'triangle'); this.hiss(320, .7, .07, .25 * v); }
  heart(v = 1) { this.tone(62, 40, .13, .55 * v); this.tone(56, 36, .16, .4 * v, 'sine', .16); }
  alert() { this.play('alert', .8, 1, () => { this.tone(220, 330, .16, .16, 'triangle'); this.tone(330, 495, .3, .16, 'triangle', .1); }); }
  caught() { this.play('caught', .9, 1, () => { this.hiss(900, .6, .5, .3); this.tone(520, 180, .5, .25, 'sawtooth'); this.drum(.8); }); }
  mmph() { this.play('mmph', .8, 1, () => { for (const [t, f] of [[0, 150], [.16, 185], [.34, 140]]) this.tone(f, f * .85, .12, .22, 'triangle', t, .02); }); }
  hum(deg = 0) { if (!this.ac || !this.a.gS) return; const S = [196, 220, 261.6, 293.7, 329.6, 392]; const f = S[clamp(0, 5, deg)]; this.tone(f, f * .985, .42, .13, 'sawtooth', 0, .05, this.vow()); this.tone(f / 2, f / 2, .42, .16, 'triangle', 0, .05, this.vow()); }
  vow() { if (this._v) return this._v; const f = this._v = this.ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 1.1; f.connect(this.a.gS); return f; }
  pebble(v = 1) { this.play('stone', v, 1, () => { this.hiss(2600, 3, .035, .5 * v); this.hiss(1900, 3, .03, .3 * v, .11); this.hiss(2200, 3, .02, .16 * v, .19); }); }
  caw(v = 1) { this.play('crow', v, .95 + Math.random() * .1, () => { for (let i = 0; i < 3; i++) { this.hiss(1150, 5, .16, .5 * v, i * .24, .02); this.tone(430, 330, .16, .1 * v, 'sawtooth', i * .24, .02); } }); }
  flutter(v = 1) { for (let i = 0; i < 9; i++) this.hiss(520, .8, .04, .32 * v * (1 - i / 11), i * .075); }
  /** 山谷里的人声：pan -1..1，near 0..1（越近越亮越响） */
  async hail(pan, near, v = 1, rate = 1) { const A = this.a, c = this.ac; if (!c || !A.gS) return; const b = await A.load(A.url('sfx', 'echo')).catch(() => null); if (!b) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner?.() || c.createGain(); s.buffer = b; s.playbackRate.value = rate; f.type = 'lowpass'; f.frequency.value = 500 + 5200 * near * near; g.gain.value = v * (.18 + .82 * near); if (p.pan) p.pan.value = clamp(-1, 1, pan); s.connect(f); f.connect(g); g.connect(p); p.connect(A.gS); s.start(); }
  chirp(v = .5) { const f = 2600 + Math.random() * 1400; this.play('bird', v, .9 + Math.random() * .2, () => { for (let i = 0; i < 2 + Math.random() * 3; i++) this.tone(f * (1 + .1 * Math.random()), f * .8, .07, .05 * v, 'sine', i * .12, .01); }); }
}
// ---------- 骨骼：在动画之后覆盖几根骨头 ----------
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
/** pose: {bone:[x,y,z]}；k 混合 0..1。返回还原函数；set(k,pose) 可改 */
export function puppet(actor, pose, k = 1) { const own = Object.prototype.hasOwnProperty.call(actor, 'update'), base = actor.update, bones = {}; const st = { k, to: k, pose, set(to, p) { this.to = to; if (p) this.pose = p; }, off() { if (own) actor.update = base; else delete actor.update; } }; const get = (n) => bones[n] ??= actor.root?.getObjectByName(n) || null;
  actor.update = function (dt, w) { base.call(this, dt, w); st.k += (st.to - st.k) * Math.min(1, dt * 9); if (st.k < .01) return; for (const n in st.pose) { const b = get(n), r = st.pose[n]; if (!b) continue; _q.setFromEuler(_e.set(r[0], r[1], r[2])); b.quaternion.slerp(_q, st.k); } st.after?.(this, dt); }; return st; }
export { THREE, rawMat, STDVERT, G };
