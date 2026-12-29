// 画片：把画好的物件（透明底插画）当成三维场景里的一张纸片。有正式模型（models/prop_<名>.glb）以前先用它顶着。
import * as THREE from 'three';
import { rawMat } from './paint.js';
import { pic } from './asset.js';
const L = new THREE.TextureLoader(), cache = new Map(), blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
const load = (p) => { if (!cache.has(p)) cache.set(p, pic(p).then((u) => u ? L.loadAsync(u) : Promise.reject()).then((t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; }).catch(() => { console.warn('画片缺', p); return null; })); return cache.get(p); };
const VS = 'uniform float uFace;uniform vec2 uLean;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);if(uFace>.5){vec3 o=modelMatrix[3].xyz,d=cameraPosition-o;d.y=0.;d=normalize(d+vec3(1e-4,0.,0.));float s=length(modelMatrix[0].xyz),c=cos(uLean.x),n=sin(uLean.x);vec2 q=vec2(position.x,position.y-uLean.y);q=vec2(q.x*c+q.y*n,q.y*c-q.x*n);w=vec4(o+vec3(d.z,0.,-d.x)*q.x*s+vec3(0.,1.,0.)*q.y*s,1.);}vWP=w.xyz;vec4 mv=viewMatrix*w;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;gl_Position.z-=uFace>.5?0.:.0006*gl_Position.w;}';
/** art 图名，h 高（米）。face 总朝着镜头；flat 平贴地面；foot 底边落在原点；lean 往画面右边斜几度（斜着拿的东西），grip 握在从下往上几成的地方 */
export function paper(art, h, { face = false, flat = false, foot = face, lean = 0, grip = 0 } = {}) {
  const g = new THREE.PlaneGeometry(1, 1); if (foot) g.translate(0, .5, 0); if (flat) g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, rawMat({ transparent: true, side: THREE.DoubleSide, uniforms: { uT: { value: blank }, uFace: { value: +face }, uLean: { value: new THREE.Vector2(lean * Math.PI / 180, grip) } }, vert: VS, frag: 'uniform sampler2D uT;void main(){vec4 c=texture2D(uT,vUv);if(c.a<.02)discard;gl_FragColor=c;}' }));
  m.scale.setScalar(h); m.renderOrder = 6; m.frustumCulled = !face; load(`art/${art}.webp`).then((t) => { if (!t) { m.visible = false; return; } m.material.uniforms.uT.value = t; const k = t.image.width / t.image.height; if (flat) g.scale(k, 1, 1); else g.scale(k, 1, 1); }); const o = new THREE.Group(); o.add(m); return o;
}
