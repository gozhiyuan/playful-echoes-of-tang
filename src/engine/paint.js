// 水墨/青绿 渲染核心：全局 uniform、笔触材质、天空、后期墨线。整个管线工作在显示(sRGB)空间，像真颜料那样直接混色。
import * as THREE from 'three';
import { pic } from './asset.js';
THREE.ColorManagement.enabled = false;
const V3 = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
export const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

// ---------- 可平铺噪声贴图 R:fbm G:纸纹 B:竖向皴 A:白噪 ----------
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let _noise;
export function noiseTex() {
  if (_noise) return _noise;
  const N = 256, d = new Uint8Array(N * N * 4), r = mulberry(7);
  const grid = (p) => { const g = new Float32Array(p * p); for (let i = 0; i < g.length; i++) g[i] = r(); return g; };
  const layer = (px, py) => { const g = new Float32Array(px * py); for (let i = 0; i < g.length; i++) g[i] = r(); return (x, y) => { const fx = x / N * px, fy = y / N * py, x0 = fx | 0, y0 = fy | 0; let u = fx - x0, v = fy - y0; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = g[(y0 % py) * px + x0 % px], b = g[(y0 % py) * px + (x0 + 1) % px], c = g[((y0 + 1) % py) * px + x0 % px], e = g[((y0 + 1) % py) * px + (x0 + 1) % px]; return (a + (b - a) * u) * (1 - v) + (c + (e - c) * u) * v; }; };
  const F = [[4, .5], [8, .25], [16, .13], [32, .08], [64, .04]].map(([p, a]) => [layer(p, p), a]), P = [layer(64, 64), layer(128, 128)], S = [layer(48, 6), layer(96, 10), layer(24, 4)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let f = 0; for (const [l, a] of F) f += l(x, y) * a; const i = (y * N + x) * 4;
    d[i] = Math.max(0, Math.min(255, ((f - .5) * 1.7 + .5) * 255)); d[i + 1] = (P[0](x, y) * .5 + P[1](x, y) * .3 + r() * .2) * 255;
    d[i + 2] = (S[0](x, y) * .5 + S[1](x, y) * .25 + S[2](x, y) * .25) * 255; d[i + 3] = r() * 255;
  }
  _noise = new THREE.DataTexture(d, N, N); _noise.wrapS = _noise.wrapT = THREE.RepeatWrapping; _noise.magFilter = THREE.LinearFilter; _noise.minFilter = THREE.LinearMipmapLinearFilter; _noise.generateMipmaps = true; _noise.needsUpdate = true;
  return _noise;
}
export const NSPOT = 8, NLAMP = 8;
export const G = { // 全局 uniform（所有材质共享同一对象引用）
  uTime: { value: 0 }, uLive: { value: 0 }, uNoise: { value: null }, uPaper: { value: V3('#efe6d2') }, uSpots: { value: Array.from({ length: NSPOT }, () => new THREE.Vector4(0, 0, 0, 0)) }, uPaint: { value: 1 },
  uSunDir: { value: new THREE.Vector3(.5, .8, .3).normalize() }, uSunCol: { value: V3('#fff6e2') }, uShade: { value: V3('#7f8ea0') }, uMist: { value: V3('#e6dfcb') }, uFog: { value: new THREE.Vector4(40, 220, 6, .5) }, // near far 雾高 低雾强度
  uSkyTop: { value: V3('#a9bfc0') }, uSkyLow: { value: V3('#efe4cb') }, uStars: { value: 0 }, uMoon: { value: new THREE.Vector4(0, .5, -1, 0) }, uSunDisc: { value: 0 }, uCloud: { value: .5 },
  uLampP: { value: Array.from({ length: NLAMP }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLampC: { value: Array.from({ length: NLAMP }, () => new THREE.Vector4(1, .7, .35, 0)) }, uWind: { value: 1 }, uRes: { value: new THREE.Vector2(1280, 720) }, uInk: { value: V3('#2a2622') },
  uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, // 主角胸口位置 + 强度：挡在镜头与主角之间的东西化开（只在跟随镜头里用）
};
export const PAINT_FNS = /* glsl */`
uniform float uTime,uPaint,uLive;uniform sampler2D uNoise;uniform vec3 uPaper,uSunDir,uSunCol,uShade,uMist,uInk;uniform vec4 uCut,uSpots[${NSPOT}],uFog,uLampP[${NLAMP}],uLampC[${NLAMP}];
float paintAt(vec3 p){float n=texture2D(uNoise,p.xz*.045+p.y*.03).r*.7+texture2D(uNoise,p.xz*.21+p.y*.13).r*.3;float m=uPaint*1.3;for(int i=0;i<${NSPOT};i++){float r=uSpots[i].w;if(r>0.){float d=distance(p,uSpots[i].xyz);m=max(m,(r-d)/(2.+r*.16)+.25);}}return clamp(m+(n-.5)*1.0,0.,1.);}
vec3 mistMix(vec3 c,vec3 p,float vd){float n=texture2D(uNoise,p.xz*.006+vec2(uTime*.002,0.)).r;float f=smoothstep(uFog.x,uFog.y,vd*(.8+.4*n));float low=uFog.w*smoothstep(uFog.z*(.6+n),-2.,p.y)*smoothstep(12.,70.,vd);f=1.-(1.-f)*(1.-low);return mix(c,uMist,f);}
void cutaway(vec3 p){
#ifdef GROUND
/* 地面不化：镜头贴着坡走，化开了底下是空的，露出一片白纸 */return;
#endif
if(uCut.w<=0.)return;vec3 a=uCut.xyz-cameraPosition;float L=length(a);a/=L;float t=dot(p-cameraPosition,a);float k=(1.-smoothstep(.45,.95,length(p-cameraPosition)))*uCut.w;/* 贴在镜头上的（路人的后脑勺、逼到墙角时的自己）也化开 */if(t>0.&&t<L-.75){float d=length(p-cameraPosition-a*t);k=max(k,(1.-smoothstep(.72,.98,d))*smoothstep(.75,1.1,L-t)*uCut.w);}if(k<=.02)return;k=smoothstep(.12,.82,k);if(fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))<k*1.02)discard;}
/* 挡在中间的树干整根化开：只算水平距离，不留半截悬在空中、半截戳在地上 */
void cutTrunk(vec3 p){if(uCut.w<=0.)return;vec2 a=uCut.xz-cameraPosition.xz;float L=length(a);a/=max(L,.01);vec2 q=p.xz-cameraPosition.xz;float t=dot(q,a);if(t<0.||t>L-.75)return;float k=(1.-smoothstep(.72,.98,length(q-a*t)))*smoothstep(.75,1.1,L-t)*uCut.w;k=smoothstep(.12,.82,k);if(fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))<k*1.02)discard;}
vec3 unpainted(vec3 c,vec3 p,float shade){cutaway(p);if(uPaint>=1.)return c;/* 整张都上了色，不用再算哪儿留白 */float pt=paintAt(p);float g=dot(c,vec3(.3,.55,.15));vec3 blank=uPaper*(.965+.035*shade)-vec3(.05)*smoothstep(.35,.0,g);float edge=smoothstep(.12,.5,pt)*(1.-smoothstep(.5,.95,pt));vec3 o=mix(blank,c,smoothstep(.3,.75,pt));o=mix(o,o*vec3(.62,.66,.70),edge*.55);return o;}
vec3 lamps(vec3 p,vec3 n){vec3 a=vec3(0.);for(int i=0;i<${NLAMP};i++){vec4 l=uLampP[i];if(uLampC[i].w>0.){vec3 d=l.xyz-p;float r=length(d);float k=max(0.,1.-r/l.w);a+=uLampC[i].rgb*uLampC[i].w*k*k*(.45+.55*max(0.,dot(n,d/max(r,.01))));}}return a;}
`;
/** 手机写法：影子从每个像素取 16 次改成 4 次（照样按远近搭着算，边是软的），地面三样画各取一次。贴图取得多是手机上最费的一项。只管开了以后新做的材质 */
let LITE = 0; const SOFT = THREE.ShaderChunk.shadowmap_pars_fragment, FOUR = (() => { const a = SOFT.indexOf('shadow = (', SOFT.indexOf('SHADOWMAP_TYPE_PCF_SOFT )', SOFT.indexOf('float getShadow('))), b = SOFT.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a); return a < 0 || b < 0 ? SOFT : SOFT.slice(0, a) + 'shadow=mix(mix(texture2DCompare(shadowMap,uv,shadowCoord.z),texture2DCompare(shadowMap,uv+vec2(dx,0.0),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,uv+vec2(0.0,dy),shadowCoord.z),texture2DCompare(shadowMap,uv+texelSize,shadowCoord.z),f.x),f.y);\n' + SOFT.slice(b); })();
export const lite = (on) => { LITE = on && !globalThis.__nolite ? 1 : 0; on = LITE; THREE.ShaderChunk.shadowmap_pars_fragment = on ? FOUR : SOFT; for (const k in TX) TX[k].value.anisotropy = on ? 2 : 4; };
const uni = () => { G.uNoise.value ||= noiseTex(); return G; };
// ---------- 手绘质地 ----------
// 可拼接的画（assets/art/tex/*.webp，均值已归到中灰，只管“笔触”，颜色仍由各处自己定）。没装好之前是一片中灰，等于没有。
const TX = {}; let texOff = false;
export const noPaintTex = () => { texOff = true; };
export function ptex(id) { if (!TX[id]) { const g = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); g.needsUpdate = true; const u = TX[id] = { value: g }; if (!texOff) pic(`art/tex/${id}.webp`).then((s) => s && new THREE.TextureLoader().load(s, (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = LITE ? 2 : 4; t.colorSpace = THREE.NoColorSpace; u.value = t; }, undefined, () => 0)); } return TX[id]; }
/** 质地的搭配：[平处, 平处有草, 陡处, 一块几米, 几成] */
const TEXSET = { cliff: ['earth', 'grass', 'cliff', 9, .85], ground: ['earth', 'grass', 'cliff', 3.4, .8], rock: ['rock', 'rock', 'rock', 2.4, .9], made: ['wood', 'rock', 'thatch', 1.7, .75, 1, 'brick'] };   // made：人做的东西，褐的当木、灰的当石、黄的当草，跟着物件自己的坐标走（船动画不动）
const TEXFRAG = `
        #ifdef USE_PT
        {float ty=smoothstep(.5,.78,an.y+(nA.g-.5)*.3),gr=smoothstep(.0,.07,pBase.g-pBase.r+.02+(nB.r-.5)*.05);vec2 r2=mat2(.8,.6,-.6,.8)*vWP.xz;
        #ifdef LITE
        float fs=min(uPS,3.4);vec3 fl=mix(texture2D(uPA,vWP.xz/fs).rgb,mix(vec3(.5),texture2D(uPB,vWP.xz/fs*2.9).rgb,.62),gr),st=texture2D(uPC,(an.x>an.z?vWP.zy:vWP.xy)/uPS).rgb;
        #else
        float fs=min(uPS,3.4);vec3 fl=mix(texture2D(uPA,vWP.xz/fs).rgb*.62+texture2D(uPA,r2/fs*.37).rgb*.38,mix(vec3(.5),texture2D(uPB,vWP.xz/fs*2.9).rgb*.5+texture2D(uPB,r2/fs*1.9+.3).rgb*.5,.62),gr);float nr=.85*(1.-smoothstep(5.,16.,distance(cameraPosition,vWP))),sw=smoothstep(-.16,.16,an.x-an.z);
        #define PT_SIDE(u) (texture2D(uPC,(u)/uPS).rgb*.5+mix(texture2D(uPC,(u)/uPS*.31+.4).rgb,texture2D(uPC,(u)/uPS*2.6+.17).rgb,nr)*.5)
        vec3 st=mix(PT_SIDE(vWP.xy),PT_SIDE(vWP.zy),sw);
        #endif
        vec3 tx=mix(st,fl,ty);tx=mix(tx,vec3(dot(tx,vec3(.3,.59,.11))),.85*smoothstep(.0,.035,pBase.b-pBase.r));c*=mix(vec3(1.),tx*2.,uPK);}   // 雪和冷灰的石头只留深浅，不带花色
        #endif
        #ifdef USE_PT2
        {vec3 ln=abs(normalize(vLN));vec2 q=(ln.y>.6?vLP.xz:ln.x>ln.z?vLP.zy:vLP.xy)/uPS;vec3 pb=pow(max(pBase,0.),vec3(.4545));float mx=max(pb.r,max(pb.g,pb.b)),sa=(mx-min(pb.r,min(pb.g,pb.b)))/max(mx,.01),gy=smoothstep(.3,.24,sa),st=smoothstep(.52,.62,mx)*smoothstep(.3,.4,sa)*smoothstep(.78,.84,pb.g/max(pb.r,.01));if(vKd>1.5){st=1.;gy=0.;}
        vec3 t=mix(mix(texture2D(uPA,q).rgb,texture2D(uPC,q).rgb,st),texture2D(uPB,q*.8).rgb,gy);if(vKd>2.5){gy=.3;vec2 tn=normalize(vec2(-vLN.z,vLN.x)+1e-5);t=texture2D(uPD,(ln.y>.6?vLP.xz:vec2(dot(vLP.xz,tn),vLP.y))/2.1).rgb;}float l=dot(t,vec3(.3,.59,.11));c*=mix(vec3(1.),mix(vec3(l),t,.45)*2.,uPK*(1.-.55*gy*smoothstep(.62,.8,mx)));}   // 粉墙、灰泥上的石花淡一些
        #endif
        #ifdef USE_CLOTH   // 衣料：近看有斜纹的织法和丝缕的粗细，跟着衣裳自己的坐标走，远了自然看不见
        {vec3 ln=abs(normalize(vLN));vec2 q=ln.y>.6?vLP.xz:ln.x>ln.z?vLP.zy:vLP.xy;float cd=distance(cameraPosition,vWP);
        c*=1.+.055*(1.-smoothstep(1.1,3.2,cd))*sin((q.x+q.y)*1500.)+.30*(1.-smoothstep(5.,14.,cd))*(texture2D(uNoise,q*vec2(5.5,.8)).r*.6+texture2D(uNoise,q*vec2(.8,5.5)+.4).g*.4-.5);}
        #endif`;
/** 复制一份材质（换颜色用）。three 自己的 clone 不带 onBeforeCompile，水墨着色会丢：晴天看不出来，黑的地方就全黑 */
export function cloneMat(m) { const u = m.userData; m.userData = {}; const c = m.clone(); m.userData = u; c.userData = { ...u }; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; }
/** 笔触材质：Lambert 光照 → 三段晕染 + 纸雾 + 留白。opts: color,map,vertexColors,side,alphaTest,transparent,wind(摆动幅度),line(0..1 折痕墨线),wash(颜料斑驳),strata(竖皴),emissive(自发光 0..1),skin(少阴影) */
export function paintMat(o = {}) {
  const { foliage = false, wind = 0, line = 1, wash = 1, strata = 0, emissive = 0, soft = 0, fur = 0, cloth = 0, tex = strata >= .45 ? 'cliff' : strata > .2 ? 'ground' : o.vertexColors && !o.map && !o.foliage && !o.transparent && !o.emissive && line > 0 ? 'made' : null, ...rest } = o;
  const m = new THREE.MeshLambertMaterial(rest), ts = TEXSET[tex]; if (ts) m.defines = { ...m.defines, [ts[5] ? 'USE_PT2' : 'USE_PT']: 1 }; if (LITE) m.defines = { ...m.defines, LITE: 1 }; if (fur) m.defines = { ...m.defines, USE_FUR: 1 }; if (cloth) m.defines = { ...m.defines, USE_CLOTH: 1 };
  if (rest.transparent) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; }
  m.userData.u = { uWash: { value: wash }, uStrata: { value: strata }, uEmis: { value: emissive }, uLineK: { value: line }, uWindA: { value: wind }, uSoft: { value: soft }, ...(fur && { uFur: { value: fur } }), ...(ts && { uPA: ptex(ts[0]), uPB: ptex(ts[1]), uPC: ptex(ts[2]), ...(ts[6] && { uPD: ptex(ts[6]) }), uPS: { value: ts[3] }, uPK: { value: ts[4] } }) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni(), m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uTime,uWindA,uWind;\n#ifdef USE_PT2\nvarying vec3 vLP,vLN;varying float vKd;\n#endif\n#if defined(USE_FUR)||defined(USE_CLOTH)\nvarying vec3 vLP,vLN;\n#endif')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip=vec3(0.);
        #ifdef USE_PT2
          vLP=position;vLN=normal;vKd=uv.x;
        #endif
        #if defined(USE_FUR)||defined(USE_CLOTH)
          vLP=position;vLN=normal;
        #endif
        #ifdef USE_INSTANCING
          ip=instanceMatrix[3].xyz;
        #endif
        if(uWindA>0.){float hh=max(0.,position.y);float ph=dot(ip.xz,vec2(.13,.17))+dot(position.xz,vec2(.35,.27));transformed.xz+=uWindA*uWind*hh*vec2(sin(uTime*1.1+ph)+.4*sin(uTime*2.7+ph*2.),.6*cos(uTime*.9+ph))*.035;}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wpp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wpp=instanceMatrix*wpp;
        #endif
        vWP=(modelMatrix*wpp).xyz;vWN=inverseTransformDirection(transformedNormal,viewMatrix);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uWash,uStrata,uEmis,uLineK,uSoft;\n#ifdef USE_PT2\nvarying vec3 vLP,vLN;varying float vKd;\n#endif\n#ifdef USE_CLOTH\nvarying vec3 vLP,vLN;\n#endif\n#if defined(USE_PT)||defined(USE_PT2)\nuniform sampler2D uPA,uPB,uPC,uPD;uniform float uPS,uPK;\n#endif\n#ifdef USE_FUR\nvarying vec3 vLP,vLN;uniform float uFur;\n#endif\n' + PAINT_FNS)
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n vec3 pBase=diffuseColor.rgb;diffuseColor.rgb=vec3(1.);')
      .replace('#include <opaque_fragment>', `
        vec3 wn=normalize(vWN)*faceDirection;
        vec3 an=abs(wn);vec2 nuv=an.y>.6?vWP.xz:(an.x>an.z?vWP.zy:vWP.xy);
        vec4 nA=texture2D(uNoise,nuv*.11),nB=texture2D(uNoise,nuv*.023+.3);
        float k=reflectedLight.directDiffuse.r*RECIPROCAL_PI*3.14159;
        float kk=k+(nA.r-.5)*.34*uWash+(nA.g-.5)*.1;
        float sh=smoothstep(.12,.42,kk)*.62+smoothstep(.5,.85,kk)*.38;sh=mix(sh,.35+.65*sh,uSoft);
        vec3 c=pBase;
        c*=mix(vec3(1.),vec3(.84+.32*nB.r),uWash*.8);
        c=mix(c,c*vec3(1.06,1.0,.92),(nA.r-.5)*uWash);
        if(uStrata>0.){float st=texture2D(uNoise,vec2(dot(vWP.xz,vec2(.7,.71))*.07,vWP.y*.018)).b;float stm=smoothstep(.52,.68,st+(nA.g-.5)*.12)*(1.-an.y*.8);c=mix(c,c*.55,stm*uStrata);}
        #ifdef USE_FUR
        {vec3 ln=abs(normalize(vLN));vec2 q=ln.y>.7?vLP.xz:ln.z>.75?vLP.xy:vec2(vLP.z*.55+vLP.y*.35,vLP.y-vLP.z*.25);float h1=texture2D(uNoise,q.yx*vec2(1.7,.55)).b,h2=texture2D(uNoise,q*.42+.2).r;c*=1.+uFur*((h1-.5)*.55+(h2-.5)*.30);} // 毛：顺着身子的短笔，跟着皮走，不跟着地走
        #endif
${TEXFRAG}${foliage ? `
        {float bm=smoothstep(.012,.04,pBase.r-pBase.g)*(1.-smoothstep(.48,.6,pBase.g))*smoothstep(.5,.62,pBase.b/max(pBase.r,.001))*(1.-smoothstep(9.,22.,length(vViewPosition)));   // 近处的树皮：竖纹、裂口，背光处也看得出是木头
        if(bm>.3)cutTrunk(vWP);if(bm>0.){vec2 bt=normalize(vec2(-wn.z,wn.x)+1e-4);vec2 bu=vec2(dot(vWP.xz,bt),vWP.y);float gr=texture2D(uNoise,bu*vec2(.3,.14)).b*.65+texture2D(uNoise,bu*vec2(.13,.05)+.37).b*.35;
        c=mix(c,(c+vec3(.05,.042,.034))*mix(.62,1.42,smoothstep(.34,.66,gr)),bm);}}` : ''}
        float sky=.5+.5*wn.y;
        vec3 lit=mix(uShade*(.82+.18*sky),uSunCol,sh)+lamps(vWP,wn);
        {float hi=max(lit.r,max(lit.g,lit.b));if(hi>.92)lit*=(.92+.34*(1.-exp(-(hi-.92)/.5)))/hi;} // 灯下压高光：贴着炭火脸也不发白
        vec3 col=mix(c*lit,pBase,uEmis);
        float vd=length(vViewPosition);
        col=mistMix(col,vWP,vd*(1.-.6*uEmis));
        {vec3 full=col;col=unpainted(col,vWP,sh);if(uSoft>.3)col=mix(col,full,uLive*.92);}
        outgoingLight=col;
        diffuseColor.a=mix(diffuseColor.a,diffuseColor.a,1.);
        #include <opaque_fragment>
        #ifdef OPAQUE
          gl_FragColor.a=mix(.5,.5+.5*dot(wn,vec3(.62,.35,.48)),uLineK);
        #endif`)
      .replace('#include <normal_fragment_begin>', foliage ? THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0') : '#include <normal_fragment_begin>')
      .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => 'paint3' + (m.defines?.LITE ? 'L' : '') + (rest.transparent ? 't' : '') + (foliage ? 'f' : '') + (fur ? 'h' : '') + (ts ? (ts[5] ? 'q' : 'p') : '') + (cloth ? 'c' : '');
  return m;
}
/** 自定义 shader 材质（水、瀑布、粒子等），自动注入全局 uniform 与 PAINT_FNS */
export function rawMat({ vert, frag, uniforms = {}, transparent = false, side = THREE.FrontSide, depthWrite = !transparent, additive = false, ...r }) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...uni(), ...uniforms }, side, transparent, depthWrite, vertexShader: 'varying vec2 vUv;varying vec3 vWP;varying float vD;uniform float uTime;\n' + vert, fragmentShader: 'varying vec2 vUv;varying vec3 vWP;varying float vD;\n' + PAINT_FNS + frag, ...r });
  if (transparent) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = additive ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; }
  return m;
}
export const STDVERT = 'void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mv=viewMatrix*w;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}';

// ---------- 天空 ----------
export function makeSky() {
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: uni(), vertexShader: 'varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: /* glsl */`varying vec3 vDir;uniform float uTime,uPaint,uStars,uSunDisc,uCloud;uniform sampler2D uNoise;uniform vec3 uPaper,uSkyTop,uSkyLow,uMist,uSunDir,uSunCol;uniform vec4 uMoon;
    float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float tri(vec3 d,float s){vec3 a=abs(d);return (texture2D(uNoise,d.xz*s).r*a.y+texture2D(uNoise,d.xy*s).r*a.z+texture2D(uNoise,d.zy*s).r*a.x)/(a.x+a.y+a.z);}
    void main(){vec3 d=normalize(vDir);float h=max(d.y,0.);
      vec3 c=mix(uSkyLow,uSkyTop,smoothstep(.02,.62,h+(tri(d,.7)-.5)*.16));
      vec2 cu=d.xz/(d.y+.28);float cl=texture2D(uNoise,cu*.09+vec2(uTime*.0012,0.)).r*.65+texture2D(uNoise,cu*.27-vec2(uTime*.002,0.)).r*.35;
      float cm=smoothstep(.52,.78,cl)*smoothstep(.0,.2,h)*uCloud;
      if(uStars>0.){
        vec3 q=d*170.;vec3 ip=floor(q);float hs=hash(ip);float st=step(.992,hs)*smoothstep(.5,.05,length(fract(q)-.5));float tw=.6+.4*sin(uTime*2.+hs*900.);
        vec3 mn=normalize(vec3(.55,.42,.72));float b=dot(d,mn);float band=exp(-b*b*22.);float mw=band*(.35+.9*smoothstep(.35,.75,tri(d+vec3(.2),1.7)))*(.55+.45*smoothstep(.2,.7,tri(d,4.)));
        vec3 q2=d*330.;float h2=hash(floor(q2));float s2=step(1.-.05*band,h2)*smoothstep(.55,.1,length(fract(q2)-.5));
        c+=uStars*(st*tw*vec3(1.,.96,.85)+mw*vec3(.34,.40,.52)+s2*vec3(.8,.85,1.)*.8)*smoothstep(-.02,.2,d.y)*(1.-cm*.8);}
      c=mix(c,mix(uMist,vec3(dot(uSkyTop,vec3(.33))),.12)*1.03,cm*.75);
      if(uMoon.w>0.){vec3 m=normalize(uMoon.xyz);float a=acos(clamp(dot(d,m),-1.,1.));float disc=smoothstep(uMoon.w,uMoon.w*.955,a);float mt=tri(d*3.+m,1.3);c+=vec3(.95,.88,.68)*exp(-a*a/(uMoon.w*uMoon.w*9.))*.32+vec3(.5,.55,.6)*exp(-a*5.)*.16;c=mix(c,vec3(.99,.96,.86)-smoothstep(.5,.7,mt)*vec3(.12,.12,.1),disc);}
      if(uSunDisc>0.){float a=acos(clamp(dot(d,uSunDir),-1.,1.));c=mix(c,vec3(.86,.30,.18),smoothstep(uSunDisc,uSunDisc*.93,a)*.92);c+=uSunCol*vec3(.35,.18,.08)*exp(-a*3.5);}
      c=mix(uMist,c,smoothstep(-.03,.14,d.y+(tri(d,1.1)-.5)*.08));
      float p=clamp(uPaint*1.6-.3+(tri(d,.9)-.5)*1.2*(1.-uPaint),0.,1.);
      c=mix(uPaper,c,smoothstep(.2,.8,p));
      gl_FragColor=vec4(c,.5);}` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), mat); s.frustumCulled = false; s.renderOrder = -1000; s.name = 'sky'; return s;
}
// ---------- 后期：墨线 + 纸纹 + 晕影 ----------
const CV = new THREE.Vector3();
export class Post {
  constructor(renderer) {
    this.r = renderer; this.u = { tC: { value: null }, tD: { value: null }, uNF: { value: new THREE.Vector2(.2, 900) }, uPx: { value: new THREE.Vector2() }, uLine: { value: 1 }, uGrain: { value: 1 }, uVig: { value: 1 }, uFade: { value: new THREE.Vector4(.94, .9, .82, 0) }, uWarp: { value: 0 }, uSat: { value: 1.06 }, uCon: { value: 1.0 }, uDrunk: { value: 0 }, tB: { value: null }, uBloom: { value: .35 }, uAsp: { value: 1.7 }, uCw: { value: new THREE.Vector4() }, uCt: { value: 1 }, uTx: { value: new THREE.Vector2() }, ...uni() };
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: /* glsl */`
      varying vec2 u;uniform sampler2D tC,tD,tB,uNoise;uniform float uBloom;uniform vec2 uNF,uPx;uniform float uLine,uGrain,uVig,uSat,uCon,uTime,uDrunk,uAsp;uniform vec4 uFade,uFog;uniform vec3 uPaper,uInk,uMist;uniform float uPaint,uCt;uniform vec4 uCw;uniform vec2 uTx;
      float L(vec2 p){float z=texture2D(tD,p).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
      void main(){vec2 au=vec2(u.x*uAsp,u.y);vec4 n=texture2D(uNoise,au*1.6);
        vec2 p=u+(n.rg-.5)*uPx*1.6;
        if(uDrunk>0.){p+=uDrunk*.012*vec2(sin(uTime*1.3+u.y*5.),cos(uTime*1.1+u.x*4.));}
        vec4 c0=texture2D(tC,p);vec3 c=c0.rgb;
        if(uDrunk>0.){vec2 o=vec2(.008*uDrunk*sin(uTime*.9),.004*uDrunk);c=mix(c,(texture2D(tC,p+o).rgb+texture2D(tC,p-o).rgb)*.5,.7);}
        float d=L(p);float w=mix(1.5,.7,smoothstep(5.,60.,d))*(.65+.8*n.r);vec2 e=uPx*w;
        float a=L(p+vec2(e.x,0.)),b=L(p-vec2(e.x,0.)),s=L(p+vec2(0.,e.y)),t=L(p-vec2(0.,e.y));
        float lap=abs(a+b+s+t-4.*d)/d;float le=smoothstep(.05,.16,lap);
        float na=texture2D(tC,p+vec2(e.x,0.)).a,nb=texture2D(tC,p-vec2(e.x,0.)).a,ns=texture2D(tC,p+vec2(0.,e.y)).a,nt=texture2D(tC,p-vec2(0.,e.y)).a;
        float ne=smoothstep(.13,.4,abs(na-nb)+abs(ns-nt))*(1.-smoothstep(25.,70.,d));
        float ln=max(le,ne*.62)*uLine*(1.-smoothstep(60.,260.,d)*.92)*(.72+.5*n.r);
        {float m=d,k=c0.a;if(a<m){m=a;k=na;}if(b<m){m=b;k=nb;}if(s<m){m=s;k=ns;}if(t<m)k=nt;ln*=1.-.9*step(abs(k-.5),.035)*(1.-smoothstep(12.,40.,d));}   // 近处的草叶不勾线：最靠前那一点是叶子（alpha 恰为 .5）就淡下去
        // 挡镜头的东西化开时是一粒一粒打掉的（paint.js 的 cutaway）：同一片地方在这里抹匀，看着是淡出去；那里也不勾线
        if(uCw.w>0.){float m=min(d,min(min(a,b),min(s,t)));vec2 q=(p-uCw.xy)*vec2(uAsp,1.)*2.*uCt;float k=1.-smoothstep(.92,1.0,m);if(m<uCw.z-.7)k=max(k,1.-smoothstep(1.0,1.1,length(q)*m));k*=uCw.w;if(k>.01){vec3 g=c*.2;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1.,.4):i==1?vec2(-.4,1.):i==2?vec2(-1.,-.4):vec2(.4,-1.);g+=texture2D(tC,p+uTx*o*1.3).rgb*.12+texture2D(tC,p+uTx*o.yx*2.7).rgb*.08;}float f=abs(a-d)+abs(b-d)+abs(s-d)+abs(t-d)>.25*d?1.:.0;c=mix(c,g,k*f);ln*=1.-k*f;}}
        float isMist=1.-smoothstep(.02,.22,distance(c,uMist));ln*=1.-isMist*.75*uPaint;if(uFog.y<30.)ln*=1.-smoothstep(uFog.y*.45,uFog.y*1.02,d);   // 大雪白茫（雾尽头不到三十米）里，墨线也一起没掉
        c=mix(c,uInk*.6+c*.22,clamp(ln,0.,1.)*.82);
        if(uBloom>0.){vec3 b=texture2D(tB,p).rgb;c+=b*uBloom*(1.-c*.55);}
        float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);c=(c-.5)*uCon+.5;
        vec4 g=texture2D(uNoise,au*2.7+.13);c*=1.+uGrain*((g.g-.5)*.10+(g.a-.5)*.025);
        vec2 q=(u-.5)*vec2(1.,1.);float v=smoothstep(.42,.86,length(q)*1.05+(texture2D(uNoise,au*.5).r-.5)*.10);c=mix(c,c*vec3(.74,.70,.66),v*uVig);
        float f=uFade.w;if(f>0.){float fn=texture2D(uNoise,au*.35).r*.6+texture2D(uNoise,au*1.3).r*.25+length(q)*-.55+.42;float m=smoothstep(1.-f*1.25-.12,1.-f*1.25+.12,1.-fn+.0);m=f>=.999?1.:m;c=mix(c,uFade.rgb*(1.+(g.g-.5)*.08),m);}
        gl_FragColor=vec4(c,1.);}` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false; this.scene.add(q); this.q = q;
    this.bu = { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } };
    this.bm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.bu, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float w[5];w[0]=.227;w[1]=.195;w[2]=.122;w[3]=.054;w[4]=.016;for(int i=-4;i<5;i++){vec3 s=texture2D(t,u+d*float(i)).rgb;if(th>0.){float m=max(s.r,max(s.g,s.b));s*=smoothstep(th,1.05,m)*(.35+1.3*(m-min(s.r,min(s.g,s.b))));}c+=s*w[i<0?-i:i];}gl_FragColor=vec4(c,1.);}' });
  }
  resize(w, h, samples = 4) {
    this.rt?.dispose(); const dt = new THREE.DepthTexture(w, h, THREE.UnsignedInt248Type); dt.format = THREE.DepthStencilFormat; /* 模板：靴子藏在袍子底下（boots.js） */
    this.rt = new THREE.WebGLRenderTarget(w, h, { depthTexture: dt, stencilBuffer: true, resolveStencilBuffer: false, samples, type: THREE.UnsignedByteType }); const bw = Math.max(2, w >> 2), bh = Math.max(2, h >> 2); this.b1?.dispose(); this.b2?.dispose(); this.b1 = new THREE.WebGLRenderTarget(bw, bh, { depthBuffer: false }); this.b2 = new THREE.WebGLRenderTarget(bw, bh, { depthBuffer: false }); this.u.tB.value = this.b1.texture; this.u.tC.value = this.rt.texture; this.u.tD.value = dt; this.w = w; this.h = h;
    const k = Math.max(1, h / 800); this.u.uPx.value.set(k / w, k / h); this.u.uTx.value.set(1 / w, 1 / h); this.u.uAsp.value = w / h; G.uRes.value.set(w, h);
  }
  render(scene, cam, target = null) {
    this.u.uNF.value.set(cam.near, cam.far); const r = this.r, cut = G.uCut.value, cw = this.u.uCw.value; if (cut.w > 0 && cam.isPerspectiveCamera) { CV.set(cut.x, cut.y, cut.z).project(cam); cw.set(CV.x * .5 + .5, CV.y * .5 + .5, Math.hypot(cut.x - cam.position.x, cut.y - cam.position.y, cut.z - cam.position.z), cut.w); this.u.uCt.value = Math.tan(cam.fov * Math.PI / 360); } else cw.w = 0; r.setRenderTarget(this.rt); r.clear(); /* 手机上影子隔帧更新：贴图与矩阵一起留用，看不出差别 */ if (scene !== this._sc || (this._sn = (this._sn || 0) + 1) % (this.shEvery || 1) === 0) { r.shadowMap.needsUpdate = true; this._sc = scene; } r.shadowMap.autoUpdate = false; r.render(scene, cam); r.shadowMap.needsUpdate = false;
    if (this.u.uBloom.value > 0) { const b = this.bu, k = 1.6 / this.b1.width, kv = 1.6 / this.b1.height; this.q.material = this.bm; const pass = (t, to, x, y, th) => { b.t.value = t; b.d.value.set(x, y); b.th.value = th; r.setRenderTarget(to); r.render(this.scene, this.cam); }; pass(this.rt.texture, this.b2, k, 0, .62); pass(this.b2.texture, this.b1, 0, kv, 0); pass(this.b1.texture, this.b2, k * 2.6, 0, 0); pass(this.b2.texture, this.b1, 0, kv * 2.6, 0); this.q.material = this.mat; }
    r.setRenderTarget(target); r.render(this.scene, this.cam); r.shadowMap.autoUpdate = true;
  }
}
// ---------- 时辰 ----------
export const TIMES = {
  day: { sun: [.55, .75, .35], sunCol: '#fff8e8', shade: '#8f9fae', mist: '#e9e2cf', top: '#9db9bd', low: '#efe6d0', fog: [45, 230, 7, .55], stars: 0, moon: 0, disc: 0, cloud: .6, ink: '#2a2622', paper: '#efe6d2' },
  dawn: { sun: [.8, .28, -.3], sunCol: '#ffe6c6', shade: '#8a8ca8', mist: '#efd9c4', top: '#a9b4c4', low: '#f3cfae', fog: [35, 200, 10, .8], stars: 0, moon: 0, disc: .05, cloud: .7, ink: '#2e2628', paper: '#efe2cc' },
  dusk: { sun: [-.75, .24, -.45], sunCol: '#ffd29a', shade: '#8a7d92', mist: '#e8c095', top: '#8f98a8', low: '#eeb57c', fog: [40, 230, 8, .6], stars: 0, moon: 0, disc: .06, cloud: .7, ink: '#2c2020', paper: '#eedcbc' },
  night: { sun: [-.35, .8, .3], sunCol: '#8fa3bd', shade: '#38445c', mist: '#3a475e', top: '#141c2e', low: '#33415a', fog: [35, 210, 7, .5], stars: 1, moon: .045, moonDir: [.35, .5, -.8], disc: 0, cloud: .25, ink: '#0d1018', paper: '#d9d3c2' },
};
export function applyTime(t, over = {}) {
  const p = { ...TIMES.day, ...(typeof t === 'string' ? TIMES[t] : t), ...over }; /* 场景自己起名的时辰（morning）没写全的，照白天的来；以前墨线会变成白的 */ const set = (u, h) => u.value.copy(V3(h));
  G.uSunDir.value.set(...p.sun).normalize(); set(G.uSunCol, p.sunCol); set(G.uShade, p.shade); set(G.uMist, p.mist); set(G.uSkyTop, p.top); set(G.uSkyLow, p.low); set(G.uInk, p.ink); set(G.uPaper, p.paper);
  G.uFog.value.set(...p.fog); G.uStars.value = p.stars; G.uSunDisc.value = p.disc; G.uCloud.value = p.cloud; const m = p.moonDir || [.35, .5, -.8]; G.uMoon.value.set(m[0], m[1], m[2], p.moon); return p;
}
