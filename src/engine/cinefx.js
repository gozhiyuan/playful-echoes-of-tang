// 诗影特效库：烘焙式水墨山、雾带、全屏绘制、曲线粒子流、字形粒子。全部由 uTime / uniform 驱动，可乱序跳转。
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise2, ridge } from './nature.js';
import { G, rawMat, mulberry, noiseTex, STDVERT } from './paint.js';
export const C = (h) => new THREE.Color(h);
/** 高质量程序噪声（只在烘焙时用，运行时用噪声贴图） */
export const NOISE = /* glsl */`
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s/.984;}
float rdg(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){float n=1.-abs(vn(p)*2.-1.);s+=a*n*n;p=mat2(1.7,1.1,-1.1,1.7)*p+3.1;a*=.5;}return s/.969;}
`;
const QV = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const FB = /* glsl */`
float fb(vec2 p){return texture2D(uNoise,p).r*.6+texture2D(uNoise,p*2.7+.31).r*.28+texture2D(uNoise,p*7.1+.67).r*.12;}
`;
export class FX {
  constructor(S) { this.S = S; this.junk = []; }
  keep(x) { this.junk.push(x); return x; }
  dispose() { this.junk.forEach((x) => x.dispose()); }
  group() { const g = new THREE.Group(); this.S.scene.add(g); return g; }
  /** 用 shader 画一次到贴图 */
  bake(frag, uniforms, w = 1024, h = 512, { repeat = false } = {}) {
    const rt = this.keep(new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })); if (repeat) { rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.wrapT = repeat === 'mirror' ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping; } rt.texture.anisotropy = 4;
    const m = new THREE.ShaderMaterial({ vertexShader: QV, fragmentShader: 'varying vec2 vUv;\n' + NOISE + frag, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending }), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), s = new THREE.Scene(); q.frustumCulled = false; s.add(q);
    const r = this.S.r, o = r.getRenderTarget(); r.setRenderTarget(rt); r.render(s, new THREE.Camera()); r.setRenderTarget(o); m.dispose(); q.geometry.dispose(); return rt.texture;
  }
  /** 一幅水墨群峰。peaks:[[中心x 0..1, 高 0..1, 半宽(以画高计), 种子, 方正度]...] 由远及近。
   *  输出 R 墨 G 石青比例 B 受光 A 覆盖 */
  peaks(peaks, { w = 1024, h = 512, mist = .75, cun = 1, moss = 1, rough = 1, vert = 0 } = {}) {
    const n = peaks.length, P = peaks.map((p) => new THREE.Vector4(p[0], p[1], p[2], p[3])), Q = peaks.map((p) => p[4] ?? 2);
    return this.bake(/* glsl */`uniform vec4 P[${n}];uniform float Q[${n}];uniform float asp,uMi,uCun,uMoss,uRo,uVe;
    void main(){vec4 o=vec4(0.);float px=1./${h}.;
      for(int i=0;i<${n};i++){vec4 p=P[i];float sd=p.w*17.3;vec2 q=vec2((vUv.x-p.x)*asp,vUv.y);
        q.x+=(fbm(q*4.+sd)-.5)*.075*uRo+(fbm(q*15.+sd)-.5)*.009*uRo;
        float x=q.x/p.z,ax=abs(x);float pr=exp(-pow(ax,Q[i])*1.35);
        float sk=(fbm(vec2(x*2.6+sd,sd))-.5)*.5*pr+(rdg(vec2(x*7.+sd,2.))-.4)*.085*pr+(vn(vec2(x*40.+sd,1.))-.5)*.007;
        float top=p.y*(pr+sk*uRo);float d=top-q.y;if(d<-.02||ax>3.)continue;
        float v=d/p.y;float in1=smoothstep(-px*.6,px*.9,d);
        float fan=x/(mix(.42+v*1.25,1.,uVe));
        float wob=fbm(vec2(fan*2.4+sd,v*2.6));
        float fold=fbm(vec2(fan*3.2+wob*.7+sd*1.7,v*1.4+sd));float fold2=fbm(vec2(fan*3.2+wob*.7+sd*1.7+.09,v*1.4+sd));
        float lit=clamp(.5+(fold2-fold)*7.+x*.18,0.,1.);
        float pt=smoothstep(.36,.62,fbm(vec2(fan*5.+sd*2.,v*5.+3.)));float c1=rdg(vec2(fan*6.+wob*1.5+sd,v*3.2+wob))*mix(.72,1.08,pt);float c2=rdg(vec2(fan*17.+wob*2.+sd,v*8.))*mix(1.05,.7,pt);
        float dry=.35+1.05*vn(q*vec2(190.,90.)+sd)*(.6+.8*vn(q*vec2(60.,33.)+sd));
        float st=smoothstep(.52,.86,c1)*.85+smoothstep(.55,.9,c2)*.42;st*=mix(.12,1.2,smoothstep(.36,.60,fbm(vec2(fan*4.2+sd*4.,v*6.+wob*2.))));
        float edge=smoothstep(.016+.012*vn(vec2(x*9.,sd)),0.,d)*(.55+.6*vn(vec2(x*23.+sd,4.)));
        float fad=1.-smoothstep(uMi*.25,uMi,v+(fbm(q*4.+sd*2.)-.5)*.35);
        float ink=clamp(edge*1.05+uCun*st*dry*(.30+.55*(1.-lit))*(.35+.65*fad)+(1.-lit)*.36*fad+smoothstep(.06,0.,d)*.18,0.,1.);
        if(uMoss>0.){vec2 g=vec2(q.x*70.,q.y*70.);vec2 ic=floor(g);float mk=smoothstep(.5,.62,fbm(q*7.+sd*3.))*smoothstep(.30,.0,v)*uMoss;for(int k=0;k<4;k++){vec2 c=ic+vec2(float(k&1),float(k>>1));vec2 r=h2(c+sd);vec2 dd=(g-c-r*.9)*vec2(1.,1.35);float rr=.16+.34*r.x;ink=max(ink,smoothstep(rr,rr*.55,length(dd))*step(1.-mk*.85,h1(c*1.7+sd))*.88);}}
        float cov=in1*fad;float veil=in1*(1.-fad)*.55;
        o.a*=1.-veil;
        vec4 f=vec4(ink,smoothstep(.66,.04,v+(fold-.5)*.42+(wob-.5)*.3),lit,1.);
        float a=cov+o.a*(1.-cov);o.rgb=a>0.?(f.rgb*cov+o.rgb*o.a*(1.-cov))/a:f.rgb;o.a=a;}
      gl_FragColor=o;}`, { P: { value: P }, Q: { value: Q }, asp: { value: w / h }, uMi: { value: mist }, uCun: { value: cun }, uMoss: { value: moss }, uRo: { value: rough }, uVe: { value: vert } }, w, h);
  }
  /** 水墨图层：颜料与墨分离，可从白描→设色→夜色。u: uInkC uHi uLo uLit uSha uPig(设色) uK(墨量) uFogC uFog uA uRev(晕开 0..1.2) uRc(晕开中心 uv) */
  layer(tex, { w, h, pos = [0, 0, 0], order = 0, parent, flip = false, ink = '#26221f', hi = '#4d7f92', lo = '#c7ab7c', lit = '#fff6e2', sha = '#97a1a8', paper = '#efe6d2', fogC = '#efe6d2', fog = 0, pig = 1, k = 1, rev = 2, rc = [.5, .8], a = 1, pv = 3, foot = 0, tex: rock = 0 }) {
    const u = { t: { value: tex }, uInkC: { value: C(ink) }, uHi: { value: C(hi) }, uLo: { value: C(lo) }, uLit: { value: C(lit) }, uSha: { value: C(sha) }, uPa: { value: C(paper) }, uFogC: { value: C(fogC) }, uFg: { value: fog }, uPig: { value: pig }, uK: { value: k }, uRev: { value: rev }, uRc: { value: new THREE.Vector2(...rc) }, uPv: { value: pv }, uFt: { value: foot }, uTx: { value: rock }, uA: { value: a }, uAs: { value: w / h }, uFx: { value: flip ? -1 : 1 }, uRim: { value: 0 }, uRimC: { value: C('#ffffff') } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), rawMat({ transparent: true, side: THREE.DoubleSide, uniforms: u, vert: STDVERT, frag: FB + /* glsl */`uniform sampler2D t;uniform vec3 uInkC,uHi,uLo,uLit,uSha,uPa,uFogC,uRimC;uniform float uFg,uPig,uK,uRev,uA,uAs,uFx,uRim,uPv,uFt,uTx;uniform vec2 uRc;
      void main(){vec2 q=vec2(uFx>0.?vUv.x:1.-vUv.x,vUv.y);vec4 m=texture2D(t,q);if(m.a<.004)discard;
        vec2 w=vUv*vec2(uAs,1.);float n=fb(w*.55);float n2=fb(w*2.3+.2);
        float d=distance(w,uRc*vec2(uAs,1.))/uAs;float r=uRev*1.5-d-(n-.5)*.55;float rv=smoothstep(0.,.10,r);float wet=smoothstep(0.,.05,r)*smoothstep(.22,.06,r);
        vec3 pg=mix(uLo,uHi,smoothstep(.15,.85,m.g+(n2-.5)*.5));pg=mix(pg,pg*.8+uPa*.2,n);float pr=uPv*1.5-d-(n-.5)*.6;float pk=smoothstep(0.,.16,pr);vec3 c=mix(uPa*.985,pg,uPig*pk*(.62+.38*m.g)+uPig*smoothstep(0.,.05,pr)*smoothstep(.2,.05,pr)*.25);
        c*=mix(uSha,uLit,smoothstep(.2,.8,m.b)*.8+.2*n2);
        if(uTx>0.){/*石面：竖向裂纹、斧劈短皴、受光的颗粒*/float wb=(n2-.5)*.10;float k1=texture2D(uNoise,vec2(w.x*4.2+wb,w.y*.75+n*.3)).b,k2=texture2D(uNoise,vec2(w.x*11.+wb*2.,w.y*3.1)).b,gr=texture2D(uNoise,w*13.).g;float cr=smoothstep(.55,.66,k1)*smoothstep(.40,.62,k2)*(1.-.55*m.b);c=mix(c,uInkC,cr*.55*uTx);c*=1.+(gr-.5)*.26*uTx+(smoothstep(.62,.72,k2)*m.b*.16)*uTx;}
        c=mix(c,uInkC,clamp(m.r*uK*(.82+.4*n2)+wet*.35,0.,1.));
        c+=uRimC*uRim*smoothstep(.55,1.,m.b)*m.g*(1.-m.r);
        c=mix(c,uFogC,uFg);float ed=smoothstep(0.,.05,vUv.y)*smoothstep(0.,.035,vUv.x)*smoothstep(1.,.965,vUv.x);if(uFt>0.)ed*=smoothstep(.04,1.,vWP.y/uFt-(n-.5)*.7);/*山脚化入雾中*/gl_FragColor=vec4(c,m.a*rv*uA*ed);}` }));
    m.position.set(...pos); m.renderOrder = order; m.u = u; m.frustumCulled = false; (parent || this.S.scene).add(m); return m;
  }
  /** 横向雾带 */
  mist({ w = 200, h = 30, pos = [0, 0, 0], order = 1, color = '#efe6d2', a = .8, parent, scale = 1, drift = .004, seed = 0, hard = 0 }) {
    const u = { uC: { value: C(color) }, uA: { value: a }, uSc: { value: new THREE.Vector2(w / 200 * scale, h / 200 * scale * 2) }, uDr: { value: drift }, uSd: { value: seed }, uHd: { value: hard } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), rawMat({ transparent: true, side: THREE.DoubleSide, uniforms: u, vert: STDVERT, frag: FB + 'uniform vec3 uC;uniform float uA,uDr,uSd,uHd;uniform vec2 uSc;void main(){vec2 p=(vUv-.5)*uSc*2.+uSd*.37;float n=fb(p*vec2(.6,1.)+vec2(uTime*uDr,0.));float m=fb(p*vec2(1.3,2.2)-vec2(uTime*uDr*1.7,.4));float e=1.-pow(abs(vUv.y-.5)*2.,1.5);e*=smoothstep(0.,.25,vUv.x)*smoothstep(1.,.75,vUv.x);float a=smoothstep(.25+uHd*.1,.85-uHd*.25,e*.75+(n-.5)*.9+(m-.5)*.4);gl_FragColor=vec4(uC*(1.+(m-.5)*.05),a*uA*smoothstep(0.,.18,vUv.y)*smoothstep(1.,.82,vUv.y));}' }));
    m.position.set(...pos); m.renderOrder = order; m.u = u; m.frustumCulled = false; (parent || this.S.scene).add(m); return m;
  }
  /** 平面 + 自定义片元（有 fb()、uNoise、uTime、vUv、vWP、vD） */
  plane(frag, uniforms, { w = 10, h = 10, pos = [0, 0, 0], rot = [0, 0, 0], order = 0, parent, additive = false, geo, vert = STDVERT, head = '', opaque = false }) { const m = new THREE.Mesh(geo || new THREE.PlaneGeometry(w, h), rawMat({ transparent: !opaque, additive, side: THREE.DoubleSide, uniforms, vert, frag: FB + '#define vD distance(vWP,cameraPosition)\n' + head + frag })); m.position.set(...pos); m.rotation.set(...rot); m.renderOrder = order; m.u = uniforms; m.frustumCulled = false; (parent || this.S.scene).add(m); return m; }
  /** 只写深度与法线通道、不改颜色的遮挡片（挡住其后物体的墨线） */
  occluder(parent, order) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64), this.keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: .5, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor, depthWrite: true }))); m.renderOrder = order; parent.add(m); return m; }
  /** 全屏绘制（在主场景中，经过后期）；片元里 p = 屏幕坐标（y -1..1，x 乘宽高比），asp */
  quad(body, uniforms = {}, { order = 900, parent, additive = false, head = '' } = {}) {
    const u = { asp: { value: this.S.aspect }, uA: { value: 1 }, ...uniforms }; const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), rawMat({ transparent: true, additive, uniforms: u, vert: 'void main(){vUv=uv;vWP=vec3(0.);vD=1.;gl_Position=vec4(position.xy,' + (order < 0 ? '.999999' : '0.') + ',1.);}', frag: FB + 'uniform float asp,uA;' + head + 'void main(){vec2 p=(vUv*2.-1.)*vec2(asp,1.);vec4 o=vec4(0.);' + body + 'o.a*=uA;gl_FragColor=o;}' })); m.material.depthTest = order < 0; m.material.depthWrite = false;
    m.renderOrder = order; m.frustumCulled = false; m.u = u; (parent || this.S.scene).add(m); return m;
  }
  /** 点云。attrs:{name:[size, fn(i,rand)->number|array]}；vert 中需给出 vec3 P（世界坐标）、float sz（世界直径）、vC(rgba) */
  points(n, attrs, vertBody, { uniforms = {}, seed = 3, additive = true, order = 60, parent, frag, vHead = '', maxPx = 60, minPx = 1 } = {}) {
    const r = mulberry(seed), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); let decl = '';
    const arr = Object.entries(attrs).map(([k, [s, f]]) => { const a = new Float32Array(n * s); g.setAttribute(k, new THREE.BufferAttribute(a, s)); decl += `attribute ${['', 'float', 'vec2', 'vec3', 'vec4'][s]} ${k};`; return [a, s, f]; });
    for (let i = 0; i < n; i++) for (const [a, s, f] of arr) { const v = f(i, r); s === 1 ? a[i] = v : a.set(v, i * s); }
    const m = new THREE.Points(g, rawMat({ transparent: true, additive, uniforms: { uRes: G.uRes, uA: { value: 1 }, ...uniforms }, vert: `uniform sampler2D uNoise;uniform vec2 uRes;uniform float uA;varying vec4 vC;varying float vS;` + decl + vHead + `void main(){vUv=vec2(0.);vec3 P=vec3(0.);float sz=.1;vC=vec4(1.);vS=0.;${vertBody}\nvWP=P;vec4 mv=viewMatrix*vec4(P,1.);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;float px=sz*projectionMatrix[1][1]*uRes.y*.5/max(.05,-mv.z);float kpx=clamp(px/${minPx.toFixed(1)},0.,1.);vC.a*=uA*kpx*kpx;gl_PointSize=clamp(px,${minPx.toFixed(1)},${maxPx.toFixed(1)});if(vC.a<.003||mv.z>-.1)gl_Position=vec4(2.,2.,2.,1.);}`, frag: 'varying vec4 vC;varying float vS;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;' + (frag || 'float a=exp(-d*d*5.)*smoothstep(1.,.7,d);') + 'gl_FragColor=vec4(vC.rgb,vC.a*a);}' }));
    m.frustumCulled = false; m.renderOrder = order; m.u = m.material.uniforms; (parent || this.S.scene).add(m); return m;
  }
  /** 从书法字形采样 n 个点，返回 [x,y](以字高 1 计，居中) 的 Float32Array；cols: ['疑是银河','落九天'] 右起竖排，或横排 */
  glyphPts(cols, n, { font = 'brush', vertical = true, gap = 1.35, seed = 5 } = {}) {
    const px = 150, F = { brush: "'EOT Brush','EOT Kai',serif", cursive: "'EOT Cursive','EOT Brush','EOT Kai',serif", kai: "'EOT Kai',serif" }[font]; const L = Math.max(...cols.map((c) => c.length)), cw = vertical ? cols.length * gap * px : L * px, ch = vertical ? L * px : cols.length * gap * px;
    const cv = document.createElement('canvas'); cv.width = Math.ceil(cw); cv.height = Math.ceil(ch); const x = cv.getContext('2d', { willReadFrequently: true }); x.font = `${px * .95}px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    cols.forEach((c, i) => [...c].forEach((q, j) => vertical ? x.fillText(q, cw - (i + .5) * gap * px, (j + .5) * px) : x.fillText(q, (j + .5) * px, (i + .5) * gap * px)));
    const d = x.getImageData(0, 0, cv.width, cv.height).data, ok = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) ok.push(i >> 2); const r = mulberry(seed), o = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const k = ok[(r() * ok.length) | 0] || 0; o[i * 2] = (k % cv.width + r() - cw / 2) / px; o[i * 2 + 1] = -((k / cv.width | 0) + r() - ch / 2) / px; } return o;
  }
  /** 银河贴图：R 亮度 G 核心暖色 B 星点 A 暗隙；竖向镜像可铺 */
  galaxy(w = 1024, h = 1024) { return this.bake('void main(){vec2 u=vUv;float x=(u.x-.5)*2.;vec2 q=vec2(u.x*2.2,u.y*6.);vec2 w=vec2(fbm(q*1.1),fbm(q*1.1+9.));float n=fbm(q+w*1.6);float m=fbm(q*2.6+w*2.4+4.);float off=(fbm(vec2(u.y*3.,2.))-.5)*.5;float core=exp(-pow(abs(x+off)*2.6,2.));float halo=exp(-pow(abs(x+off*.5)*1.45,2.));float r1=rdg(q*vec2(1.5,.7)+w*1.9+3.);float r2=rdg(q*vec2(3.4,1.6)+w*2.6+8.);float rift=(smoothstep(.46,.84,r1)*.8+smoothstep(.5,.9,r2)*.45*smoothstep(.3,.6,n))*smoothstep(.9,.1,abs(x+off*1.2));rift=min(rift,1.);float fil=smoothstep(.45,.8,rdg(q*3.+w*3.));float br=halo*(.25+.85*n)+core*(.35+.9*m);br*=1.-rift*.70;br+=fil*halo*.13*(1.-rift);float st=0.;for(int k=0;k<3;k++){vec2 g=u*vec2(190.,520.)*(1.+float(k)*.7);vec2 i=floor(g);vec2 r=h2(i+float(k)*31.);float d=length(fract(g)-.2-.6*r);st+=smoothstep(.30,.0,d)*step(1.-.16*(halo+core)*(1.-rift*.8),h1(i+7.*float(k)))*(.4+.6*r.x);}gl_FragColor=vec4(clamp(br*.8,0.,1.),clamp(core*(.4+m)*(1.-rift),0.,1.),clamp(st,0.,1.),rift);}', {}, w, h, { repeat: 'mirror' }); }
  /** 纸/墨剪影材质：平涂，可按噪声碎散（uDis 0..1）；配合蒙皮模型作影子 */
  flat(color = '#0a0c12', { alpha = 1, scale = 1.3 } = {}) {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: alpha, side: THREE.DoubleSide }); m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; const u = m.u = { uDis: { value: 0 }, uSc: { value: scale }, uNoise: G.uNoise, uTime: G.uTime }; G.uNoise.value ||= noiseTex();
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <project_vertex>', '#include <project_vertex>\nvQ=transformed;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;uniform float uDis,uSc,uTime;uniform sampler2D uNoise;').replace('#include <opaque_fragment>', 'float nz=texture2D(uNoise,vQ.xy*.35*uSc+uTime*.01).r*.6+texture2D(uNoise,vQ.zy*1.1*uSc).r*.4;float kk=smoothstep(uDis*1.2-.1,uDis*1.2+.02,nz+.05);if(kk<.02)discard;diffuseColor.a*=kk;outgoingLight*=.8+.5*nz;\n#include <opaque_fragment>').replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', ''); }; m.customProgramCacheKey = () => 'inkflat'; this.keep(m); return m;
  }
  /** 把演员换成同一种材质（影子、光之人） */
  tint(actor, mat) { actor.g.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = false; o.receiveShadow = false; } }); return actor; }
  /** 每帧把蒙皮网格顶点采样为世界坐标，写入点云属性 aP（影子化墨点用） */
  sampler(actor, n, seed = 4) { const ms = []; actor.g.traverse((o) => { if (o.isMesh) ms.push(o); }); const r = mulberry(seed), tot = ms.reduce((a, m) => a + m.geometry.attributes.position.count, 0), pk = []; for (let i = 0; i < n; i++) { let k = (r() * tot) | 0; for (const m of ms) { const c = m.geometry.attributes.position.count; if (k < c) { pk.push([m, k]); break; } k -= c; } } const v = new THREE.Vector3(); return (attr) => { actor.g.updateMatrixWorld(true); for (let i = 0; i < n; i++) { const [m, k] = pk[i]; m.getVertexPosition(k, v); v.applyMatrix4(m.matrixWorld); attr.setXYZ(i, v.x, v.y, v.z); } attr.needsUpdate = true; }; }
  /** 沿控制点 [[x,y,z,w]...] 的带状几何（朝向 eye），uv.y=路程 0..1 */
  ribbon(K, { n = 200, nx = 8, eye = [0, 5, 20], flat = false } = {}) {
    const m = K.length - 3, sp = (s) => { const f = Math.min(.9999, Math.max(0, s)) * m, i = f | 0, u = f - i, o = []; for (let k = 0; k < 4; k++) { const a = K[i][k], b = K[i + 1][k], c = K[i + 2][k], d = K[i + 3][k]; o.push(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u)); } return o; };
    const P = [], S0 = [], W = [], E = new THREE.Vector3(...eye); for (let j = 0; j <= n; j++) { const s = j / n, p = sp(s), a = sp(s - .01), b = sp(s + .01), t = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), c = new THREE.Vector3(p[0], p[1], p[2]); const d = flat ? new THREE.Vector3(-t.z, 0, t.x) : t.clone().cross(E.clone().sub(c)); d.normalize(); if (d.x < 0) d.negate(); P.push(c); S0.push(d); W.push(p[3]); }
    const pos = [], uv = [], idx = []; for (let j = 0; j <= n; j++) { const d = new THREE.Vector3(); for (let q = -8; q <= 8; q++) d.add(S0[Math.max(0, Math.min(n, j + q))]); d.normalize(); for (let i = 0; i <= nx; i++) { const u = i / nx - .5; pos.push(P[j].x + d.x * u * W[j], P[j].y + d.y * u * W[j], P[j].z + d.z * u * W[j]); uv.push(i / nx, j / n); } } for (let j = 0; j < n; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  }
  /** 把若干 [模型, 动作, 时刻, 朝向] 拍成一行剪影图集（alpha=形体，rgb=白） */
  async crowdAtlas(list, px = 128) {
    const n = list.length, rt = this.keep(new THREE.WebGLRenderTarget(px * n, px * 2, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })), r = this.S.r, sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-.6, .6, 2.3, -.1, .1, 20), mat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }), o = r.getRenderTarget(), ac = r.autoClear, cc = r.getClearAlpha(); r.setRenderTarget(rt); r.setClearAlpha(0); r.clear(); r.autoClear = false;
    for (let i = 0; i < n; i++) { const [m, pose, t, yaw] = list[i], a = await this.S.actor(m, pose); this.S.actors.pop(); this.S.scene.remove(a.g); a.g.traverse((q) => { if (q.isMesh) q.material = mat; }); const c = a.clips[pose] || Object.values(a.clips)[0]; if (c) { a.mixer.stopAllAction(); const k = a.mixer.clipAction(c); k.reset(); k.setEffectiveWeight(1); k.play(); a.mixer.setTime(t % c.duration); } a.g.rotation.y = yaw; sc.add(a.g); a.g.updateMatrixWorld(true); cam.position.set(0, 0, 6); cam.updateMatrixWorld(); rt.viewport.set(px * i, 0, px, px * 2); rt.scissor.copy(rt.viewport); r.setRenderTarget(rt); r.render(sc, cam); sc.remove(a.g); }
    rt.viewport.set(0, 0, px * n, px * 2); r.setRenderTarget(o); r.autoClear = ac; r.setClearAlpha(cc); mat.dispose(); return rt.texture;
  }
  /** Canvas2D 画的贴图（剪影、道具） */
  canvas(w, h, draw) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = this.keep(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
}
/** 顶点着色器里的样条：uniform vec4 K[n]（xyz 与宽度），spl(s, tangent, width) */
export const splineGLSL = (n, nm = 'K') => `uniform vec4 ${nm}[${n}];vec3 spl(float s,out vec3 tg,out float wd){float f=clamp(s,0.,.9999)*float(${n - 3});int i=int(floor(f));f=fract(f);vec4 a=${nm}[i],b=${nm}[i+1],c=${nm}[i+2],d=${nm}[i+3];vec4 r=.5*((2.*b)+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f);tg=normalize(.5*((c-a)+2.*(2.*a-5.*b+4.*c-d)*f+3.*(3.*b-a-3.*c+d)*f*f).xyz);wd=r.w;return r.xyz;}`;
export const vec4s = (a) => ({ value: a.map((p) => new THREE.Vector4(...p)) });
/** 圆润的墨石（平滑法线），给近景前景用 */
export function boulder(seed = 1, { color = '#59616c', top = '#7e8a94', sy = 1, detail = 5 } = {}) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); const p = g.attributes.position, v = new THREE.Vector3(), col = new Float32Array(p.count * 3), a = C(color), b = C(top);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = ridge(v.x * 1.1 + seed * 7.1, v.z * 1.1 + v.y * .7 + seed * 3.3, 4), m = noise2(v.x * 3 + seed, v.y * 3 + v.z * 2.4), f = noise2(v.x * 9 + seed, v.y * 9 + v.z * 8); v.multiplyScalar(.66 + n * .5 + (m - .5) * .22 + (f - .5) * .05); v.y = (v.y > .45 ? .45 + (v.y - .45) * .35 : v.y) * sy; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const k = a.clone().lerp(b, Math.max(0, nn.getY(i)) ** 2); col.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)); return g;
}
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
