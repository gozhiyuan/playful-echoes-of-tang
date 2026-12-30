// 纸条、破锦囊、长卷。换样子只改这里。
import * as THREE from 'three';
import { rawMat } from '../../../../engine/paint.js';
/** 谁穿谁的身子（index.js 的 MODELS 里写了先借哪一副） */
export const M = { he: 'ym_he', tong: 'ym_tong', mu: 'ym_mu', han: 'hanyu', men: 'ym_men', lv: 'donkey' };
const LIT = '(uSunCol*.62+uShade*.5)', FONT = '"EOT Brush","EOT Kai",serif';
/** 他扔的十二张。key 是凑句时认的名字；at 是驴走到哪儿扔；w8 右边那几个字是大字标签 */
export const STRIPS = [
  { k: 'yun', x: -47, t: '黑云压着城', say: '城要塌了。' }, { k: 'jiao', x: -40, t: '角满天响', say: '……再吹一声。' }, { k: 'lv', x: -34, t: '驴饿了' }, { k: 'lin', x: -26.5, t: '金鳞', say: '开了。一片一片开了。' }, { k: 'bi', x: -20, t: '巴童的鼻子' }, { k: 'yan', x: -11, t: '燕脂冻紫了', say: '谁家的燕脂……冻住了。' },
  { k: '', x: -4.5, t: '' }, { k: 'qi', x: 3.5, t: '红旗卷一半', say: '抬不起来。' }, { k: 'jiu', x: 9, t: '欠酒钱三十' }, { k: 'gu', x: 17, t: '鼓声起不来', say: '噗。' }, { k: 'mei', x: 21.5, t: '我的眉毛' }, { k: '', x: 26, t: '' },
];
/** 纸条底下画的小人：脑袋在下，脚朝上，两条腿劈着 */
const xiaoren = (c, x, y) => { c.strokeStyle = '#211b19'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 8, 13, 0, 7); c.moveTo(x, y - 22); c.lineTo(x + 2, y - 58); c.lineTo(x - 17, y - 86); c.moveTo(x + 2, y - 58); c.lineTo(x + 20, y - 82); c.moveTo(x, y - 32); c.lineTo(x - 25, y - 14); c.moveTo(x, y - 32); c.lineTo(x + 25, y - 16); c.stroke(); };
const cache = new Map();
/** 竖写的一张纸条。n 第几个字洇了（从 0 数） */
export function stripTex(text, blur = -1, S = 1) {
  const key = text + blur; if (cache.has(key)) return cache.get(key); const W = 128, H = 340, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv);
  const draw = () => { c.fillStyle = '#efe5cb'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(150,126,86,.28)'; c.lineWidth = 1; for (let i = 0; i < 26; i++) { c.beginPath(); c.moveTo((i * 37) % W, (i * 71) % H); c.lineTo((i * 37) % W + 18, (i * 71) % H + ((i * 13) % 9) - 4); c.stroke(); } const ren = /一个人$/.test(text), HT = ren ? 226 : H, L = [...text], q = Math.min(76, (ren ? 208 : 304) / Math.max(3, L.length)) * S; if (ren) xiaoren(c, W / 2, 312); c.fillStyle = '#211b19'; c.font = `${q}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach((ch, i) => { const y = HT / 2 + (i - (L.length - 1) / 2) * q * 1.02; if (i === blur) { const g = c.createRadialGradient(W / 2, y, 2, W / 2, y, q * .62); g.addColorStop(0, 'rgba(33,27,25,.85)'); g.addColorStop(.55, 'rgba(33,27,25,.5)'); g.addColorStop(1, 'rgba(33,27,25,0)'); c.fillStyle = g; c.fillRect(0, y - q, W, q * 2); c.fillStyle = '#211b19'; } else c.fillText(ch, W / 2, y); }); tx.needsUpdate = true; };
  draw(); document.fonts?.load(`60px "EOT Brush"`, text || '云').then(draw).catch(() => 0); cache.set(key, tx); return tx;
}
export function strip(w, text, { W = .2, H = .54, blur = -1 } = {}) {
  const u = { uMap: { value: stripTex(text, blur) }, uGl: { value: 0 }, uBend: { value: .3 }, uA: { value: 1 }, uSd: { value: Math.random() * 9 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 2, 8), rawMat({ side: THREE.DoubleSide, uniforms: u, vert: `uniform float uBend,uSd;void main(){vUv=uv;vec3 p=position;float y=uv.y-.5;p.z+=uBend*(y*y-.08)*.5+sin(y*7.+uTime*9.+uSd)*.03*uBend;vec4 q=modelMatrix*vec4(p,1.);vWP=q.xyz;vec4 mv=viewMatrix*q;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}`, frag: `uniform sampler2D uMap;uniform float uGl;void main(){float e=texture2D(uNoise,vUv*vec2(1.2,3.)).b;vec2 b=min(vUv,1.-vUv)*vec2(.4,1.);if(min(b.x,b.y)<.004+.012*e)discard;vec3 c=gl_FrontFacing?texture2D(uMap,vUv).rgb:vec3(.9,.86,.75);c*=.92+.12*e;c*=mix(${LIT},vec3(1.02,.98,.9),uGl);c=mistMix(c,vWP,vD);c=unpainted(c,vWP,.8);gl_FragColor=vec4(c,.5);}` })); m.name = 'strip'; m.u = u; m.castShadow = true; m.setText = (t, b = -1) => { u.uMap.value = stripTex(t, b); }; return m;
}
/** 地上的一小团影子，告诉你纸条要落在哪儿 */
export function blot(w) { const u = { uA: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), rawMat({ transparent: true, uniforms: u, vert: 'void main(){vUv=uv;vec4 q=modelMatrix*vec4(position,1.);vWP=q.xyz;vec4 mv=viewMatrix*q;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'uniform float uA;void main(){float n=texture2D(uNoise,vUv*1.7).r;float d=length(vUv-.5)*2.+(n-.5)*.35;float a=smoothstep(1.,.35,d)*uA;gl_FragColor=vec4(vec3(.13,.11,.12),a*.62);}' })); m.renderOrder = 5; m.u = u; m.visible = false; w.add(m); return m; }
/** 破锦囊：褪了色的锦，补过两块，底下一个窟窿 */
export function bag(w) {
  const { N } = w, T = THREE, body = N.part(new T.SphereGeometry(.2, 16, 12), { color: (x, y) => (y > .1 ? '#54657f' : '#647690'), scale: [1, 1.25, .62], jitter: .3 }), g = new T.Group(); g.add(N.mesh([body, N.part(new T.TorusGeometry(.085, .022, 6, 14).rotateX(1.571), { color: '#c9a24e', pos: [0, .22, 0] }), N.box(.12, .1, .01, { color: '#a4574a', pos: [.06, .02, .125], rot: [0, 0, .3] }), N.box(.09, .11, .01, { color: '#b9955a', pos: [-.08, -.08, .12], rot: [0, .1, -.2] }), N.tube([[-.09, .2, 0], [-.13, .3, .02], [0, .36, .03], [.13, .3, .02], [.09, .2, 0]], [.012, .012, .012, .012, .012], { color: '#6d5038' }, 5)])); return g;
}
/** 长卷：右边是已经卷起来的，左边是还没放开的。u.uR 右缘在画布上的位置，u.uL 左缘（都是 0..1），u.uG 眼睛停在哪儿 */
export function longScroll(cols, { cw = 96, H = 420 } = {}) {
  const W = cols.length * cw, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter;
  const draw = () => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(150,60,44,.32)'; c.lineWidth = 1.5; for (let i = 0; i <= cols.length; i++) { c.beginPath(); c.moveTo(W - i * cw, 18); c.lineTo(W - i * cw, H - 18); c.stroke(); } c.strokeRect(1, 18, W - 2, H - 36); c.textAlign = 'center'; c.textBaseline = 'middle'; cols.forEach((q, i) => { if (!q.t) return; const s = q.s || 48; c.fillStyle = '#231d1b'; c.font = `${s}px ${FONT}`; [...q.t].forEach((ch, j) => c.fillText(ch, W - (i + .5) * cw, (q.y || 46) + j * s * 1.09)); }); tx.needsUpdate = true; };
  draw(); document.fonts?.load('48px "EOT Brush"', cols.map((q) => q.t).join('')).then(draw).catch(() => 0);
  const u = { uMap: { value: tx }, uL: { value: 0 }, uR: { value: 1 }, uG: { value: 1 }, uSag: { value: 0 }, uDim: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 40, 2), rawMat({ side: THREE.DoubleSide, uniforms: u, vert: `uniform float uSag;void main(){vUv=uv;vec3 p=position;p.y-=uSag*.16*sin(uv.x*3.1416);p.z+=uSag*.1*sin(uv.x*9.);vec4 q=modelMatrix*vec4(p,1.);vWP=q.xyz;vec4 mv=viewMatrix*q;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}`, frag: `uniform sampler2D uMap;uniform float uL,uR,uG,uDim;void main(){float x=mix(uL,uR,vUv.x);vec3 c=texture2D(uMap,vec2(x,vUv.y)).rgb;float e=texture2D(uNoise,vec2(x*6.,vUv.y*2.)).b;c*=.93+.1*e;float edge=smoothstep(0.,.05,vUv.x)*smoothstep(1.,.95,vUv.x);c*=.66+.34*edge;float g=exp(-pow((x-uG)*${(cols.length / .85).toFixed(1)},2.));c*=.5+.62*g;c*=vec3(1.05,.96,.8)*(1.-uDim*.5);gl_FragColor=vec4(c,.5);}` })); m.name = 'juan'; return { m, u, W, dispose() { tx.dispose(); m.geometry.dispose(); m.material.dispose(); } };
}
export const NUM = (n) => { const d = '零一二三四五六七八九'; return n < 10 ? d[n] : (n < 20 ? '十' : d[n / 10 | 0] + '十') + (n % 10 ? d[n % 10] : ''); };
