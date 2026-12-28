// 长卷的成像：每层年代画到一张纸上，再合成（撕口、绢纹、四角微暗、未着色时的淡墨）。
import * as THREE from 'three';
import { NOISE } from './glsl.js';
const F = `uniform sampler2D uA,uB;uniform float uK,uTime,uAsp,uWash,uFade,uGrain,uFog,uFx,uPx;uniform vec2 uO,uWa,uWb;uniform vec3 uPaper;varying vec2 v;${NOISE}
vec3 pic(sampler2D t,vec2 u){vec3 c=texture2D(t,u).rgb;float l=dot(c,vec3(.3,.59,.11));vec3 ink=mix(vec3(.23,.21,.2),uPaper,smoothstep(.12,.72,l));return mix(ink,c,smoothstep(0.,1.,uWash));}
/* 雨：细线，淡，略斜；雪：三层大小不同的点，慢慢晃着落 */
float rn(vec2 p,float s){p.x+=uPx*.004*s+p.y*.09;float c=floor(p.x*s),h=h21(vec2(c,s)),y=p.y*(1.9+h)+uTime*(4.6+h*2.4)+h*17.,i=floor(y),k=h21(vec2(c+7.,i));return step(.5,k)*smoothstep(.1,.02,abs(fract(p.x*s)-.5-(k-.5)*.6))*smoothstep(.1,.3,fract(y))*smoothstep(.66,.34,fract(y));}
float sn(vec2 p,float s,float r){p.x+=uPx*.012*s*.3;p.y+=uTime*(.05+.5/s);p.x+=sin(p.y*3.+s)*.03+sin(uTime*.4+s)*.02;vec2 i=floor(p*s),f=fract(p*s)-.5;float k=h21(i+s);vec2 o=vec2(k-.5,h21(i+s+3.)-.5)*.6;return step(.42,k)*smoothstep(r,r*.35,length(f-o));}
vec3 wx(vec3 c,vec2 p,vec2 w){if(w.x>.01){float a=rn(p,34.)*.5+rn(p+.37,58.)*.34+rn(p+.71,96.)*.22;c=mix(c,vec3(.94,.96,.95),min(.6,a)*w.x);c*=1.-.05*w.x;}if(w.y>.01){float a=sn(p,6.,.075)*.95+sn(p+.31,11.,.09)*.85+sn(p+.63,20.,.11)*.6+sn(p+.87,34.,.13)*.4;c=mix(c,vec3(.985,.985,.97),min(1.,a)*w.y);}return c;}
void main(){vec2 p=vec2(v.x*uAsp,v.y),o=vec2(uO.x*uAsp,1.-uO.y);vec3 c=wx(pic(uA,v),p,uWa);
if(uK>.001){vec2 d=p-o;float r=length(d);vec2 dn=d/max(r,1e-4);float R=uK*(length(vec2(uAsp,1.))+.35);float n=(fbm(dn*2.2+vec2(3.+r*1.3,7.-r*.7))-.5)*.34+(fbm(p*9.)-.5)*.06+(vn(p*vec2(170.,40.))-.5)*.012;float e=R-r+n*min(1.,uK*5.);
 float in_=smoothstep(-.002,.002,e);vec3 b=wx(pic(uB,v),p,uWb);float curl=smoothstep(.0,-.05,e)*step(e,0.)*1.;b*=1.-.5*smoothstep(.07,0.,e);c=mix(c,b,in_);
 float band=smoothstep(-.055,-.046,e)*(1.-in_);float u=clamp((e+.055)/.055,0.,1.);vec3 silk=vec3(.93,.89,.80)*(.62+.5*sin(u*2.6+.25))+.05*(vn(p*vec2(240.,60.))-.5);silk*=.94+.12*vn(dn*38.+r*12.);c=mix(c,silk,band);c*=1.-.38*smoothstep(-.12,-.055,e)*(1.-step(-.055,e));}
if(uFog>.002){vec2 g=vec2(p.x+uPx*.16,p.y);float f=fbm(g*vec2(2.1,3.4)+vec2(-uTime*.035,uTime*.01))*.75+fbm(g*vec2(4.6,8.)+vec2(uTime*.05,0.))*.45;float h=1.-smoothstep(.1,1.05,v.y);float k=clamp((f*.9+h*.75-.55+uFog*.62)*uFog*1.25,0.,.97);c=mix(c,vec3(.925,.905,.86)-(1.-uFx)*.0,k);}
float w=vn(gl_FragCoord.xy*vec2(.9,.16))*.5+vn(gl_FragCoord.xy*vec2(.16,.9))*.5;c*=1.+(w-.5)*.05*uGrain;vec2 q=v-.5;c*=1.-dot(q,q)*.26;c=mix(uPaper,c,uFade);gl_FragColor=vec4(c,1.);}`;
export class ScrollView {
  constructor(r) { this.r = r; this.sc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.u = { uA: { value: null }, uB: { value: null }, uK: { value: 0 }, uTime: { value: 0 }, uAsp: { value: 1 }, uO: { value: new THREE.Vector2(.5, .5) }, uWash: { value: 1 }, uFade: { value: 1 }, uGrain: { value: 1 }, uFog: { value: 0 }, uFx: { value: 1 }, uPx: { value: 0 }, uWa: { value: new THREE.Vector2() }, uWb: { value: new THREE.Vector2() }, uPaper: { value: new THREE.Color(.915, .875, .79) } }; this.sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: F }))); this.sz = new THREE.Vector2(); }
  rt(n, w, h, s) { const k = 'rt' + n, o = this[k]; if (o && o.width === w && o.height === h && o.samples === s) return o; o?.dispose(); return this[k] = new THREE.WebGLRenderTarget(w, h, { samples: s, depthBuffer: false }); }
  layer(w, e) { const c = w.camera.layers; c.set(0); c.enable(w.eras.indexOf(e) + 1); const save = w.drawing; w.drawing = e; for (const a of w.actors.values()) if (a.era == null && a.u) { a.u.uTint.value.copy(w.tint(e).value); a.u.uSat.value = w.sat(e).value; a.u.uEx.value = w.ex(e).value; } w.drawing = save; }
  render(w, { samples = 4, target = null } = {}) {
    const r = this.r, u = this.u; if (target) this.sz.set(target.width, target.height); else r.getDrawingBufferSize(this.sz); const W = this.sz.x, H = this.sz.y, P = w.peel, A = this.rt('A', W, H, samples), sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setClearColor(0xe9dfc9, 1);
    this.layer(w, w.era); r.setRenderTarget(A); r.clear(); r.render(w.scene, w.camera); u.uA.value = A.texture; if (P.k > .001) { const B = this.rt('B', W, H, samples); this.layer(w, P.other); r.setRenderTarget(B); r.clear(); r.render(w.scene, w.camera); u.uB.value = B.texture; }
    u.uK.value = P.k; u.uO.value.set(P.x, P.y); u.uAsp.value = W / H; u.uTime.value = w.time; u.uWash.value = w.w0 ?? 1; u.uFog.value = w.fog || 0; u.uPx.value = w.camera.position.x; w.skyOf(w.era, u.uWa.value); w.skyOf(P.other, u.uWb.value); r.setRenderTarget(target); r.render(this.sc, this.cam); r.shadowMap.autoUpdate = sm;
  }
}
