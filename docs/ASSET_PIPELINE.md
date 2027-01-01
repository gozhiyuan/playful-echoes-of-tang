# 素材怎么换

原则：剧本、动作、交互、存档只认**名字**，不认面数、贴图布局、骨架细节。换一套模型不动一行玩法代码。

## 一、换人物

剧本里写的是模型名（`libai_old`、`boatman`……）。名字 → 文件的对照在 `src/books/tang/models.js`，默认就是同名文件 `public/assets/models/<名字>.glb`。

| 手里的模型 | 怎么放 |
| --- | --- |
| 用本游戏骨架做的 | 直接覆盖同名 `.glb`，什么都不用写 |
| Mixamo、虚幻、Rigify、Biped、VRM 的骨架 | 放进 `models/`，表里写 `libai_old: { file: 'libai_v3', rig: { height: 1.72 } }` |
| 骨名自成一套 | `rig: { map: { hips: 'Bip01 Pelvis', spine: '…', … }, height: 1.72 }` |

外来骨架进游戏时，`src/engine/retarget.js` 的 `normalize()` 先把它**规整**成本游戏的骨架：认骨名、转正（z 朝上、背对镜头都行）、手臂摆成我们的 A 字、把皮按这个姿势烘进顶点、每根骨头的静止旋转归零、缩到指定身高、脚底放到 0。之后它和自家模型没有区别，骑姿、坐姿、手持物、脚步、转头都不用另写。手指、头发、扭转骨这些多出来的骨头跟着上一级走。

| `rig` 里可写 | 意思 |
| --- | --- |
| `height` | 身高（米）。必写 |
| `map` | 省略或 `'auto'` 自动认 Mixamo、虚幻、Rigify、3ds Max Biped、VRM/VRoid（前缀如 `mixamorig1:` 不用管）；认不出就写对照表，一格可给几个备选 |
| `clips` | `{ walk: 'Walking', idle: 'Breathing Idle' }`：这几个动作用模型自带的，会换算到规整后的骨架上，往前走的改成原地走。其余照用我们的 |

**长袍要另加衣摆骨。** 坐、跪、骑这些姿势靠 `skirt_F/B/L/R`、`skirt2_F/B/L/R`、`sleeve_L/R` 把下摆和袖子摆开。外来模型没有这几根也能走能说，但穿长袍坐下时下摆会插进地里；请外包按这些名字加上（没有也不报错）。

**靴子不会从长袍里戳出来（`src/engine/boots.js`）。** 下摆低于 31 厘米的人，取模型时按骨骼权重把脚、脚趾、小腿那些三角形分成另一块网格；袍子先画，画到的像素记一笔“这是谁的袍子”（模板缓冲），靴子后画，本人袍子盖过的地方就不画。模型那边什么都不用做，权重写对就行：鞋归 `foot`/`toe`，袍子别沾 `shin`。坐、跪、躺、爬时不藏。短衣、裤装、甲不管。量穿没穿帮、脚还剩多少：`node tools/robe.mjs 模型,模型`（`--raw` 是不藏时的样子）。

缺了必须的骨头（髋、脊、头、上臂前臂、大腿小腿脚）会在控制台说缺哪根，并照旧显示模型，不会卡住游戏。

**检验**
- `node tools/models3d/retarget_test.mjs`：造七副外来骨架（T 字和 A 字、厘米英寸米、z 朝上、背对、腿长腿短、骨头带乱旋转、中间多骨头），套上全部动作，四肢指向差不得超过 3°，另查身高、脚底、左右前后、皮和挂件、步态、自带动作。
- `node tools/models3d/foreign_glb.mjs 自家.glb 出.glb ue`：把自家模型改成外来的样子，放进 `models/` 在真游戏里看（看完删掉）。
- 这些和“脚底每步滑动不超过 5 厘米”都在 `npm test -- motion` 里。

### 动作层
剧本、玩法、影片只写**语义动作名**（`idle walk run sit talk …`，全表见 CONTRACT.md）。`actors.js` 按这个次序找实际用哪一段：人物表 `clips` 对照 → 清单 `manifest.json` 的对照 → 同名 → `FALL` 里的近似动作 → 站着。所以少几个动作也能演完全书。

- **走路不用填数字。** `gait.js` 从动作本身量出步幅、触地时刻、脚底高低，按实际地速定步频步幅，走和跑按速度混合，触地的脚钉在原处，坡和台阶左右脚分别落。换了动作、换了身高都会重新量。要求只有一条：`walk`、`run` 是原地循环，脚交替着地。
- **叠加层**（呼吸、转弯倾身、看人）只动 `spine chest neck head`，加在任何动作之上，动作里不用留空。
- **淡变**：`FADE` 表管每种动作换进来用几秒；任何时刻权重之和为 1，不会露出 A 字站姿。
- **脚步声**在脚真正落地时响，按 `surfaceAt()` 选声音：平台写 `w.deck({…, surf:'stone'})`，场景定义写 `step:'stone'`，或给 `w.surf = (x,z) => 'grass'`。可用 `grass earth stone wood snow water`。

### 走兽

马、驴、鹿在 `tools/characters/hoofed.py` 里雕（毛色 `COATS`、鞍具 `TACK`），猫、鹤、鸦、猴在 `animals.py`，动作在 `gait4.py`。重出：`python tools/characters/build.py horse donkey cat`；网格按源码存着，只改动作几秒就好。改完跑 `npm test -- beasts`。

- 添一匹马：`COATS` 加一条毛色，`build.py horse_名字`，人物表里写 `x_horse_xx: { kind: 'horse', file: 'horse_名字' }`。`kind` 决定脾气和步子，`file` 决定样子；没有鞍镫的再写 `bare: true`。
- 剧本里能用的动作：马驴鹿 `graze` 低头吃草、`eat` 抬着头吃、`drink`、`toss` 甩头、`shake` 抖雪、`nod`、`paw` 刨蹄、`alert` 听见了；猫 `wash` `rub` `stretch` `shake` `eat` `alert`。走、小跑、奔不用写，按地速自己换。
- 骑（`@ride`）：人坐在 `seat` 骨上，脚进镫，闲着的手拿缰。写了鞍高就照写的抬高或压低。

### 谁跟谁无关
| 换什么 | 改哪里 | 不用动 |
| --- | --- | --- |
| 模型 | `models/*.glb`，外来骨架在 `models.js` 写 `rig` | 动作、玩法、剧本 |
| 骨架 | `models.js` 的 `rig.map` | 模型以外的一切 |
| 动作 | `anims_human.glb`（同名替换），或 `rig.clips`、`clips` | 模型、玩法 |
| 上色 | `models.js` 的 `material` | 模型、动作 |
| 手感 | `drive.js` 的 `FEEL`，`camera.js` | 模型、动作 |

走动、镜头改过以后跑一遍 `node tools/move_bench.cjs '网址' ch6,ch2`：量每步脚底滑多少厘米、镜头的最大加速度、贴墙抖不抖。

本游戏骨架约定（自己做模型时照这个）：
- 米制，y 朝上，脸朝 +z，脚底在 y = 0；A 字站姿；每根骨头静止旋转为零。
- 骨名：`hips spine chest neck head`，`upperarm/forearm/hand_L|R`，`thigh/shin/foot_L|R`；可选 `skirt_F/B/L/R`（和 `skirt2_*`，衣摆）、`sleeve_*`、`hair hair2 beard lids`。
- 可选形态键 0 盘坐、1 跪坐：坐下时衣摆的样子。没有也能坐，只是衣摆硬些。
- 可选活脸贴图格（眉眼八格、嘴八格，见 `tools/characters/body.py`）。没有就不眨眼不动嘴，不报错；对话里的神情由立绘负责。

**上色**：游戏自己上色（墨线、罩染、水彩边），只取模型的底色贴图，不认金属度、法线贴图。想要某人线条更细，在表里写 `material: { line: .2, wash: .3, soft: .5 }`。

**不同画质的版本**：同名文件加后缀，`libai_old@hi.glb`（桌面高清）、`libai_old@lo.glb`（手机）。没有就用原样。高清版不要放进 `public/`，放在网页包之外，由桌面外壳提供（见 DESKTOP_ROADMAP）。这个口子用 `tools/v2_hipack.cjs` 验证过：外壳给出 `libai_old@hi.glb`，游戏里换成 32000 面、2048 贴图，网页包不变。

同一份立体数据换两个参数就能出三档，十来秒一个：`rig.py … --tris 6000 --tex 512`（@lo，约 370 KB）、默认 15000 面 1024 贴图（约 850 KB）、`--tris 32000 --tex 2048`（@hi，约 1.9 MB，放 `assets-hi/models/`）。

## 二、换场景和物件

- 场景脚本用 `w.prop('名字', 替身, { pos, yaw, scale })`：有 `models/prop_<名字>.glb` 就用它（底边中心为原点、朝 +z），没有就用代码搭的替身。做法见 `tools/models3d/prop.py`。
- 场景里走路用的高度、碰撞、点位写在场景脚本里，和看得见的网格分开。换掉一座城门的模型，路不会变。
- **做过一遍的例子**：拉纤路上崖头的石牛。原来是十几个球和柱子拼的（`modes/haul_3.js` 里的 `ox()`，现在还留着当替身）。画一张图 → `matte1.py` 抠底 → `image_to_3d.py` 成网格 → `prop.py prop_ox … --h 20 --tris 7000` → 放进 `public/assets/models/prop_ox.glb`（408 KB）。脚本里只补了朝向 `yaw`，挪了落脚点。删掉这个文件，替身就回来。
- 整块地形也能换：场景脚本里 `w.setTerrain` 只负责高度；要用外来网格当地面，加一个 `w.add(网格)`，高度函数照旧。

## 三、从插画做人物（早先的办法）

现在游戏里的人物不是这样做的，是在 Silk 3.2 的身子上照立绘重做脸和头发，见 [V2/MODELS.md](V2/MODELS.md)。手里没有现成的身子时，这条路仍然走得通。

全部在本机 CPU 上跑，不调用任何付费接口。

1. `python tools/art/cast3d.py turn > jobs.json`，再用 `tools/art/gen.py` 出转身图（A 字站姿，左正右背）。画师交的转身图同样能用。
2. `python tools/models3d/image_to_3d.py 人.npz 正.png 背.png`：图 → 立体（TRELLIS，MIT）。约五分钟一个，内存 10 GB。
3. `python tools/models3d/rig.py 名字 人.npz 正.png 背.png 旧模型.glb 新模型.glb --dbg 看.png`：去碎片、减到一万五千面、展贴图、烤色、把原画的细节覆回正背两面、找肩肘腕髋膝踝、借旧模型的蒙皮和坐姿衣摆、导出。
   长袍再过一道 `python tools/models3d/robe.py 入.glb 出.glb --dbg 看.png`：图转立体的前摆中间常裹进一道深缝，走起来像阔腿裤。这一步把腰带以下的布裁掉，照原轮廓重新围一整片，颜色从原贴图烤过来，权重按方位重写，下摆修齐；靴子、挂件不动。从原始的 glb 跑，别叠着跑两遍。@lo 加 `--px 512x224 --seg 48 --rows 12`，@hi 加 `--px 2048x896 --seg 120 --rows 28`。`--hands 旧模型.glb` 能把手换成第一版有五根手指的那双（还没在正式模型上用）。
4. 看 `看.png` 里骨头落点；不准就在 fit.json 里改比例，再跑第 3 步。
5. 游戏里逐个动作看一遍：站、走、坐、喝、写、躺。

权重取法：TRELLIS-image-large 的 `ckpts/`，DINOv2 ViT-L/14 reg，放在 `TRELLIS_DIR` 下的 `w/`；代码 `repo/`（microsoft/TRELLIS，含 FlexiCubes 子模块）、`dinov2/`。

外包或买来的模型从第 1 节接入，不走这一节。

## 四、清点

每次发行前核对 `docs/V2/LICENSES.md`：每样素材的来路、授权、是不是生成的。商店（如 Steam）要求说明生成内容，那张表就是底稿。`models.js` 里可以给每个模型写 `src: '…'`。
