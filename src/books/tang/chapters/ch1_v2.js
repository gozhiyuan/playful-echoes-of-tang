// 第一章 银河（V2 长卷 'lushan'）。剧本 ch1_v2.story。默认层 725 秋，揭开是 756 冬。
// 【756 的规矩】老李白看不见玩家：没有 talk，只能走近热点偷听。场上的人由剧本 @show/@hide 摆；
//   libai_o 跟着 c1_sc（v1/v2/sweep/v3/echo），其余人的条件故意不成立，换层时自动收走。
// 【白绢】断涧上那块没画完的，是 setup 里盖上去的一张白纸，看过古松（c1_bridge）才洇开；不用另画。
// 【给别章】见 docs/V2/ch1.md
// 【三维】world:'3d'，场景在 scenes/lushan_eras.js；地址加 ?scroll 看长卷版。下面 setup 的前半截（白绢、水线、雪）只给长卷用。
const OUT = "flag.c1_sc=='x'", DAY = '!flag.c1_dusk', FREE = 'flag.c1_free';
/** 能走到哪儿：没过涧、石台单独一幅、旧层与新层一样 */
const limits = (w, f, x) => { if (x > 57) return [60.8, 75.2]; if (!f.c1_bridge) return [.8, 25.8]; return [.8, 53.2]; };
export default {
  ready: true, id: 'ch1', no: '第一章', title: '银河', sub: '开元十三年 · 秋 · 庐山',
  scroll: 'lushan', scene: 'lushan', world: '3d', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'lushan', battery: 61,
  start: 'ch1_start', paint: 'blank', hours: 0, cover: 'cg/f1_falls', letters: ['libai', 'granny'], juan: { to: 57, pics: ['cg/f1_falls', 'cg/c1_two', 'cg/c1_yinhe'] }, models: ['libai_old', 'zongshi', 'weizichun', 'envoy', 'groom'],
  setup(w, g) {
    if (!w.scroll) return import('../scenes/lushan_eras.js').then((m) => m.stage3(w, g, this));
    const T = w.THREE, P = w.points; w.lim = limits(w, g.state.flags, P.start.x); const ch = this; if (g.state.flags.c1_hours) ch.hours = 3; else ch.hours = 0;
    // 断涧上的白绢：帘纹、毛边，洇开时从边上往里退
    const u = { uK: { value: g.state.flags.c1_bridge ? 0 : 1 }, uTime: w.uTime }, H = w.H, sheet = new T.Mesh(new T.PlaneGeometry(9, H * 1.1), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uK;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float e=min(v.x,1.-v.x)*2.,m=n(v*vec2(9.,11.))*.6+n(v*vec2(27.,31.))*.4;float a=smoothstep(0.,.10,e-.12-m*.3-(1.-uK)*1.35);if(a<.01)discard;float l=.985+.015*step(.5,fract(v.y*150.));vec3 c=vec3(.925,.895,.82)*l;c-=.05*smoothstep(.12,.0,e-.18-m*.3);gl_FragColor=vec4(c,a);}' }));
    sheet.position.set(P.gully.x, H / 2, 0); sheet.renderOrder = 6; sheet.frustumCulled = false; sheet.layers.set(1); w.add(sheet);
    // 瀑布的水线（725 层）与雪（756 层）：几百个点，跟着画走
    const pts = (n, layer, vs, fs, order) => { const G = new T.BufferGeometry(), a = new Float32Array(n * 3), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { a[i * 3] = Math.random(); a[i * 3 + 1] = Math.random(); a[i * 3 + 2] = 0; s[i * 2] = Math.random(); s[i * 2 + 1] = Math.random(); } G.setAttribute('position', new T.BufferAttribute(a, 3)); G.setAttribute('aS', new T.BufferAttribute(s, 2)); const m = new T.Points(G, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uTime: w.uTime, uA: { value: 1 }, uH: { value: 720 }, uX: { value: 0 } }, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; m.renderOrder = order; m.layers.set(layer); w.add(m); return m; };
    const snow = pts(420, 2, 'attribute vec2 aS;uniform float uTime,uH,uX;varying float vA;void main(){float sp=.35+aS.x*.5;vec3 p=vec3(uX+(fract(position.x+uTime*.012*(aS.y-.3))-.5)*26.,fract(position.y-uTime*sp*.09)*10.,0.);p.x+=sin(uTime*.7+aS.y*20.)*.25;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=(1.5+aS.y*aS.y*5.)*uH/720.;vA=.35+.6*aS.x;}', 'uniform float uA;varying float vA;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.99,.97,smoothstep(.5,.15,r)*vA*uA);}', 40);
    const spray = pts(240, 1, 'attribute vec2 aS;uniform float uTime,uH,uX;varying float vA;void main(){float k=fract(position.y+uTime*(.28+aS.x*.22));vec3 p=vec3(uX+(position.x-.5)*(1.1+k*.7),9.2-k*k*7.2,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=(1.5+aS.y*3.5)*uH/720.;vA=sin(k*3.14)*.55;}', 'uniform float uA;varying float vA;void main(){vec2 q=(gl_PointCoord-.5)*vec2(2.2,1.);float r=length(q);gl_FragColor=vec4(1.,1.,.98,smoothstep(.5,.1,r)*vA*uA);}', 4);
    spray.material.uniforms.uX.value = P.falls_look.x;
    w.onUpdate((t, dt) => { const f = g.state.flags; if (f.c1_hours) ch.hours = 3; w.lim = limits(w, f, g.pl?.pos.x ?? 0); u.uK.value += ((f.c1_bridge ? 0 : 1) - u.uK.value) * Math.min(1, dt * .9); sheet.visible = u.uK.value > .02; const s = snow.material.uniforms, h = g.renderer.domElement.height; s.uH.value = spray.material.uniforms.uH.value = h; s.uX.value = w.camera.position.x; const still = f.c1_night || f.c1_sc === 'v3' || f.c1_sc === 'echo'; s.uA.value += ((still ? 0 : 1) - s.uA.value) * Math.min(1, dt); spray.material.uniforms.uA.value = w.isNight ? .5 : 1; });
  },
  actors: [
    { id: 'cat', name: '墨团', model: 'cat', at: 'start', pose: 'idle', talk: 'ch1_cat', wander: 0 },
    { id: 'granny', name: '阿婆', model: 'granny', at: 'granny', pose: 'idle', era: 725, talk: 'ch1_granny', wander: 0 },
    { id: 'woodcutter', name: '樵夫', model: 'woodcutter', at: 'wood', pose: 'idle', era: 725, talk: 'ch1_wood', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_young', at: 'bye_li', pose: 'idle', era: 725, if: 'flag.c1_dawn', talk: 'ch1_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_young', at: 'ledge_b', pose: 'sit', era: 725, if: 'flag.c1_dusk', talk: 'ch1_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_young', at: 'libai', pose: 'idle', era: 725, talk: 'ch1_libai', wander: 0 },
    // 756
    { id: 'libai_o', name: '老李白', model: 'libai_old', at: 'porch', pose: 'idle', era: 756, if: "flag.c1_sc && flag.c1_sc!='none'", talk: 'ch1_porch7', wander: 0 },
    { id: 'zongshi', name: '宗氏', model: 'zongshi', at: 'door7', pose: 'idle', era: 756, if: OUT, talk: 'ch1_porch7', wander: 0 },
    { id: 'envoy', name: '使者', model: 'envoy', at: 'yard', pose: 'idle', era: 756, if: OUT, talk: 'ch1_porch7', wander: 0 },
    { id: 'groom', name: '牵马的孩子', model: 'groom', at: 'groom', pose: 'idle', era: 756, if: OUT, talk: 'ch1_porch7', wander: 0 },
    { id: 'horse7', name: '马', model: 'horse7', at: 'horse', pose: 'idle', era: 756, if: OUT, talk: 'ch1_porch7', wander: 0 },
    { id: 'weizichun', name: '韦子春', model: 'weizichun', at: 'yard', pose: 'idle', era: 756, if: OUT, talk: 'ch1_porch7', wander: 0 },
    { id: 'shisheng', name: '石生', model: 'shisheng', at: 'door7t', pose: 'idle', era: 756, if: OUT, talk: 'ch1_tea7', wander: 0 },
  ],
  // 鞋：漂在潭里，后来晾在石头上。读档重进也得在
  props: [{ id: 'shoe', at: 'shoe_w', if: 'flag.c1_met && !flag.c1_shoe', model: 'shoe', float: true }, { id: 'shoe', at: 'slab', if: 'flag.c1_shoe && !flag.c1_qiao', model: 'shoe' },
    // 樵夫手里的斧子、脚边一捆柴；夜里石台上，他脱下来那两只鞋
    { id: 'futou', at: 'woodcutter/R', model: 'futou' }, { id: 'chai', at: 'wood+.45,.03,-.95', if: "!flag.c1_sc || flag.c1_sc=='none'", model: 'firewood', rot: 40 },
    { id: 'xie1', at: 'ledge_b+-.42,.01,.55', if: 'flag.c1_shoes && flag.c1_dusk && !flag.c1_dawn', model: 'shoe', rot: 8 }, { id: 'xie2', at: 'ledge_b+-.58,.01,.6', if: 'flag.c1_shoes && flag.c1_dusk && !flag.c1_dawn', model: 'shoe', rot: -12 }],
  hotspots: [
    { id: 'cat1', at: 'cat1', r: 1.6, label: '墨团', node: 'ch1_cat1', if: 'flag.c1_cat==1', auto: true },
    { id: 'cat2', at: 'cat2', r: 1.6, label: '墨团', node: 'ch1_cat2', if: 'flag.c1_cat==2', auto: true },
    // 725
    { id: 'hail', at: 'platform', r: 4.5, era: 725, label: '瀑布', node: 'ch1_hail', if: 'flag.c1_bridge && !flag.c1_met', auto: true },
    { id: 'stream', at: 'stream', r: 1.6, era: 725, label: '溪水', node: 'ch1_stream' },
    { id: 'iou', at: 'iou_f', r: 1.5, era: 725, label: '墙上的纸', node: 'ch1_iou' },
    { id: 'pine', at: 'pine', r: 1.6, era: 725, label: '老松', node: 'ch1_pine' },
    { id: 'seedling', at: 'seedling', r: 1.4, era: 725, label: '几棵小松树', node: 'ch1_seedling', if: `${FREE} && ${DAY}` },
    { id: 'shoe', at: 'shoe_near', r: 2, era: 725, label: '捞鞋', node: 'ch1_shoe', if: 'flag.c1_met && !flag.c1_shoe' },
    { id: 'slab', at: 'slab', r: 1.7, era: 725, label: '晒着的鞋', node: 'ch1_peel', if: 'flag.c1_xie && !flag.c1_qiao && !memo.c1_snowhair' },
    { id: 'slab2', at: 'slab', r: 1.7, era: 725, label: '翘起来的角', node: 'ch1_qiao', if: 'flag.c1_qiao && !memo.c1_snowhair' },
    { id: 'sit', at: 'sit_me', r: 1.4, era: 725, label: '潭边平石', node: 'ch1_sit', if: `${FREE} && ${DAY}` },
    { id: 'spot', at: 'spot', r: 1.8, era: 725, label: '空地', node: 'ch1_spot', if: `${FREE} && ${DAY}` },
    // 夜里下来打水（ch1_thirst）：从石台底下走到潭边，再走回来
    { id: 'fill', at: 'shoe_near', r: 2, era: 725, label: '打水', node: 'ch1_fill', if: "flag.c1_water=='go'" },
    { id: 'up', at: 'spot', r: 1.6, era: 725, label: '上石台', node: 'ch1_up', if: "flag.c1_water=='go' || flag.c1_water=='full'" },
    // 756
    { id: 'tea7', at: 'door', r: 2, era: 756, label: '茶寮', node: 'ch1_tea7', if: FREE },
    { id: 'iou7', at: 'iou_f', r: 1.5, era: 756, label: '墙上的欠条', node: 'ch1_iou7', if: FREE },
    { id: 'pine7', at: 'pine', r: 1.8, era: 756, label: '老松', node: 'ch1_pine7', if: FREE },
    { id: 'gully7', at: 'gully', r: 2, era: 756, label: '雪桥', node: 'ch1_gully7', if: FREE },
    { id: 'falls7', at: 'fallsfoot', r: 1.6, era: 756, label: '冰瀑', node: 'ch1_falls7', if: FREE },
    { id: 'snow7', at: 'snowpath', r: 1.4, era: 756, label: '门前的雪', node: 'ch1_snow7', if: FREE },
    { id: 'porch7', at: 'window', r: 1.6, era: 756, label: '草堂窗下', node: 'ch1_porch7', if: FREE },
    { id: 'wall7', at: 'spot', r: 1.5, era: 756, label: '窗纸上的洞', node: 'ch1_wall7', if: FREE },
  ],
  // 路上听见的（engine/calls.js）：人还没见着，先听见他骂。都不拦路
  calls: [
    { id: 'far', who: '有人在骂', say: '你再说一遍！', at: 'cat1', r: 5, era: 725, if: 'flag.c1_cat>=2 && !flag.c1_met' },
    { id: 'phone', who: 'me', say: '手机没有信号。这个我信。', at: 'cat2', r: 5, era: 725, if: '!flag.c1_granny' },
    { id: 'pine', who: '有人在骂', say: '三天了！三天你就会这一句！', at: 'pine', r: 6, era: 725, if: 'flag.c1_granny && !flag.c1_bridge' },
    { id: 'over', who: '李白', say: '嗓门大，就有理了？', at: 'gully', r: 6, era: 725, if: 'flag.c1_bridge && !flag.c1_met' },
    { id: 'steps', who: '李白', say: '我才写了一句！你倒是停一停，等等我啊！', at: 'platform', r: 16, era: 725, if: 'flag.c1_bridge && !flag.c1_met' },
  ],
  gazes: [
    { image: 'gusong', at: 'pine_look', r: .95, era: 725, if: 'flag.c1_granny || flag.c1_wood', range: 12, node: 'ch1_got_gusong' },
    { image: 'ziyan', at: 'censer_look', r: 1, era: 725, if: 'flag.met_libai && !flag.c1_dusk', range: 12, node: 'ch1_got_ziyan' },
    { image: 'feiliu', at: 'falls_look', r: 1, era: 725, if: 'flag.met_libai && !flag.c1_dusk', range: 12, node: 'ch1_got_feiliu' },
    { image: 'bailu', at: 'deer_look', r: .6, era: 756, if: FREE, range: 7, node: 'ch1_got_bailu' },
  ],
  onEra: [{ era: 756, if: 'flag.c1_qiao && !memo.c1_snowhair', node: 'ch1_peel0' }, { era: 756, if: 'flag.c1_free && !flag.c1_dusk && !flag.c1_p1', node: 'ch1_peel1' }, { era: 756, if: 'flag.c1_fresh', node: 'ch1_see' }],
  goals: [
    { if: 'flag.c1_xie && !flag.c1_qiao', text: '鞋晾在大石头上。去拿', at: 'slab' },
    { if: 'flag.c1_qiao && !memo.c1_snowhair', text: '石头翘起一个角。挑开它（按住 F，手机按住“揭”）', at: 'slab', era: 756 },
    { if: '!flag.c1_cat && !flag.c1_met', text: '四处看看', at: 'cat1' },
    { if: 'flag.c1_cat<2 && !flag.c1_met', text: '跟上墨团', at: 'cat1', actor: 'cat' },
    { if: '!flag.c1_granny && !flag.c1_met', text: '棚子底下有人。过去说句话', at: 'granny', actor: 'granny' },
    { if: '!flag.c1_bridge && !flag.c1_met', text: '站住，好好看看那棵歪松（按 Q，手机点眼睛）', at: 'pine' },
    { if: '!flag.c1_met', text: '过桥。骂瀑布的那个人在上头', at: 'libai', actor: 'libai' },
    { if: '!flag.c1_shoe', text: '替他把鞋捞上来', at: 'shoe_near' },
    { if: '!flag.met_libai', text: '把鞋还给他', at: 'libai', actor: 'libai' },
    { if: '!flag.c1_stuck && !image.ziyan', text: '看进去：香炉峰上的烟', at: 'libai', actor: 'libai' },
    { if: '!flag.c1_stuck && !image.feiliu', text: '看进去：这水到底怎么下来的', at: 'libai', actor: 'libai' },
    { if: '!flag.c1_free', text: '回去告诉他，你看见了什么', at: 'libai', actor: 'libai' },
    { if: '!flag.c1_dusk && hour>0 && !flag.c1_p1', text: '底下那一层也能走走（按住 F，手机按住“揭”）', at: 'slab', era: 756 },
    { if: '!flag.c1_dusk && hour>0 && !flag.leave_ch1', text: '天黑前还有事可做。瀑布边那块地还空着', at: 'spot', era: 725 },
    { if: '!flag.c1_dusk && hour>0', text: '两层都去看看。阿婆那儿，草堂那儿', at: 'libai', actor: 'libai', era: 725 },
    { if: '!flag.c1_dusk', text: '天要黑了。去找李白', at: 'libai', actor: 'libai', era: 725 },
    { if: "flag.c1_water=='go'", text: '去潭边打一壶水。不急，他跑不了', at: 'shoe_near', era: 725 },
    { if: "flag.c1_water=='full'", text: '壶满了。回瀑布边，上石台', at: 'spot', era: 725 },
    { if: '!flag.c1_dawn', text: '到石台上去', at: 'ledge_b', actor: 'libai' },
  ],
  sides: [
    { id: 's_letter', title: '包茶纸', if: FREE, done: 'flag.granny_letter', text: '阿婆问过我识不识字。她像是有话要捎。', at: 'granny' },
    { id: 's_layers', title: '两层绢', if: FREE, done: 'flag.c1_second', text: '底下的草堂还会有人来。去窗根底下站一会儿。', at: 'window' },
  ],
  needs: {
    points: ['start', 'h7_li', 'h7_zong', 'xie_z', 'h7_wei', 'h7_in', 'h7_eye', 'cat1', 'cat2', 'cat3', 'stream', 'granny', 'door', 'door7t', 'iou', 'iou_f', 'lt_seat', 'lt_wood', 'lt_granny', 'lt_table', 'door7_leaf', 'roof7', 'shoetree', 'cuprock', 'exit', 'bye_me', 'bye_li', 'pine', 'pine_look', 'seedling', 'wood', 'gully', 'deer_look', 'censer_look', 'libai', 'falls_look', 'fallsfoot', 'shoe_w', 'shoe_near', 'slab', 'hide', 'sit_me', 'sit_li', 'yard', 'horse', 'groom', 'porch', 'door7', 'doorstep', 'window', 'wall', 'shoes7', 'snowpath', 'spot', 'spot_li', 'hearth', 'lampside', 'lamp7', 'ledge_me', 'ledge_b', 'ledge_edge', 'sky'],
    panels: ['tea', 'gully', 'pool', 'ledge'],
    cg: [],
    items: ['phone', 'bowl', 'gourd', 'shoe', 'egg', 'jiuzhan', 'futou', 'firewood', 'teapaper', 'snowbit', 'stove_b', 'dough', 'hen', 'teapot_open', 'hugai', 'cup', 'shoes', 'puffer'],
  },
  add: {
    // 还没做模型的人，先借别人的身子。做好了把 glb 放进 models/，删掉对应这一行
    models: { zongshi: { stand: 'villager_f' }, weizichun: { stand: 'villager_m' }, envoy: { stand: 'villager_m' }, groom: { stand: 'child' }, shisheng: { stand: 'villager_m' }, horse7: { file: 'horse' } },
    cards: {
      xiancha: { name: '咸茶', cat: 'ren', mood: 'jing', ch: 1, hidden: false, desc: '姜，盐，葱。咽下去，山就绿了。' },
      shixie: { name: '湿鞋', cat: 'ren', mood: 'hao', ch: 1, hidden: false, desc: '底子透光。从蜀中到这儿，三千里，一脚踢进潭里。' },
      bingpu: { name: '冰瀑', cat: 'shui', mood: 'jing', ch: 1, hidden: false, desc: '张着嘴，一点声音也没有。冰底下其实还在走。' },
      toushang: { name: '头上雪', cat: 'tian', mood: 'qing', ch: 1, hidden: false, desc: '才入秋，我头发里有雪。他尝了一口，说是真的。' },
      caotang: { name: '草堂灯', cat: 'ren', mood: 'qing', ch: 1, hidden: false, desc: '火边两只鞋，一只朝里，一只朝外。灯没有灭。' },
    },
    cast: {
      libai_o: { name: '老李白', alias: ['白头发的人'], model: 'libai_old', portrait: 'libai_old', alive: '701—762', codex: false },
      zongshi: { name: '宗氏', model: 'zongshi', portrait: 'zongshi', alive: '生卒不详', bio: '李白晚年的妻子，一般认为出自武后朝宰相宗楚客一家。喜欢道术，不喜欢马蹄声。话都是本作的虚构。' },
      weizichun: { name: '韦子春', model: 'weizichun', portrait: 'weizichun', alive: '生卒不详', bio: '做过秘书省的官，永王派来请李白的人里，诗题上留下名字的一位。李白有诗赠他。' },
      envoy: { name: '使者', model: 'envoy', portrait: 'envoy', alive: '虚构', fict: true, codex: false },
      groom: { name: '牵马的孩子', model: 'groom', portrait: 'groom', alive: '虚构', fict: true, codex: false },
    },
    codex: {
      c1_qiuqian: { title: '秋千', type: '疑', text: '寒食前后，唐人爱打秋千，王维写过“秋千竞出垂杨里”。五代人写的《开元天宝遗事》说，宫里竖起秋千，宫女们荡上半空，皇帝叫它“半仙之戏”。那本书真假参半。庐山脚下有没有一架，没有人记过，是本作搭的。', src: '王维《寒食城东即事》；王仁裕《开元天宝遗事》' },
      c1_lushan1: { title: '瀑布的另一首', type: '史', text: '《望庐山瀑布》有两首，孩子们背的是第二首。第一首是五言古诗，二十多句，里头有“海风吹不断，江月照还空”。宋人胡仔说这两句比“飞流直下”还好。末句是“永愿辞人间”。哪首先写，说不准；在潭边小声念，是本作演绎。', src: '李白《望庐山瀑布二首》其一；胡仔《苕溪渔隐丛话》' },
      c1_yexiu: { title: '夜宿山寺', type: '疑', text: '“危楼高百尺，手可摘星辰。不敢高声语，恐惊天上人。”课本上写着李白，李白集的旧本里却没有。宋人笔记说，有人在蕲州一座山寺的梁上看见它，落款“布衣李白”；另有一说，是宋人杨亿小时候作的。所以这里他只说了句玩笑，没有念诗。', src: '王得臣《麈史》；赵令畤《侯鲭录》；杨亿一说见宋人笔记' },
      c1_pingfeng: { title: '且隐屏风叠', type: '史', text: '安史之乱起，李白带着妻子避到庐山，住在屏风叠，在五老峰那边。他写过“大盗割鸿沟，如风扫秋叶。吾非济代人，且隐屏风叠”。本作把草堂搬到了瀑布底下，好让两个年纪的他站在同一块石头边上。此处为本作虚构。', src: '李白《赠王判官时余归隐居庐山屏风叠》' },
      c1_sanzheng: { title: '来了三回', type: '史', text: '至德元载（756）冬，永王李璘沿江东下，派人上庐山请李白。李白自己说“辟书三至”，诗里也写“王命三征去未还”。三回各来了谁、说了什么，没有记载。草堂里的话、背诗的孩子、火边的鞋，都是本作的虚构。', src: '李白《别内赴征三首》；书信自述' },
      c1_wei: { title: '韦子春', type: '疑', text: '李白有一首《赠韦秘书子春》，劝人出山，也像在说自己：“留侯将绮里，出处未云殊。终与安社稷，功成去五湖。”一般认为他就是永王派来的人之一。半壶酒和“非你不可”，是本作的虚构。', src: '李白《赠韦秘书子春》；今人年谱' },
      c1_zong: { title: '宗氏', type: '史', text: '李白晚年娶宗氏，两人都信道。他后来写诗送她上庐山，去寻一位叫李腾空的女道士。临别写给她的诗里有一句“出门妻子强牵衣”：出门的时候，她用力拉着他的衣裳。', src: '李白《送内寻庐山女道士李腾空二首》《别内赴征三首》' },
    },
  },
};
