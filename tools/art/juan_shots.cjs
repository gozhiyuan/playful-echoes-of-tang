// 每一幅怎么摆（juan_shoot.cjs 读）。人物、道具、机位都用场景里的真坐标；y 写 '+1.5' 是离地高
const KIDS = [['kid0', 'child', [29.5, 56.5, 60], 'sit'], ['kid1', 'child', [32.1, 59.2, 212], 'sit'], ['kid2', 'child', [33.1, 58.8, 236], 'sit'], ['kid3', 'child', [30.1, 55.9, 30], 'sit'], ['kid4', 'child', [33.2, 56.5, 289], 'sit'], ['kid5', 'child', [32.9, 59.7, 220], 'sit'], ['kid6', 'child', [33.9, 57.7, 262], 'sit'], ['kid7', 'child', [29.1, 57.2, 87], 'sit'], ['kid8', 'child', [34.0, 59.1, 240], 'sit']];
module.exports = {
  // 一道瀑布，底下坐着个人，正跟水吵架
  fall: { ch: 'ch1', era: 725, time: 'day', put: [['jl', 'libai_young', [1.5, -32.3, 215], 'talk_sit']], cam: [[-3.6, '+1.9', -25.6], [2.6, '+5.6', -44], 56] },
  // 灯楼，叉腰提灯的小孩
  lamp: { ch: 'ch2', era: 743, time: 'night', put: [['jx', 'xiaoman_child', [-.6, -1.2, 25], 'angry']], clear: [1.4, 0, 6], pre: '@prop lan at jx/R model=lantern', cam: [[2.2, '+1', 2.4], [-1.7, '+3.1', -9], 62] },
  // 隔着一堵墙，这边吹笛，那边弹琴
  wang_wall: { ch: 'ch2', era: 743, time: 'night', put: [['jw', 'wangwei', 'ww', 'play'], ['jl', 'libai_mid', [42.1, 36.6, 262], 'sit']], pre: `@prop fl at jl/R model=flute
    @hand jl jl/H LR stay &`, cam: [[38.7, '+6.8', 43.4], [38.8, '+.2', 36.9], 54] },
  // 一张石桌两只杯子，弹琴的人往边上让了让
  wang_table: { ch: 'ch3', time: 'night', put: [['jw', 'wangwei', [28.9, 6.2, 80], 'play']], pre: '@prop q at jw+0,.26,.46,y model=qin\n@prop c1 at jw+-1.67,.36,1.46 model=cup scale=1.6\n@prop c2 at jw+-1.88,.36,1.75 model=cup scale=1.6', cam: [[33.2, '+1.5', 5], [29.35, '+.75', 7.25], 54] },
  // 竹子里背对着我弹琴
  wang_bamboo: { ch: 'ch3', time: 'night', put: [['jw', 'wangwei', [29.4, 6.9, 172], 'play']], pre: '@prop q at jw+0,.26,.46,y model=qin', cam: [[29, '+1.45', 11], [29.6, '+1.35', 6], 46] },
  // 从天上下来的黄河，几个人，满桌的酒
  river: { ch: 'ch4', time: 'dusk', pts: { jt: [-25.2, .2, 0, 'terrace+.43'] }, put: [['jl', 'libai_mid', [-26.7, .8, 62], 'toast'], ['jd', 'dufu', [-26.2, -1.1, 40], 'sit'], ['jy', 'yuandanqiu', [-24.5, -1.2, 330], 'sit'], ['jc', 'cenxun', [-25, 1.7, 185], 'sit']], pre: `@act jl toast hold &
    @prop a at jt+-.3,0,.05,y model=jar
    @prop b at jt+.1,0,.1,y model=cup
    @prop c at jt+.32,0,-.1,y model=cup
    @prop d at jt+-.02,0,-.15,y model=cup
    @prop e at jl/R model=cup
    @hand jl jl+-.42,1.62,.38 R stay &`, cam: [[-20.9, 'terrace+2.2', 3.3], [-29.5, 'terrace+1.0', -2.2], 50] },
  // 地窖：十几个孩子围着火／挤在一起，旁边的箱子摞得整整齐齐
  cellar_fire: { ch: 'ch5', era: 757, time: 'night', flags: { c5_met_xiaoman: 1, c5_night: 1, burned: 1 }, put: [['jx', 'xiaoman_adult', [31.4, 56, 340], 'sit'], ['jd', 'dufu_old', 'cl_d', 'sit'], ...KIDS], pre: '@prop fr at cl_fire model=flame', cam: [[27.6, -4.2, 60.2], [31.5, -5.45, 57.1], 58] },
  cellar_box: { ch: 'ch5', era: 757, time: 'night', flags: { c5_met_xiaoman: 1, c5_night: 1 }, put: [['jx', 'xiaoman_adult', [31.4, 56, 340], 'sit'], ['jd', 'dufu_old', 'cl_d', 'sit'], ...KIDS], cam: [[27.6, -4.2, 60.2], [31.2, -5.45, 57], 58] },
  boat: { ch: 'ch6', time: 'dawn', panel: 'river', put: [['libai', 'libai_old', 'boat_b', 'sit'], ['boatman', 'boatman', 'boat_c', 'row']], rel: 'boat', cam: [[5, 2.3, 2.1], [0, .35, -.05], 57] },
  tree: { ch: 'ch6', time: 'day', flags: { leave_tree: 'tree', c6_tree: 1 }, put: [], cam: [[3.4, 'tree+2.4', 13.6], [-4, 'tree+2.6', 8.6], 54] },
  // 雨夜，一扇开着的门，两个白头发的人，中间一盏灯
  door: { ch: 'ch6b', time: 'night', weather: 'rain', flags: { w8_in: 1 }, put: [['jv', 'weiba', [.25, 9.9, 330], 'idle'], ['jd', 'dufu_old', [-.75, 11.1, 150], 'idle']], pre: `@prop la at jv/R model=lantern
    @hand jv jd+-.1,1.05,.42 R stay &`, js: "const a = w.actors.get('jv'), H = (a.pos.y + 1.22).toFixed(3); a.root.traverse((o) => { if (!o.isMesh) return; const m = o.material.clone(), f0 = o.material.onBeforeCompile, k0 = o.material.customProgramCacheKey; m.userData.u = o.material.userData.u; m.onBeforeCompile = (s) => { f0(s); s.fragmentShader = s.fragmentShader.replace('float sky=.5+.5*wn.y;', 'if(vWP.y>' + H + ')c=mix(vec3(.86,.85,.82),c,smoothstep(.16,.32,max(c.r,max(c.g,c.b))));float sky=.5+.5*wn.y;'); }; m.customProgramCacheKey = () => k0.call(o.material) + 'hoar'; o.material = m; });", /* 他自己的模型还没有，借来的身子头发是黑的，这里先染白 */ cam: [[2.7, '+1.5', 15.4], [.35, '+1.45', 9], 44] },
  // 江边平石：留着的盏子；带走了的，石头上一个圆印子
  rock_cup: { ch: 'ch7', era: 762, time: 'dawn', put: [], js: "w.api.cup('moon')", cam: [[1.7, 3.3, -30.3], [-.3, 2.3, -34.4], 48] },
  rock_ring: { ch: 'ch7', era: 762, time: 'dawn', put: [], js: "w.api.cup(null); const q = w.points.rock, x = q.x - .72, z = q.z - .1, y = w.heightAt(x, z), C = (r, h, c) => w.N.cyl(r, r, h, { color: c, pos: [x, y + .03, z] }, 26); w.add(w.N.mesh([C(.165, .006, '#7d7f8c'), C(.135, .009, '#c3cbdc')], w.N.sharedMat()));", cam: [[1.7, 3.3, -30.3], [-.3, 2.3, -34.4], 48] },
  // 云海上的长桌，月亮，坐满了人；靠画外这头一张空凳子
  table: { ch: 'ch7', era: 762, time: 'night', panel: 'dream', put: [['j1', 'libai_mid', 'banq_li', 'sit'], ['j2', 'wangwei', 'banq_wang', 'sit'], ['j3', 'dufu', 'banq_du', 'sit'], ['j4', 'hezhizhang', 'banq_he', 'sit'], ['j5', 'xiaoman_child', 'banq_xm', 'sit']], rel: 'table', cam: [[1.5, 1.5, 7.6], [.35, .35, -.8], 48] },
  // 留下来的人：开春的泥路，两个人抬一口书箱。前头的回着头，后头的看着画外
  stay_f: { ch: 'ch6b', time: 'day', pts: { cm: [.5, 22.6, 0, '+1.35'] }, put: [['jx', 'xiaoman_adult', [-.9, 18.2, 270], 'idle'], ['jp', 'player_f_tang', [1, 18.4, 270], 'idle']], pre: `@prop bx at jx~jp:.5+0,.5,0 model=crate
    @hand jx jx~jp:.36+0,.72,0 R stay &
    @hand jp jx~jp:.64+0,.72,0 LR stay &
    @look jx jp
    @look jp cm`, cam: [[.5, '+1.35', 22.6], [0, '+1', 18], 37] },
};
const S = module.exports; S.stay_m = { ...S.stay_f, fresh: 1, put: [S.stay_f.put[0], ['jp', 'player_m_tang', S.stay_f.put[1][2], 'idle']] };
